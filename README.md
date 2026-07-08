<p align="center">
  <img src="https://img.shields.io/badge/RescuePath-AI-red?style=for-the-badge&logo=data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IndoaXRlIiBzdHJva2Utd2lkdGg9IjIiPjxwYXRoIGQ9Ik0xNCAxOFY2YTIgMiAwIDAgMC0yLTJINGEyIDIgMCAwIDAtMiAydjExYTEgMSAwIDAgMCAxIDFoMiIvPjxwYXRoIGQ9Ik0xNSAxOGg2YTIgMiAwIDAgMCAyLTJ2LTIuNWEuNS41IDAgMCAwLS41LS41SDE1eiIvPjxjaXJjbGUgY3g9IjciIGN5PSIxOCIgcj0iMiIvPjxjaXJjbGUgY3g9IjE3IiBjeT0iMTgiIHI9IjIiLz48L3N2Zz4=&logoColor=white" alt="RescuePath AI" />
  <img src="https://img.shields.io/badge/React-19-blue?style=for-the-badge&logo=react" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Leaflet-Maps-199900?style=for-the-badge&logo=leaflet&logoColor=white" alt="Leaflet" />
  <img src="https://img.shields.io/badge/PostgreSQL-Database-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/Socket.IO-Realtime-010101?style=for-the-badge&logo=socket.io&logoColor=white" alt="Socket.IO" />
</p>

<h1 align="center">🚑 RescuePath AI — Emergency Ambulance Routing System</h1>

<p align="center">
  <strong>An AI-powered, real-time ambulance routing and hospital recommendation platform that reduces emergency response times through intelligent route optimization and live traffic analysis.</strong>
</p>

<p align="center">
  <a href="#-features">Features</a> •
  <a href="#-tech-stack">Tech Stack</a> •
  <a href="#-architecture">Architecture</a> •
  <a href="#-getting-started">Getting Started</a> •
  <a href="#-environment-variables">Environment Variables</a> •
  <a href="#-usage">Usage</a> •
  <a href="#-project-structure">Project Structure</a> •
  <a href="#-contributing">Contributing</a> •
  <a href="#-license">License</a>
</p>

---

## 📋 Overview

**RescuePath AI** is a full-stack web application designed for ambulance drivers and emergency responders. It combines real-time GPS tracking, intelligent hospital selection, and traffic-aware routing to find the fastest path to the most suitable hospital during emergencies.

The system evaluates nearby hospitals based on **travel time**, **doctor availability**, **available beds**, and **specialization** — then recommends the optimal destination using a weighted scoring algorithm.

---

## ✨ Features

### 🗺️ Real-Time Map & Navigation
- **Live GPS tracking** with automatic position updates via `watchPosition`
- **Interactive Leaflet map** with custom ambulance and hospital markers
- **Turn-by-turn navigation** instructions with directional indicators
- **Route polyline visualization** with per-segment traffic coloring (green/orange/red)
- **IP-based fallback location** when GPS is unavailable

### 🤖 AI-Powered Hospital Recommendation
- **Smart scoring algorithm** that evaluates hospitals based on:
  - Travel time (via OSRM/Mapbox routing)
  - Doctor availability (weighted heavily)
  - Available bed count
  - Distance from current location
- **Visual evaluation animation** — watch the AI scan through hospitals in real-time
- **Auto-recommendation** on app launch

### 🚦 Traffic-Aware Routing
- **Mapbox Directions API** integration for real-time traffic data
- **OSRM fallback** with simulated traffic conditions when Mapbox is unavailable
- **4 traffic modes**: Light, Moderate, Heavy, and Dynamic
- **Per-segment traffic coloring** on the route polyline for realistic visualization

### 🔐 Authentication System
- **User registration** with full name, email, license plate, and password
- **Session-based authentication** with secure token management
- **Persistent sessions** via `localStorage` with server-side validation
- **PostgreSQL-backed** user storage

### 📡 Real-Time Multi-Ambulance Tracking
- **Socket.IO** powered real-time communication
- Track **multiple ambulances** on the same map simultaneously
- Live position broadcasting to all connected clients
- Automatic cleanup when ambulances disconnect

### 🏥 Hospital Discovery
- **OpenStreetMap Overpass API** for real hospital data discovery
- **5 mirror endpoints** for maximum reliability and redundancy
- **Fallback mock hospitals** when all API mirrors are unavailable
- Hospital details: beds, doctors, specialization, address

### 🚨 Emergency Context System
- **7 emergency types**: Cardiac Arrest, Severe Trauma, Snake Bite, Poisoning, Severe Burns, Stroke, General Emergency
- **Custom case reporting** — drivers can report missing emergency types
- Emergency context influences hospital recommendation priority

### 🎯 Additional Features
- **Simulation mode** for testing without real movement
- **Responsive design** — works on desktop and mobile
- **Dark mode UI** with glassmorphism effects
- **Animated transitions** using Framer Motion
- **Confirmation flow** before starting navigation

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 19, TypeScript 5.8, Vite 6 |
| **Styling** | TailwindCSS 4, Lucide Icons |
| **Maps** | Leaflet, React-Leaflet, @mapbox/polyline |
| **Animations** | Framer Motion (motion) |
| **Backend** | Express.js, Node.js |
| **Database** | PostgreSQL (pg driver) |
| **Real-time** | Socket.IO |
| **Routing APIs** | Mapbox Directions API / OSRM (fallback) |
| **Hospital Data** | OpenStreetMap Overpass API |
| **Validation** | Zod |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                      CLIENT (React)                      │
│  ┌──────────┐  ┌──────────────┐  ┌───────────────────┐  │
│  │  Auth UI  │  │  Map Display  │  │  Hospital Panel   │  │
│  │  (Login/  │  │  (Leaflet +   │  │  (AI Analysis +   │  │
│  │ Register) │  │  Route View)  │  │  Scoring Engine)  │  │
│  └──────────┘  └──────────────┘  └───────────────────┘  │
│                        │                                  │
│              ┌─────────┴─────────┐                       │
│              │   Socket.IO       │                       │
│              │   (Real-time)     │                       │
│              └─────────┬─────────┘                       │
└────────────────────────┼─────────────────────────────────┘
                         │
┌────────────────────────┼─────────────────────────────────┐
│                   SERVER (Express)                        │
│  ┌──────────┐  ┌──────────────┐  ┌───────────────────┐  │
│  │ Auth API  │  │ Socket.IO    │  │  Vite Dev Server  │  │
│  │ /api/*    │  │ Server       │  │  (Middleware)      │  │
│  └─────┬────┘  └──────────────┘  └───────────────────┘  │
│        │                                                  │
│  ┌─────┴────────────────────┐                            │
│  │     PostgreSQL           │                            │
│  │  ┌────────┐ ┌─────────┐  │                            │
│  │  │ Users  │ │Ambulances│  │                            │
│  │  └────────┘ └─────────┘  │                            │
│  │  ┌────────────┐ ┌─────┐  │                            │
│  │  │Emergencies │ │Routes│  │                            │
│  │  └────────────┘ └─────┘  │                            │
│  └──────────────────────────┘                            │
└──────────────────────────────────────────────────────────┘

External APIs:
  ├── Mapbox Directions API (traffic-aware routing)
  ├── OSRM (free routing fallback)
  ├── Overpass API × 5 mirrors (hospital discovery)
  └── ipapi.co (IP-based geolocation fallback)
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18+ and **npm**
- **PostgreSQL** 14+ (running locally or remotely)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Chanchali11/Route-Planning-forAmbulance-Delay-Reduction.git
   cd Route-Planning-forAmbulance-Delay-Reduction
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   ```bash
   cp .env.example .env.local
   ```
   Edit `.env.local` with your configuration (see [Environment Variables](#-environment-variables)).

4. **Start PostgreSQL** and ensure it's running on the configured port.

5. **Run the development server:**
   ```bash
   npm run dev
   ```
   The app will be available at `http://localhost:3002`.

> **Note:** The server automatically creates the database and all required tables on first launch.

---

## 🔑 Environment Variables

Create a `.env.local` file in the project root:

```env
# Database Configuration
DB_USER=postgres
DB_HOST=localhost
DB_NAME=driverdb
DB_PASS=your_password
DB_PORT=5432

# Server
PORT=3002

# Mapbox (Optional — enables real-time traffic-aware routing)
MAPBOX_ACCESS_TOKEN=your_mapbox_token

# Gemini AI (Optional — for AI-powered features)
GEMINI_API_KEY=your_gemini_key
```

| Variable | Required | Description |
|----------|----------|-------------|
| `DB_USER` | Yes | PostgreSQL username |
| `DB_HOST` | Yes | Database host (default: `localhost`) |
| `DB_NAME` | Yes | Database name (auto-created if missing) |
| `DB_PASS` | Yes | Database password |
| `DB_PORT` | Yes | PostgreSQL port (default: `5432`) |
| `PORT` | No | Server port (default: `3002`) |
| `MAPBOX_ACCESS_TOKEN` | No | Enables real-time traffic routing. Falls back to OSRM if not provided. |
| `GEMINI_API_KEY` | No | For Gemini AI integration |

---

## 📖 Usage

### 1. Register / Login
- Create an account with your name, email, and ambulance license plate
- Sessions persist across browser refreshes

### 2. View Your Location
- Allow GPS access when prompted for high-accuracy tracking
- Falls back to IP-based location if GPS is denied

### 3. Select Emergency Type
- Choose from 7 predefined emergency categories
- Or report a custom emergency case

### 4. AI Hospital Recommendation
- The AI automatically evaluates the top 5 nearby hospitals
- Scores based on travel time + doctor availability + bed count
- Watch the live evaluation animation as each hospital is analyzed

### 5. Confirm & Navigate
- Review the recommended hospital and route details
- Confirm to start turn-by-turn navigation with live ETA
- Traffic-colored route shows congestion levels per road segment

### 6. Traffic Mode
- Switch between **Light**, **Moderate**, **Heavy**, or **Dynamic** traffic scenarios
- Dynamic mode uses real traffic data (with Mapbox) or randomized simulation

---

## 📁 Project Structure

```
rescuepath-ai/
├── server.js                 # Express + Socket.IO backend server
├── index.html                # Entry HTML file
├── package.json              # Dependencies and scripts
├── vite.config.ts            # Vite configuration with proxy
├── tsconfig.json             # TypeScript configuration
├── .env.example              # Environment variable template
├── .env.local                # Local environment variables (not committed)
│
└── src/
    ├── App.tsx               # Main application component (1174 lines)
    ├── main.tsx              # React entry point
    ├── index.css             # Global styles
    ├── types.ts              # TypeScript interfaces
    │
    ├── components/
    │   ├── MapComponent.tsx   # Leaflet map with traffic visualization
    │   ├── Login.tsx          # Login form component
    │   └── Register.tsx       # Registration form component
    │
    ├── services/
    │   ├── routingService.ts  # Mapbox/OSRM routing integration
    │   └── hospitalService.ts # Overpass API hospital discovery
    │
    └── lib/
        └── utils.ts           # Utility functions (cn helper)
```

---

## 📊 Database Schema

The application automatically creates these tables on startup:

| Table | Description |
|-------|-------------|
| **users** | Driver accounts (name, email, password, license plate) |
| **ambulances** | Registered ambulances with real-time location |
| **emergencies** | Emergency incidents with severity and status |
| **routes** | Calculated routes with distance, duration, and polyline |

---

## 🧪 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server with hot reload |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Run TypeScript type checking |
| `npm run clean` | Remove build artifacts |

---

## 🤝 Contributing

1. **Fork** the repository
2. **Create** your feature branch: `git checkout -b feature/amazing-feature`
3. **Commit** your changes: `git commit -m 'Add amazing feature'`
4. **Push** to the branch: `git push origin feature/amazing-feature`
5. **Open** a Pull Request

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

## 👥 Authors

- **Sravani** — [GitHub](https://github.com/Chanchali11)

---

<p align="center">
  <strong>Built with ❤️ for saving lives through technology</strong>
</p>
