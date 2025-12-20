const XLSX = require('xlsx');
const Sale = require('../models/Sale');
const Expense = require('../models/Expense');
const Inventory = require('../models/Inventory');
const Receivable = require('../models/Receivable');

// Helper to parse date from Excel/CSV
const parseDate = (dateVal) => {
    if (!dateVal) return new Date();
    if (typeof dateVal === 'number') {
        return new Date(Math.round((dateVal - 25569) * 86400 * 1000));
    }
    return new Date(dateVal);
};

const uploadSales = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        const userId = req.user.id;
        const workbook = XLSX.read(req.file.buffer, { type: 'buffer' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const data = XLSX.utils.sheet_to_json(sheet);

        const sales = data.map(row => ({
            user: userId,
            date: parseDate(row['Date'] || row['date']),
            amount: Number(row['Amount'] || row['amount']) || 0,
            description: row['Description'] || row['description'] || '',
            paymentType: row['Payment Type'] || row['paymentType'] || 'Cash'
        }));

        await Sale.insertMany(sales);
        res.status(200).json({ message: `Successfully uploaded ${sales.length} sales records` });
    } catch (error) {
        console.error('Upload sales error:', error);
        res.status(500).json({ message: 'Error processing file', error: error.message });
    }
};

const uploadExpenses = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        const userId = req.user.id;
        const workbook = XLSX.read(req.file.buffer, { type: 'buffer' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const data = XLSX.utils.sheet_to_json(sheet);

        const expenses = data.map(row => ({
            user: userId,
            date: parseDate(row['Date'] || row['date']),
            category: row['Category'] || row['category'] || row['Expense Type'] || row['expenseType'] || 'General',
            description: row['Description'] || row['description'] || '',
            amount: Number(row['Amount'] || row['amount']) || 0
        }));

        await Expense.insertMany(expenses);
        res.status(200).json({ message: `Successfully uploaded ${expenses.length} expense records` });
    } catch (error) {
        console.error('Upload expenses error:', error);
        res.status(500).json({ message: 'Error processing file', error: error.message });
    }
};

const uploadInventory = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        const userId = req.user.id;
        const workbook = XLSX.read(req.file.buffer, { type: 'buffer' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const data = XLSX.utils.sheet_to_json(sheet);

        const inventory = data.map(row => ({
            user: userId,
            itemName: row['Item Name'] || row['itemName'] || 'Item',
            quantity: Number(row['Quantity'] || row['quantity']) || 1,
            unitCost: Number(row['Unit Cost'] || row['unitCost']) || 0,
            totalCost: Number(row['Total Cost'] || row['totalCost']) || 0,
            reorderCost: Number(row['Reorder Cost'] || row['reorderCost']) || 0,
            purchaseDate: parseDate(row['Purchase Date'] || row['purchaseDate']),
            expectedPaymentDate: parseDate(row['Expected Payment Date'] || row['expectedPaymentDate'])
        }));

        await Inventory.insertMany(inventory);
        res.status(200).json({ message: `Successfully uploaded ${inventory.length} inventory records` });
    } catch (error) {
        console.error('Upload inventory error:', error);
        res.status(500).json({ message: 'Error processing file', error: error.message });
    }
};

const uploadReceivables = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        const userId = req.user.id;
        const workbook = XLSX.read(req.file.buffer, { type: 'buffer' });
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];
        const data = XLSX.utils.sheet_to_json(sheet);

        const receivables = data.map(row => ({
            user: userId,
            customerName: row['Customer Name'] || row['customerName'] || 'Customer',
            customerEmail: row['Customer Email'] || row['customerEmail'] || '',
            customerPhone: row['Customer Phone'] || row['customerPhone'] || '',
            customerPhoto: row['Customer Photo'] || row['customerPhoto'] || '',
            invoiceDate: parseDate(row['Invoice Date'] || row['invoiceDate']),
            amountDue: Number(row['Amount Due'] || row['amountDue']) || 0,
            expectedPaymentDate: parseDate(row['Expected Payment Date'] || row['expectedPaymentDate']),
            status: row['Status'] || row['status'] || 'Pending'
        }));

        await Receivable.insertMany(receivables);
        res.status(200).json({ message: `Successfully uploaded ${receivables.length} receivables records` });
    } catch (error) {
        console.error('Upload receivables error:', error);
        res.status(500).json({ message: 'Error processing file', error: error.message });
    }
};

module.exports = {
    uploadSales,
    uploadExpenses,
    uploadInventory,
    uploadReceivables
};
