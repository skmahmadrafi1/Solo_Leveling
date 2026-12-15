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
const { createRateLimiter } = require('./middlewares/rateLimitMiddleware');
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
const mainQuestRoutes = require('./routes/mainQuestRoutes');
const skillRoutes = require('./routes/skillRoutes');
const bossRoutes = require('./routes/bossRoutes');
const inventoryRoutes = require('./routes/inventoryRoutes');
const contactRoutes = require('./routes/contactRoutes');

// Database Connection
connectDB();

const authLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 200 });
const contactLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 20, message: 'Too many support submissions. Please wait before trying again.' });

// Routes
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/contact', contactLimiter, contactRoutes);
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
app.use('/api/main-quest', mainQuestRoutes);
app.use('/api/skills', skillRoutes);
app.use('/api/boss', bossRoutes);
app.use('/api/inventory', inventoryRoutes);

app.get('/', (req, res) => {
  res.send('Solo Leveling API is running...');
});

// Global error handler (never expose stack traces in production)
app.use((err, req, res, next) => {
  const status = err.status || 500;
  if (process.env.NODE_ENV !== 'production') {
    console.error('Global error:', err.stack || err.message);
  }
  res.status(status).json({
    message: status >= 500 && process.env.NODE_ENV === 'production' ? 'Internal Server Error' : err.message || 'Internal Server Error'
  });
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
