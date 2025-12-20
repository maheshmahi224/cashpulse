import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell, BarChart, Bar } from 'recharts';
import {
    AlertTriangle, TrendingDown, Zap, LogOut, LayoutDashboard, Wallet,
    ArrowUpCircle, ArrowDownCircle, Upload, Sparkles, Settings,
    Users, Bot, ArrowRight,
    TrendingUp, Calendar, Activity, Clock, Target, Bell, Flame, Gauge
} from 'lucide-react';
import api from '../api/axios';
import AuthContext from '../contexts/AuthContext';

const Dashboard = () => {
    const { logout, user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [forecast, setForecast] = useState(null);
    const [loading, setLoading] = useState(true);
    const [aiExplanation, setAiExplanation] = useState(null);
    const [explanationLoading, setExplanationLoading] = useState(false);
    const [currentCash, setCurrentCash] = useState(100000);

    // Data states
    const [topDebtors, setTopDebtors] = useState([]);
    const [recentTransactions, setRecentTransactions] = useState([]);
    const [revenueVsExpenses, setRevenueVsExpenses] = useState([]);
    const [expenseBreakdown, setExpenseBreakdown] = useState([]);
    const [dailyProfit, setDailyProfit] = useState([]);
    const [metrics, setMetrics] = useState({
        totalReceivables: 0,
        totalExpenses: 0,
        totalSales: 0,
        netProfit: 0,
        burnRate: 0,
        salesTrend: 0,
        expensesTrend: 0,
        salesCount: 0,
        expensesCount: 0
    });
    const [alerts, setAlerts] = useState([]);

    // NEW: Additional feature states
    const [weeklyComparison, setWeeklyComparison] = useState({ thisWeek: 0, lastWeek: 0, change: 0 });
    const [healthScore, setHealthScore] = useState(75);
    const [anomalies, setAnomalies] = useState([]);
    const [monthlyGoal, setMonthlyGoal] = useState({ target: 500000, current: 0, percentage: 0 });

    // Simulation states
    const [simInventoryDelay, setSimInventoryDelay] = useState(0);
    const [simReceivablesPercent, setSimReceivablesPercent] = useState(0);

    const COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'];

    const runForecast = async () => {
        setLoading(true);
        try {
            let modifications = null;
            if (simInventoryDelay > 0 || simReceivablesPercent > 0) {
                modifications = {
                    globalInventoryDelayDays: simInventoryDelay,
                    globalReceivablesAcceleratePercent: simReceivablesPercent
                };
            }

            const payload = { currentCash, days: 30, modifications };
            const { data } = await api.post('/forecast/run', payload);
            setForecast(data);
        } catch (error) {
            console.error("Forecast error:", error);
        }
        setLoading(false);
    };

    useEffect(() => {
        runForecast();
    }, [simInventoryDelay, simReceivablesPercent, currentCash]);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [salesRes, expRes, recRes] = await Promise.all([
                    api.get('/data/sales'),
                    api.get('/data/expenses'),
                    api.get('/data/receivables')
                ]);

                const salesArr = Array.isArray(salesRes.data) ? salesRes.data : [];
                const expensesArr = Array.isArray(expRes.data) ? expRes.data : [];
                const recArr = Array.isArray(recRes.data) ? recRes.data : [];

                // Recent transactions
                const sales = salesArr.map(s => ({ ...s, type: 'income' }));
                const expenses = expensesArr.map(e => ({ ...e, type: 'expense' }));
                const allTxns = [...sales, ...expenses]
                    .sort((a, b) => new Date(b.date) - new Date(a.date))
                    .slice(0, 5);
                setRecentTransactions(allTxns);

                // Top Debtors
                const now = new Date();
                const debtors = recArr
                    .filter(r => r.status !== 'Paid')
                    .map(r => {
                        const dueDate = new Date(r.expectedPaymentDate || r.invoiceDate);
                        const diffTime = now - dueDate;
                        const diffDays = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
                        return {
                            name: r.customerName,
                            amount: r.amountDue,
                            daysOverdue: diffDays,
                            status: r.status
                        };
                    })
                    .sort((a, b) => b.amount - a.amount)
                    .slice(0, 4);
                setTopDebtors(debtors);

                // Revenue vs Expenses Chart Data (Daily - Last 30 days)
                const dailyData = {};
                const thirtyDaysAgo = new Date();
                thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

                for (let i = 0; i < 30; i++) {
                    const d = new Date();
                    d.setDate(d.getDate() - (29 - i));
                    const dateKey = d.toISOString().split('T')[0];
                    dailyData[dateKey] = { date: dateKey, revenue: 0, expenses: 0 };
                }

                salesArr.forEach(s => {
                    const saleDate = new Date(s.date);
                    if (saleDate >= thirtyDaysAgo) {
                        const dateKey = saleDate.toISOString().split('T')[0];
                        if (dailyData[dateKey]) dailyData[dateKey].revenue += s.amount;
                    }
                });
                expensesArr.forEach(e => {
                    const expDate = new Date(e.date);
                    if (expDate >= thirtyDaysAgo) {
                        const dateKey = expDate.toISOString().split('T')[0];
                        if (dailyData[dateKey]) dailyData[dateKey].expenses += e.amount;
                    }
                });
                const chartData = Object.values(dailyData)
                    .sort((a, b) => new Date(a.date) - new Date(b.date))
                    .map(d => ({
                        ...d,
                        date: new Date(d.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
                        profit: d.revenue - d.expenses
                    }));
                setRevenueVsExpenses(chartData);

                // Daily Profit Chart (last 14 days)
                setDailyProfit(chartData.slice(-14));

                // Expense Breakdown by Category
                const categoryTotals = {};
                expensesArr.forEach(e => {
                    const cat = e.category || 'Other';
                    categoryTotals[cat] = (categoryTotals[cat] || 0) + e.amount;
                });
                const breakdownData = Object.entries(categoryTotals)
                    .map(([name, value]) => ({ name, value }))
                    .sort((a, b) => b.value - a.value)
                    .slice(0, 6);
                setExpenseBreakdown(breakdownData);

                // Burn Rate
                const totalExp = expensesArr.reduce((sum, e) => sum + e.amount, 0);
                const burnRate = totalExp / 30;

                // Metrics with trends
                const totalReceivables = recArr.filter(r => r.status !== 'Paid').reduce((sum, r) => sum + r.amountDue, 0);
                const totalSales = salesArr.reduce((sum, s) => sum + s.amount, 0);

                // Calculate trends (last 7 days vs previous 7 days)
                const sevenDaysAgo = new Date();
                sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
                const fourteenDaysAgo = new Date();
                fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);

                const recentSales = salesArr.filter(s => new Date(s.date) >= sevenDaysAgo).reduce((sum, s) => sum + s.amount, 0);
                const prevSales = salesArr.filter(s => new Date(s.date) >= fourteenDaysAgo && new Date(s.date) < sevenDaysAgo).reduce((sum, s) => sum + s.amount, 0);
                const salesTrend = prevSales > 0 ? Math.round(((recentSales - prevSales) / prevSales) * 100) : 0;

                const recentExp = expensesArr.filter(e => new Date(e.date) >= sevenDaysAgo).reduce((sum, e) => sum + e.amount, 0);
                const prevExp = expensesArr.filter(e => new Date(e.date) >= fourteenDaysAgo && new Date(e.date) < sevenDaysAgo).reduce((sum, e) => sum + e.amount, 0);
                const expensesTrend = prevExp > 0 ? Math.round(((recentExp - prevExp) / prevExp) * 100) : 0;

                setMetrics({
                    totalReceivables,
                    totalExpenses: totalExp,
                    totalSales,
                    netProfit: totalSales - totalExp,
                    burnRate,
                    salesTrend,
                    expensesTrend,
                    salesCount: salesArr.length,
                    expensesCount: expensesArr.length
                });

                // Alerts
                const overdue = recArr.filter(r => r.status === 'Overdue');
                const newAlerts = [];
                if (overdue.length > 0) {
                    newAlerts.push({
                        id: 1,
                        title: 'Overdue Payments',
                        desc: `₹${overdue.reduce((sum, r) => sum + r.amountDue, 0).toLocaleString()} pending`,
                        type: 'danger'
                    });
                }
                setAlerts(newAlerts);

                // NEW: Weekly Comparison - This week vs Last week
                const today = new Date();
                const startOfThisWeek = new Date(today);
                startOfThisWeek.setDate(today.getDate() - today.getDay());
                const startOfLastWeek = new Date(startOfThisWeek);
                startOfLastWeek.setDate(startOfLastWeek.getDate() - 7);

                const thisWeekSales = salesArr
                    .filter(s => new Date(s.date) >= startOfThisWeek)
                    .reduce((sum, s) => sum + s.amount, 0);
                const lastWeekSales = salesArr
                    .filter(s => new Date(s.date) >= startOfLastWeek && new Date(s.date) < startOfThisWeek)
                    .reduce((sum, s) => sum + s.amount, 0);
                const weeklyChange = lastWeekSales > 0 ? Math.round(((thisWeekSales - lastWeekSales) / lastWeekSales) * 100) : 0;
                setWeeklyComparison({ thisWeek: thisWeekSales, lastWeek: lastWeekSales, change: weeklyChange });

                // NEW: Business Health Score (0-100)
                let score = 50; // Base score
                const profitMargin = totalSales > 0 ? ((totalSales - totalExp) / totalSales) * 100 : 0;
                if (profitMargin > 20) score += 20;
                else if (profitMargin > 10) score += 10;
                else if (profitMargin < 0) score -= 20;

                if (overdue.length === 0) score += 15;
                else if (overdue.length <= 3) score += 5;
                else score -= 10;

                if (salesTrend > 10) score += 15;
                else if (salesTrend > 0) score += 5;
                else if (salesTrend < -10) score -= 10;

                setHealthScore(Math.max(0, Math.min(100, score)));

                // NEW: Anomaly Detection
                const detectedAnomalies = [];

                // Check for unusual expenses
                const avgExpense = totalExp / (expensesArr.length || 1);
                const largeExpenses = expensesArr.filter(e => e.amount > avgExpense * 3);
                if (largeExpenses.length > 0) {
                    detectedAnomalies.push({
                        type: 'expense',
                        message: `${largeExpenses.length} unusually large expense${largeExpenses.length > 1 ? 's' : ''} detected`,
                        severity: 'warning'
                    });
                }

                // Check for sales drop
                if (salesTrend < -20) {
                    detectedAnomalies.push({
                        type: 'sales',
                        message: `Sales dropped ${Math.abs(salesTrend)}% vs last week`,
                        severity: 'danger'
                    });
                }

                // Check for high overdue
                if (overdue.length > 5) {
                    detectedAnomalies.push({
                        type: 'receivables',
                        message: `${overdue.length} invoices are overdue`,
                        severity: 'danger'
                    });
                }

                setAnomalies(detectedAnomalies);

                // NEW: Monthly Goal Progress
                const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
                const thisMonthSales = salesArr
                    .filter(s => new Date(s.date) >= startOfMonth)
                    .reduce((sum, s) => sum + s.amount, 0);
                const monthlyTarget = 500000; // Can be made dynamic later
                const goalPercentage = Math.min(100, Math.round((thisMonthSales / monthlyTarget) * 100));
                setMonthlyGoal({ target: monthlyTarget, current: thisMonthSales, percentage: goalPercentage });

            } catch (error) {
                console.error("Dashboard data error:", error);
            }
        };
        fetchDashboardData();
    }, [currentCash]);

    const toggleInventoryDelay = () => {
        setSimInventoryDelay(prev => prev === 0 ? 7 : 0);
    };

    const toggleReceivablesAccel = () => {
        setSimReceivablesPercent(prev => prev === 0 ? 20 : 0);
    };

    const getExplanation = async () => {
        if (!forecast) return;
        setExplanationLoading(true);
        try {
            const contextPayload = {
                riskLevel: forecast.riskLevel,
                shortfallDays: forecast.lowestBalance < 0 ?
                    forecast.data.find(d => d.predictedCashBalance < 0)?.day : null,
                currentCash: currentCash,
                causes: []
            };
            const { data } = await api.post('/ai/explain', contextPayload);
            setAiExplanation(data.explanation);
        } catch (error) {
            console.error("AI Error:", error);
        }
        setExplanationLoading(false);
    };

    const handleLogout = () => {
        if (window.confirm('Are you sure you want to logout?')) {
            logout();
            navigate('/');
        }
    };

    const formatCurrency = (value) => {
        if (value >= 10000000) return `₹${(value / 10000000).toFixed(1)}Cr`;
        if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
        if (value >= 1000) return `₹${(value / 1000).toFixed(0)}K`;
        return `₹${value.toLocaleString()}`;
    };

    const runwayDays = metrics.burnRate > 0 ? Math.floor(currentCash / metrics.burnRate) : '365+';

    const Sidebar = () => (
        <aside className="w-56 bg-white border-r hidden md:flex flex-col p-4 gap-4 sticky top-0 h-screen">
            <div className="flex items-center gap-2 px-2 mb-2">
                <div className="bg-blue-600 text-white p-1.5 rounded-lg">
                    <Wallet className="w-4 h-4" />
                </div>
                <span className="text-lg font-bold text-gray-900">CashPulse</span>
            </div>
            <nav className="flex flex-col gap-1">
                <button className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-50 text-blue-600 font-medium text-sm">
                    <LayoutDashboard className="w-4 h-4" /> Dashboard
                </button>
                <button onClick={() => navigate('/income')} className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-50 text-gray-600 text-sm text-left">
                    <TrendingUp className="w-4 h-4" /> Income
                </button>
                <button onClick={() => navigate('/expenses')} className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-50 text-gray-600 text-sm text-left">
                    <TrendingDown className="w-4 h-4" /> Expenses
                </button>
                <button onClick={() => navigate('/receivables')} className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-50 text-gray-600 text-sm text-left">
                    <Zap className="w-4 h-4" /> Due Payers
                </button>
                <button onClick={() => navigate('/upload')} className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-50 text-gray-600 text-sm text-left">
                    <Upload className="w-4 h-4" /> Upload Data
                </button>
                <button onClick={() => navigate('/ai-analysis')} className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-50 text-gray-600 text-sm text-left">
                    <Sparkles className="w-4 h-4" /> AI Analysis
                </button>
                <button onClick={() => navigate('/settings')} className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-50 text-gray-600 text-sm text-left">
                    <Settings className="w-4 h-4" /> Settings
                </button>
            </nav>
            <div className="mt-auto">
                <button onClick={handleLogout} className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-red-50 text-red-500 text-sm w-full">
                    <LogOut className="w-4 h-4" /> Sign Out
                </button>
            </div>
        </aside>
    );

    if (loading && !forecast) return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="flex flex-col items-center gap-3">
                <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                <div className="text-sm text-gray-500">Loading dashboard...</div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen w-full bg-gray-50 text-gray-900 flex">
            <Sidebar />

            <main className="flex-1 p-4 md:p-6 overflow-y-auto">
                <div className="max-w-6xl mx-auto space-y-6">
                    {/* Header */}
                    <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div>
                            <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>
                            <p className="text-sm text-gray-500">Welcome back, {user?.name || 'User'}</p>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="text-right">
                                <p className="text-xs text-gray-500">Current Cash</p>
                                <p className="text-lg font-bold text-gray-900">₹{currentCash.toLocaleString()}</p>
                            </div>
                            <button onClick={() => navigate('/upload')} className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                                <Upload className="w-4 h-4" />
                            </button>
                        </div>
                    </header>

                    {/* AI Agent Banner */}
                    <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 p-4 rounded-xl text-white flex items-center justify-between hover:shadow-lg transition-shadow cursor-pointer" onClick={() => navigate('/ai-analysis')}>
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                                <Bot className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="font-bold text-sm">AI Financial Advisor</h3>
                                <p className="text-xs text-white/80">Get instant insights about your business performance</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-2 px-4 py-2 bg-white/20 rounded-lg hover:bg-white/30 transition-colors">
                            <span className="text-sm font-medium">Ask AI</span>
                            <ArrowRight className="w-4 h-4" />
                        </div>
                    </div>

                    {/* Gradient Metric Cards */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        {/* Revenue Card */}
                        <div className="bg-gradient-to-br from-green-500 to-emerald-600 p-4 rounded-xl text-white shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-xs text-white/80">Total Revenue</span>
                                <TrendingUp className="w-4 h-4 text-white/60" />
                            </div>
                            <div className="text-2xl font-bold">{formatCurrency(metrics.totalSales)}</div>
                            <div className="flex items-center justify-between mt-2">
                                <span className="text-xs text-white/70">{metrics.salesCount} transactions</span>
                                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${metrics.salesTrend >= 0 ? 'bg-white/20' : 'bg-red-500/30'}`}>
                                    {metrics.salesTrend >= 0 ? '↑' : '↓'} {Math.abs(metrics.salesTrend)}%
                                </span>
                            </div>
                        </div>

                        {/* Expenses Card */}
                        <div className="bg-gradient-to-br from-red-500 to-rose-600 p-4 rounded-xl text-white shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-xs text-white/80">Total Expenses</span>
                                <TrendingDown className="w-4 h-4 text-white/60" />
                            </div>
                            <div className="text-2xl font-bold">{formatCurrency(metrics.totalExpenses)}</div>
                            <div className="flex items-center justify-between mt-2">
                                <span className="text-xs text-white/70">{metrics.expensesCount} transactions</span>
                                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${metrics.expensesTrend <= 0 ? 'bg-white/20' : 'bg-red-300/30'}`}>
                                    {metrics.expensesTrend >= 0 ? '↑' : '↓'} {Math.abs(metrics.expensesTrend)}%
                                </span>
                            </div>
                        </div>

                        {/* Net Profit Card */}
                        <div className={`bg-gradient-to-br ${metrics.netProfit >= 0 ? 'from-blue-500 to-indigo-600' : 'from-gray-600 to-gray-700'} p-4 rounded-xl text-white shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all`}>
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-xs text-white/80">Net Profit</span>
                                <Activity className="w-4 h-4 text-white/60" />
                            </div>
                            <div className="text-2xl font-bold">{formatCurrency(Math.abs(metrics.netProfit))}</div>
                            <div className="flex items-center justify-between mt-2">
                                <span className="text-xs text-white/70">{metrics.netProfit >= 0 ? 'Profit' : 'Loss'}</span>
                                <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-white/20">
                                    {((metrics.netProfit / (metrics.totalSales || 1)) * 100).toFixed(1)}% margin
                                </span>
                            </div>
                        </div>

                        {/* Receivables Card */}
                        <div className="bg-gradient-to-br from-amber-500 to-orange-600 p-4 rounded-xl text-white shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-xs text-white/80">Receivables</span>
                                <Zap className="w-4 h-4 text-white/60" />
                            </div>
                            <div className="text-2xl font-bold">{formatCurrency(metrics.totalReceivables)}</div>
                            <div className="flex items-center justify-between mt-2">
                                <span className="text-xs text-white/70">Pending</span>
                                <button onClick={() => navigate('/receivables')} className="text-xs font-medium px-2 py-0.5 rounded-full bg-white/20 hover:bg-white/30 transition-colors">
                                    Collect →
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* NEW FEATURES ROW */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        {/* ⏱️ Cash Runway Counter */}
                        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all">
                            <div className="flex items-center gap-2 mb-2">
                                <div className="p-2 bg-blue-100 rounded-lg">
                                    <Clock className="w-4 h-4 text-blue-600" />
                                </div>
                                <span className="text-xs text-gray-500">Cash Runway</span>
                            </div>
                            <div className="text-2xl font-bold text-gray-900">
                                {runwayDays} <span className="text-sm font-normal text-gray-400">days</span>
                            </div>
                            <p className="text-xs text-gray-400 mt-1">Until cash runs out</p>
                            <div className="mt-2 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                                <div
                                    className={`h-full rounded-full transition-all duration-500 ${runwayDays > 60 ? 'bg-green-500' : runwayDays > 30 ? 'bg-yellow-500' : 'bg-red-500'
                                        }`}
                                    style={{ width: `${Math.min(100, (runwayDays / 90) * 100)}%` }}
                                ></div>
                            </div>
                        </div>

                        {/* 🎯 Business Health Score */}
                        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all">
                            <div className="flex items-center gap-2 mb-2">
                                <div className="p-2 bg-purple-100 rounded-lg">
                                    <Gauge className="w-4 h-4 text-purple-600" />
                                </div>
                                <span className="text-xs text-gray-500">Health Score</span>
                            </div>
                            <div className="relative flex items-center justify-center">
                                <svg className="w-20 h-20 transform -rotate-90">
                                    <circle cx="40" cy="40" r="32" fill="none" stroke="#f1f5f9" strokeWidth="8" />
                                    <circle
                                        cx="40" cy="40" r="32" fill="none"
                                        stroke={healthScore >= 70 ? '#22c55e' : healthScore >= 40 ? '#f59e0b' : '#ef4444'}
                                        strokeWidth="8"
                                        strokeDasharray={`${healthScore * 2.01} 201`}
                                        strokeLinecap="round"
                                        className="transition-all duration-1000"
                                    />
                                </svg>
                                <span className="absolute text-lg font-bold text-gray-900">{healthScore}</span>
                            </div>
                            <p className="text-xs text-center text-gray-400 mt-1">
                                {healthScore >= 70 ? '✅ Healthy' : healthScore >= 40 ? '⚠️ Fair' : '❌ At Risk'}
                            </p>
                        </div>

                        {/* 📈 Weekly Comparison */}
                        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all">
                            <div className="flex items-center gap-2 mb-2">
                                <div className="p-2 bg-green-100 rounded-lg">
                                    <TrendingUp className="w-4 h-4 text-green-600" />
                                </div>
                                <span className="text-xs text-gray-500">This Week vs Last</span>
                            </div>
                            <div className="space-y-2">
                                <div className="flex justify-between items-center">
                                    <span className="text-xs text-gray-400">This Week</span>
                                    <span className="text-sm font-bold text-gray-900">{formatCurrency(weeklyComparison.thisWeek)}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span className="text-xs text-gray-400">Last Week</span>
                                    <span className="text-sm text-gray-500">{formatCurrency(weeklyComparison.lastWeek)}</span>
                                </div>
                            </div>
                            <div className={`mt-2 text-center py-1 rounded-lg text-xs font-medium ${weeklyComparison.change >= 0 ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
                                }`}>
                                {weeklyComparison.change >= 0 ? '↑' : '↓'} {Math.abs(weeklyComparison.change)}% change
                            </div>
                        </div>

                        {/* 🔥 Monthly Goal Progress */}
                        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all">
                            <div className="flex items-center gap-2 mb-2">
                                <div className="p-2 bg-orange-100 rounded-lg">
                                    <Target className="w-4 h-4 text-orange-600" />
                                </div>
                                <span className="text-xs text-gray-500">Monthly Goal</span>
                            </div>
                            <div className="text-lg font-bold text-gray-900">
                                {formatCurrency(monthlyGoal.current)} <span className="text-xs font-normal text-gray-400">/ {formatCurrency(monthlyGoal.target)}</span>
                            </div>
                            <div className="mt-2 h-2 bg-gray-100 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-gradient-to-r from-orange-400 to-orange-600 rounded-full transition-all duration-500"
                                    style={{ width: `${monthlyGoal.percentage}%` }}
                                ></div>
                            </div>
                            <p className="text-xs text-gray-400 mt-1 flex justify-between">
                                <span>{monthlyGoal.percentage}% achieved</span>
                                {monthlyGoal.percentage >= 100 && <span className="text-green-500">🎉 Goal Met!</span>}
                            </p>
                        </div>
                    </div>

                    {/* 🔔 Anomaly Alerts */}
                    {anomalies.length > 0 && (
                        <div className="bg-gradient-to-r from-amber-50 to-yellow-50 border border-yellow-200 p-4 rounded-xl">
                            <div className="flex items-center gap-2 mb-3">
                                <Bell className="w-4 h-4 text-amber-600" />
                                <h3 className="text-sm font-semibold text-amber-800">AI Anomaly Alerts</h3>
                            </div>
                            <div className="grid gap-2">
                                {anomalies.map((anomaly, idx) => (
                                    <div key={idx} className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm ${anomaly.severity === 'danger' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                                        }`}>
                                        <span>{anomaly.severity === 'danger' ? '🚨' : '⚠️'}</span>
                                        <span>{anomaly.message}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Charts Row 1 */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Revenue vs Expenses Spline Area Chart */}
                        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-sm font-semibold text-gray-900">Revenue vs Expenses</h3>
                                <span className="text-xs text-gray-400">Last 30 Days</span>
                            </div>
                            <div className="h-[220px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={revenueVsExpenses} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                        <defs>
                                            <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                                                <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                                            </linearGradient>
                                            <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                                                <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                        <XAxis dataKey="date" tick={{ fontSize: 9 }} tickLine={false} axisLine={false} interval={4} />
                                        <YAxis tick={{ fontSize: 10 }} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                                        <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} formatter={(value) => [`₹${value.toLocaleString()}`, '']} />
                                        <Legend wrapperStyle={{ fontSize: '11px' }} />
                                        <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#22c55e" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
                                        <Area type="monotone" dataKey="expenses" name="Expenses" stroke="#ef4444" strokeWidth={2} fillOpacity={1} fill="url(#colorExpenses)" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Expense Breakdown Donut Chart */}
                        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-sm font-semibold text-gray-900">Expense Breakdown</h3>
                                <span className="text-xs text-gray-400">By Category</span>
                            </div>
                            <div className="h-[220px] flex items-center">
                                <ResponsiveContainer width="50%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={expenseBreakdown}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={50}
                                            outerRadius={80}
                                            paddingAngle={2}
                                            dataKey="value"
                                        >
                                            {expenseBreakdown.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip formatter={(value) => [`₹${value.toLocaleString()}`, '']} contentStyle={{ fontSize: '12px', borderRadius: '8px' }} />
                                    </PieChart>
                                </ResponsiveContainer>
                                <div className="flex-1 space-y-2">
                                    {expenseBreakdown.slice(0, 5).map((item, idx) => (
                                        <div key={idx} className="flex items-center justify-between text-xs">
                                            <div className="flex items-center gap-2">
                                                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></div>
                                                <span className="text-gray-600 truncate max-w-[80px]">{item.name}</span>
                                            </div>
                                            <span className="font-medium text-gray-900">{formatCurrency(item.value)}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Charts Row 2 */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Daily Profit Trend Bar Chart */}
                        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-sm font-semibold text-gray-900">Daily Profit Trend</h3>
                                <span className="text-xs text-gray-400">Last 14 Days</span>
                            </div>
                            <div className="h-[200px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={dailyProfit} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                        <XAxis dataKey="date" tick={{ fontSize: 9 }} tickLine={false} axisLine={false} />
                                        <YAxis tick={{ fontSize: 10 }} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                                        <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} formatter={(value) => [`₹${value.toLocaleString()}`, 'Profit']} />
                                        <Bar dataKey="profit" name="Profit" radius={[4, 4, 0, 0]}>
                                            {dailyProfit.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.profit >= 0 ? '#22c55e' : '#ef4444'} />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Recent Transactions */}
                        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-sm font-semibold text-gray-900">Recent Transactions</h3>
                                <button onClick={() => navigate('/income')} className="text-xs text-blue-600 hover:underline">View all →</button>
                            </div>
                            <div className="space-y-3">
                                {recentTransactions.map((txn, idx) => (
                                    <div key={idx} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0 hover:bg-gray-50 rounded-lg px-2 -mx-2 transition-colors">
                                        <div className="flex items-center gap-3">
                                            <div className={`p-2 rounded-lg ${txn.type === 'income' ? 'bg-green-100' : 'bg-red-100'}`}>
                                                {txn.type === 'income' ? (
                                                    <ArrowUpCircle className="w-4 h-4 text-green-600" />
                                                ) : (
                                                    <ArrowDownCircle className="w-4 h-4 text-red-600" />
                                                )}
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-900 truncate max-w-[140px]">{txn.description || txn.category || 'Transaction'}</p>
                                                <p className="text-xs text-gray-400">
                                                    {new Date(txn.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                                                </p>
                                            </div>
                                        </div>
                                        <span className={`text-sm font-bold ${txn.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                                            {txn.type === 'income' ? '+' : '-'}{formatCurrency(txn.amount)}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Bottom Row */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Top Debtors */}
                        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                            <div className="flex items-center justify-between mb-4">
                                <div className="flex items-center gap-2">
                                    <Users className="w-4 h-4 text-gray-600" />
                                    <h3 className="text-sm font-semibold text-gray-900">Top Debtors</h3>
                                </div>
                                <button onClick={() => navigate('/receivables')} className="text-xs text-blue-600 hover:underline">View all →</button>
                            </div>
                            <div className="space-y-3">
                                {topDebtors.length > 0 ? topDebtors.map((debtor, idx) => (
                                    <div key={idx} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                                        <div>
                                            <p className="text-sm font-medium text-gray-900">{debtor.name}</p>
                                            <p className={`text-xs ${debtor.daysOverdue > 0 ? 'text-red-500' : 'text-gray-400'}`}>
                                                {debtor.daysOverdue > 0 ? `${debtor.daysOverdue} days overdue` : 'Pending'}
                                            </p>
                                        </div>
                                        <span className="text-sm font-bold text-gray-900">{formatCurrency(debtor.amount)}</span>
                                    </div>
                                )) : (
                                    <p className="text-sm text-gray-400 text-center py-4">No pending receivables</p>
                                )}
                            </div>
                        </div>

                        {/* Cash Flow Forecast */}
                        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                            <div className="flex items-center justify-between mb-4">
                                <div>
                                    <h3 className="text-sm font-semibold text-gray-900">30-Day Cash Forecast</h3>
                                    <p className="text-xs text-gray-400">Runway: {runwayDays} days</p>
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={toggleInventoryDelay} className={`px-2 py-1 text-xs rounded transition-colors ${simInventoryDelay > 0 ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>Delay Pay</button>
                                    <button onClick={toggleReceivablesAccel} className={`px-2 py-1 text-xs rounded transition-colors ${simReceivablesPercent > 0 ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>Fast Collect</button>
                                </div>
                            </div>
                            <div className="h-[180px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={forecast?.data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                        <defs>
                                            <linearGradient id="colorCash" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                                                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                        <XAxis dataKey="day" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                                        <YAxis tick={{ fontSize: 10 }} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
                                        <Tooltip contentStyle={{ fontSize: '12px', borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }} formatter={(value) => [`₹${value.toLocaleString()}`, 'Balance']} labelFormatter={(label) => `Day ${label}`} />
                                        <Area type="monotone" dataKey="predictedCashBalance" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorCash)" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>

                    {/* Alerts Section */}
                    {alerts.length > 0 && (
                        <div className="bg-gradient-to-r from-red-50 to-orange-50 border border-red-100 p-4 rounded-xl flex items-start gap-3">
                            <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                            <div>
                                <h4 className="text-sm font-semibold text-red-800">{alerts[0].title}</h4>
                                <p className="text-sm text-red-600">{alerts[0].desc}</p>
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default Dashboard;
