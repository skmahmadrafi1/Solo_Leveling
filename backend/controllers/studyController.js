const StudySession = require('../models/StudySession');
const User = require('../models/User');
const { checkAndUnlockAchievements } = require('../services/achievementService');
const { calculateAndUpdateRank } = require('../services/rankService');

// @desc    Create a new study session
// @route   POST /api/study/sessions
// @access  Private
const createSession = async (req, res) => {
    const { title, subject, topic, durationMinutes, notes, focusScore } = req.body;

    try {
        // Validation
        if (!title || !subject || !durationMinutes) {
            return res.status(400).json({ message: 'Title, subject, and duration are required' });
        }

        // Create session with user-provided duration
        const session = await StudySession.create({
            user: req.user._id,
            title,
            subject,
            topic: topic || '',
            startTime: new Date(), // Current time as start
            endTime: new Date(), // Same as start for manual entry
            durationMinutes: parseInt(durationMinutes),
            sessionType: 'Manual',
            focusScore: focusScore || 5,
            notes: notes || ''
        });

        // Check for achievement unlocks and rank updates (async, don't block response)
        checkAndUnlockAchievements(req.user._id).catch(err => console.error('Achievement check error:', err));
        calculateAndUpdateRank(req.user._id).catch(err => console.error('Rank update error:', err));

        res.status(201).json(session);
    } catch (error) {
        console.error('Study session error:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all study sessions for logged-in user
// @route   GET /api/study/sessions
// @access  Private
const getSessions = async (req, res) => {
    try {
        const sessions = await StudySession.find({ user: req.user._id })
            .sort({ createdAt: -1 }); // Most recent first

        res.json(sessions);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a study session
// @route   DELETE /api/study/sessions/:id
// @access  Private
const deleteSession = async (req, res) => {
    try {
        const session = await StudySession.findById(req.params.id);

        if (!session) {
            return res.status(404).json({ message: 'Session not found' });
        }

        // Verify ownership
        if (session.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to delete this session' });
        }

        await StudySession.findByIdAndDelete(req.params.id);

        res.json({ message: 'Session deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get study stats (heatmaps, totals)
// @route   GET /api/study/stats
// @access  Private
const getStudyStats = async (req, res) => {
    try {
        const sessions = await StudySession.find({ user: req.user._id }).sort({ createdAt: -1 });

        // Aggregation for totals
        let totalMinutes = 0;
        const subjectDistribution = {};

        sessions.forEach(session => {
            totalMinutes += session.durationMinutes;
            if (session.subject) {
                subjectDistribution[session.subject] = (subjectDistribution[session.subject] || 0) + session.durationMinutes;
            }
        });

        res.json({
            totalMinutes,
            subjectDistribution,
            recentSessions: sessions.slice(0, 5)
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { createSession, getSessions, deleteSession, getStudyStats };
