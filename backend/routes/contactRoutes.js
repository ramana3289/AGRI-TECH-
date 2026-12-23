const router = require('express').Router();
const ContactMessage = require('../models/ContactMessage');
const { contactRules } = require('../middleware/validationMiddleware');

router.post('/', contactRules, async (req, res, next) => {
  try {
    const { name, email, phone, subject, message } = req.body;
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ message: 'Please complete all required fields.' });
    }
    const saved = await ContactMessage.create({ name, email, phone, subject, message });
    res.status(201).json({ message: 'Your message has been received.', data: saved });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
