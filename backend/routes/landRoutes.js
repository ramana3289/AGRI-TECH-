const router = require('express').Router();
const {
  listLands,
  getMyLands,
  getLand,
  createLand,
  updateLand,
  deleteLand,
} = require('../controllers/landController');
const { protect, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', listLands);
router.get('/mine', protect, authorize('landowner'), getMyLands);
router.get('/:id', getLand);
router.post('/', protect, authorize('landowner'), upload.array('images', 5), createLand);
router.put('/:id', protect, authorize('landowner', 'admin'), upload.array('images', 5), updateLand);
router.delete('/:id', protect, authorize('landowner', 'admin'), deleteLand);

module.exports = router;
