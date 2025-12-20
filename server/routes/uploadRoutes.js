const express = require('express');
const router = express.Router();
const multer = require('multer');
const { uploadSales, uploadExpenses, uploadInventory, uploadReceivables } = require('../controllers/uploadController');
const { protect } = require('../middleware/authMiddleware');

const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

router.post('/sales', protect, upload.single('file'), uploadSales);
router.post('/expenses', protect, upload.single('file'), uploadExpenses);
router.post('/inventory', protect, upload.single('file'), uploadInventory);
router.post('/receivables', protect, upload.single('file'), uploadReceivables);

module.exports = router;
