const express = require('express');
const router = express.Router();
const { createSession, getSessions, deleteSession, getStudyStats } = require('../controllers/studyController');
const { protect } = require('../middlewares/authMiddleware');

// Study session CRUD
router.route('/sessions')
    .get(protect, getSessions)
    .post(protect, createSession);

router.route('/sessions/:id')
    .delete(protect, deleteSession);

// Stats endpoint
router.get('/stats', protect, getStudyStats);

module.exports = router;
