const express = require('express');
const router = express.Router();
const { explainRisk, handleGeneralQuery, getAlerts, markAlertRead } = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');

router.post('/explain', protect, explainRisk);
router.post('/query', protect, handleGeneralQuery);
router.get('/alerts', protect, getAlerts);
router.put('/alerts/:id/read', protect, markAlertRead);

module.exports = router;
