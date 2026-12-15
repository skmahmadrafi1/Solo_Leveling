const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/authController');
const { protect } = require('../middlewares/authMiddleware');

router.post('/register', registerUser);
router.post('/login', loginUser);

router.get('/profile', protect, getUserProfile);
router.put('/profile', protect, updateUserProfile);
router.delete('/account', protect, deleteAccount);

router.post('/allocate-stats', protect, allocateStats);
router.post('/quests/:questId/complete', protect, completeQuest);
router.post('/onboarding', protect, completeOnboarding);
router.post('/quick-activity', protect, quickActivity);

router.get('/daily-briefing', protect, getDailyBriefing);
router.get('/weekly-report', protect, getWeeklyReport);
router.get('/monthly-transformation', protect, getMonthlyTransformation);
router.post('/focus-session', protect, completeFocusSession);
router.get('/discipline-score', protect, getDisciplineScore);
router.get('/weakness-and-recovery', protect, getWeaknessAndRecovery);
router.post('/recovery-quest', protect, completeRecoveryQuest);
router.put('/preferences', protect, updatePreferences);
router.get('/timeline-history', protect, getTimelineAndHistory);

module.exports = router;
