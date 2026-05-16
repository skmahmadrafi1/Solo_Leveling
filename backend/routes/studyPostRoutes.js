const express = require('express');
const router = express.Router();
const { getStudyPosts, createStudyPost, addComment } = require('../controllers/studyPostController');
const { protect } = require('../middlewares/authMiddleware');

router.route('/').get(protect, getStudyPosts).post(protect, createStudyPost);
router.route('/:id/comment').post(protect, addComment);

module.exports = router;
