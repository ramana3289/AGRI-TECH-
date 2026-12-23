/**
 * Secure CLI utility to create or promote an AgriTech Administrator account.
 * Public registration explicitly blocks role="admin".
 *
 * Usage:
 *   node scripts/createAdmin.js
 * Or with environment variables:
 *   ADMIN_NAME="Super Admin" ADMIN_EMAIL="admin@company.com" ADMIN_PASSWORD="StrongPassword123!" node scripts/createAdmin.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

async function run() {
  await connectDB();

  const name = process.env.ADMIN_NAME || 'AgriTech Administrator';
  const email = (process.env.ADMIN_EMAIL || 'admin@agritech.com').toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD || 'Admin@123456';

  if (password.length < 8) {
    console.error('Error: ADMIN_PASSWORD must be at least 8 characters long.');
    process.exit(1);
  }

  let user = await User.findOne({ email });
  if (user) {
    user.role = 'admin';
    user.isActive = true;
    user.name = name;
    user.password = password;
    await user.save();
    console.log(`Updated existing admin account: ${email}`);
  } else {
    user = await User.create({
      name,
      email,
      password,
      role: 'admin',
      phone: '+91 80 4567 8900',
      location: 'Bengaluru, Karnataka',
      organizationName: 'AgriTech Platform Operations',
      isActive: true,
    });
    console.log(`Created new admin account: ${email}`);
  }

  await mongoose.disconnect();
}

run().catch((err) => {
  console.error('Failed to create admin:', err.message);
  process.exit(1);
});
