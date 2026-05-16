const { checkAndUnlockAchievements, getUserAchievements } = require('../services/achievementService');
const { calculateAndUpdateRank } = require('../services/rankService');

// @desc Get all achievements with unlock status
// @route GET /api/achievements
// @access Private  
const getAllAchievements = async (req, res) => {
    try {
        const result = await getUserAchievements(req.user._id);

        if (!result.success) {
            return res.status(500).json({ message: result.message });
        }

        res.json(result.achievements);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc Check and unlock achievements for user
// @route POST /api/achievements/check
// @access Private
const checkAchievements = async (req, res) => {
    try {
        // Check achievements
        const achievementResult = await checkAndUnlockAchievements(req.user._id);

        // Also update rank
        const rankResult = await calculateAndUpdateRank(req.user._id);

        res.json({
            message: achievementResult.message,
            newUnlocks: achievementResult.newUnlocks || [],
            rankUpdate: rankResult.message,
            currentRank: rankResult.currentRank
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getAllAchievements,
    checkAchievements
};
