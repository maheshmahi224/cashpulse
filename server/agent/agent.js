const OpenAI = require('openai');
const { tools, toolDescriptions } = require('./tools');

// Initialize OpenRouter client with failover
let client = null;
const initClient = (key) => {
    if (key && key.startsWith('sk-or-v1-')) {
        return new OpenAI({
            baseURL: "https://openrouter.ai/api/v1",
            apiKey: key,
            defaultHeaders: {
                "HTTP-Referer": "http://localhost:3000",
                "X-Title": "CashPulse"
            }
        });
    }
    return null;
};

client = initClient(process.env.OPENROUTER_API_KEY) || initClient(process.env.BACKUP_OPENROUTER_API_KEY);

if (client) {
    console.log('✓ Agent LLM initialized');
} else {
    console.error('✗ Failed to initialize Agent LLM (no valid API key)');
}

class CashPulseAgent {
    constructor() {
        this.tools = tools;
        this.toolDescriptions = toolDescriptions;
        this.steps = [];
    }

    // Check if query is finance-related - STRICT FILTER
    isFinanceRelated(query) {
        const q = query.toLowerCase().trim();

        // Finance keywords - query MUST contain at least one of these
        const financeKeywords = [
            'cash', 'flow', 'money', 'profit', 'loss', 'revenue', 'income', 'expense',
            'cost', 'budget', 'sales', 'sell', 'sold', 'buy', 'purchase', 'payment',
            'invoice', 'receivable', 'payable', 'debt', 'owe', 'credit', 'debit',
            'tax', 'gst', 'vat', 'margin', 'roi', 'return', 'investment', 'invest',
            'forecast', 'predict', 'projection', 'trend', 'growth', 'decline',
            'business', 'company', 'financial', 'finance', 'account', 'accounting',
            'balance', 'sheet', 'statement', 'report', 'analysis', 'analyze',
            'inventory', 'stock', 'customer', 'vendor', 'supplier', 'client',
            'transaction', 'transfer', 'bank', 'loan', 'interest', 'rate',
            'save', 'saving', 'spend', 'spending', 'cut', 'reduce', 'increase',
            'how much', 'total', 'sum', 'average', 'mean', 'highest', 'lowest',
            'top', 'best', 'worst', 'performance', 'metric', 'kpi', 'indicator',
            'risk', 'danger', 'warning', 'alert', 'issue', 'problem', 'opportunity',
            'strategy', 'plan', 'goal', 'target', 'runway', 'burn', 'rate',
            'collection', 'collect', 'due', 'overdue', 'pending', 'outstanding',
            'liquidity', 'solvency', 'asset', 'liability', 'equity',
            'price', 'pricing', 'discount', 'markup', 'amount', 'value', 'worth',
            'category', 'breakdown', 'summary', 'overview', 'health', 'status',
            'calculate', 'computation', 'formula', 'percentage', 'ratio',
            'monthly', 'weekly', 'daily', 'yearly', 'annual', 'quarter',
            'compare', 'comparison', 'versus', 'vs', 'difference', 'change',
            'rupee', 'rupees', '₹', 'inr', 'dollar', '$', 'currency',
            'salary', 'wage', 'payroll', 'employee', 'overhead', 'fixed', 'variable',
            'product', 'service', 'order', 'billing', 'receipt', 'voucher',
            'earning', 'earnings', 'net', 'gross', 'deduction', 'receivables'
        ];

        // Check for finance keywords - REQUIRED
        const hasFinanceKeyword = financeKeywords.some(keyword => q.includes(keyword));

        // If NO finance keyword found, REJECT immediately
        if (!hasFinanceKeyword) {
            console.log(`Query rejected - No finance keyword found in: "${query}"`);
            return false;
        }

        // Has finance keyword - ALLOW
        return true;
    }

    // Execute a specific tool
    async executeTool(toolName, params = {}) {
        const tool = this.tools[toolName];
        if (!tool) {
            return { error: `Tool ${toolName} not found` };
        }

        try {
            const result = await tool(params.type, params.title, params.message, params.severity);
            return result;
        } catch (error) {
            return { error: error.message };
        }
    }

    // Determine which tools to use based on query
    async planTools(query) {
        const q = query.toLowerCase();
        const toolsToUse = [];

        // Receivables/Collection questions
        if (q.includes('receivable') || q.includes('owed') || q.includes('pending') ||
            q.includes('collect') || q.includes('invoice') || q.includes('debtor') ||
            q.includes('payment') || q.includes('outstanding') || q.includes('due') ||
            q.includes('customer') || q.includes('client')) {
            toolsToUse.push('getReceivables');
        }

        // Expense questions
        if (q.includes('expense') || q.includes('cost') || q.includes('spending') ||
            q.includes('reduce') || q.includes('cut') || q.includes('save') ||
            q.includes('spend') || q.includes('overhead') || q.includes('budget')) {
            toolsToUse.push('getExpensesData');
        }

        // Sales/Revenue questions
        if (q.includes('sales') || q.includes('revenue') || q.includes('income') ||
            q.includes('earning') || q.includes('sell') || q.includes('sold') ||
            q.includes('growth') || q.includes('top product') || q.includes('best selling')) {
            toolsToUse.push('getSalesData');
        }

        // Inventory questions
        if (q.includes('inventory') || q.includes('stock') || q.includes('item') ||
            q.includes('product') || q.includes('supply')) {
            toolsToUse.push('getInventoryData');
        }

        // Risk questions
        if (q.includes('risk') || q.includes('danger') || q.includes('warning') ||
            q.includes('issue') || q.includes('problem') || q.includes('alert') ||
            q.includes('concern') || q.includes('worry') || q.includes('threat')) {
            toolsToUse.push('analyzeRisks');
        }

        // Cash flow / profit / overview questions
        if (q.includes('cash flow') || q.includes('profit') || q.includes('overview') ||
            q.includes('summary') || q.includes('overall') || q.includes('health') ||
            q.includes('how is my') || q.includes('how am i') || q.includes('status') ||
            q.includes('performance') || q.includes('doing') || q.includes('going')) {
            toolsToUse.push('getCashFlow');
        }

        // For comprehensive/complete/all questions, get everything
        if (q.includes('complete') || q.includes('comprehensive') || q.includes('everything') ||
            q.includes('all') || q.includes('full') || q.includes('detailed') ||
            q.includes('entire') || q.includes('whole')) {
            return ['getCashFlow', 'getSalesData', 'getExpensesData', 'getReceivables', 'analyzeRisks'];
        }

        // Default: if nothing matched, get cash flow and risks
        if (toolsToUse.length === 0) {
            toolsToUse.push('getCashFlow');
            toolsToUse.push('analyzeRisks');
        }

        // Always add risks if asking about recommendations or suggestions
        if ((q.includes('recommend') || q.includes('suggest') || q.includes('advice') ||
            q.includes('should') || q.includes('improve')) && !toolsToUse.includes('analyzeRisks')) {
            toolsToUse.push('analyzeRisks');
        }

        return [...new Set(toolsToUse)];
    }

    // Run the agent
    async run(query) {
        this.steps = [];
        this.startTime = Date.now();

        try {
            // Check if query is finance-related
            if (!this.isFinanceRelated(query)) {
                return {
                    response: "## ❌ Action Cannot Be Proceeded\n\nI'm CashPulse AI, your dedicated **financial advisor**. I can only help with questions related to:\n\n• Cash flow and financial health\n• Sales, revenue, and income analysis\n• Expense tracking and cost reduction\n• Receivables and payment collection\n• Business risks and recommendations\n• Financial forecasting and planning\n• Inventory and stock management\n\n**Please ask me a finance or business-related question!**\n\nFor example:\n- \"How's my cash flow?\"\n- \"Where can I reduce expenses?\"\n- \"What are my business risks?\"\n- \"Analyze my receivables\"",
                    steps: [{ id: 1, type: 'validation', message: 'Query validation failed - Not finance related' }],
                    duration: '0.1s',
                    toolsUsed: []
                };
            }

            // 1. Planning
            this.addStep('planning', 'Analyzing your question...');
            const toolsToRun = await this.planTools(query);
            this.addStep('planning', `Tools selected: ${toolsToRun.join(', ')}`);

            // 2. Execution
            const toolResults = {};
            for (const toolName of toolsToRun) {
                this.addStep('execution', `Fetching ${toolName}...`);
                const result = await this.executeTool(toolName);
                toolResults[toolName] = result;
                this.addStep('execution', `✓ ${toolName} complete`);
            }

            // 3. Response Generation
            this.addStep('generation', 'Generating comprehensive analysis...');
            const response = await this.generateResponse(query, toolResults);

            const duration = ((Date.now() - this.startTime) / 1000).toFixed(1);

            return {
                response,
                steps: this.steps,
                duration: `${duration}s`,
                toolsUsed: toolsToRun
            };
        } catch (error) {
            console.error('Agent execution error:', error);
            return {
                response: "I encountered an error while processing your request. Please try again or rephrase your question.",
                steps: this.steps,
                duration: "0s",
                toolsUsed: []
            };
        }
    }

    addStep(type, message) {
        this.steps.push({
            id: Date.now() + Math.random(),
            type,
            message,
            timestamp: new Date().toISOString()
        });
    }

    // Generate final response using LLM
    async generateResponse(query, toolResults) {
        // Build comprehensive context from tool results
        const context = Object.entries(toolResults)
            .map(([tool, data]) => {
                const result = data.result || data;
                return `=== ${tool} ===\nFormatted: ${result?.formatted || 'N/A'}\nRaw Data: ${JSON.stringify(result, null, 2)}`;
            })
            .join('\n\n');

        if (client) {
            try {
                const systemPrompt = `You are CashPulse AI - a precise financial assistant. Answer questions DIRECTLY and CONCISELY.

USER'S EXACT QUESTION: "${query}"

AVAILABLE DATA:
${context}

=== RESPONSE RULES ===

1. **ANSWER THE QUESTION FIRST** - Start with the direct answer to what the user asked
   - If they ask "what is the average expense?" → Start with "The average expense is ₹X"
   - If they ask "how much did I spend?" → Start with "You spent ₹X"
   - If they ask "what are my risks?" → Start with the risks list

2. **BE CONCISE FOR SIMPLE QUESTIONS**
   - Simple questions (average, total, count) = 2-3 sentences max
   - Complex questions (analysis, recommendations) = detailed response

3. **USE THE EXACT DATA PROVIDED**
   - averageExpense, totalExpenses, etc. are directly in the data
   - Don't calculate if already calculated

4. **FORMAT FOR READABILITY**
   - Use **bold** for numbers: **₹1,50,000**
   - Currency: ₹ (Indian Rupees)
   - Use K, L, Cr for large amounts

5. **ONLY ADD EXTRAS IF RELEVANT**
   - Don't add recommendations for simple number questions
   - Add analysis only if user asks for it

EXAMPLES:
- "What is average expense?" → "Your average expense is **₹X** per transaction."
- "Total sales?" → "Your total sales are **₹X** from **Y** transactions."
- "Give me overview" → Full detailed report with all sections

Remember: ANSWER THE QUESTION DIRECTLY. No fluff.`;

                const completion = await client.chat.completions.create({
                    model: "meta-llama/llama-3.2-3b-instruct:free",
                    messages: [
                        { role: "system", content: systemPrompt },
                        { role: "user", content: query }
                    ],
                    max_tokens: 2000,
                    temperature: 0.5
                });

                return completion.choices[0].message.content;
            } catch (error) {
                console.log('LLM failed, using local generation:', error.message);
            }
        }

        // Local fallback
        return this.generateLocalResponse(query, toolResults);
    }

    // Smart local response - answers specific questions directly
    generateLocalResponse(query, toolResults) {
        const q = query.toLowerCase();
        const cashFlow = toolResults.getCashFlow?.result;
        const sales = toolResults.getSalesData?.result;
        const expenses = toolResults.getExpensesData?.result;
        const receivables = toolResults.getReceivables?.result;
        const risks = toolResults.analyzeRisks?.result;

        // DIRECT ANSWERS for specific questions

        // Average expense question
        if (q.includes('average') && (q.includes('expense') || q.includes('spending'))) {
            if (expenses) {
                return `## 💰 Average Expense\n\nYour **average expense** is **₹${expenses.averageExpense?.toLocaleString() || 0}** per transaction.\n\n• Total Expenses: ₹${expenses.totalExpenses?.toLocaleString()}\n• Number of Expenses: ${expenses.transactionCount}\n• Daily Average: ₹${expenses.dailyAverage?.toLocaleString()}`;
            }
        }

        // Total expense question
        if ((q.includes('total') || q.includes('how much')) && q.includes('expense')) {
            if (expenses) {
                return `## 📊 Total Expenses\n\nYour **total expenses** are **₹${expenses.totalExpenses?.toLocaleString() || 0}** from **${expenses.transactionCount}** transactions.\n\n• Daily Burn Rate: ₹${expenses.dailyAverage?.toLocaleString()}\n• Highest Expense: ₹${expenses.maxExpense?.toLocaleString()}\n• Lowest Expense: ₹${expenses.minExpense?.toLocaleString()}`;
            }
        }

        // Total sales/revenue question
        if ((q.includes('total') || q.includes('how much')) && (q.includes('sales') || q.includes('revenue') || q.includes('income'))) {
            if (sales || cashFlow) {
                const totalSales = sales?.totalSales || cashFlow?.totalSales || 0;
                const count = sales?.transactionCount || 0;
                return `## 📈 Total Revenue\n\nYour **total revenue** is **₹${totalSales.toLocaleString()}** from **${count}** transactions.\n\n• Daily Average: ₹${(totalSales / 30).toFixed(0).toLocaleString()}`;
            }
        }

        // Profit question
        if (q.includes('profit') && !q.includes('overview')) {
            if (cashFlow) {
                return `## 💵 Profit Summary\n\nYour **net profit** is **₹${cashFlow.netCashFlow?.toLocaleString() || 0}**\n\n• Revenue: ₹${cashFlow.totalSales?.toLocaleString()}\n• Expenses: ₹${cashFlow.totalExpenses?.toLocaleString()}\n• Profit Margin: **${cashFlow.profitMargin}%**`;
            }
        }

        // Count questions
        if (q.includes('how many') && q.includes('expense')) {
            if (expenses) {
                return `## 📝 Expense Count\n\nYou have **${expenses.transactionCount}** expense transactions recorded.\n\n• Total Amount: ₹${expenses.totalExpenses?.toLocaleString()}`;
            }
        }

        // Overdue/receivables question
        if (q.includes('overdue') || (q.includes('pending') && q.includes('payment'))) {
            if (receivables) {
                return `## ⚠️ Overdue Payments\n\nYou have **${receivables.overdueCount || 0}** overdue invoices worth **₹${receivables.overdueAmount?.toLocaleString() || 0}**.\n\n• Total Outstanding: ₹${receivables.totalReceivables?.toLocaleString()}\n• Collection Rate: ${receivables.collectionRate}%`;
            }
        }

        // EXPENSE REDUCTION / CUT COSTS question
        if ((q.includes('reduce') || q.includes('cut') || q.includes('save') || q.includes('lower') || q.includes('decrease')) &&
            (q.includes('expense') || q.includes('cost') || q.includes('spending'))) {
            if (expenses && expenses.topCategories) {
                let response = `## 💡 Expense Reduction Opportunities\n\n`;
                response += `Your **total expenses** are **₹${expenses.totalExpenses?.toLocaleString()}**. Here's where you can cut costs:\n\n`;
                response += `### 📊 Top Expense Categories (Targets for Reduction)\n\n`;

                expenses.topCategories.slice(0, 5).forEach((cat, i) => {
                    const potentialSaving = Math.round(cat.amount * 0.15);
                    response += `${i + 1}. **${cat.category}**: ₹${cat.amount.toLocaleString()}\n`;
                    response += `   → 15% reduction = **₹${potentialSaving.toLocaleString()} saved**\n\n`;
                });

                response += `### 🎯 Recommendations\n\n`;
                response += `1. **Review your highest expense:** ${expenses.topCategories[0]?.category} (₹${expenses.topCategories[0]?.amount.toLocaleString()})\n`;
                response += `2. **Negotiate with vendors** for better rates\n`;
                response += `3. **Set spending limits** for discretionary categories\n`;
                response += `4. **Target 10% overall reduction** = **₹${Math.round(expenses.totalExpenses * 0.1).toLocaleString()} saved**`;

                return response;
            }
        }

        // CASH FLOW question
        if (q.includes('cash flow') || q.includes('cashflow') || (q.includes('how') && q.includes('doing')) ||
            (q.includes('how') && q.includes('business'))) {
            if (cashFlow) {
                const status = cashFlow.netCashFlow >= 0 ? '✅ Positive' : '❌ Negative';
                let response = `## 💰 Cash Flow Analysis\n\n`;
                response += `Your cash flow is **${status}**\n\n`;
                response += `• **Net Cash Flow:** ₹${cashFlow.netCashFlow?.toLocaleString()}\n`;
                response += `• **Revenue:** ₹${cashFlow.totalSales?.toLocaleString()}\n`;
                response += `• **Expenses:** ₹${cashFlow.totalExpenses?.toLocaleString()}\n`;
                response += `• **Profit Margin:** ${cashFlow.profitMargin}%\n\n`;

                if (cashFlow.netCashFlow >= 0) {
                    response += `✅ **Good news!** You're making ₹${cashFlow.netCashFlow?.toLocaleString()} profit.`;
                } else {
                    response += `⚠️ **Action needed!** You're losing ₹${Math.abs(cashFlow.netCashFlow)?.toLocaleString()}. Reduce expenses or increase revenue.`;
                }
                return response;
            }
        }

        // RECEIVABLES ANALYSIS question
        if (q.includes('receivable') || q.includes('owed') || q.includes('collect')) {
            if (receivables) {
                let response = `## 💳 Receivables Analysis\n\n`;
                response += `**Total Outstanding:** ₹${receivables.totalReceivables?.toLocaleString()}\n\n`;

                if (receivables.overdueCount > 0) {
                    response += `### ⚠️ Overdue (Needs Immediate Attention)\n`;
                    response += `• **${receivables.overdueCount} invoices** worth **₹${receivables.overdueAmount?.toLocaleString()}**\n\n`;
                }

                response += `### 📈 Collection Stats\n`;
                response += `• Collection Rate: ${receivables.collectionRate}%\n`;
                response += `• Upcoming (Due in 7 days): ${receivables.agingBreakdown?.dueSoon || 0} invoices\n\n`;

                response += `### 🎯 Action Items\n`;
                response += `1. Follow up on overdue invoices immediately\n`;
                response += `2. Send reminders for upcoming due dates\n`;
                response += `3. Consider early payment discounts`;

                return response;
            }
        }

        // RISK question
        if (q.includes('risk') || q.includes('warning') || q.includes('problem') || q.includes('issue')) {
            if (risks && risks.riskCount > 0) {
                let response = `## ⚠️ Business Risk Analysis\n\n`;
                response += `**${risks.riskCount} risks identified:**\n\n`;

                risks.risks?.forEach((risk, i) => {
                    response += `### ${i + 1}. ${risk.title}\n`;
                    response += `**Severity:** ${risk.severity || 'Medium'}\n\n`;
                    response += `${risk.description}\n\n`;
                    if (risk.recommendation) {
                        response += `💡 **Recommendation:** ${risk.recommendation}\n\n`;
                    }
                });

                return response;
            } else {
                return `## ✅ Risk Assessment\n\nNo significant risks detected! Your business appears to be in good health.`;
            }
        }

        // For general/complex queries - return full report
        return this.generateFullReport(cashFlow, sales, expenses, receivables, risks);
    }

    // Full report for complex queries
    generateFullReport(cashFlow, sales, expenses, receivables, risks) {
        let response = '## 📊 Financial Overview\n\n';

        if (cashFlow) {
            response += `**Financial Health:** ${cashFlow.status}\n\n`;
            response += `• Net Cash Flow: **₹${cashFlow.netCashFlow?.toLocaleString() || 0}**\n`;
            response += `• Profit Margin: **${cashFlow.profitMargin || 0}%**\n`;
            response += `• Revenue: ₹${cashFlow.totalSales?.toLocaleString() || 0}\n`;
            response += `• Expenses: ₹${cashFlow.totalExpenses?.toLocaleString() || 0}\n\n`;
        }

        if (expenses) {
            response += `### Expenses\n`;
            response += `• Average: **₹${expenses.averageExpense?.toLocaleString() || 0}** per transaction\n`;
            response += `• Total: ₹${expenses.totalExpenses?.toLocaleString()}\n\n`;
        }

        if (receivables && receivables.overdueCount > 0) {
            response += `### ⚠️ Attention Needed\n`;
            response += `• ${receivables.overdueCount} overdue invoices (₹${receivables.overdueAmount?.toLocaleString()})\n\n`;
        }

        if (risks && risks.riskCount > 0) {
            response += `### Risks\n`;
            risks.risks?.slice(0, 2).forEach(r => {
                response += `• **${r.title}:** ${r.description}\n`;
            });
        }

        return response;
    }
}

module.exports = CashPulseAgent;
