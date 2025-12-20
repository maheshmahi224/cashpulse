const express = require('express');
const router = express.Router();
const { runForecast } = require('../controllers/forecastController');

router.post('/run', runForecast);

module.exports = router;
