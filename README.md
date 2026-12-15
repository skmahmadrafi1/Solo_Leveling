# Solo Leveling — The System (V3.0)

A full-stack, interactive 3D real-life self-improvement and hunter progression platform built on React 18, Vite, Three.js / React Three Fiber, Framer Motion, GSAP, Express 5, and MongoDB.

## Features
- **3D Hunter Headquarters (`Dashboard`)**: Quayline-inspired operations console featuring an interactive 7-zone 3D headquarters (`HunterHeadquarters`), shift-clock lighting scrubber, activity heat mode, live HP/MP/Fatigue telemetry, daily quests, main quest milestones, and boss raid status.
- **Cinematic System Components**:
  - `CinematicEntrance` (architectural atrium transition)
  - `GlassTabs` (optical liquid-glass 5-category primary & secondary navigation)
  - `RimeSurface` (procedural branching frost surface that melts under pointer warmth)
  - `FullstopButton` (pill actions with trailing dot liquid-ink flood)
  - `FlameAzureCanvas` (shared GPU WebGL FBM shader background)
  - `Fuse` (jagged noise-driven combustion countdown)
  - `Drift` (snowfall accumulation and clump detachment)
  - `Selvedge` (Verlet cloth-mesh date-range picker)
  - `FocusBlinds` (Venetian blind environmental daylight-to-dusk focus switch)
  - `TempraMoodScene` (weather-reactive 3D mood companion in Mental Wellness)
- **Complete Progression Loop**: Daily quests, Main quests, Discipline challenges, Study & Deep Focus sessions, Physical Conditioning workouts, Habit streaks, Tempra Mental Wellness, Dungeon Gates, World Boss Raids, Shadow Army, Skill Tree, Inventory, Guilds, Leaderboards, and Support Desk.

## Tech Stack
- **Frontend**: React 18, Vite 5, React Router v6, Framer Motion, Three.js, React Three Fiber v8, Drei v9, GSAP, Recharts, Axios, Playwright (devDependency).
- **Backend**: Node.js, Express 5, Mongoose 9, MongoDB, JWT (`bcryptjs` + `jsonwebtoken`), Helmet, CORS.

## Installation & Setup

1. **Install dependencies**:
   ```bash
   cd backend && npm install
   cd ../frontend && npm install
   ```

2. **Environment Configuration**:
   Copy `backend/.env.example` to `backend/.env` and set your local values:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/solo-leveling
   JWT_SECRET=your_secret_key
   NODE_ENV=development
   ```

3. **Run Backend & Frontend**:
   ```bash
   # Terminal 1 (Backend)
   cd backend
   node server.js

   # Terminal 2 (Frontend)
   cd frontend
   npm run dev
   ```

4. **Lint & Production Build**:
   ```bash
   cd frontend
   npx eslint "src/**/*.{js,jsx}"
   npm run build
   ```
