const express = require('express');
const router = express.Router();
const { getActiveBoss } = require('../controllers/bossController');
const { protect } = require('../middlewares/authMiddleware');

router.use(protect);

router.get('/', getActiveBoss);

module.exports = router;
