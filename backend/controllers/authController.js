const crypto = require('crypto');
const User = require('../models/User');
const Product = require('../models/Product');
const LandListing = require('../models/LandListing');
const generateToken = require('../utils/generateToken');
const { uploadToCloudinary, isCloudinaryConfigured } = require('../config/cloudinary');

const PUBLIC_ROLES = ['farmer', 'customer', 'shop', 'juice_business', 'goshala', 'landowner'];

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role, phone, location, address, organizationName } = req.body;

    if (role === 'admin') {
      return res.status(403).json({
        message: 'Administrator accounts cannot be created through public registration.',
      });
    }
    if (!PUBLIC_ROLES.includes(role)) {
      return res.status(400).json({ message: 'Please select a valid role.' });
    }
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long.' });
    }

    const exists = await User.findOne({ email: String(email).toLowerCase().trim() });
    if (exists) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const user = await User.create({
      name: String(name).trim(),
      email: String(email).toLowerCase().trim(),
      password,
      role,
      phone: phone || '',
      location: location || '',
      address: address || '',
      organizationName: organizationName || '',
    });

    const token = generateToken(user);
    res.status(201).json({
      message: 'Registration successful.',
      token,
      user: user.toSafeObject(),
    });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: String(email).toLowerCase().trim() }).select(
      '+password'
    );
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }
    if (!user.isActive) {
      return res.status(403).json({
        message: 'Your account has been deactivated. Please contact an administrator.',
      });
    }

    const token = generateToken(user);
    res.json({
      message: 'Login successful.',
      token,
      user: user.toSafeObject(),
    });
  } catch (err) {
    next(err);
  }
};

exports.forgotPassword = async (req, res, next) => {
  try {
    const email = String(req.body.email || '').toLowerCase().trim();
    const user = await User.findOne({ email });
    if (!user) {
      return res.json({
        message: 'If an account with that email exists, a password reset link has been generated.',
      });
    }

    const rawToken = crypto.randomBytes(24).toString('hex');
    const hashed = crypto.createHash('sha256').update(rawToken).digest('hex');

    user.resetPasswordToken = hashed;
    user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
    await user.save({ validateBeforeSave: false });

    const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
    const resetUrl = `${clientUrl}/reset-password/${rawToken}`;

    res.json({
      message: 'Password reset link generated. Valid for 15 minutes.',
      demoMode: !process.env.SMTP_HOST,
      resetToken: process.env.SMTP_HOST ? undefined : rawToken,
      resetUrl: process.env.SMTP_HOST ? undefined : resetUrl,
    });
  } catch (err) {
    next(err);
  }
};

exports.resetPassword = async (req, res, next) => {
  try {
    const rawToken = req.params.token;
    const { password } = req.body;
    if (!password || String(password).length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters.' });
    }

    const hashed = crypto.createHash('sha256').update(rawToken).digest('hex');
    const user = await User.findOne({
      resetPasswordToken: hashed,
      resetPasswordExpires: { $gt: new Date() },
    }).select('+password +resetPasswordToken +resetPasswordExpires');

    if (!user) {
      return res.status(400).json({ message: 'Reset link is invalid or has expired.' });
    }

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    const token = generateToken(user);
    res.json({
      message: 'Password reset successful. You are now logged in.',
      token,
      user: user.toSafeObject(),
    });
  } catch (err) {
    next(err);
  }
};

exports.getMe = async (req, res) => {
  res.json({ user: req.user });
};

exports.updateProfile = async (req, res, next) => {
  try {
    const allowed = ['name', 'phone', 'location', 'address', 'organizationName', 'bio'];
    const updates = {};
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = String(req.body[field]).trim();
    });

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    }).select('-password');

    res.json({ message: 'Profile updated.', user });
  } catch (err) {
    next(err);
  }
};

exports.uploadAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please select an image file to upload.' });
    }
    let avatarUrl = `/uploads/${req.file.filename}`;
    if (isCloudinaryConfigured()) {
      try {
        const cloudUrl = await uploadToCloudinary(req.file.path, 'agritech/avatars');
        if (cloudUrl) avatarUrl = cloudUrl;
      } catch {
        // keep local /uploads path
      }
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { avatar: avatarUrl },
      { new: true }
    ).select('-password');

    res.json({ message: 'Profile picture updated.', user });
  } catch (err) {
    next(err);
  }
};

exports.getWishlist = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'wishlist',
      populate: { path: 'farmer', select: 'name organizationName location' },
    });
    res.json({ wishlist: (user?.wishlist || []).filter(Boolean) });
  } catch (err) {
    next(err);
  }
};

exports.toggleWishlist = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.productId);
    if (!product) return res.status(404).json({ message: 'Product not found.' });

    const user = await User.findById(req.user._id);
    const exists = user.wishlist.some((id) => String(id) === String(product._id));
    if (exists) {
      user.wishlist = user.wishlist.filter((id) => String(id) !== String(product._id));
    } else {
      user.wishlist.push(product._id);
    }
    await user.save();

    res.json({
      message: exists ? 'Removed from wishlist.' : 'Saved to wishlist.',
      saved: !exists,
      wishlistIds: user.wishlist.map(String),
    });
  } catch (err) {
    next(err);
  }
};

exports.getSavedLands = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'savedLands',
      populate: { path: 'landowner', select: 'name organizationName location phone email' },
    });
    res.json({ savedLands: (user?.savedLands || []).filter(Boolean) });
  } catch (err) {
    next(err);
  }
};

exports.toggleSavedLand = async (req, res, next) => {
  try {
    const land = await LandListing.findById(req.params.landId);
    if (!land) return res.status(404).json({ message: 'Land listing not found.' });

    const user = await User.findById(req.user._id);
    const exists = user.savedLands.some((id) => String(id) === String(land._id));
    if (exists) {
      user.savedLands = user.savedLands.filter((id) => String(id) !== String(land._id));
    } else {
      user.savedLands.push(land._id);
    }
    await user.save();

    res.json({
      message: exists ? 'Removed from saved farmland.' : 'Farmland saved.',
      saved: !exists,
      savedLandIds: user.savedLands.map(String),
    });
  } catch (err) {
    next(err);
  }
};
