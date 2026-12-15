const Habit = require('../models/Habit');
const User = require('../models/User');
const { checkAndUnlockAchievements } = require('../services/achievementService');
const { calculateAndUpdateRank } = require('../services/rankService');
const { awardXP } = require('../services/progressionService');
const { dealBossDamage } = require('./bossController');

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

        let progressionResult = null;
        let bossResult = null;

        if (action === 'checkin' && habit.type === 'Good') {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            if (habit.lastCompletedDate) {
                const lastDate = new Date(habit.lastCompletedDate);
                lastDate.setHours(0, 0, 0, 0);
                if (lastDate.getTime() === today.getTime()) {
                    return res.status(400).json({ message: 'Habit already checked in today!' });
                }
            }

            habit.currentStreak += 1;
            habit.lastCompletedDate = new Date();
            if (habit.currentStreak > habit.maxStreak) habit.maxStreak = habit.currentStreak;

            const user = await User.findById(req.user._id);
            if (user) {
                user.streaks = user.streaks || {};
                user.streaks.habits = Math.max(user.streaks.habits || 0, habit.currentStreak);
                await user.save();
            }

            progressionResult = await awardXP({
                userId: req.user._id,
                amount: 60,
                statGains: { vitality: 1, luck: 1 },
                source: 'habit_checkin',
                sourceId: habit._id
            });

            bossResult = await dealBossDamage(req.user._id, 150, 'Habit Check-in');
        } else if (action === 'relapse' && habit.type === 'Bad') {
            habit.relapseHistory.push({
                date: new Date(),
                trigger: req.body.trigger || 'Unknown',
                intensity: req.body.intensity || 5
            });
            habit.currentStreak = 0;
            habit.cleanDate = new Date();
        }

        await habit.save();

        res.json({
            ...habit.toObject(),
            message: action === 'checkin' ? '✓ Habit Check-in complete! +60 XP gained.' : '⚠️ Relapse recorded.',
            progression: progressionResult,
            bossDamage: bossResult
        });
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
