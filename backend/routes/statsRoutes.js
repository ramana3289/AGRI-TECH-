const router = require('express').Router();
const {
  publicStats,
  farmerStats,
  buyerStats,
  landownerStats,
  adminStats,
} = require('../controllers/statsController');
const { protect, authorize } = require('../middleware/auth');

router.get('/public', publicStats);
router.get('/farmer', protect, authorize('farmer'), farmerStats);
router.get('/buyer', protect, authorize('customer', 'shop', 'juice_business', 'goshala'), buyerStats);
router.get('/landowner', protect, authorize('landowner'), landownerStats);
router.get('/admin', protect, authorize('admin'), adminStats);

module.exports = router;
