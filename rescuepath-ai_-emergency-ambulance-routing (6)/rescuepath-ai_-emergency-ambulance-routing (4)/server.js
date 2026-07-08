import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import { createServer as createViteServer } from "vite";
import path from "path";
import crypto from "crypto";
import pg from "pg";
import dotenv from "dotenv";

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });
dotenv.config(); // fallback to .env if it exists

const { Pool, Client } = pg;
const sessions = new Map();
const generateSessionId = () => crypto.randomBytes(32).toString("hex");
const getSessionToken = (req) => {
  const authHeader = req.headers.authorization;
  if (typeof authHeader === "string" && authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7);
  }
  return null;
};

const databaseName = process.env.DB_NAME || 'driverdb';
const poolConfig = {
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: databaseName,
  password: process.env.DB_PASS || '123456',
  port: parseInt(process.env.DB_PORT || '5432', 10),
};

let pool = new Pool(poolConfig);

async function ensureDatabaseExists() {
  try {
    const client = await pool.connect();
    client.release();
    return;
  } catch (err) {
    const isMissingDb = err?.code === '3D000' || /database .* does not exist/i.test(err?.message || '');
    if (!isMissingDb) {
      throw err;
    }

    console.warn(`Database "${databaseName}" not found. Creating it automatically...`);
    const adminConfig = { ...poolConfig, database: 'postgres' };
    const adminClient = new Client(adminConfig);
    await adminClient.connect();
    try {
      await adminClient.query(`CREATE DATABASE "${databaseName}"`);
      console.log(`Created missing database: ${databaseName}`);
    } catch (createErr) {
      if (createErr?.code === '42P04' || /already exists/i.test(createErr?.message || '')) {
        console.log(`Database ${databaseName} already exists according to postgres.`);
      } else {
        throw createErr;
      }
    } finally {
      await adminClient.end();
    }

    pool = new Pool(poolConfig);
    const client = await pool.connect();
    client.release();
    return;
  }
}

async function startServer() {
  const app = express();
  app.use(express.json()); // Essential for parsing login/register data

  // Initialize Database Table
  try {
    await ensureDatabaseExists();
    const client = await pool.connect();
    console.log(`Connected to PostgreSQL (${databaseName}) on port ${process.env.DB_PORT || '5432'}`);
    
    // Initialize Database Schema
    console.log("Initializing database schema...");
    
    // Create Users table
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        full_name VARCHAR(100) NOT NULL,
        email VARCHAR(150) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        license_plate VARCHAR(50)
      )
    `);

    // Ensure license_plate column exists in users (migration check)
    await client.query(`
      DO $$ 
      BEGIN 
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='license_plate') THEN
          ALTER TABLE users ADD COLUMN license_plate VARCHAR(50);
        END IF;
      END $$;
    `);

    // Create Ambulances table
    await client.query(`
      CREATE TABLE IF NOT EXISTS ambulances (
        id SERIAL PRIMARY KEY,
        license_plate VARCHAR(50) UNIQUE NOT NULL,
        driver_id INTEGER REFERENCES users(id),
        status VARCHAR(20) DEFAULT 'Available',
        current_lat DOUBLE PRECISION,
        current_lng DOUBLE PRECISION,
        last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create Emergencies table
    await client.query(`
      CREATE TABLE IF NOT EXISTS emergencies (
        id SERIAL PRIMARY KEY,
        patient_name VARCHAR(100),
        location_lat DOUBLE PRECISION NOT NULL,
        location_lng DOUBLE PRECISION NOT NULL,
        severity VARCHAR(20),
        status VARCHAR(20) DEFAULT 'Pending',
        assigned_ambulance_id INTEGER REFERENCES ambulances(id),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create Routes table
    await client.query(`
      CREATE TABLE IF NOT EXISTS routes (
        id SERIAL PRIMARY KEY,
        emergency_id INTEGER REFERENCES emergencies(id),
        ambulance_id INTEGER REFERENCES ambulances(id),
        polyline TEXT,
        distance DOUBLE PRECISION,
        duration INTEGER,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    console.log("Database schema initialized successfully.");
    
    client.release();
  } catch (err) {
    console.error("Database initialization error:", err);
  }

  const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3002;

  // Store ambulance states
  const ambulances = {};

  // Diagnostic Logging for API
  app.use("/api/*", (req, res, next) => {
    console.log(`[API REQUEST] ${req.method} ${req.originalUrl}`);
    next();
  });

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", message: "Server is alive and routes are registered" });
  });

  // Authentication API Endpoints
  app.post("/api/register", async (req, res) => {
    const { fullName, email, licensePlate, password } = req.body;
    console.log("Registering:", email);
    try {
      const result = await pool.query(
        "INSERT INTO users (full_name, email, license_plate, password) VALUES ($1, $2, $3, $4) RETURNING id, full_name, email, license_plate",
        [fullName, email, licensePlate || null, password]
      );
      const sessionId = generateSessionId();
      sessions.set(sessionId, {
        id: result.rows[0].id,
        full_name: result.rows[0].full_name,
        email: result.rows[0].email,
        license_plate: result.rows[0].license_plate,
      });
      res.json({ success: true, userId: result.rows[0].id, sessionId });
    } catch (err) {
      console.error("Registration error details:", err);
      res.status(500).json({ 
        success: false, 
        message: "Database Error: " + (err.message || "Unknown error"),
        detail: err.detail
      });
    }
  });

  app.post("/api/login", async (req, res) => {
    const { email, password } = req.body;
    try {
      const result = await pool.query(
        "SELECT * FROM users WHERE email = $1 AND password = $2",
        [email, password]
      );
      if (result.rows.length > 0) {
        const user = result.rows[0];
        const sessionId = generateSessionId();
        sessions.set(sessionId, {
          id: user.id,
          full_name: user.full_name,
          email: user.email,
        });
        res.json({ success: true, user, sessionId });
      } else {
        res.status(401).json({ success: false, message: "Invalid credentials" });
      }
    } catch (err) {
      console.error("Login error:", err);
      res.status(500).json({ success: false, message: "Server error" });
    }
  });

  app.get("/api/me", (req, res) => {
    const token = getSessionToken(req);
    if (!token || !sessions.has(token)) {
      return res.status(401).json({ success: false, message: "Not authenticated" });
    }
    const session = sessions.get(token);
    res.json({ success: true, user: session });
  });

  app.post("/api/logout", (req, res) => {
    const token = getSessionToken(req) || req.body?.sessionId;
    if (token && sessions.has(token)) {
      sessions.delete(token);
    }
    res.json({ success: true });
  });

  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: { origin: "*" },
  });

  io.on("connection", (socket) => {
    socket.emit("ambulances:init", Object.values(ambulances));

    socket.on("ambulance:update", (data) => {
      const ambulanceData = { ...data, id: socket.id, lastUpdate: Date.now() };
      ambulances[socket.id] = ambulanceData;
      socket.broadcast.emit("ambulance:updated", ambulanceData);
    });

    socket.on("disconnect", () => {
      delete ambulances[socket.id];
      io.emit("ambulance:removed", socket.id);
    });
  });

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(process.cwd(), "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(process.cwd(), "dist", "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
