const MentalLog = require('../models/MentalLog');
const User = require('../models/User');
const { checkAndUnlockAchievements } = require('../services/achievementService');
const { calculateAndUpdateRank } = require('../services/rankService');
const { awardXP } = require('../services/progressionService');
const { dealBossDamage } = require('./bossController');

// @desc    Get mental health logs
// @route   GET /api/mental
// @access  Private
const getMentalLogs = async (req, res) => {
    try {
        const logs = await MentalLog.find({ user: req.user._id }).sort({ date: -1 });
        res.json(logs);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create mental health log
// @route   POST /api/mental
// @access  Private
const logMental = async (req, res) => {
    const {
        mood,
        stressLevel,
        energyLevel,
        motivationLevel,
        anxietyLevel,
        confidenceScore,
        journalEntry,
        activities,
        gratitude
    } = req.body;

    try {
        const log = new MentalLog({
            user: req.user._id,
            mood,
            stressLevel,
            energyLevel,
            motivationLevel,
            anxietyLevel,
            confidenceScore,
            journalEntry,
            activities,
            gratitude
        });

        const createdLog = await log.save();

        const user = await User.findById(req.user._id);
        if (user) {
            user.streaks = user.streaks || {};
            user.streaks.mental = (user.streaks.mental || 0) + 1;
            await user.save();
        }

        const xpAmount = 40;
        const progressionResult = await awardXP({
            userId: req.user._id,
            amount: xpAmount,
            statGains: { perception: 1, vitality: 1 },
            source: 'mental_log',
            sourceId: createdLog._id
        });

        const bossResult = await dealBossDamage(req.user._id, 100, 'Mental Check-in');

        res.status(201).json({
            ...createdLog.toObject(),
            message: `🧠 Mental Check-in recorded! +${xpAmount} XP gained.`,
            progression: progressionResult,
            bossDamage: bossResult
        });
    } catch (error) {
        console.error('Mental log error:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete mental health log
// @route   DELETE /api/mental/:id
// @access  Private
const deleteMentalLog = async (req, res) => {
    try {
        const log = await MentalLog.findById(req.params.id);

        if (!log) {
            return res.status(404).json({ message: 'Mental log not found' });
        }

        // Verify ownership
        if (log.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to delete this log' });
        }

        await MentalLog.findByIdAndDelete(req.params.id);

        res.json({ message: 'Mental log deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getMentalLogs, logMental, deleteMentalLog };
