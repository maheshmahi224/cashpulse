const express = require('express');
const router = express.Router();
const { explainRisk, handleGeneralQuery } = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');

router.post('/explain', protect, explainRisk);
router.post('/query', protect, handleGeneralQuery);

module.exports = router;
