const express = require('express');
const router = express.Router();
const {
    getAvailableGates,
    enterDungeon,
    clearDungeon
} = require('../controllers/dungeonController');
const { protect } = require('../middlewares/authMiddleware');

router.get('/gates', protect, getAvailableGates);
router.post('/enter/:id', protect, enterDungeon);
router.post('/clear/:id', protect, clearDungeon);

module.exports = router;
