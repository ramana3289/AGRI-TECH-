const router = require('express').Router();
const {
  listProducts,
  getMyProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');
const { protect, authorize, optionalAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', optionalAuth, listProducts);
router.get('/mine', protect, authorize('farmer'), getMyProducts);
router.get('/:id', getProduct);
router.post('/', protect, authorize('farmer'), upload.array('images', 5), createProduct);
router.put('/:id', protect, authorize('farmer', 'admin'), upload.array('images', 5), updateProduct);
router.delete('/:id', protect, authorize('farmer', 'admin'), deleteProduct);

module.exports = router;
