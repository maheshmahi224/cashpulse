const express = require('express');
const router = express.Router();
const { getSales, getExpenses, getInventory, getReceivables } = require('../controllers/dataController');

router.get('/sales', getSales);
router.get('/expenses', getExpenses);
router.get('/inventory', getInventory);
router.get('/receivables', getReceivables);

module.exports = router;
