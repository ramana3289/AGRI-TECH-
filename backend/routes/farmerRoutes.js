const router = require('express').Router();
const farmerController = require('../controllers/farmerController');
const { protect } = require('../middleware/authMiddleware');
const { isFarmer } = require('../middleware/roleMiddleware');

router.use(protect, isFarmer);

router.get('/stats', farmerController.getStats);
router.get('/products', farmerController.getProducts);
router.get('/orders', farmerController.getOrders);
router.get('/deals', farmerController.getDeals);
router.get('/leases', farmerController.getLeaseRequests);

module.exports = router;
