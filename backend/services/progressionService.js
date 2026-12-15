const User = require('../models/User');
const RewardClaim = require('../models/RewardClaim');
const { calculateAndUpdateRank } = require('./rankService');
const { checkAndUnlockAchievements } = require('./achievementService');

/**
 * Centralized XP & Progression Engine
 * Enforces server-side idempotency via RewardClaim, validates rewards,
 * handles level ups, stat gains, rank progression, and achievement checks.
 */
async function awardXP({ userId, amount, statGains = {}, source = 'activity', sourceId = null, metadata = {} }) {
    if (!userId || !amount || amount <= 0) {
        throw new Error('Invalid award parameters');
    }

    // Atomic idempotency claim when a specific sourceId is supplied (prevents concurrent duplicate XP)
    const idempotentSources = new Set([
        'daily_quest',
        'dungeon_clear',
        'boss_battle',
        'challenge',
        'achievement',
        'focus_session',
        'recovery_quest',
        'study_session',
        'workout_log',
        'mental_log'
    ]);

    if (sourceId && idempotentSources.has(source)) {
        try {
            await RewardClaim.create({
                user: userId,
                source,
                sourceId: String(sourceId),
                amount: Math.round(amount)
            });
        } catch (err) {
            if (err && err.code === 11000) {
                const existingUser = await User.findById(userId).select('-password');
                return {
                    success: false,
                    duplicate: true,
                    xpAwarded: 0,
                    leveledUp: false,
                    newLevel: existingUser?.level || 1,
                    availablePointsGained: 0,
                    currentExperience: existingUser?.experience || 0,
                    experienceToNextLevel: existingUser?.experienceToNextLevel || 100,
                    user: existingUser
                };
            }
            throw err;
        }
    }

    const user = await User.findById(userId);
    if (!user) {
        throw new Error('User not found');
    }

    // 1. Add XP
    user.experience = (user.experience || 0) + Math.round(amount);

    // 2. Check Level Up
    let leveledUp = false;
    let newLevel = user.level || 1;
    let availablePointsGained = 0;

    while (user.experience >= user.experienceToNextLevel) {
        user.experience -= user.experienceToNextLevel;
        user.level = (user.level || 1) + 1;
        newLevel = user.level;
        leveledUp = true;
        availablePointsGained += 5;
        user.experienceToNextLevel = Math.round(user.level * 100 * 1.5);
    }

    if (leveledUp) {
        user.stats = user.stats || {};
        user.stats.availablePoints = (user.stats.availablePoints || 0) + availablePointsGained;
    }

    // 3. Apply Stat Gains
    if (statGains && typeof statGains === 'object') {
        user.stats = user.stats || {};
        const allowedStats = ['strength', 'agility', 'intelligence', 'vitality', 'perception', 'luck'];

        for (const [stat, gain] of Object.entries(statGains)) {
            if (allowedStats.includes(stat.toLowerCase()) && typeof gain === 'number' && gain > 0) {
                user.stats[stat.toLowerCase()] = (user.stats[stat.toLowerCase()] || 10) + Math.round(gain);
            }
        }
    }

    await user.save();

    // 4. Check Rank Upgrade & Achievements
    const rankResult = await calculateAndUpdateRank(userId);
    const achievementResult = await checkAndUnlockAchievements(userId);

    const updatedUser = await User.findById(userId).select('-password');

    return {
        success: true,
        duplicate: false,
        xpAwarded: Math.round(amount),
        leveledUp,
        newLevel: updatedUser.level,
        availablePointsGained,
        currentExperience: updatedUser.experience,
        experienceToNextLevel: updatedUser.experienceToNextLevel,
        rankResult,
        achievementResult,
        user: updatedUser
    };
}

module.exports = {
    awardXP
};
