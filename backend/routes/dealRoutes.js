const router = require('express').Router();
const {
  listDeals,
  getMyDeals,
  createDeal,
  updateDeal,
  deleteDeal,
} = require('../controllers/dealController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { dealRules } = require('../middleware/validationMiddleware');

router.get('/', listDeals);
router.get('/mine', protect, authorize('farmer'), getMyDeals);
router.post('/', protect, authorize('farmer', 'admin'), dealRules, createDeal);
router.put('/:id', protect, authorize('farmer', 'admin'), updateDeal);
router.delete('/:id', protect, authorize('farmer', 'admin'), deleteDeal);

module.exports = router;
