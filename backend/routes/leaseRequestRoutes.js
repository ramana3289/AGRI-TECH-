const router = require('express').Router();
const {
  createRequest,
  getMyRequests,
  getReceivedRequests,
  updateRequestStatus,
} = require('../controllers/leaseRequestController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { leaseRequestRules } = require('../middleware/validationMiddleware');

router.post('/', protect, authorize('farmer'), leaseRequestRules, createRequest);
router.get('/mine', protect, authorize('farmer'), getMyRequests);
router.get('/received', protect, authorize('landowner'), getReceivedRequests);
router.patch('/:id/status', protect, updateRequestStatus);

module.exports = router;
