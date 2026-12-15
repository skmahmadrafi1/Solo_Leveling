const DisciplineChallenge = require('../models/DisciplineChallenge');
const Habit = require('../models/Habit');
const User = require('../models/User');
const { checkAndUnlockAchievements } = require('../services/achievementService');
const { calculateAndUpdateRank } = require('../services/rankService');
const { awardXP } = require('../services/progressionService');
const { dealBossDamage } = require('./bossController');

// @desc    Create new discipline challenge
// @route   POST /api/challenges
// @access  Private
const createChallenge = async (req, res) => {
    try {
        const { challengeName, description, duration, startDate, category, strictMode, graceDays, linkedHabits } = req.body;

        // Validate duration
        if (![7, 14, 21, 30, 60, 90].includes(duration)) {
            return res.status(400).json({ message: 'Invalid duration. Must be 7, 14, 21, 30, 60, or 90 days.' });
        }

        // Calculate end date
        const start = new Date(startDate);
        const end = new Date(start);
        end.setDate(end.getDate() + duration - 1);

        // Create challenge with initial discipline points
        const challenge = new DisciplineChallenge({
            user: req.user._id,
            challengeName,
            description,
            duration,
            startDate: start,
            endDate: end,
            category,
            strictMode,
            graceDays: graceDays || 0,
            totalDays: duration,
            linkedHabits: linkedHabits || [],
            disciplinePoints: duration * 2 // 2 points per day commitment
        });

        const createdChallenge = await challenge.save();

        // Update linked habits to reference this challenge
        if (linkedHabits && linkedHabits.length > 0) {
            await Habit.updateMany(
                { _id: { $in: linkedHabits }, user: req.user._id },
                { $addToSet: { linkedChallenges: createdChallenge._id } }
            );
        }

        res.status(201).json(createdChallenge);
    } catch (error) {
        console.error('createChallenge error:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all user challenges
// @route   GET /api/challenges
// @access  Private
const getUserChallenges = async (req, res) => {
    try {
        const { status } = req.query;

        let filter = { user: req.user._id };
        if (status) {
            filter.status = status;
        }

        const challenges = await DisciplineChallenge.find(filter)
            .populate('linkedHabits', 'name type')
            .sort({ startDate: -1 });

        res.json(challenges);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get challenge by ID
// @route   GET /api/challenges/:id
// @access  Private
const getChallengeById = async (req, res) => {
    try {
        const challenge = await DisciplineChallenge.findById(req.params.id)
            .populate('linkedHabits', 'name type currentStreak');

        if (!challenge) {
            return res.status(404).json({ message: 'Challenge not found' });
        }

        // Verify ownership
        if (challenge.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        // Add computed fields
        const challengeData = challenge.toObject();
        challengeData.currentDayNumber = challenge.getCurrentDayNumber();
        challengeData.remainingDays = challenge.getRemainingDays();
        challengeData.progressPercentage = challenge.getProgressPercentage();

        res.json(challengeData);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Daily check-in for challenge
// @route   POST /api/challenges/:id/check-in
// @access  Private
const dailyCheckIn = async (req, res) => {
    try {
        const challenge = await DisciplineChallenge.findById(req.params.id);

        if (!challenge) {
            return res.status(404).json({ message: 'Challenge not found' });
        }

        if (challenge.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        if (challenge.status !== 'active') {
            return res.status(400).json({ message: 'Challenge is not active' });
        }

        // Get today's date (normalized to start of day)
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Find today's check-in
        const todayCheckIn = challenge.checkIns.find(checkIn => {
            const checkInDate = new Date(checkIn.date);
            checkInDate.setHours(0, 0, 0, 0);
            return checkInDate.getTime() === today.getTime();
        });

        if (!todayCheckIn) {
            return res.status(400).json({ message: 'No check-in available for today' });
        }

        if (todayCheckIn.status === 'completed') {
            return res.status(400).json({ message: 'Already checked in today' });
        }

        // Mark as completed
        todayCheckIn.status = 'completed';
        todayCheckIn.checkedInAt = new Date();
        todayCheckIn.note = req.body.note || '';

        // Update counters
        challenge.completedDays += 1;

        // Update streak
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        const yesterdayCheckIn = challenge.checkIns.find(checkIn => {
            const checkInDate = new Date(checkIn.date);
            checkInDate.setHours(0, 0, 0, 0);
            return checkInDate.getTime() === yesterday.getTime();
        });

        if (yesterdayCheckIn && yesterdayCheckIn.status === 'completed') {
            challenge.currentStreak += 1;
        } else if (challenge.currentStreak === 0) {
            challenge.currentStreak = 1;
        } else {
            challenge.currentStreak = 1;
        }

        if (challenge.currentStreak > challenge.longestStreak) {
            challenge.longestStreak = challenge.currentStreak;
        }

        // Award discipline points
        challenge.disciplinePoints += 10;

        // Check if challenge completed
        if (challenge.completedDays === challenge.totalDays) {
            challenge.status = 'completed';
            challenge.completedAt = new Date();
            challenge.disciplinePoints += challenge.duration * 5; // Bonus for completion
        }

        await challenge.save();

        const xpAmount = challenge.status === 'completed' ? 1000 : 150;
        const progressionResult = await awardXP({
            userId: req.user._id,
            amount: xpAmount,
            statGains: { strength: 2, intelligence: 2, vitality: 2 },
            source: 'challenge_checkin',
            sourceId: challenge._id
        });

        const bossResult = await dealBossDamage(req.user._id, 300, 'Challenge Check-in');

        res.json({
            message: challenge.status === 'completed' ? '🎉 Challenge Completed! Massive XP awarded!' : 'Check-in successful! +150 XP',
            challenge,
            currentStreak: challenge.currentStreak,
            completedDays: challenge.completedDays,
            progressPercentage: challenge.getProgressPercentage(),
            progression: progressionResult,
            bossDamage: bossResult
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Mark day as missed
// @route   POST /api/challenges/:id/miss-day
// @access  Private
const markDayMissed = async (req, res) => {
    try {
        const challenge = await DisciplineChallenge.findById(req.params.id);

        if (!challenge) {
            return res.status(404).json({ message: 'Challenge not found' });
        }

        if (challenge.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const todayCheckIn = challenge.checkIns.find(checkIn => {
            const checkInDate = new Date(checkIn.date);
            checkInDate.setHours(0, 0, 0, 0);
            return checkInDate.getTime() === today.getTime();
        });

        if (!todayCheckIn) {
            return res.status(400).json({ message: 'No check-in available for today' });
        }

        todayCheckIn.status = 'missed';
        challenge.missedDays += 1;

        // Strict mode resets streak
        if (challenge.strictMode) {
            challenge.currentStreak = 0;
        }

        // Check if failed (exceeded grace days)
        if (challenge.missedDays > challenge.graceDays) {
            challenge.status = 'failed';
            challenge.failedAt = new Date();
            challenge.failureReason = 'Exceeded allowed missed days';
        }

        // Deduct discipline points
        challenge.disciplinePoints -= 5;

        await challenge.save();

        res.json({
            message: 'Day marked as missed',
            challenge,
            status: challenge.status
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get challenge statistics
// @route   GET /api/challenges/stats
// @access  Private
const getChallengeStats = async (req, res) => {
    try {
        const challenges = await DisciplineChallenge.find({ user: req.user._id });

        const stats = {
            totalChallenges: challenges.length,
            activeChallenges: challenges.filter(c => c.status === 'active').length,
            completedChallenges: challenges.filter(c => c.status === 'completed').length,
            failedChallenges: challenges.filter(c => c.status === 'failed').length,
            abandonedChallenges: challenges.filter(c => c.status === 'abandoned').length,
            totalDisciplinePoints: challenges.reduce((sum, c) => sum + c.disciplinePoints, 0),
            longestStreak: Math.max(...challenges.map(c => c.longestStreak), 0),
            successRate: challenges.length > 0
                ? Math.round((challenges.filter(c => c.status === 'completed').length / challenges.length) * 100)
                : 0,
            byDuration: {
                '7days': challenges.filter(c => c.duration === 7),
                '14days': challenges.filter(c => c.duration === 14),
                '21days': challenges.filter(c => c.duration === 21),
                '30days': challenges.filter(c => c.duration === 30),
                '60days': challenges.filter(c => c.duration === 60),
                '90days': challenges.filter(c => c.duration === 90)
            }
        };

        res.json(stats);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get challenge history
// @route   GET /api/challenges/history
// @access  Private
const getChallengeHistory = async (req, res) => {
    try {
        const challenges = await DisciplineChallenge.find({
            user: req.user._id,
            status: { $in: ['completed', 'failed', 'abandoned'] }
        })
            .sort({ endDate: -1 })
            .select('challengeName duration status startDate endDate completedDays disciplinePoints');

        res.json(challenges);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Abandon challenge
// @route   POST /api/challenges/:id/abandon
// @access  Private
const abandonChallenge = async (req, res) => {
    try {
        const challenge = await DisciplineChallenge.findById(req.params.id);

        if (!challenge) {
            return res.status(404).json({ message: 'Challenge not found' });
        }

        if (challenge.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        if (challenge.status !== 'active') {
            return res.status(400).json({ message: 'Challenge is not active' });
        }

        challenge.status = 'abandoned';
        challenge.disciplinePoints -= 20; // Penalty for abandoning

        await challenge.save();

        res.json({ message: 'Challenge abandoned', challenge });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createChallenge,
    getUserChallenges,
    getChallengeById,
    dailyCheckIn,
    markDayMissed,
    getChallengeStats,
    getChallengeHistory,
    abandonChallenge
};
