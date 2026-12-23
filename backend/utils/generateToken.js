const jwt = require('jsonwebtoken');

const generateToken = (user) =>
  jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET || 'agritech_dev_jwt_secret_2026_replace_in_prod',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

module.exports = generateToken;
