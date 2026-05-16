const express = require('express');
const router = express.Router();
const { getMentalLogs, logMental, deleteMentalLog } = require('../controllers/mentalController');
const { protect } = require('../middlewares/authMiddleware');

router.route('/').get(protect, getMentalLogs).post(protect, logMental);
router.route('/:id').delete(protect, deleteMentalLog);

module.exports = router;
