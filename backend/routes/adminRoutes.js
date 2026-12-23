const router = require('express').Router();
const adminController = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { isAdmin } = require('../middleware/roleMiddleware');

router.use(protect, isAdmin);

router.get('/stats', adminController.getStats);

router.get('/users', adminController.listUsers);
router.patch('/users/:id/toggle-status', adminController.toggleUserStatus);
router.delete('/users/:id', adminController.deleteUser);

router.get('/orders', adminController.getAllOrders);
router.patch('/orders/:id/status', adminController.updateOrderStatus);

router.get('/complaints', adminController.getAllComplaints);
router.patch('/complaints/:id', adminController.resolveComplaint);

router.get('/products', adminController.listProducts);
router.patch('/products/:id/moderate', adminController.moderateProduct);
router.delete('/products/:id', adminController.deleteProduct);

router.get('/lands', adminController.listLands);
router.patch('/lands/:id/moderate', adminController.moderateLand);
router.delete('/lands/:id', adminController.deleteLand);

router.get('/deals', adminController.getAllDealsAdmin);
router.post('/deals', adminController.createDeal);
router.put('/deals/:id', adminController.updateDeal);
router.delete('/deals/:id', adminController.deleteDeal);

router.get('/categories', adminController.listCategories);
router.post('/categories', adminController.createCategory);
router.put('/categories/:id', adminController.updateCategory);
router.delete('/categories/:id', adminController.deleteCategory);

router.get('/messages', adminController.listMessages);
router.patch('/messages/:id', adminController.updateMessageStatus);

module.exports = router;
