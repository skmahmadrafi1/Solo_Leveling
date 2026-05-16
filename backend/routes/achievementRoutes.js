const express = require('express');
const router = express.Router();
const { getAllAchievements, checkAchievements } = require('../controllers/achievementController');
const { protect } = require('../middlewares/authMiddleware');

router.get('/', protect, getAllAchievements);
router.post('/check', protect, checkAchievements);

module.exports = router;
