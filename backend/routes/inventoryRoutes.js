const express = require('express');
const router = express.Router();
const { getInventory, useItem } = require('../controllers/inventoryController');
const { protect } = require('../middlewares/authMiddleware');

router.use(protect);

router.get('/', getInventory);
router.post('/use', useItem);

module.exports = router;
