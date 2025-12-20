const Sale = require('../models/Sale');
const Expense = require('../models/Expense');
const Inventory = require('../models/Inventory');
const Receivable = require('../models/Receivable');
const ForecastResult = require('../models/ForecastResult');
const RiskHistory = require('../models/RiskHistory');

const calculateMovingAverage = async () => {
    // Calculate 30-day moving average of sales
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const sales = await Sale.find({ date: { $gte: thirtyDaysAgo } });
    if (sales.length === 0) return 0;

    const totalSales = sales.reduce((acc, sale) => acc + sale.amount, 0);
    // Be careful with divider: is it 30 days or number of days with sales? 
    // Moving average typically implies over the time period.
    return totalSales / 30;
};

const runForecast = async (req, res) => {
    try {
        const { currentCash = 0, days = 30, modifications } = req.body;

        // 1. Calculate Daily Sales Projection
        const dailySales = await calculateMovingAverage();

        let runningCash = Number(currentCash);
        const forecastData = [];
        let lowestBalance = runningCash;
        let lowestBalanceDate = new Date();
        const causes = new Set();
        const isSimulation = !!modifications;

        // Data fetching optimization: fetch all relevant future items once
        const startDate = new Date();
        const endDate = new Date();
        endDate.setDate(endDate.getDate() + days + (isSimulation ? 30 : 0)); // Fetch extra buffer for delays

        // Fetch future items
        // Note: We'll match just by day, ignoring time, to be safe
        let receivables = await Receivable.find({
            expectedPaymentDate: { $gte: startDate, $lte: endDate }
        });

        let inventoryPayments = await Inventory.find({
            expectedPaymentDate: { $gte: startDate, $lte: endDate }
        });

        // Expenses might be explicitly future dated
        const expenses = await Expense.find({
            date: { $gte: startDate, $lte: endDate }
        });

        // Apply Modifications (Simulation)
        // Apply Modifications (Simulation)
        if (modifications) {
            const {
                inventoryDelays,
                receivableAdjustments,
                globalInventoryDelayDays,
                globalReceivablesAcceleratePercent
            } = modifications;

            if (globalInventoryDelayDays) {
                // Shift ALL inventory payments
                inventoryPayments = inventoryPayments.map(inv => {
                    const newDate = new Date(inv.expectedPaymentDate);
                    newDate.setDate(newDate.getDate() + globalInventoryDelayDays);
                    return { ...inv.toObject(), expectedPaymentDate: newDate };
                });
            } else if (inventoryDelays) {
                // Specific delays
                inventoryPayments = inventoryPayments.map(inv => {
                    const mod = inventoryDelays.find(m => m.id === inv._id.toString());
                    if (mod) {
                        const newDate = new Date(inv.expectedPaymentDate);
                        newDate.setDate(newDate.getDate() + mod.days);
                        return { ...inv.toObject(), expectedPaymentDate: newDate };
                    }
                    return inv;
                });
            }

            if (globalReceivablesAcceleratePercent) {
                // Accelerate a percentage of ALL receivables
                // We will reduce each receivable by X% and add that X% sum to runningCash (Day 0)
                const percent = globalReceivablesAcceleratePercent / 100;

                receivables = receivables.map(rec => {
                    const collectedAmount = rec.amountDue * percent;
                    runningCash += collectedAmount; // Add to immediate cash
                    // Remaining amount stays for future date
                    return { ...rec.toObject(), amountDue: rec.amountDue - collectedAmount };
                });
            } else if (receivableAdjustments) {
                receivables = receivables.map(rec => {
                    const mod = receivableAdjustments.find(m => m.id === rec._id.toString());
                    if (mod && mod.collectedNow) {
                        runningCash += rec.amountDue;
                        return null;
                    }
                    return rec;
                }).filter(Boolean);
            }
        }

        for (let i = 1; i <= days; i++) {
            const currentDate = new Date();
            currentDate.setDate(currentDate.getDate() + i);
            currentDate.setHours(0, 0, 0, 0);

            // Inflows
            let dailyInflow = dailySales; // Cash sales projected

            const dayReceivables = receivables.filter(r => {
                const rDate = new Date(r.expectedPaymentDate);
                rDate.setHours(0, 0, 0, 0);
                return rDate.getTime() === currentDate.getTime();
            });
            const receivablesAmount = dayReceivables.reduce((sum, r) => sum + r.amountDue, 0);
            dailyInflow += receivablesAmount;

            // Outflows
            const dayInventory = inventoryPayments.filter(inv => {
                const iDate = new Date(inv.expectedPaymentDate);
                iDate.setHours(0, 0, 0, 0);
                return iDate.getTime() === currentDate.getTime();
            });
            const inventoryAmount = dayInventory.reduce((sum, inv) => sum + inv.reorderCost, 0);

            const dayExpenses = expenses.filter(e => {
                const eDate = new Date(e.date);
                eDate.setHours(0, 0, 0, 0);
                return eDate.getTime() === currentDate.getTime();
            });
            const expenseAmount = dayExpenses.reduce((sum, e) => sum + e.amount, 0);

            const dailyOutflow = inventoryAmount + expenseAmount;

            // Update Cash
            runningCash = runningCash + dailyInflow - dailyOutflow;

            if (runningCash < lowestBalance) {
                lowestBalance = runningCash;
                lowestBalanceDate = new Date(currentDate);
            }

            if (runningCash < 0) {
                if (inventoryAmount > 0) causes.add("Inventory Payment");
                if (expenseAmount > 0) causes.add("Fixed Expense");
                // If no big outflow but still went negative, maybe just low sales?
                if (dailyInflow < dailyOutflow) causes.add("High Outflows vs Inflows");
            }

            forecastData.push({
                day: i,
                date: currentDate,
                predictedCashBalance: runningCash,
                inflows: dailyInflow,
                outflows: dailyOutflow
            });
        }

        // Risk Classification
        let riskLevel = 'Safe';
        if (lowestBalance < 0) {
            riskLevel = 'Critical';
        } else {
            // Runway Calculation: CurrentCash / AvgDailyNetOutflow
            // Need AvgDailyNetOutflow (Burn Rate)
            // Let's look at average daily outflow - average daily inflow from the forecast
            // Or use the equation literally: AvgDailyNetOutflow

            // Calculating total outflows over period
            const totalOutflows = forecastData.reduce((sum, day) => sum + day.outflows, 0);
            const totalInflows = forecastData.reduce((sum, day) => sum + day.inflows, 0);

            const netBurn = totalOutflows - totalInflows;

            if (netBurn > 0) {
                const avgDailyBurn = netBurn / days;
                const runway = currentCash / avgDailyBurn;

                if (runway < 10) riskLevel = 'High Risk';
                else if (runway < 20) riskLevel = 'Warning';

                // Also check if we just ran out in the simulation (already covered by lowestBalance < 0 check)
                // but if lowestBalance > 0 but runway < 20, we set Warning.
            }
        }

        let forecastResult;

        if (!isSimulation) {
            // Save Results
            forecastResult = await ForecastResult.create({
                days,
                data: forecastData,
                lowestBalance,
                lowestBalanceDate,
                riskLevel,
                runwayDays: riskLevel === 'Safe' ? 999 : (runningCash < 0 ? 0 : Math.round(currentCash / ((forecastData.reduce((s, d) => s + d.outflows, 0) - forecastData.reduce((s, d) => s + d.inflows, 0)) / days))) // Approximation
            });

            // Save History
            await RiskHistory.create({
                riskLevel,
                shortfallDate: lowestBalance < 0 ? lowestBalanceDate : null,
                cashBuffer: currentCash,
                causes: Array.from(causes)
            });
        } else {
            // Assume simulation result structure
            forecastResult = {
                days,
                data: forecastData,
                lowestBalance,
                lowestBalanceDate,
                riskLevel,
                runwayDays: riskLevel === 'Safe' ? 999 : (runningCash < 0 ? 0 : Math.round(currentCash / ((forecastData.reduce((s, d) => s + d.outflows, 0) - forecastData.reduce((s, d) => s + d.inflows, 0)) / days)))
            };
        }

        res.status(200).json(forecastResult);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Forecast failed', error: error.message });
    }
};

module.exports = { runForecast };
