# Solo Leveling - MERN Application

A self-improvement community platform where users level up their study skills, physical fitness, and mental health.

## features

- **Auth System**: Register/Login with JWT, Roles (User, Mod, Admin).
- **Study Leveling**: Share strategies, streak tracking.
- **Gym**: Workout logs (Home/Gym).
- **Mental**: Mood tracking and journaling.
- **Challenges**: Gamified challenges (30-day streak, etc).
- **Dashboard**: Personal progress visualization.

## Tech Stack

- **Frontend**: React (Vite), CSS (Custom Premium Design), React Router, Axios.
- **Backend**: Node.js, Express, MongoDB (Mongoose), JWT.

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (Local or Atlas URI)

### 1. Backend Setup

1. Navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure Environment:
   - Create a `.env` file (already provided) with `MONGO_URI` and `JWT_SECRET`.
4. Start the Server:
   ```bash
   npm start
   # or
   node server.js
   ```
   Server runs on http://localhost:5000

### 2. Frontend Setup

1. Navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Development Server:
   ```bash
   npm run dev
   ```
   App runs on http://localhost:5173 (or 3000 if configured).

### 3. Usage
- Open the frontend URL.
- Register an account.
- Start leveling up!

## Project Structure
- `/backend`: API and Database logic.
- `/frontend`: React UI.

## Environment Variables (.env example)
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/sololeveling
JWT_SECRET=your_secret_key
NODE_ENV=development
```
