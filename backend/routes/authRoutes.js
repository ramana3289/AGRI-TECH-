const router = require('express').Router();
const {
  register,
  login,
  forgotPassword,
  resetPassword,
  getMe,
  updateProfile,
  uploadAvatar,
  getWishlist,
  toggleWishlist,
  getSavedLands,
  toggleSavedLand,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { registerRules, loginRules } = require('../middleware/validationMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.post('/register', registerRules, register);
router.post('/login', loginRules, login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password/:token', resetPassword);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.post('/avatar', protect, upload.single('avatar'), uploadAvatar);

router.get('/wishlist', protect, getWishlist);
router.post('/wishlist/:productId', protect, toggleWishlist);

router.get('/saved-lands', protect, getSavedLands);
router.post('/saved-lands/:landId', protect, toggleSavedLand);

module.exports = router;
