const MainQuest = require('../models/MainQuest');
const { awardXP } = require('../services/progressionService');

// @desc    Get current user's active Main Quest
// @route   GET /api/main-quest
// @access  Private
const getMainQuest = async (req, res) => {
    try {
        const mainQuest = await MainQuest.findOne({ user: req.user._id, status: 'active' });
        res.json(mainQuest || null);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create or update active Main Quest
// @route   POST /api/main-quest
// @access  Private
const setMainQuest = async (req, res) => {
    try {
        const { title, description, category, milestones, targetDate, xpReward, titleReward } = req.body;

        if (!title || !milestones || !Array.isArray(milestones) || milestones.length === 0) {
            return res.status(400).json({ message: 'Please provide a title and at least one milestone' });
        }

        // Deactivate previous active main quest
        await MainQuest.updateMany({ user: req.user._id, status: 'active' }, { status: 'failed' });

        const formattedMilestones = milestones.map(m => typeof m === 'string' ? { title: m, completed: false } : m);

        const mainQuest = await MainQuest.create({
            user: req.user._id,
            title,
            description: description || '',
            category: category || 'custom',
            milestones: formattedMilestones,
            targetDate: targetDate || null,
            xpReward: xpReward || 5000,
            titleReward: titleReward || 'The Awakened'
        });

        res.status(201).json(mainQuest);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Toggle milestone completion
// @route   PUT /api/main-quest/milestones/:index
// @access  Private
const toggleMilestone = async (req, res) => {
    try {
        const { index } = req.params;
        const mainQuest = await MainQuest.findOne({ user: req.user._id, status: 'active' });

        if (!mainQuest) {
            return res.status(404).json({ message: 'No active Main Quest found' });
        }

        const milestoneIndex = parseInt(index, 10);
        if (isNaN(milestoneIndex) || milestoneIndex < 0 || milestoneIndex >= mainQuest.milestones.length) {
            return res.status(400).json({ message: 'Invalid milestone index' });
        }

        const isNowCompleted = !mainQuest.milestones[milestoneIndex].completed;
        mainQuest.milestones[milestoneIndex].completed = isNowCompleted;
        mainQuest.milestones[milestoneIndex].completedAt = isNowCompleted ? new Date() : null;

        await mainQuest.save();

        let rewardResult = null;
        // If 100% completed & reward not claimed yet, award Main Quest XP & Title!
        if (mainQuest.status === 'completed' && !mainQuest.isRewardClaimed) {
            mainQuest.isRewardClaimed = true;
            await mainQuest.save();

            rewardResult = await awardXP({
                userId: req.user._id,
                amount: mainQuest.xpReward || 5000,
                statGains: { intelligence: 10, strength: 10, vitality: 10 },
                source: 'main_quest',
                sourceId: mainQuest._id
            });
        }

        res.json({ mainQuest, rewardResult });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getMainQuest,
    setMainQuest,
    toggleMilestone
};
