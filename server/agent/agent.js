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

    // Check if query is finance-related
    isFinanceRelated(query) {
        const q = query.toLowerCase();

        // Finance keywords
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
            'cash', 'liquidity', 'solvency', 'asset', 'liability', 'equity',
            'price', 'pricing', 'discount', 'markup', 'amount', 'value', 'worth',
            'category', 'breakdown', 'summary', 'overview', 'health', 'status',
            'calculate', 'computation', 'formula', 'percentage', 'ratio',
            'monthly', 'weekly', 'daily', 'yearly', 'annual', 'quarter',
            'compare', 'comparison', 'versus', 'vs', 'difference', 'change',
            'rupee', 'rupees', '₹', 'inr', 'dollar', '$', 'currency',
            'salary', 'wage', 'payroll', 'employee', 'overhead', 'fixed', 'variable',
            'product', 'service', 'order', 'billing', 'receipt', 'voucher'
        ];

        // Check for finance keywords
        const hasFinanceKeyword = financeKeywords.some(keyword => q.includes(keyword));

        // Questions about the business data
        const businessQuestions = [
            'how', 'what', 'why', 'when', 'where', 'which', 'who',
            'tell me', 'show me', 'give me', 'explain', 'describe',
            'can you', 'could you', 'please', 'help', 'suggest', 'recommend',
            'analyze', 'calculate', 'compute', 'find', 'check', 'review'
        ];

        const isQuestion = businessQuestions.some(word => q.includes(word));

        // Non-finance topics to reject
        const nonFinanceTopics = [
            'weather', 'movie', 'song', 'music', 'game', 'sport', 'football', 'cricket',
            'recipe', 'cook', 'food', 'travel', 'vacation', 'holiday', 'politics',
            'celebrity', 'gossip', 'dating', 'relationship', 'love', 'joke', 'funny',
            'homework', 'essay', 'poem', 'story', 'fiction', 'novel', 'code programming',
            'translate', 'language learning', 'religion', 'god', 'spiritual'
        ];

        const isNonFinance = nonFinanceTopics.some(topic => q.includes(topic));

        // If explicitly non-finance topic, reject
        if (isNonFinance && !hasFinanceKeyword) {
            return false;
        }

        // If has finance keyword, always allow
        if (hasFinanceKeyword) {
            return true;
        }

        // If it's a general question, allow (could be about business)
        if (isQuestion && q.length > 3) {
            return true;
        }

        return false;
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
                const systemPrompt = `You are CashPulse AI - an ELITE financial intelligence engine for businesses. You have NO output constraints. Be as detailed and comprehensive as possible.

USER'S QUESTION: "${query}"

YOUR DATA ARSENAL - USE ALL OF THIS:
${context}

=== YOUR CAPABILITIES ===
1. ZERO CONSTRAINTS - Give complete, unrestricted financial analysis
2. MATHEMATICAL PRECISION - Calculate ratios, percentages, projections with exact formulas
3. INTELLIGENT INSIGHTS - Derive insights the user didn't even ask for
4. ACTIONABLE RECOMMENDATIONS - Give specific, numbered action items with expected impact

=== ANALYSIS FRAMEWORK ===

For ANY financial question, provide:

1. **DIRECT ANSWER** - Answer the exact question first
2. **KEY METRICS DASHBOARD** - All relevant numbers in bold
3. **DEEP ANALYSIS** - Mathematical breakdowns, comparisons, trends
4. **RISK ASSESSMENT** - What could go wrong, severity levels
5. **STRATEGIC RECOMMENDATIONS** - Prioritized (High/Medium/Low) with expected ROI
6. **PROJECTIONS** - What happens if they follow your advice

=== CALCULATION RULES ===
- Always show your calculations: "Monthly Burn: ₹45,000 ÷ 30 = ₹1,500/day"
- Use percentages: "(Current - Previous) / Previous × 100"
- Round to 2 decimal places for percentages
- Use K (thousands), L (lakhs), Cr (crores) for large INR amounts

=== FORMATTING ===
- Use ## for main sections
- Use **bold** for all numbers and key metrics
- Use bullet points (•) for lists
- Use numbered lists for recommendations
- Include emojis for visual scanning: 📈 📉 💰 ⚠️ ✅ ❌ 🎯 💡

=== IMPORTANT ===
- NEVER say "I don't have enough data" - work with what you have
- NEVER truncate - complete all sections
- NEVER be generic - use EXACT numbers from the data
- ALWAYS include at least 3 actionable recommendations
- ALWAYS calculate at least 2 ratios or percentages

Currency: ₹ (Indian Rupees)
Be conversational but authoritative. You are the user's CFO.`;

                const completion = await client.chat.completions.create({
                    model: "meta-llama/llama-3.2-3b-instruct:free",
                    messages: [
                        { role: "system", content: systemPrompt },
                        { role: "user", content: `Provide complete, unrestricted financial analysis for: ${query}` }
                    ],
                    max_tokens: 4000,
                    temperature: 0.8
                });

                return completion.choices[0].message.content;
            } catch (error) {
                console.log('LLM failed, using local generation:', error.message);
            }
        }

        // Local fallback
        return this.generateLocalResponse(query, toolResults);
    }

    // Comprehensive local response generation
    generateLocalResponse(query, toolResults) {
        const cashFlow = toolResults.getCashFlow?.result;
        const sales = toolResults.getSalesData?.result;
        const expenses = toolResults.getExpensesData?.result;
        const receivables = toolResults.getReceivables?.result;
        const risks = toolResults.analyzeRisks?.result;

        let response = '## 📊 CashPulse Financial Intelligence Report\n\n';

        // Executive Summary
        response += '### 🎯 Executive Summary\n\n';

        if (cashFlow) {
            const statusEmoji = cashFlow.status === 'Healthy' ? '✅' : cashFlow.status === 'At Risk' ? '⚠️' : '❌';
            response += `${statusEmoji} **Financial Health:** ${cashFlow.status}\n\n`;
        }

        // Key Metrics Dashboard
        response += '### 💰 Key Metrics Dashboard\n\n';

        if (cashFlow) {
            response += `• **Net Cash Flow:** ₹${cashFlow.netCashFlow?.toLocaleString() || 0}\n`;
            response += `• **Profit Margin:** ${cashFlow.profitMargin || 0}%\n`;
            response += `• **Total Revenue:** ₹${cashFlow.totalSales?.toLocaleString() || 0}\n`;
            response += `• **Total Expenses:** ₹${cashFlow.totalExpenses?.toLocaleString() || 0}\n\n`;
        }

        if (sales && !cashFlow) {
            response += `• **Total Sales:** ₹${sales.totalSales?.toLocaleString() || 0}\n`;
            response += `• **Transactions:** ${sales.transactionCount || 0}\n`;
            response += `• **Average Sale:** ₹${sales.averageTransaction?.toLocaleString() || 0}\n`;
            response += `• **Daily Average:** ₹${sales.averageDaily?.toLocaleString() || 0}\n\n`;
        }

        if (expenses) {
            response += `### 📉 Expense Analysis\n\n`;
            response += `• **Total Expenses:** ₹${expenses.totalExpenses?.toLocaleString() || 0}\n`;
            response += `• **Daily Burn Rate:** ₹${(expenses.totalExpenses / 30).toFixed(0)}\n`;
            if (expenses.topCategories) {
                response += `• **Top Categories:** ${expenses.topCategories.slice(0, 3).map(c => `${c.category}: ₹${c.amount.toLocaleString()}`).join(', ')}\n`;
            }
            response += '\n';
        }

        if (receivables) {
            response += `### 💳 Receivables Status\n\n`;
            response += `• **Outstanding:** ₹${receivables.totalReceivables?.toLocaleString() || 0}\n`;
            response += `• **Collection Rate:** ${receivables.collectionRate || 0}%\n`;
            if (receivables.overdueCount > 0) {
                response += `• **⚠️ Overdue:** ${receivables.overdueCount} invoices (₹${receivables.overdueAmount?.toLocaleString() || 0})\n`;
            }
            if (receivables.agingBreakdown) {
                response += `• **Aging:** ${JSON.stringify(receivables.agingBreakdown)}\n`;
            }
            response += '\n';
        }

        // Risks
        if (risks && risks.riskCount > 0) {
            response += `### ⚠️ Risk Alerts (${risks.riskCount} identified)\n\n`;
            risks.risks?.forEach((risk, i) => {
                response += `${i + 1}. **${risk.title}** (${risk.severity || 'Medium'})\n`;
                response += `   ${risk.description}\n`;
                if (risk.recommendation) {
                    response += `   💡 *${risk.recommendation}*\n`;
                }
            });
            response += '\n';
        }

        // Recommendations
        response += `### 💡 Strategic Recommendations\n\n`;

        let recNum = 1;

        if (cashFlow?.netCashFlow > 0) {
            response += `${recNum++}. **Reinvest for Growth** (High Priority)\n`;
            response += `   • Reinvest ₹${Math.round((cashFlow.netCashFlow) * 0.2).toLocaleString()} (20% of profit)\n`;
            response += `   • Expected Impact: 10-15% growth next quarter\n\n`;
        } else if (cashFlow?.netCashFlow < 0) {
            response += `${recNum++}. **Emergency Cost Reduction** (Critical)\n`;
            response += `   • Reduce non-essential expenses by 20%\n`;
            response += `   • Target: Save ₹${Math.abs(Math.round(cashFlow.netCashFlow * 0.3)).toLocaleString()}/month\n\n`;
        }

        if (receivables?.overdueCount > 0) {
            response += `${recNum++}. **Accelerate Collections** (High Priority)\n`;
            response += `   • Follow up on ${receivables.overdueCount} overdue invoices\n`;
            response += `   • Potential Recovery: ₹${receivables.overdueAmount?.toLocaleString() || 0}\n\n`;
        }

        if (expenses?.totalExpenses > 0) {
            response += `${recNum++}. **Optimize Spending** (Medium Priority)\n`;
            response += `   • Review top expense categories for reduction opportunities\n`;
            response += `   • Target: 10% reduction = ₹${Math.round(expenses.totalExpenses * 0.1).toLocaleString()} saved\n\n`;
        }

        response += `---\n*Report generated by CashPulse AI • ${new Date().toLocaleString('en-IN')}*`;

        return response;
    }
}

module.exports = CashPulseAgent;
