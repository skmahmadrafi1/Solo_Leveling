const WorkoutLog = require('../models/WorkoutLog');
const User = require('../models/User');
const { awardXP } = require('../services/progressionService');
const { dealBossDamage } = require('./bossController');

// @desc    Get user workout logs
// @route   GET /api/workouts
// @access  Private
const getWorkouts = async (req, res) => {
    try {
        const workouts = await WorkoutLog.find({ user: req.user._id }).sort({ date: -1 });
        res.json(workouts);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Log a workout
// @route   POST /api/workouts
// @access  Private
const logWorkout = async (req, res) => {
    const { type = 'General Training', level = 'Medium', durationMinutes = 30, exercises = [], notes = '', waterIntakeLitres = 0, sleepHours = 8 } = req.body;

    try {
        const workout = new WorkoutLog({
            user: req.user._id,
            type,
            level,
            durationMinutes: parseInt(durationMinutes, 10) || 30,
            exercises,
            notes,
            waterIntakeLitres,
            sleepHours
        });

        const createdWorkout = await workout.save();

        const user = await User.findById(req.user._id);
        if (user) {
            user.streaks = user.streaks || {};
            user.streaks.workout = (user.streaks.workout || 0) + 1;
            await user.save();
        }

        const mins = parseInt(durationMinutes, 10) || 30;
        const xpAmount = Math.round(mins * 3);
        const progressionResult = await awardXP({
            userId: req.user._id,
            amount: xpAmount,
            statGains: { strength: Math.max(1, Math.floor(mins / 15)), agility: 1 },
            source: 'workout_log',
            sourceId: createdWorkout._id
        });

        const bossResult = await dealBossDamage(req.user._id, mins * 6, 'Workout');

        res.status(201).json({
            ...createdWorkout.toObject(),
            message: `🏋️ Workout logged! +${xpAmount} XP gained.`,
            progression: progressionResult,
            bossDamage: bossResult
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getWorkouts, logWorkout };
