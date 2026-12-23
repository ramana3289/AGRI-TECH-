const router = require('express').Router();
const {
  createComplaint,
  getMyComplaints,
  getAllComplaints,
  resolveComplaint,
} = require('../controllers/complaintController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { complaintRules } = require('../middleware/validationMiddleware');

router.post('/', protect, complaintRules, createComplaint);
router.get('/mine', protect, getMyComplaints);
router.get('/', protect, authorize('admin'), getAllComplaints);
router.patch('/:id', protect, authorize('admin'), resolveComplaint);

module.exports = router;
