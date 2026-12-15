const express = require('express');
const router = express.Router();
const { submitContact } = require('../controllers/contactController');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Optional auth attach so logged-in users link tickets to their account without blocking public support
const optionalAuth = async (req, res, next) => {
  try {
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      const token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');
    }
  } catch {
    // Public fallback
  }
  next();
};

router.post('/', optionalAuth, submitContact);

module.exports = router;
