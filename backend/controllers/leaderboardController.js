const User = require('../models/User');
const StudySession = require('../models/StudySession');
const Dungeon = require('../models/Dungeon');

// @desc    Get top players by level
// @route   GET /api/leaderboard/level
// @access  Private
const getTopByLevel = async (req, res) => {
    try {
        const topPlayers = await User.find()
            .select('username level rank experience stats.availablePoints')
            .sort({ level: -1, experience: -1 })
            .limit(100);

        res.json(topPlayers);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get top by study hours
// @route   GET /api/leaderboard/study
// @access  Private
const getTopByStudy = async (req, res) => {
    try {
        const studyStats = await StudySession.aggregate([
            {
                $group: {
                    _id: '$user',
                    totalMinutes: { $sum: '$durationMinutes' }
                }
            },
            { $sort: { totalMinutes: -1 } },
            { $limit: 100 }
        ]);

        // Populate user details
        const populated = await User.populate(studyStats, { path: '_id', select: 'username level rank' });

        const leaderboard = populated
            .filter(entry => entry._id && entry._id.username)
            .map(entry => ({
                user: {
                    _id: entry._id._id,
                    username: entry._id.username,
                    level: entry._id.level || 1,
                    rank: entry._id.rank || 'E'
                },
                totalHours: (entry.totalMinutes / 60).toFixed(1)
            }));

        res.json(leaderboard);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get top by dungeons cleared
// @route   GET /api/leaderboard/dungeons
// @access  Private
const getTopByDungeons = async (req, res) => {
    try {
        const dungeonStats = await Dungeon.aggregate([
            { $match: { status: 'Cleared' } },
            { $unwind: '$participants' },
            {
                $group: {
                    _id: '$participants',
                    clearedCount: { $sum: 1 }
                }
            },
            { $sort: { clearedCount: -1 } },
            { $limit: 100 }
        ]);

        const populated = await User.populate(dungeonStats, { path: '_id', select: 'username level rank' });

        const leaderboard = populated
            .filter(entry => entry._id && entry._id.username)
            .map(entry => ({
                user: {
                    _id: entry._id._id,
                    username: entry._id.username,
                    level: entry._id.level || 1,
                    rank: entry._id.rank || 'E'
                },
                dungeonsCleared: entry.clearedCount
            }));

        res.json(leaderboard);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get individual hunter details
// @route   GET /api/leaderboard/hunter/:userId
// @access  Private
const getHunterDetails = async (req, res) => {
    try {
        const hunter = await User.findById(req.params.userId)
            .select('-password')
            .populate('guild', 'name tag');

        if (!hunter) {
            return res.status(404).json({ message: 'Hunter not found' });
        }

        res.json(hunter);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getTopByLevel,
    getTopByStudy,
    getTopByDungeons,
    getHunterDetails
};
