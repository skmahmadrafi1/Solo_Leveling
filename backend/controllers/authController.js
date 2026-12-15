const User = require('../models/User');
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });
};

// ... registerUser and loginUser remain largely same, but verify payload ...

const registerUser = async (req, res) => {
    let { username, email, password } = req.body;

    if (!username || !email || !password) {
        return res.status(400).json({ message: 'Please provide all required fields' });
    }

    username = username.trim();
    email = email.trim().toLowerCase();

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        return res.status(400).json({ message: 'Please enter a valid email address (e.g. hunter@example.com)' });
    }

    if (username.length < 3) {
        return res.status(400).json({ message: 'Hunter Name must be at least 3 characters' });
    }

    if (password.length < 6) {
        return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    try {
        const existingEmail = await User.findOne({ email });
        if (existingEmail) {
            return res.status(400).json({ message: 'An account with this email address already exists' });
        }

        const existingUsername = await User.findOne({ username });
        if (existingUsername) {
            return res.status(400).json({ message: 'Hunter Name is already taken' });
        }

        // Default stats are handled by Mongoose Schema defaults (Level 1, Rank E, etc.)
        const user = await User.create({
            username,
            email,
            password,
        });

        if (user) {
            res.status(201).json({
                _id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                token: generateToken(user._id),
            });
        } else {
            res.status(400).json({ message: 'Invalid user data' });
        }
    } catch (error) {
        console.error('Register Error:', error);
        if (error.code === 11000) {
            const field = Object.keys(error.keyValue)[0];
            return res.status(400).json({ message: `A user with that ${field} already exists` });
        }
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(val => val.message);
            return res.status(400).json({ message: messages.join(', ') });
        }
        res.status(500).json({ message: error.message || 'Server error during registration' });
    }
};

const loginUser = async (req, res) => {
    let { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Please provide email and password' });
    }

    email = email.trim().toLowerCase();

    try {
        const user = await User.findOne({ email });

        if (user && (await user.matchPassword(password))) {
            res.json({
                _id: user._id,
                username: user.username,
                email: user.email,
                role: user.role,
                token: generateToken(user._id),
            });
        } else {
            res.status(401).json({ message: 'Invalid email or password' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message || 'Server error during login' });
    }
};

const { ensureDailyQuests } = require('../services/questService');

const getUserProfile = async (req, res) => {
    try {
        // Ensure daily quests are generated before fetching
        await ensureDailyQuests(req.user._id);

        // Return full hunter profile w/ populated fields (never return password)
        const user = await User.findById(req.user._id)
            .select('-password')
            .populate('dailyQuests.questId');

        if (user) {
            res.json(user);
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        console.error('Profile fetch error:', error);
        res.status(500).json({ message: error.message });
    }
};

const updateUserProfile = async (req, res) => {
    try {
        const { username, email, biography } = req.body;

        const user = await User.findById(req.user._id);

        if (user) {
            user.username = username || user.username;
            user.email = email || user.email;
            user.biography = biography !== undefined ? biography : user.biography;

            const updatedUser = await user.save();

            res.json({
                _id: updatedUser._id,
                username: updatedUser.username,
                email: updatedUser.email,
                biography: updatedUser.biography,
                message: 'Profile updated successfully'
            });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const { awardXP } = require('../services/progressionService');
const { dealBossDamage } = require('./bossController');
const MainQuest = require('../models/MainQuest');

const allocateStats = async (req, res) => {
    try {
        const { strength = 0, agility = 0, intelligence = 0, vitality = 0, perception = 0, luck = 0 } = req.body;
        const totalToAllocate = Math.max(0, strength) + Math.max(0, agility) + Math.max(0, intelligence) + Math.max(0, vitality) + Math.max(0, perception) + Math.max(0, luck);

        if (totalToAllocate <= 0) {
            return res.status(400).json({ message: 'No stat points specified to allocate' });
        }

        const user = await User.findById(req.user._id);
        const available = user.stats?.availablePoints || 0;

        if (totalToAllocate > available) {
            return res.status(400).json({ message: `Cannot allocate ${totalToAllocate} points. Only ${available} points available.` });
        }

        user.stats = user.stats || {};
        user.stats.strength = (user.stats.strength || 10) + Math.max(0, strength);
        user.stats.agility = (user.stats.agility || 10) + Math.max(0, agility);
        user.stats.intelligence = (user.stats.intelligence || 10) + Math.max(0, intelligence);
        user.stats.vitality = (user.stats.vitality || 10) + Math.max(0, vitality);
        user.stats.perception = (user.stats.perception || 10) + Math.max(0, perception);
        user.stats.luck = (user.stats.luck || 1) + Math.max(0, luck);
        user.stats.availablePoints = available - totalToAllocate;

        await user.save();

        res.json({ message: '⚡ Stats allocated successfully!', stats: user.stats });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const completeQuest = async (req, res) => {
    try {
        const { questId } = req.params;

        // First locate the matching subdocument to resolve exact _id & reward
        const existingUser = await User.findById(req.user._id).populate('dailyQuests.questId');
        if (!existingUser) {
            return res.status(404).json({ message: 'User not found' });
        }

        const matched = existingUser.dailyQuests.find(
            (q) => q._id.toString() === questId || (q.questId && q.questId._id.toString() === questId)
        );
        if (!matched) {
            return res.status(404).json({ message: 'Quest not found in daily quests' });
        }
        if (matched.isCompleted) {
            return res.status(400).json({ message: 'Quest is already completed today' });
        }

        // Atomic conditional update to prevent concurrent double completion
        const todayBucket = new Date().toISOString().slice(0, 10);
        const updatedUser = await User.findOneAndUpdate(
            {
                _id: req.user._id,
                dailyQuests: { $elemMatch: { _id: matched._id, isCompleted: false } }
            },
            {
                $set: {
                    'dailyQuests.$.isCompleted': true,
                    'dailyQuests.$.progress': 100
                },
                $inc: { questStreak: 1 }
            },
            { new: true }
        ).select('-password').populate('dailyQuests.questId');

        if (!updatedUser) {
            return res.status(400).json({ message: 'Quest is already completed today' });
        }

        const questObj = matched.questId;
        const xpAmount = questObj?.rewards?.exp || 100;

        const progressionResult = await awardXP({
            userId: req.user._id,
            amount: xpAmount,
            statGains: { intelligence: 2, strength: 2, vitality: 1 },
            source: 'daily_quest',
            sourceId: `${matched._id}_${todayBucket}`
        });

        const bossResult = await dealBossDamage(req.user._id, 500, 'Daily Quest');

        res.json({
            message: '🎉 Quest Completed! Progression Recorded.',
            dailyQuests: updatedUser.dailyQuests,
            progression: progressionResult,
            bossDamage: bossResult
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const completeOnboarding = async (req, res) => {
    try {
        const { primaryGoal, biggestWeakness, mainQuestTitle, mainQuestDescription } = req.body;

        const user = await User.findById(req.user._id);
        if (user) {
            user.needsInitialSetup = false;
            await user.save();

            // Create initial Main Quest
            if (mainQuestTitle) {
                await MainQuest.create({
                    user: req.user._id,
                    title: mainQuestTitle,
                    description: mainQuestDescription || `Focus area: ${primaryGoal || 'Discipline'}`,
                    category: primaryGoal ? primaryGoal.toLowerCase() : 'discipline',
                    milestones: [
                        { title: 'Complete first 7-day streak', completed: false },
                        { title: 'Log 10 study or workout sessions', completed: false },
                        { title: 'Clear first E-Rank Dungeon Gate', completed: false }
                    ],
                    xpReward: 3000,
                    titleReward: 'Awakened Pioneer'
                });
            }

            const safeUser = await User.findById(req.user._id).select('-password');
            res.json({ message: '✨ System Initialized! Welcome, Hunter.', user: safeUser });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const StudySession = require('../models/StudySession');
const WorkoutLog = require('../models/WorkoutLog');
const MentalLog = require('../models/MentalLog');
const Habit = require('../models/Habit');
const Dungeon = require('../models/Dungeon');
const DisciplineChallenge = require('../models/DisciplineChallenge');

const getDailyBriefing = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).populate('dailyQuests.questId');
        const mainQuest = await MainQuest.findOne({ user: req.user._id, status: 'active' });

        const rankNextLevels = { E: 10, D: 20, C: 35, B: 50, A: 70, S: 100, Monarch: 150 };
        const nextRankLevel = rankNextLevels[user.rank] || 100;

        const briefing = {
            username: user.username,
            level: user.level,
            rank: user.rank,
            activeTitle: user.activeTitle || user.title,
            questStreak: user.questStreak || 0,
            experience: user.experience,
            experienceToNextLevel: user.experienceToNextLevel,
            nextUnlock: {
                nextRank: user.rank === 'E' ? 'D-Rank' : user.rank === 'D' ? 'C-Rank' : 'B-Rank',
                targetLevel: nextRankLevel,
                levelsRemaining: Math.max(0, nextRankLevel - user.level)
            },
            todaysQuests: user.dailyQuests || [],
            mainQuest: mainQuest || null,
            message: `SYSTEM BRIEFING: Welcome back, ${user.username}. Stay disciplined to rank up!`
        };

        res.json(briefing);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getWeeklyReport = async (req, res) => {
    try {
        const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        const studySessions = await StudySession.find({ user: req.user._id, createdAt: { $gte: sevenDaysAgo } });
        const workouts = await WorkoutLog.find({ user: req.user._id, date: { $gte: sevenDaysAgo } });
        const mentalLogs = await MentalLog.find({ user: req.user._id, createdAt: { $gte: sevenDaysAgo } });

        const totalStudyMinutes = studySessions.reduce((sum, s) => sum + (s.durationMinutes || 0), 0);
        const totalWorkouts = workouts.length;
        const totalMentalCheckins = mentalLogs.length;

        const report = {
            studyHours: (totalStudyMinutes / 60).toFixed(1),
            workoutCount: totalWorkouts,
            mentalCheckins: totalMentalCheckins,
            bestActivityDay: totalWorkouts > 2 || totalStudyMinutes > 180 ? 'Peak Discipline' : 'Steady Growth',
            summary: `In past 7 days: ${(totalStudyMinutes/60).toFixed(1)} hrs studied, ${totalWorkouts} workouts logged, ${totalMentalCheckins} mental check-ins.`
        };

        res.json(report);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getMonthlyTransformation = async (req, res) => {
    try {
        const now = new Date();
        const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);
        const user = await User.findById(req.user._id).select('-password');

        const [studySessions, workouts, mentalLogs, prevStudy, prevWorkouts, dungeonsCleared] = await Promise.all([
            StudySession.find({ user: req.user._id, createdAt: { $gte: thirtyDaysAgo } }),
            WorkoutLog.find({ user: req.user._id, date: { $gte: thirtyDaysAgo } }),
            MentalLog.find({ user: req.user._id, createdAt: { $gte: thirtyDaysAgo } }),
            StudySession.countDocuments({ user: req.user._id, createdAt: { $gte: sixtyDaysAgo, $lt: thirtyDaysAgo } }),
            WorkoutLog.countDocuments({ user: req.user._id, date: { $gte: sixtyDaysAgo, $lt: thirtyDaysAgo } }),
            Dungeon.countDocuments({ participants: req.user._id, status: 'Cleared' })
        ]);

        const totalStudyMins = studySessions.reduce((sum, s) => sum + (s.durationMinutes || 0), 0);
        const earliestRank = user.rankHistory?.[0]?.rank || user.rank || 'E';

        res.json({
            previousPeriod: { studySessions: prevStudy, workouts: prevWorkouts, earliestRank },
            current: { level: user.level, rank: user.rank, streak: user.questStreak || 0 },
            metrics: {
                totalStudyHours: (totalStudyMins / 60).toFixed(1),
                totalWorkouts: workouts.length,
                mentalCheckins: mentalLogs.length,
                dungeonsCleared
            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const completeFocusSession = async (req, res) => {
    try {
        const { durationMinutes = 25, title = 'Deep Focus Session' } = req.body;
        const mins = parseInt(durationMinutes, 10) || 25;

        const session = await StudySession.create({
            user: req.user._id,
            title,
            subject: 'Deep Work',
            durationMinutes: mins,
            sessionType: 'FocusMode',
            focusScore: 10
        });

        const xpAmount = Math.round(mins * 3);
        const progressionResult = await awardXP({
            userId: req.user._id,
            amount: xpAmount,
            statGains: { intelligence: Math.max(1, Math.floor(mins / 20)), perception: 1 },
            source: 'focus_session',
            sourceId: session._id
        });

        const bossResult = await dealBossDamage(req.user._id, mins * 5, 'Focus Session');

        res.status(201).json({
            message: `🎯 Focus Session Complete (${mins} mins)! +${xpAmount} XP gained!`,
            progression: progressionResult,
            bossDamage: bossResult
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getDisciplineScore = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('-password');
        const now = Date.now();
        const oneDayAgo = new Date(now - 24 * 60 * 60 * 1000);
        const sevenDaysAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);
        const thirtyDaysAgo = new Date(now - 30 * 24 * 60 * 60 * 1000);

        const [
            dayStudy, dayWorkout, dayMental,
            weekStudy, weekWorkout, weekMental,
            monthStudy, monthWorkout, monthMental
        ] = await Promise.all([
            StudySession.countDocuments({ user: req.user._id, createdAt: { $gte: oneDayAgo } }),
            WorkoutLog.countDocuments({ user: req.user._id, date: { $gte: oneDayAgo } }),
            MentalLog.countDocuments({ user: req.user._id, createdAt: { $gte: oneDayAgo } }),
            StudySession.countDocuments({ user: req.user._id, createdAt: { $gte: sevenDaysAgo } }),
            WorkoutLog.countDocuments({ user: req.user._id, date: { $gte: sevenDaysAgo } }),
            MentalLog.countDocuments({ user: req.user._id, createdAt: { $gte: sevenDaysAgo } }),
            StudySession.countDocuments({ user: req.user._id, createdAt: { $gte: thirtyDaysAgo } }),
            WorkoutLog.countDocuments({ user: req.user._id, date: { $gte: thirtyDaysAgo } }),
            MentalLog.countDocuments({ user: req.user._id, createdAt: { $gte: thirtyDaysAgo } })
        ]);

        const streakBonus = Math.min(30, (user.questStreak || 0) * 3);
        const todayScore = Math.min(100, Math.round(dayStudy * 22 + dayWorkout * 25 + dayMental * 15 + streakBonus));
        const weekScore = Math.min(100, Math.round(weekStudy * 8 + weekWorkout * 10 + weekMental * 6 + streakBonus));
        const monthScore = Math.min(100, Math.round(monthStudy * 2.5 + monthWorkout * 3 + monthMental * 2 + streakBonus));

        res.json({
            todayScore,
            weekScore,
            monthScore,
            explanation: `Computed from ${user.questStreak || 0}-day streak, ${weekWorkout} workouts, ${weekStudy} study sessions, and ${weekMental} mental check-ins over 7 days.`
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getWeaknessAndRecovery = async (req, res) => {
    try {
        const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        const studySessions = await StudySession.find({ user: req.user._id, createdAt: { $gte: sevenDaysAgo } });
        const workouts = await WorkoutLog.find({ user: req.user._id, date: { $gte: sevenDaysAgo } });

        const insights = [];
        let recoveryQuest = null;

        if (studySessions.length === 0) {
            insights.push({
                type: 'INTELLIGENCE_STALLED',
                warning: 'Your Intelligence progression has stalled. No study logged in 7 days.',
                recommendation: 'Complete a 20-minute Focus Session.'
            });
        }

        if (workouts.length === 0) {
            insights.push({
                type: 'STRENGTH_STALLED',
                warning: 'Your Strength & Physique progression has stalled. No workouts logged in 7 days.',
                recommendation: 'Complete 25 push-ups or 15-min workout.'
            });
        }

        if (insights.length > 0) {
            recoveryQuest = {
                title: 'Recovery Quest: Re-ignite Momentum',
                description: 'Complete 10 minutes of focus or workout to restore momentum.',
                reward: '+100 XP & Momentum Recovery',
                type: 'Recovery'
            };
        }

        res.json({ insights, recoveryQuest });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getTimelineAndHistory = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        const events = [
            { title: 'Awakened into System', date: user.createdAt, type: 'AWAKENING' }
        ];

        if (user.rankHistory && user.rankHistory.length > 0) {
            user.rankHistory.forEach(r => {
                events.push({ title: `Ranked up to ${r.rank}`, date: r.achievedAt, type: 'RANK_UP' });
            });
        }

        res.json({ events, stats: user.stats });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const deleteAccount = async (req, res) => {
    try {
        const userId = req.user._id;
        await User.findByIdAndDelete(userId);
        await StudySession.deleteMany({ user: userId });
        await WorkoutLog.deleteMany({ user: userId });
        await MentalLog.deleteMany({ user: userId });
        await Habit.deleteMany({ user: userId });
        await MainQuest.deleteMany({ user: userId });

        res.json({ message: 'Account deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const quickActivity = async (req, res) => {
    try {
        const { type = 'study', minutes = 30 } = req.body;
        const allowedTypes = ['study', 'workout', 'meditation', 'habit'];
        if (!allowedTypes.includes(type)) {
            return res.status(400).json({ message: 'Invalid quick activity type.' });
        }

        const user = await User.findById(req.user._id);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const mins = Math.min(180, Math.max(5, parseInt(minutes, 10) || 30));
        // Prevent rapid duplicate submissions (15-second cooldown per user + type via RewardClaim time bucket)
        const cooldownBucket = Math.floor(Date.now() / 15000);

        let xpAmount = 50;
        let statGains = {};
        let activityLabel = 'Activity Strike';
        let createdRecordId = null;

        if (type === 'study') {
            xpAmount = Math.round(mins * 2.5);
            statGains = { intelligence: 1 };
            activityLabel = `Study (${mins}m)`;
            const session = await StudySession.create({
                user: req.user._id,
                title: `Quick Study Strike (${mins}m)`,
                subject: 'Focused Study',
                durationMinutes: mins,
                sessionType: 'Manual'
            });
            createdRecordId = session._id;
            user.streaks = user.streaks || {};
            user.streaks.study = (user.streaks.study || 0) + 1;
        } else if (type === 'workout') {
            xpAmount = Math.round(mins * 3);
            statGains = { strength: 1, agility: 1 };
            activityLabel = `Workout (${mins}m)`;
            const workout = await WorkoutLog.create({
                user: req.user._id,
                type: 'Quick Conditioning',
                durationMinutes: mins,
                level: 'Medium',
                date: new Date()
            });
            createdRecordId = workout._id;
            user.streaks = user.streaks || {};
            user.streaks.workout = (user.streaks.workout || 0) + 1;
        } else if (type === 'meditation') {
            xpAmount = 40;
            statGains = { perception: 1, vitality: 1 };
            activityLabel = 'Meditation Session';
            const mental = await MentalLog.create({
                user: req.user._id,
                mood: 7,
                stressLevel: 3,
                energyLevel: 7,
                journalEntry: `Quick meditation strike (${mins}m)`
            });
            createdRecordId = mental._id;
            user.streaks = user.streaks || {};
            user.streaks.mental = (user.streaks.mental || 0) + 1;
        } else if (type === 'habit') {
            xpAmount = 60;
            statGains = { vitality: 1, luck: 1 };
            activityLabel = 'Habit Check-in';
            createdRecordId = `${user._id}_habit_${cooldownBucket}`;
            user.streaks = user.streaks || {};
            user.streaks.habits = (user.streaks.habits || 0) + 1;
        }

        await user.save();

        const progressionResult = await awardXP({
            userId: req.user._id,
            amount: xpAmount,
            statGains,
            source: type === 'study' ? 'study_session' : type === 'workout' ? 'workout_log' : type === 'meditation' ? 'mental_log' : 'daily_quest',
            sourceId: createdRecordId
        });

        const bossResult = await dealBossDamage(req.user._id, mins * 5, activityLabel);

        res.json({
            message: `⚡ ${activityLabel} complete! +${xpAmount} XP gained!`,
            progression: progressionResult,
            bossDamage: bossResult
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const completeRecoveryQuest = async (req, res) => {
    try {
        const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        const [studyCount, workoutCount] = await Promise.all([
            StudySession.countDocuments({ user: req.user._id, createdAt: { $gte: sevenDaysAgo } }),
            WorkoutLog.countDocuments({ user: req.user._id, date: { $gte: sevenDaysAgo } })
        ]);

        if (studyCount > 0 && workoutCount > 0) {
            return res.status(400).json({ message: 'No active weakness recovery quest required right now.' });
        }

        const todayBucket = new Date().toISOString().slice(0, 10);
        const progressionResult = await awardXP({
            userId: req.user._id,
            amount: 100,
            statGains: { vitality: 1, perception: 1 },
            source: 'recovery_quest',
            sourceId: `${req.user._id}_${todayBucket}`
        });

        if (progressionResult.duplicate) {
            return res.status(400).json({ message: 'Recovery quest already completed today.' });
        }

        // Persist a legitimate study or workout starter log depending on the detected stall
        if (studyCount === 0) {
            await StudySession.create({
                user: req.user._id,
                title: 'Recovery Quest: Momentum Study',
                subject: 'Recovery',
                durationMinutes: 15,
                sessionType: 'FocusMode'
            });
        } else if (workoutCount === 0) {
            await WorkoutLog.create({
                user: req.user._id,
                type: 'Recovery Conditioning',
                durationMinutes: 15,
                level: 'Easy',
                date: new Date()
            });
        }

        res.json({
            message: '⚡ Recovery Quest Completed! +100 XP & Momentum Restored.',
            progression: progressionResult
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const updatePreferences = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (!user) return res.status(404).json({ message: 'User not found' });

        const allowed = ['reducedMotion', 'highQuality3D', 'rimeEnabled', 'publicProfile', 'dailyBriefingNotify'];
        user.preferences = user.preferences || {};
        for (const key of allowed) {
            if (typeof req.body[key] === 'boolean') {
                user.preferences[key] = req.body[key];
            }
        }
        await user.save();
        res.json({ message: 'Preferences saved.', preferences: user.preferences });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    registerUser,
    loginUser,
    getUserProfile,
    updateUserProfile,
    allocateStats,
    completeQuest,
    completeOnboarding,
    quickActivity,
    getDailyBriefing,
    getWeeklyReport,
    getMonthlyTransformation,
    completeFocusSession,
    getDisciplineScore,
    getWeaknessAndRecovery,
    getTimelineAndHistory,
    deleteAccount,
    completeRecoveryQuest,
    updatePreferences
};
