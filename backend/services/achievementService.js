const Achievement = require('../models/Achievement');
const UserAchievement = require('../models/UserAchievement');
const User = require('../models/User');
const StudySession = require('../models/StudySession');
const MentalLog = require('../models/MentalLog');
const Habit = require('../models/Habit');
const DisciplineChallenge = require('../models/DisciplineChallenge');
const WorkoutLog = require('../models/WorkoutLog');

/**
 * Check and unlock achievements for a user
 * This should be called after major user actions
 */
const checkAndUnlockAchievements = async (userId) => {
    try {
        const user = await User.findById(userId);
        if (!user) {
            return { success: false, message: 'User not found' };
        }

        // Get all achievements and user's current achievements
        const allAchievements = await Achievement.find();
        const userAchievements = await UserAchievement.find({ user: userId });
        const unlockedAchievementIds = userAchievements.map(ua => ua.achievement.toString());

        const newUnlocks = [];

        // Check each achievement
        for (const achievement of allAchievements) {
            // Skip if already unlocked
            if (unlockedAchievementIds.includes(achievement._id.toString())) {
                continue;
            }

            const shouldUnlock = await checkAchievementCondition(
                userId,
                user,
                achievement.condition
            );

            if (shouldUnlock) {
                try {
                    // Create achievement unlock (unique index prevents duplicates)
                    const userAchievement = await UserAchievement.create({
                        user: userId,
                        achievement: achievement._id
                    });

                    // Apply rewards
                    await applyAchievementRewards(user, achievement);

                    newUnlocks.push({
                        achievement: achievement,
                        unlockedAt: userAchievement.unlockedAt
                    });
                } catch (error) {
                    // Ignore duplicate key errors (already unlocked)
                    if (error.code !== 11000) {
                        console.error('Error unlocking achievement:', error);
                    }
                }
            }
        }

        return {
            success: true,
            newUnlocks,
            message: newUnlocks.length > 0
                ? `Unlocked ${newUnlocks.length} achievement(s)!`
                : 'No new achievements'
        };

    } catch (error) {
        console.error('Error checking achievements:', error);
        return { success: false, message: error.message };
    }
};

/**
 * Check if achievement condition is met
 */
async function checkAchievementCondition(userId, user, condition) {
    switch (condition.type) {
        case 'level':
            return user.level >= condition.target;

        case 'study_hours': {
            const sessions = await StudySession.find({ user: userId });
            const totalHours = sessions.reduce((sum, s) => sum + (s.durationMinutes || 0), 0) / 60;
            return totalHours >= condition.target;
        }

        case 'study_complete': {
            const completedSessions = await StudySession.find({
                user: userId,
                completed: true
            });
            return completedSessions.length >= condition.target;
        }

        case 'mental_streak': {
            return user.streaks.mental >= condition.target;
        }

        case 'mental_checkins': {
            const mentalLogs = await MentalLog.find({ user: userId });
            return mentalLogs.length >= condition.target;
        }

        case 'habit_streak': {
            return user.streaks.habits >= condition.target;
        }

        case 'habit_challenge': {
            // Check for 21, 30, or 90 day habit completion
            const habits = await Habit.find({
                user: userId,
                currentStreak: { $gte: condition.target }
            });
            return habits.length > 0;
        }

        case 'workout_count': {
            const workouts = await WorkoutLog.find({ user: userId });
            return workouts.length >= condition.target;
        }

        case 'fitness_challenge': {
            const workouts = await WorkoutLog.find({ user: userId });
            // Check for consistent workout completion (e.g., 7/10/30 days)
            return workouts.length >= condition.target;
        }

        case 'discipline_challenge': {
            const challenges = await DisciplineChallenge.find({
                participants: userId,
                status: 'Completed'
            });
            return challenges.length >= condition.target;
        }

        default:
            return false;
    }
}

/**
 * Apply achievement rewards to user
 */
async function applyAchievementRewards(user, achievement) {
    if (!achievement.rewards) return;

    if (achievement.rewards.title) {
        if (!user.titlesUnlocked.includes(achievement.rewards.title)) {
            user.titlesUnlocked.push(achievement.rewards.title);
        }
    }

    if (achievement.rewards.statPoints) {
        user.stats.availablePoints += achievement.rewards.statPoints;
    }

    await user.save();
}

/**
 * Get all achievements with unlock status for a user
 */
const getUserAchievements = async (userId) => {
    try {
        const allAchievements = await Achievement.find();
        const userAchievements = await UserAchievement.find({ user: userId })
            .populate('achievement');

        const unlockedIds = userAchievements.map(ua => ua.achievement._id.toString());

        const achievementsWithStatus = allAchievements.map(ach => {
            const userAch = userAchievements.find(
                ua => ua.achievement._id.toString() === ach._id.toString()
            );

            return {
                ...ach.toObject(),
                unlocked: unlockedIds.includes(ach._id.toString()),
                unlockedAt: userAch ? userAch.unlockedAt : null
            };
        });

        return {
            success: true,
            achievements: achievementsWithStatus
        };
    } catch (error) {
        console.error('Error fetching achievements:', error);
        return { success: false, message: error.message };
    }
};

module.exports = {
    checkAndUnlockAchievements,
    getUserAchievements
};
