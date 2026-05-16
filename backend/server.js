const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(express.json());
app.use(cors());
app.use(helmet());
app.use(morgan('dev'));

const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const studyPostRoutes = require('./routes/studyPostRoutes');
const workoutRoutes = require('./routes/workoutRoutes');
const mentalRoutes = require('./routes/mentalRoutes');
const challengeRoutes = require('./routes/challengeRoutes');
const studyRoutes = require('./routes/studyRoutes');
const habitRoutes = require('./routes/habitRoutes');
const dungeonRoutes = require('./routes/dungeonRoutes');
const shadowRoutes = require('./routes/shadowRoutes');
const guildRoutes = require('./routes/guildRoutes');
const achievementRoutes = require('./routes/achievementRoutes');
const leaderboardRoutes = require('./routes/leaderboardRoutes');

// Database Connection
connectDB();

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/study-posts', studyPostRoutes);
app.use('/api/workouts', workoutRoutes);
app.use('/api/mental', mentalRoutes);
app.use('/api/challenges', challengeRoutes);
app.use('/api/study', studyRoutes);
app.use('/api/habits', habitRoutes);
app.use('/api/dungeons', dungeonRoutes);
app.use('/api/shadows', shadowRoutes);
app.use('/api/guilds', guildRoutes);
app.use('/api/achievements', achievementRoutes);
app.use('/api/leaderboard', leaderboardRoutes);

app.get('/', (req, res) => {
  res.send('Solo Leveling API is running...');
});

// Global error handler (required for Express v5)
app.use((err, req, res, next) => {
  console.error('Global error:', err.stack || err.message);
  res.status(err.status || 500).json({ message: err.message || 'Internal Server Error' });
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
