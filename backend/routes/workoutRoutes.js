const express = require('express');
const router = express.Router();
const { getWorkouts, logWorkout } = require('../controllers/workoutController');
const { protect } = require('../middlewares/authMiddleware');

router.route('/').get(protect, getWorkouts).post(protect, logWorkout);

module.exports = router;
