const Sale = require('../models/Sale');
const Expense = require('../models/Expense');
const Inventory = require('../models/Inventory');
const Receivable = require('../models/Receivable');

const clearAllUserData = async (req, res) => {
    try {
        // Delete ALL data from all collections (clears entire database)
        const salesDeleted = await Sale.deleteMany({});
        const expensesDeleted = await Expense.deleteMany({});
        const inventoryDeleted = await Inventory.deleteMany({});
        const receivablesDeleted = await Receivable.deleteMany({});

        console.log('Data cleared:', {
            sales: salesDeleted.deletedCount,
            expenses: expensesDeleted.deletedCount,
            inventory: inventoryDeleted.deletedCount,
            receivables: receivablesDeleted.deletedCount
        });

        res.status(200).json({
            message: 'All data cleared successfully',
            deleted: {
                sales: salesDeleted.deletedCount,
                expenses: expensesDeleted.deletedCount,
                inventory: inventoryDeleted.deletedCount,
                receivables: receivablesDeleted.deletedCount
            }
        });
    } catch (error) {
        console.error('Clear data error:', error);
        res.status(500).json({ message: 'Failed to clear data', error: error.message });
    }
};

module.exports = { clearAllUserData };
