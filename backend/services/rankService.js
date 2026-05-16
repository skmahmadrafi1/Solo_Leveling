const User = require('../models/User');
const StudySession = require('../models/StudySession');
const MentalLog = require('../models/MentalLog');
const WorkoutLog = require('../models/WorkoutLog');
const DisciplineChallenge = require('../models/DisciplineChallenge');

/**
 * Calculate and update user's rank based on discipline and consistency metrics
 * Uses original Solo Leveling rank system: E -> D -> C -> B -> A -> S -> Monarch -> National Level
 */
async function calculateAndUpdateRank(userId) {
    try {
        const user = await User.findById(userId);
        if (!user) {
            return { success: false, message: 'User not found' };
        }

        // Gather activity data (last 30 days for consistency metrics)
        const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

        const studySessions = await StudySession.find({
            user: userId,
            date: { $gte: thirtyDaysAgo }
        });

        const mentalLogs = await MentalLog.find({ user: userId });

        const workouts = await WorkoutLog.find({
            user: userId,
            date: { $gte: thirtyDaysAgo }
        });

        const challenges = await DisciplineChallenge.find({
            user: userId,
            status: 'completed'
        });

        // Calculate metrics
        const metrics = {
            studyConsistency: calculateStudyConsistency(studySessions),
            fitnessCompletion: calculateFitnessCompletion(workouts),
            habitStreaks: user.streaks.habits || 0,
            mentalCheckins: mentalLogs.length,
            challengeCompletion: challenges.length,
            totalActivityDays: calculateTotalActivityDays(studySessions, mentalLogs, workouts)
        };

        // Determine new rank based on metrics
        const newRank = determineRank(metrics);
        const currentRank = user.rank;

        // Only upgrade rank, never downgrade
        if (shouldUpgradeRank(currentRank, newRank)) {
            user.rank = newRank;
            user.rankHistory.push({
                rank: newRank,
                achievedAt: new Date()
            });
            await user.save();

            return {
                success: true,
                message: `Rank upgraded to ${newRank}!`,
                oldRank: currentRank,
                newRank
            };
        }

        return {
            success: true,
            message: 'No rank change',
            currentRank
        };

    } catch (error) {
        console.error('Rank calculation error:', error);
        return { success: false, message: error.message };
    }
}

/**
 * Calculate study consistency (number of unique days with study sessions in last 30 days)
 */
function calculateStudyConsistency(studySessions) {
    const uniqueDays = new Set(
        studySessions.map(session => session.date.toISOString().split('T')[0])
    );
    return uniqueDays.size;
}

/**
 * Calculate fitness completion (number of workouts in last 30 days)
 */
function calculateFitnessCompletion(workouts) {
    return workouts.length;
}

/**
 * Calculate total unique activity days across all modules
 */
function calculateTotalActivityDays(studySessions, mentalLogs, workouts) {
    const allDates = new Set();

    studySessions.forEach(s => allDates.add(s.date.toISOString().split('T')[0]));
    mentalLogs.forEach(m => allDates.add(m.createdAt.toISOString().split('T')[0]));
    workouts.forEach(w => allDates.add(w.date.toISOString().split('T')[0]));

    return allDates.size;
}

/**
 * Determine rank based on metrics using Solo Leveling ranks
 * E -> D -> C -> B -> A -> S -> Monarch -> National Level
 */
function determineRank(metrics) {
    const {
        studyConsistency,
        fitnessCompletion,
        habitStreaks,
        mentalCheckins,
        challengeCompletion,
        totalActivityDays
    } = metrics;

    // National Level - Ultimate mastery
    if (totalActivityDays >= 100 && challengeCompletion >= 10 && habitStreaks >= 90) {
        return 'National Level';
    }

    // Monarch - Exceptional discipline
    if (totalActivityDays >= 70 && challengeCompletion >= 5 && habitStreaks >= 60) {
        return 'Monarch';
    }

    // S-Rank - Elite performer
    if (studyConsistency >= 25 && fitnessCompletion >= 20 && habitStreaks >= 30) {
        return 'S';
    }

    // A-Rank - Advanced discipline
    if (studyConsistency >= 20 && fitnessCompletion >= 15 && habitStreaks >= 21) {
        return 'A';
    }

    // B-Rank - Strong habits
    if (studyConsistency >= 15 && fitnessCompletion >= 10 && habitStreaks >= 14) {
        return 'B';
    }

    // C-Rank - Building consistency
    if (studyConsistency >= 10 && fitnessCompletion >= 5 && habitStreaks >= 7) {
        return 'C';
    }

    // D-Rank - Getting started
    if (studyConsistency >= 5 || fitnessCompletion >= 3 || habitStreaks >= 3) {
        return 'D';
    }

    // E-Rank - Beginner
    return 'E';
}

/**
 * Check if rank should be upgraded (never downgrade)
 */
function shouldUpgradeRank(currentRank, newRank) {
    const rankOrder = ['E', 'D', 'C', 'B', 'A', 'S', 'Monarch', 'National Level'];
    const currentIndex = rankOrder.indexOf(currentRank);
    const newIndex = rankOrder.indexOf(newRank);

    return newIndex > currentIndex;
}

module.exports = {
    calculateAndUpdateRank
};
