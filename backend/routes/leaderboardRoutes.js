const express = require('express');
const router = express.Router();
const { getTopByLevel, getTopByStudy, getTopByDungeons, getHunterDetails } = require('../controllers/leaderboardController');
const { protect } = require('../middlewares/authMiddleware');

router.get('/level', protect, getTopByLevel);
router.get('/study', protect, getTopByStudy);
router.get('/dungeons', protect, getTopByDungeons);
router.get('/hunter/:userId', protect, getHunterDetails);

module.exports = router;
