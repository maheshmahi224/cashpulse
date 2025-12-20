const Sale = require('../models/Sale');
const Expense = require('../models/Expense');
const Inventory = require('../models/Inventory');
const Receivable = require('../models/Receivable');

const getSales = async (req, res) => {
    try {
        const sales = await Sale.find().sort({ date: -1 }).limit(100);
        res.status(200).json(sales);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getExpenses = async (req, res) => {
    try {
        const expenses = await Expense.find().sort({ date: -1 }).limit(100);
        res.status(200).json(expenses);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getInventory = async (req, res) => {
    try {
        const inventory = await Inventory.find().sort({ expectedPaymentDate: 1 });
        res.status(200).json(inventory);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const getReceivables = async (req, res) => {
    try {
        const receivables = await Receivable.find().sort({ expectedPaymentDate: 1 });
        res.status(200).json(receivables);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getSales,
    getExpenses,
    getInventory,
    getReceivables
};
