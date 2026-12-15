const Boss = require('../models/Boss');
const BossContribution = require('../models/BossContribution');
const { awardXP } = require('../services/progressionService');

// @desc    Get active Boss Battle state & user contribution
// @route   GET /api/boss
// @access  Private
const getActiveBoss = async (req, res) => {
    try {
        let boss = await Boss.findOne({ status: 'active' });
        if (!boss) {
            // Auto-spawn default boss if none exists
            boss = await Boss.create({
                name: 'The Procrastination King',
                title: 'Monarch of Distraction',
                description: 'A formidable entity feeding on unfulfilled goals. Complete real-world activities to strike!',
                maxHp: 10000,
                currentHp: 10000,
                rewards: { xp: 2500, title: 'Sloth Slayer', statPoints: 10 }
            });
        }

        const userContribution = await BossContribution.findOne({
            boss: boss._id,
            user: req.user._id
        });

        const topContributors = await BossContribution.find({ boss: boss._id })
            .sort({ totalDamage: -1 })
            .limit(10)
            .populate('user', 'username rank level avatarUrl');

        res.json({
            boss,
            userContribution: userContribution || { totalDamage: 0, attacksCount: 0 },
            topContributors
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Helper function to apply damage to active boss upon real-world activity
async function dealBossDamage(userId, damageAmount, activityType = 'Activity') {
    try {
        let boss = await Boss.findOne({ status: 'active' });
        if (!boss || boss.currentHp <= 0) return null;

        const actualDamage = Math.min(boss.currentHp, Math.round(damageAmount));
        boss.currentHp = Math.max(0, boss.currentHp - actualDamage);

        if (boss.currentHp === 0) {
            boss.status = 'defeated';
            boss.defeatedAt = new Date();
        }
        await boss.save();

        let contrib = await BossContribution.findOne({ boss: boss._id, user: userId });
        if (!contrib) {
            contrib = new BossContribution({ boss: boss._id, user: userId, totalDamage: 0, attacksCount: 0 });
        }
        contrib.totalDamage += actualDamage;
        contrib.attacksCount += 1;
        contrib.lastAttackAt = new Date();
        await contrib.save();

        let reward = null;
        if (boss.status === 'defeated') {
            reward = await awardXP({
                userId,
                amount: boss.rewards.xp || 2500,
                statGains: { strength: 5, intelligence: 5, vitality: 5 },
                source: 'boss_battle',
                sourceId: boss._id
            });
        }

        return { damageDealt: actualDamage, bossHp: boss.currentHp, bossDefeated: boss.status === 'defeated', reward };
    } catch (err) {
        console.error('Deal boss damage error:', err);
        return null;
    }
}

module.exports = {
    getActiveBoss,
    dealBossDamage
};
