const express = require('express');
const router = express.Router();
const {
    createChallenge,
    getUserChallenges,
    getChallengeById,
    dailyCheckIn,
    markDayMissed,
    getChallengeStats,
    getChallengeHistory,
    abandonChallenge
} = require('../controllers/challengeController');
const { protect } = require('../middlewares/authMiddleware');

// Challenge CRUD
router.route('/').get(protect, getUserChallenges).post(protect, createChallenge);
router.route('/stats').get(protect, getChallengeStats);
router.route('/history').get(protect, getChallengeHistory);
router.route('/:id').get(protect, getChallengeById);

// Challenge actions
router.route('/:id/check-in').post(protect, dailyCheckIn);
router.route('/:id/miss-day').post(protect, markDayMissed);
router.route('/:id/abandon').post(protect, abandonChallenge);

module.exports = router;
