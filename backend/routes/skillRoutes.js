const express = require('express');
const router = express.Router();
const { getSkills, unlockSkill } = require('../controllers/skillController');
const { protect } = require('../middlewares/authMiddleware');

router.use(protect);

router.get('/', getSkills);
router.post('/unlock', unlockSkill);

module.exports = router;
