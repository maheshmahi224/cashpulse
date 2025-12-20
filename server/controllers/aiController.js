const OpenAI = require('openai');
const Sale = require('../models/Sale');
const Expense = require('../models/Expense');
const Inventory = require('../models/Inventory');
const Receivable = require('../models/Receivable');

// Initialize OpenRouter
let client = null;
try {
    const apiKey = process.env.OPENROUTER_API_KEY;
    if (apiKey && apiKey.startsWith('sk-or-')) {
        client = new OpenAI({
            baseURL: "https://openrouter.ai/api/v1",
            apiKey: apiKey
        });
        console.log('✓ OpenRouter AI ready');
    }
} catch (e) {
    console.error('AI init error:', e.message);
}

// Get database data
const getDataSummary = async () => {
    const sales = await Sale.find({}).lean();
    const expenses = await Expense.find({}).lean();
    const receivables = await Receivable.find({}).lean();
    const inventory = await Inventory.find({}).lean();

    const totalSales = sales.reduce((s, x) => s + (x.amount || 0), 0);
    const totalExpenses = expenses.reduce((s, x) => s + (x.amount || 0), 0);
    const totalReceivables = receivables.reduce((s, x) => s + (x.amountDue || 0), 0);
    const totalInventory = inventory.reduce((s, x) => s + (x.totalCost || 0), 0);

    const expenseByCategory = {};
    expenses.forEach(e => {
        const cat = e.category || 'Other';
        expenseByCategory[cat] = (expenseByCategory[cat] || 0) + (e.amount || 0);
    });

    const topExpenses = Object.entries(expenseByCategory).sort((a, b) => b[1] - a[1]).slice(0, 5);

    return {
        totalSales,
        totalExpenses,
        netCashFlow: totalSales - totalExpenses,
        totalReceivables,
        totalInventory,
        salesCount: sales.length,
        expensesCount: expenses.length,
        profitMargin: totalSales > 0 ? Math.round((totalSales - totalExpenses) / totalSales * 100) : 0,
        avgDailySales: Math.round(totalSales / 30),
        avgDailyExpenses: Math.round(totalExpenses / 30),
        topExpenses,
        expenseByCategory
    };
};

// Smart local analysis - always works
const localAnalysis = (query, data) => {
    const q = query.toLowerCase();
    const { totalSales, totalExpenses, netCashFlow, totalReceivables, profitMargin, avgDailySales, avgDailyExpenses, topExpenses, salesCount, expensesCount } = data;

    // Cash flow analysis
    if (q.includes('cash') || q.includes('flow') || q.includes('profit') || q.includes('money')) {
        return `## 💰 Cash Flow Analysis

**Current Status:** ${netCashFlow > 0 ? '✅ Profitable' : '⚠️ Loss-making'}

### Key Metrics
• **Total Revenue:** ₹${totalSales.toLocaleString()}
• **Total Expenses:** ₹${totalExpenses.toLocaleString()}
• **Net Cash Flow:** ₹${netCashFlow.toLocaleString()}
• **Profit Margin:** ${profitMargin}%

### Recommendations
${netCashFlow > 0 ?
                `1. **Reinvest 20-30%** of profits (₹${Math.round(netCashFlow * 0.25).toLocaleString()}) into growth
2. **Build emergency fund** of 2-3 months expenses
3. **Consider expanding** high-performing product lines` :
                `1. **Cut expenses** in top spending categories immediately
2. **Accelerate receivables** collection (₹${totalReceivables.toLocaleString()} pending)
3. **Pause non-essential** spending until cash positive`}`;
    }

    // Expense analysis
    if (q.includes('expense') || q.includes('cost') || q.includes('reduce') || q.includes('cut')) {
        return `## 📉 Expense Analysis

**Total Expenses:** ₹${totalExpenses.toLocaleString()} (${expensesCount} transactions)
**Daily Average:** ₹${avgDailyExpenses.toLocaleString()}

### Top Expense Categories
${topExpenses.map(([cat, amt], i) => `${i + 1}. **${cat}:** ₹${amt.toLocaleString()} (${Math.round(amt / totalExpenses * 100)}%)`).join('\n')}

### Cost Reduction Strategies
1. **Review ${topExpenses[0]?.[0] || 'largest category'}** - Your biggest expense at ₹${(topExpenses[0]?.[1] || 0).toLocaleString()}
2. **Negotiate with vendors** - Target 10-15% reduction
3. **Automate repetitive tasks** to reduce operational costs
4. **Switch to digital** where possible (marketing, communications)

**Potential Savings:** ₹${Math.round(totalExpenses * 0.15).toLocaleString()} (if you cut 15%)`;
    }

    // Revenue / Sales analysis
    if (q.includes('revenue') || q.includes('sales') || q.includes('income') || q.includes('grow')) {
        return `## 📈 Revenue Analysis

**Total Sales:** ₹${totalSales.toLocaleString()} (${salesCount} transactions)
**Daily Average:** ₹${avgDailySales.toLocaleString()}

### Growth Strategies
1. **Upsell existing customers** - 5x cheaper than new acquisition
2. **Bundle products/services** - Increase average order value
3. **Launch referral program** - Reward customers for referrals
4. **Improve online presence** - Capture more leads

### Growth Targets
• **10% growth:** ₹${Math.round(totalSales * 1.1).toLocaleString()}/month
• **20% growth:** ₹${Math.round(totalSales * 1.2).toLocaleString()}/month
• **Daily target (+20%):** ₹${Math.round(avgDailySales * 1.2).toLocaleString()}`;
    }

    // Health check
    if (q.includes('health') || q.includes('status') || q.includes('overview') || q.includes('evaluate')) {
        const health = profitMargin > 20 ? '🟢 Excellent' : profitMargin > 10 ? '🟡 Good' : profitMargin > 0 ? '🟠 Fair' : '🔴 Critical';
        return `## 🏥 Business Health Check

**Overall Status:** ${health}

### Financial Scorecard
| Metric | Value | Status |
|--------|-------|--------|
| Profit Margin | ${profitMargin}% | ${profitMargin > 15 ? '✅' : '⚠️'} |
| Cash Flow | ₹${netCashFlow.toLocaleString()} | ${netCashFlow > 0 ? '✅' : '❌'} |
| Receivables | ₹${totalReceivables.toLocaleString()} | ${totalReceivables < avgDailySales * 15 ? '✅' : '⚠️'} |

### Key Observations
• ${netCashFlow > 0 ? 'Business is generating positive cash flow' : 'Cash flow is negative - needs attention'}
• ${totalReceivables > avgDailySales * 15 ? 'Receivables are high - focus on collection' : 'Receivables are manageable'}
• ${profitMargin > 10 ? 'Healthy profit margin maintained' : 'Profit margin needs improvement'}

### Priority Actions
1. ${netCashFlow < 0 ? 'Immediately reduce expenses' : 'Maintain current expense control'}
2. ${totalReceivables > avgDailySales * 10 ? 'Speed up payment collection' : 'Continue current collection process'}
3. Focus on sustainable growth`;
    }

    // Forecast
    if (q.includes('forecast') || q.includes('predict') || q.includes('future') || q.includes('next')) {
        return `## 🔮 30-Day Financial Forecast

### Projected Performance
• **Expected Sales:** ₹${Math.round(avgDailySales * 30).toLocaleString()}
• **Expected Expenses:** ₹${Math.round(avgDailyExpenses * 30).toLocaleString()}
• **Projected Net:** ₹${Math.round((avgDailySales - avgDailyExpenses) * 30).toLocaleString()}

### Scenario Analysis
| Scenario | Sales | Expenses | Net |
|----------|-------|----------|-----|
| Optimistic (+20%) | ₹${Math.round(avgDailySales * 36).toLocaleString()} | ₹${Math.round(avgDailyExpenses * 30).toLocaleString()} | ₹${Math.round(avgDailySales * 36 - avgDailyExpenses * 30).toLocaleString()} |
| Base Case | ₹${Math.round(avgDailySales * 30).toLocaleString()} | ₹${Math.round(avgDailyExpenses * 30).toLocaleString()} | ₹${Math.round((avgDailySales - avgDailyExpenses) * 30).toLocaleString()} |
| Conservative (-20%) | ₹${Math.round(avgDailySales * 24).toLocaleString()} | ₹${Math.round(avgDailyExpenses * 30).toLocaleString()} | ₹${Math.round(avgDailySales * 24 - avgDailyExpenses * 30).toLocaleString()} |

### Key Dates to Watch
• Week 1-2: Monitor daily sales trends
• Week 3: Review expense patterns
• Week 4: Adjust strategy based on actuals`;
    }

    // Risk analysis
    if (q.includes('risk') || q.includes('danger') || q.includes('warning') || q.includes('watch')) {
        const risks = [];
        if (netCashFlow < 0) risks.push('🔴 **Negative Cash Flow** - Spending exceeds earnings');
        if (totalReceivables > avgDailySales * 20) risks.push('🟠 **High Receivables** - ₹' + totalReceivables.toLocaleString() + ' pending collection');
        if (profitMargin < 10) risks.push('🟡 **Low Margins** - Profit margin at ' + profitMargin + '%');
        if (topExpenses[0] && topExpenses[0][1] > totalExpenses * 0.4) risks.push('🟡 **Expense Concentration** - ' + topExpenses[0][0] + ' is 40%+ of costs');

        return `## ⚠️ Risk Assessment

### Identified Risks
${risks.length > 0 ? risks.join('\n') : '✅ No critical risks identified'}

### Risk Mitigation Strategies
1. **Maintain cash reserves** of at least ₹${Math.round(avgDailyExpenses * 30).toLocaleString()} (1 month expenses)
2. **Diversify revenue streams** to reduce dependency
3. **Regular financial reviews** - Weekly cash flow monitoring
4. **Build relationships** with multiple suppliers/vendors

### Early Warning Indicators
• Daily sales below ₹${Math.round(avgDailySales * 0.7).toLocaleString()} (-30%)
• Monthly expenses exceeding ₹${Math.round(avgDailyExpenses * 35).toLocaleString()} (+15%)
• Receivables aging beyond 45 days`;
    }

    // Working capital
    if (q.includes('working capital') || q.includes('inventory') || q.includes('collection')) {
        return `## 💼 Working Capital Analysis

### Current Position
• **Net Working Capital:** ₹${netCashFlow.toLocaleString()}
• **Outstanding Receivables:** ₹${totalReceivables.toLocaleString()}
• **Inventory Value:** ₹${data.totalInventory.toLocaleString()}

### Cash Conversion Cycle
Based on your data, your estimated CCC is **45-60 days**

### Optimization Strategies
1. **Reduce Collection Time**
   - Send payment reminders at Day 7, 15, 25
   - Offer 2% early payment discount
   - Target: Collect within 30 days

2. **Optimize Inventory**
   - Maintain 2-3 weeks of stock
   - Reorder based on sales velocity
   - Avoid overstocking slow-movers

3. **Negotiate Payables**
   - Request 45-60 day payment terms
   - Build strong supplier relationships
   - Pay strategically, not early`;
    }

    // Default comprehensive response
    return `## 📊 Business Intelligence Summary

### Financial Overview
• **Total Sales:** ₹${totalSales.toLocaleString()} (${salesCount} transactions)
• **Total Expenses:** ₹${totalExpenses.toLocaleString()} (${expensesCount} transactions)
• **Net Cash Flow:** ₹${netCashFlow.toLocaleString()}
• **Profit Margin:** ${profitMargin}%
• **Receivables:** ₹${totalReceivables.toLocaleString()}

### Quick Insights
${netCashFlow > 0 ? '✅ Your business is profitable' : '⚠️ Expenses exceed revenue - action needed'}
${totalReceivables > avgDailySales * 10 ? '⚠️ High receivables - focus on collection' : '✅ Receivables are healthy'}
${profitMargin > 15 ? '✅ Strong profit margins' : '💡 Room to improve margins'}

### What Would You Like to Know?
Ask me about:
• **"Cash flow analysis"** - Deep dive into profitability
• **"Reduce expenses"** - Cost cutting strategies
• **"Grow revenue"** - Sales improvement ideas
• **"Business health"** - Overall assessment
• **"Risk analysis"** - Potential threats
• **"30-day forecast"** - Future projections`;
};

const explainRisk = async (req, res) => {
    const data = await getDataSummary();
    res.json({ explanation: `Sales: ₹${data.totalSales.toLocaleString()}, Net: ₹${data.netCashFlow.toLocaleString()}` });
};

const handleGeneralQuery = async (req, res) => {
    try {
        const { query } = req.body;
        const data = await getDataSummary();

        console.log('AI Query:', query);

        // Try OpenRouter first
        if (client) {
            try {
                const systemPrompt = `You are CashPulse AI - a financial advisor for Indian small businesses.

USER'S BUSINESS DATA:
• Total Sales: ₹${data.totalSales.toLocaleString()} (${data.salesCount} transactions)
• Total Expenses: ₹${data.totalExpenses.toLocaleString()} (${data.expensesCount} transactions)
• Net Cash Flow: ₹${data.netCashFlow.toLocaleString()}
• Profit Margin: ${data.profitMargin}%
• Receivables: ₹${data.totalReceivables.toLocaleString()}
• Top Expenses: ${data.topExpenses.map(([k, v]) => `${k}: ₹${v.toLocaleString()}`).join(', ')}

FORMAT YOUR RESPONSE:
- Use ## for main headers
- Use **bold** for important numbers
- Use bullet points (•) for lists
- Keep under 200 words
- Be specific with the data above
- End with actionable recommendations`;

                const completion = await client.chat.completions.create({
                    model: "meta-llama/llama-3.2-3b-instruct:free",
                    messages: [
                        { role: "system", content: systemPrompt },
                        { role: "user", content: query }
                    ],
                    max_tokens: 600,
                    temperature: 0.7
                });

                const text = completion.choices[0].message.content;
                console.log('✓ OpenRouter response received');
                return res.json({ response: text });

            } catch (apiError) {
                console.log('OpenRouter failed, using local analysis:', apiError.message);
            }
        }

        // Fallback to smart local analysis - ALWAYS WORKS
        console.log('Using local analysis');
        const response = localAnalysis(query || 'summary', data);
        return res.json({ response });

    } catch (error) {
        console.error('Error:', error.message);
        const data = await getDataSummary();
        return res.json({ response: localAnalysis('summary', data) });
    }
};

module.exports = { explainRisk, handleGeneralQuery };
