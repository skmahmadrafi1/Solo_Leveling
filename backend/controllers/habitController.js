const Habit = require('../models/Habit');
const User = require('../models/User');
const { checkAndUnlockAchievements } = require('../services/achievementService');
const { calculateAndUpdateRank } = require('../services/rankService');

// @desc    Get all active habits
// @route   GET /api/habits
// @access  Private
const getHabits = async (req, res) => {
    try {
        const habits = await Habit.find({ user: req.user._id, isActive: true });
        res.json(habits);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a new habit
// @route   POST /api/habits
// @access  Private
const createHabit = async (req, res) => {
    const { name, type, difficulty, isRelapseTracker } = req.body;
    try {
        const habit = await Habit.create({
            user: req.user._id,
            name,
            type,
            difficulty,
            isRelapseTracker,
            cleanDate: isRelapseTracker ? new Date() : null
        });
        res.status(201).json(habit);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Check-in (Good habit) or Relapse (Bad habit)
// @route   POST /api/habits/:id/action
// @access  Private
const updateHabit = async (req, res) => {
    const { action } = req.body; // 'checkin' or 'relapse'

    try {
        const habit = await Habit.findById(req.params.id);
        if (!habit) return res.status(404).json({ message: 'Habit not found' });

        if (habit.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        if (action === 'checkin' && habit.type === 'Good') {
            // Logic for good habit streak
            // Simplified: Just increment for now. Real world needs date checking (yesterday vs today)
            habit.currentStreak += 1;
            habit.lastCompletedDate = new Date();
            if (habit.currentStreak > habit.maxStreak) habit.maxStreak = habit.currentStreak;
        } else if (action === 'relapse' && habit.type === 'Bad') {
            // Logic for relapse
            habit.relapseHistory.push({
                date: new Date(),
                trigger: req.body.trigger || 'Unknown',
                intensity: req.body.intensity || 5
            });
            habit.currentStreak = 0; // Reset streak
            habit.cleanDate = new Date(); // Reset clean date
        }

        await habit.save();

        // Update user streak if applicable
        if (action === 'checkin' && habit.type === 'Good') {
            const user = await User.findById(req.user._id);
            user.streaks.habits = Math.max(user.streaks.habits || 0, habit.currentStreak);
            await user.save();
        }

        // Check for achievement unlocks and rank updates (async, don't block response)
        checkAndUnlockAchievements(req.user._id).catch(err => console.error('Achievement check error:', err));
        calculateAndUpdateRank(req.user._id).catch(err => console.error('Rank update error:', err));

        res.json(habit);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a habit
// @route   DELETE /api/habits/:id
// @access  Private
const deleteHabit = async (req, res) => {
    try {
        const habit = await Habit.findById(req.params.id);

        if (!habit) {
            return res.status(404).json({ message: 'Habit not found' });
        }

        // Verify ownership
        if (habit.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to delete this habit' });
        }

        // Soft delete - mark as inactive instead of removing
        habit.isActive = false;
        await habit.save();

        res.json({ message: 'Habit deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getHabits, createHabit, updateHabit, deleteHabit };
