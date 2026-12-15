const ContactMessage = require('../models/ContactMessage');

const sanitizeText = (v = '') => String(v).replace(/[<>]/g, '').trim();

const submitContact = async (req, res) => {
  try {
    const name = sanitizeText(req.body.name);
    const email = sanitizeText(req.body.email).toLowerCase();
    const category = sanitizeText(req.body.category || 'general').toLowerCase();
    const subject = sanitizeText(req.body.subject);
    const message = sanitizeText(req.body.message);

    if (!name || name.length < 2) {
      return res.status(400).json({ message: 'Please provide your name (at least 2 characters).' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: 'Please provide a valid email address.' });
    }
    if (!subject || subject.length < 3) {
      return res.status(400).json({ message: 'Please provide a subject (at least 3 characters).' });
    }
    if (!message || message.length < 10) {
      return res.status(400).json({ message: 'Please enter a message of at least 10 characters.' });
    }

    const allowedCategories = ['general', 'bug', 'feature', 'account', 'feedback'];
    const safeCategory = allowedCategories.includes(category) ? category : 'general';

    const doc = await ContactMessage.create({
      user: req.user?._id || null,
      name,
      email,
      category: safeCategory,
      subject,
      message
    });

    res.status(201).json({
      message: 'Support transmission recorded by the System.',
      ticketId: doc._id,
      status: doc.status
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to submit support request.' });
  }
};

module.exports = { submitContact };
