const MentalLog = require('../models/MentalLog');
const User = require('../models/User');
const { checkAndUnlockAchievements } = require('../services/achievementService');
const { calculateAndUpdateRank } = require('../services/rankService');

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

        // Check for achievement unlocks and rank updates (async, don't block response)
        checkAndUnlockAchievements(req.user._id).catch(err => console.error('Achievement check error:', err));
        calculateAndUpdateRank(req.user._id).catch(err => console.error('Rank update error:', err));

        res.status(201).json(createdLog);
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
