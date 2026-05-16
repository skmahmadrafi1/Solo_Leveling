const express = require('express');
const router = express.Router();
const { getHabits, createHabit, updateHabit, deleteHabit } = require('../controllers/habitController');
const { protect } = require('../middlewares/authMiddleware');

router.route('/').get(protect, getHabits).post(protect, createHabit);
router.route('/:id/action').post(protect, updateHabit);
router.route('/:id').delete(protect, deleteHabit);

module.exports = router;
