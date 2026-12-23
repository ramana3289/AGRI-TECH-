const { body, validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formatted = errors.array().map((e) => ({ field: e.path, message: e.msg }));
    return res.status(400).json({
      success: false,
      message: formatted[0].message,
      errors: formatted,
    });
  }
  next();
};

const registerRules = [
  body('name').trim().notEmpty().withMessage('Full name is required.').isLength({ max: 100 }),
  body('email').trim().isEmail().withMessage('Please provide a valid email address.').normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long.'),
  body('role').trim().notEmpty().withMessage('Role selection is required.'),
  validate,
];

const loginRules = [
  body('email').trim().isEmail().withMessage('Please enter a valid email address.').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required.'),
  validate,
];

const orderRules = [
  body('items').isArray({ min: 1 }).withMessage('Order must include at least one item.'),
  body('items.*.productId').notEmpty().withMessage('Each item must specify a product.'),
  body('items.*.quantity').isInt({ min: 1 }).withMessage('Item quantity must be at least 1.'),
  body('deliveryAddress').trim().notEmpty().withMessage('Delivery address is required.'),
  validate,
];

const dealRules = [
  body('productId').notEmpty().withMessage('Product selection is required.'),
  body('discountPercent')
    .isFloat({ min: 1, max: 90 })
    .withMessage('Discount must be between 1% and 90%.'),
  body('dealType').optional().isIn(['daily', 'weekly']).withMessage('Deal type must be daily or weekly.'),
  validate,
];

const leaseRequestRules = [
  body('landId').notEmpty().withMessage('Land ID is required.'),
  body('startDate').notEmpty().withMessage('Preferred start date is required.'),
  body('durationMonths')
    .isInt({ min: 1, max: 120 })
    .withMessage('Duration must be between 1 and 120 months.'),
  body('proposedPurpose').trim().notEmpty().withMessage('Proposed farming purpose is required.'),
  validate,
];

const complaintRules = [
  body('subject').trim().notEmpty().withMessage('Complaint subject is required.').isLength({ max: 150 }),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Complaint description is required.')
    .isLength({ max: 2000 }),
  validate,
];

const contactRules = [
  body('name').trim().notEmpty().withMessage('Name is required.'),
  body('email').trim().isEmail().withMessage('Valid email is required.'),
  body('subject').trim().notEmpty().withMessage('Subject is required.'),
  body('message').trim().notEmpty().withMessage('Message is required.'),
  validate,
];

module.exports = {
  validate,
  registerRules,
  loginRules,
  orderRules,
  dealRules,
  leaseRequestRules,
  complaintRules,
  contactRules,
};
