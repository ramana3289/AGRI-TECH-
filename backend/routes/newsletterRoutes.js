const router = require('express').Router();
const { body } = require('express-validator');
const Newsletter = require('../models/Newsletter');
const { validate } = require('../middleware/validationMiddleware');

router.post(
  '/',
  [body('email').trim().isEmail().withMessage('Please enter a valid email address.').normalizeEmail(), validate],
  async (req, res, next) => {
    try {
      const email = req.body.email;
      const existing = await Newsletter.findOne({ email });
      if (existing) {
        return res.json({ message: 'You are already subscribed to AgriTech updates!' });
      }
      await Newsletter.create({ email });
      res.status(201).json({ message: 'Subscribed! Weekly harvest deals and farming tips will reach your inbox.' });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;
