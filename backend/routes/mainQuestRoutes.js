const express = require('express');
const router = express.Router();
const { getMainQuest, setMainQuest, toggleMilestone } = require('../controllers/mainQuestController');
const { protect } = require('../middlewares/authMiddleware');

router.use(protect);

router.get('/', getMainQuest);
router.post('/', setMainQuest);
router.put('/milestones/:index', toggleMilestone);

module.exports = router;
