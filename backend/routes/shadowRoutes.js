const express = require('express');
const router = express.Router();
const {
    getShadows,
    extractShadow,
    renameShadow,
    dismissShadow,
    toggleSummon
} = require('../controllers/shadowController');
const { protect } = require('../middlewares/authMiddleware');

router.get('/', protect, getShadows);
router.post('/extract/:dungeonId', protect, extractShadow);
router.patch('/:id/name', protect, renameShadow);
router.patch('/:id/summon', protect, toggleSummon);
router.delete('/:id', protect, dismissShadow);

module.exports = router;
