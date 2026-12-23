const router = require('express').Router();
const {
  createOrder,
  getMyOrders,
  getFarmerOrders,
  getAllOrders,
  getOrder,
  updateOrderStatus,
} = require('../controllers/orderController');
const { protect } = require('../middleware/authMiddleware');
const { isAdmin, isFarmer } = require('../middleware/roleMiddleware');
const { orderRules } = require('../middleware/validationMiddleware');

router.post('/', protect, orderRules, createOrder);
router.get('/mine', protect, getMyOrders);
router.get('/farmer', protect, isFarmer, getFarmerOrders);
router.get('/', protect, isAdmin, getAllOrders);
router.get('/:id', protect, getOrder);
router.patch('/:id/status', protect, updateOrderStatus);

module.exports = router;
