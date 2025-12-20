const Sale = require('../models/Sale');
const Expense = require('../models/Expense');
const Inventory = require('../models/Inventory');
const Receivable = require('../models/Receivable');
const Alert = require('../models/Alert');

// Tool: Get Sales Summary
const getSalesData = async () => {
    const sales = await Sale.find({}).sort({ date: -1 }).lean();
    const total = sales.reduce((sum, s) => sum + (s.amount || 0), 0);
    const count = sales.length;
    const avgDaily = Math.round(total / 30);

    return {
        name: 'getSalesData',
        result: {
            totalSales: total,
            transactionCount: count,
            averageDaily: avgDaily,
            formatted: `Total Sales: ₹${total.toLocaleString()} from ${count} transactions. Daily average: ₹${avgDaily.toLocaleString()}`
        }
    };
};

// Tool: Get Expenses Summary with Averages
const getExpensesData = async () => {
    const expenses = await Expense.find({}).sort({ date: -1 }).lean();
    const total = expenses.reduce((sum, e) => sum + (e.amount || 0), 0);
    const count = expenses.length;
    const averageExpense = count > 0 ? Math.round(total / count) : 0;
    const dailyAverage = Math.round(total / 30);

    // Find min and max
    const amounts = expenses.map(e => e.amount || 0);
    const maxExpense = Math.max(...amounts, 0);
    const minExpense = Math.min(...amounts.filter(a => a > 0), 0);

    // Group by category
    const byCategory = {};
    expenses.forEach(e => {
        const cat = e.category || 'Other';
        byCategory[cat] = (byCategory[cat] || 0) + (e.amount || 0);
    });

    const topCategories = Object.entries(byCategory)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([cat, amt]) => ({ category: cat, amount: amt }));

    return {
        name: 'getExpensesData',
        result: {
            totalExpenses: total,
            transactionCount: count,
            averageExpense: averageExpense,
            dailyAverage: dailyAverage,
            maxExpense: maxExpense,
            minExpense: minExpense,
            byCategory,
            topCategories,
            formatted: `EXPENSE SUMMARY: Total: ₹${total.toLocaleString()} | Count: ${count} | Average per expense: ₹${averageExpense.toLocaleString()} | Daily average: ₹${dailyAverage.toLocaleString()} | Highest: ₹${maxExpense.toLocaleString()} | Lowest: ₹${minExpense.toLocaleString()}`
        }
    };
};

// Tool: Get Receivables - DETAILED
const getReceivables = async () => {
    const receivables = await Receivable.find({}).lean();
    const total = receivables.reduce((sum, r) => sum + (r.amountDue || 0), 0);
    const now = new Date();

    // Categorize by status
    const overdue = [];
    const upcoming = [];
    const onTime = [];

    receivables.forEach(r => {
        const expected = new Date(r.expectedPaymentDate);
        const daysUntilDue = Math.floor((expected - now) / (1000 * 60 * 60 * 24));
        const item = { ...r, daysUntilDue };

        if (daysUntilDue < 0) {
            overdue.push({ ...item, daysOverdue: Math.abs(daysUntilDue) });
        } else if (daysUntilDue <= 7) {
            upcoming.push(item);
        } else {
            onTime.push(item);
        }
    });

    const overdueAmount = overdue.reduce((sum, r) => sum + (r.amountDue || 0), 0);
    const upcomingAmount = upcoming.reduce((sum, r) => sum + (r.amountDue || 0), 0);

    // Top 5 debtors
    const topDebtors = [...receivables]
        .sort((a, b) => (b.amountDue || 0) - (a.amountDue || 0))
        .slice(0, 5)
        .map(r => `${r.customerName || 'Unknown'}: ₹${(r.amountDue || 0).toLocaleString()}`);

    // Aging analysis
    const aging = {
        current: onTime.length,
        dueSoon: upcoming.length,
        overdue1to30: overdue.filter(r => r.daysOverdue <= 30).length,
        overdue30plus: overdue.filter(r => r.daysOverdue > 30).length
    };

    // Collection priority
    const criticalOverdue = overdue.filter(r => r.daysOverdue > 30 && r.amountDue > 10000);

    const formatted = `
RECEIVABLES ANALYSIS:
• Total Outstanding: ₹${total.toLocaleString()} from ${receivables.length} invoices
• Overdue: ${overdue.length} invoices worth ₹${overdueAmount.toLocaleString()}
• Due in 7 days: ${upcoming.length} invoices worth ₹${upcomingAmount.toLocaleString()}
• On Track: ${onTime.length} invoices

AGING BREAKDOWN:
• Current (on time): ${aging.current} invoices
• Due Soon (≤7 days): ${aging.dueSoon} invoices
• Overdue 1-30 days: ${aging.overdue1to30} invoices
• Overdue 30+ days: ${aging.overdue30plus} invoices (CRITICAL)

TOP 5 DEBTORS: ${topDebtors.join(', ')}

COLLECTION STATUS:
• Collection Rate: ${total > 0 ? Math.round(((total - overdueAmount) / total) * 100) : 100}% on-time
• Critical Accounts: ${criticalOverdue.length} accounts need immediate follow-up
• Priority Action: ${overdue.length > 0 ? `Follow up on ${overdue.length} overdue invoices to recover ₹${overdueAmount.toLocaleString()}` : 'All collections on track!'}`;

    return {
        name: 'getReceivables',
        result: {
            totalReceivables: total,
            count: receivables.length,
            overdueCount: overdue.length,
            overdueAmount,
            upcomingCount: upcoming.length,
            upcomingAmount,
            onTimeCount: onTime.length,
            topDebtors,
            aging,
            criticalCount: criticalOverdue.length,
            collectionRate: total > 0 ? Math.round(((total - overdueAmount) / total) * 100) : 100,
            formatted
        }
    };
};

// Tool: Get Inventory Status
const getInventoryData = async () => {
    const inventory = await Inventory.find({}).lean();
    const totalValue = inventory.reduce((sum, i) => sum + (i.totalCost || i.reorderCost || 0), 0);

    return {
        name: 'getInventoryData',
        result: {
            totalValue,
            itemCount: inventory.length,
            formatted: `Inventory: ${inventory.length} items worth ₹${totalValue.toLocaleString()}`
        }
    };
};

// Tool: Calculate Cash Flow
const getCashFlow = async () => {
    const salesData = await getSalesData();
    const expensesData = await getExpensesData();
    const receivablesData = await getReceivables();

    const netCashFlow = salesData.result.totalSales - expensesData.result.totalExpenses;
    const profitMargin = salesData.result.totalSales > 0
        ? Math.round((netCashFlow / salesData.result.totalSales) * 100)
        : 0;

    const status = netCashFlow > 0 ? 'Profitable' : 'Loss-making';

    return {
        name: 'getCashFlow',
        result: {
            totalSales: salesData.result.totalSales,
            totalExpenses: expensesData.result.totalExpenses,
            netCashFlow,
            profitMargin,
            status,
            receivables: receivablesData.result.totalReceivables,
            formatted: `Cash Flow: ${status}. Net: ₹${netCashFlow.toLocaleString()} (${profitMargin}% margin). Sales: ₹${salesData.result.totalSales.toLocaleString()}, Expenses: ₹${expensesData.result.totalExpenses.toLocaleString()}`
        }
    };
};

// Tool: Create Alert
const createAlert = async (type, title, message, severity = 'medium') => {
    const alert = await Alert.create({
        type,
        title,
        message,
        severity,
        read: false
    });

    return {
        name: 'createAlert',
        result: {
            success: true,
            alertId: alert._id,
            formatted: `Alert created: ${title}`
        }
    };
};

// Tool: Analyze Risks
const analyzeRisks = async () => {
    const cashFlow = await getCashFlow();
    const receivables = await getReceivables();
    const expenses = await getExpensesData();

    const risks = [];

    if (cashFlow.result.netCashFlow < 0) {
        risks.push({
            level: 'critical',
            title: 'Negative Cash Flow',
            description: `Business is losing ₹${Math.abs(cashFlow.result.netCashFlow).toLocaleString()}`
        });
    }

    if (receivables.result.overdueCount > 0) {
        risks.push({
            level: 'high',
            title: 'Overdue Payments',
            description: `${receivables.result.overdueCount} invoices overdue worth ₹${receivables.result.overdueAmount.toLocaleString()}`
        });
    }

    if (cashFlow.result.profitMargin < 10) {
        risks.push({
            level: 'medium',
            title: 'Low Profit Margin',
            description: `Profit margin is only ${cashFlow.result.profitMargin}%`
        });
    }

    return {
        name: 'analyzeRisks',
        result: {
            riskCount: risks.length,
            risks,
            recommendations: risks.map(r => {
                if (r.level === 'critical') return `URGENT: Address ${r.title} immediately. ${r.description}.`;
                if (r.level === 'high') return `HIGH PRIORITY: Focus on ${r.title}. ${r.description}.`;
                return `ADVICE: Consider the ${r.title}. ${r.description}.`;
            }),
            formatted: risks.length > 0
                ? `Found ${risks.length} risk(s): ${risks.map(r => r.title).join(', ')}. recommendations: ${risks.map(r => r.description).join('; ')}`
                : 'No significant risks detected'
        }
    };
};

// Export all tools
const tools = {
    getSalesData,
    getExpensesData,
    getReceivables,
    getInventoryData,
    getCashFlow,
    createAlert,
    analyzeRisks
};

const toolDescriptions = [
    { name: 'getSalesData', description: 'Get total sales, transaction count, and daily average' },
    { name: 'getExpensesData', description: 'Get total expenses and breakdown by category' },
    { name: 'getReceivables', description: 'Get outstanding receivables and overdue invoices' },
    { name: 'getInventoryData', description: 'Get inventory value and item count' },
    { name: 'getCashFlow', description: 'Calculate net cash flow, profit margin, and overall status' },
    { name: 'createAlert', description: 'Create a new alert for the user' },
    { name: 'analyzeRisks', description: 'Analyze business risks based on current data' }
];

module.exports = { tools, toolDescriptions };
