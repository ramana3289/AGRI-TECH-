const router = require('express').Router();
const {
  chatWithAgriBot,
  streamAgriBot,
  getWeatherInfo,
} = require('../controllers/agriServiceController');

router.post('/agribot/chat', chatWithAgriBot);
router.post('/agribot/stream', streamAgriBot);
router.get('/weather', getWeatherInfo);

module.exports = router;
