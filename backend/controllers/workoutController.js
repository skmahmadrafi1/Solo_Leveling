const WorkoutLog = require('../models/WorkoutLog');
const User = require('../models/User');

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
    const { type, level, durationMinutes, exercises, notes, waterIntakeLitres, sleepHours } = req.body;

    try {
        const workout = new WorkoutLog({
            user: req.user._id,
            type,
            level,
            durationMinutes,
            exercises,
            notes,
            waterIntakeLitres,
            sleepHours
        });

        const createdWorkout = await workout.save();

        // Update User Streaks (Logic can be more complex, simpler here)
        const user = await User.findById(req.user._id);
        user.streaks.fitness += 1; // Simplified streak logic
        user.xp += 50; // Add XP
        await user.save();

        res.status(201).json(createdWorkout);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getWorkouts, logWorkout };
