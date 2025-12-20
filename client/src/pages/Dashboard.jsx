import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { AlertTriangle, TrendingDown, Info, Zap, LogOut, LayoutDashboard, Wallet, ArrowUpCircle, ArrowDownCircle, Home, Menu, X, Upload, Sparkles, Settings } from 'lucide-react';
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
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    // Simulation states
    const [simInventoryDelay, setSimInventoryDelay] = useState(0);
    const [simReceivablesPercent, setSimReceivablesPercent] = useState(0);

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

    const getStatusColor = (level) => {
        switch (level) {
            case 'Critical': return '#ef4444';
            case 'High Risk': return '#f97316';
            case 'Warning': return '#eab308';
            default: return '#22c55e';
        }
    };

    const getStatusBg = (level) => {
        switch (level) {
            case 'Critical': return '#fef2f2';
            case 'High Risk': return '#fff7ed';
            case 'Warning': return '#fefce8';
            default: return '#f0fdf4';
        }
    };

    const handleLogout = () => {
        if (window.confirm('Are you sure you want to logout?')) {
            logout();
            navigate('/');
        }
    };

    if (loading && !forecast) return (
        <div className="min-h-screen flex items-center justify-center bg-white text-gray-900">
            <div className="text-xl">Loading CashPulse Dashboard...</div>
        </div>
    );

    return (
        <div className="min-h-screen w-full bg-gray-50 text-gray-900 flex">

            {/* Mobile Header */}
            <div className="md:hidden fixed top-0 left-0 right-0 z-50 flex items-center justify-between p-4 bg-white shadow-sm border-b">
                <div className="flex items-center gap-2">
                    <div className="bg-blue-600 text-white p-1.5 rounded-lg">
                        <Wallet className="w-5 h-5" />
                    </div>
                    <span className="font-bold text-lg">CashPulse</span>
                </div>
                <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2">
                    {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
            </div>

            {/* Mobile Menu Overlay */}
            {mobileMenuOpen && (
                <div className="md:hidden fixed inset-0 z-40 bg-white pt-20 px-6 flex flex-col gap-6">
                    <nav className="flex flex-col gap-2">
                        <button className="flex items-center gap-3 px-4 py-3 rounded-lg bg-blue-50 text-blue-600 font-medium">
                            <LayoutDashboard className="w-5 h-5" /> Dashboard
                        </button>
                        <button onClick={() => navigate('/')} className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-100 transition-all text-left">
                            <Home className="w-5 h-5" /> Home
                        </button>
                        <button onClick={() => navigate('/income')} className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-100 transition-all text-left">
                            <ArrowUpCircle className="w-5 h-5" /> Income
                        </button>
                        <button onClick={() => navigate('/expenses')} className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-100 transition-all text-left">
                            <ArrowDownCircle className="w-5 h-5" /> Expenses
                        </button>
                        <button onClick={() => navigate('/upload')} className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-100 transition-all text-left">
                            <Upload className="w-5 h-5" /> Upload Data
                        </button>
                        <button onClick={() => navigate('/ai-analysis')} className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-100 transition-all text-left">
                            <Sparkles className="w-5 h-5" /> AI Analysis
                        </button>
                    </nav>
                    <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 w-full mt-auto mb-8 border border-red-200">
                        <LogOut className="w-5 h-5" /> Sign Out
                    </button>
                </div>
            )}

            {/* Desktop Sidebar */}
            <aside className="w-64 bg-white border-r hidden md:flex flex-col p-6 gap-6 sticky top-0 h-screen shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                    <div className="bg-blue-600 text-white p-1.5 rounded-lg">
                        <Wallet className="w-6 h-6" />
                    </div>
                    <span className="text-xl font-bold">CashPulse</span>
                </div>

                <nav className="flex flex-col gap-2">
                    <button className="flex items-center gap-3 px-4 py-3 rounded-lg bg-blue-50 text-blue-600 font-medium">
                        <LayoutDashboard className="w-5 h-5" /> Dashboard
                    </button>
                    <button onClick={() => navigate('/')} className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-100 text-gray-700 transition-all text-left">
                        <Home className="w-5 h-5" /> Home
                    </button>
                    <button onClick={() => navigate('/income')} className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-100 text-gray-700 transition-all text-left">
                        <ArrowUpCircle className="w-5 h-5" /> Income
                    </button>
                    <button onClick={() => navigate('/expenses')} className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-100 text-gray-700 transition-all text-left">
                        <ArrowDownCircle className="w-5 h-5" /> Expenses
                    </button>
                    <button onClick={() => navigate('/upload')} className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-100 text-gray-700 transition-all text-left">
                        <Upload className="w-5 h-5" /> Upload Data
                    </button>
                    <button onClick={() => navigate('/ai-analysis')} className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-100 text-gray-700 transition-all text-left">
                        <Sparkles className="w-5 h-5" /> AI Analysis
                    </button>
                </nav>

                <div className="mt-auto">
                    <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-red-50 text-red-600 transition-all w-full">
                        <LogOut className="w-5 h-5" /> Sign Out
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-4 md:p-8 mt-16 md:mt-0 overflow-y-auto bg-gray-50">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Financial Overview</h1>
                        <p className="text-gray-600">Welcome back, {user?.name || 'Business Owner'}</p>
                    </div>
                    <div className="flex items-center gap-3 bg-white p-2 rounded-lg border shadow-sm">
                        <span className="text-sm font-medium text-gray-600 px-3">Cash on Hand:</span>
                        <div className="flex items-center bg-gray-50 rounded-lg px-4 py-2 shadow-inner border">
                            <span className="text-gray-500 mr-1">₹</span>
                            <input
                                type="number"
                                value={currentCash}
                                onChange={(e) => setCurrentCash(Number(e.target.value))}
                                className="bg-transparent w-28 outline-none font-bold text-gray-900"
                            />
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    {/* Status Card */}
                    <div className="p-6 rounded-2xl border shadow-sm bg-white" style={{ borderLeft: `4px solid ${getStatusColor(forecast?.riskLevel)}` }}>
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-semibold uppercase tracking-wider text-gray-500">Current Health</span>
                            <div className="px-3 py-1 rounded-full text-xs font-bold" style={{ backgroundColor: getStatusBg(forecast?.riskLevel), color: getStatusColor(forecast?.riskLevel) }}>
                                {forecast?.riskLevel}
                            </div>
                        </div>
                        <div>
                            <div className="text-3xl font-bold mb-1" style={{ color: getStatusColor(forecast?.riskLevel) }}>{forecast?.riskLevel}</div>
                            <p className="text-sm text-gray-500">Based on 30-day AI projection</p>
                        </div>
                    </div>

                    {/* Runway Card */}
                    <div className="p-6 rounded-2xl border bg-white shadow-sm">
                        <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Cash Runway</div>
                        <div>
                            <div className="text-3xl font-bold text-gray-900 mb-1">{forecast?.runwayDays > 30 ? '30+' : forecast?.runwayDays} <span className="text-base font-normal text-gray-500">Days</span></div>
                            <p className="text-sm text-gray-500">Until projected cash depletion</p>
                        </div>
                    </div>

                    {/* Min Balance Card */}
                    <div className="p-6 rounded-2xl border bg-white shadow-sm">
                        <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Lowest Balance</div>
                        <div>
                            <div className="text-3xl font-bold mb-1" style={{ color: forecast?.lowestBalance < 0 ? '#ef4444' : '#111827' }}>₹{forecast?.lowestBalance?.toLocaleString()}</div>
                            <p className="text-sm text-gray-500">Projected trough in 30 days</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Chart Section */}
                    <div className="lg:col-span-2">
                        <div className="p-6 rounded-2xl border bg-white shadow-sm">
                            <div className="flex justify-between items-center mb-6">
                                <h3 className="text-lg font-semibold text-gray-900">30-Day Forecast</h3>
                                <div className="flex items-center gap-2 text-xs text-gray-500">
                                    <span className="w-2 h-2 rounded-full bg-blue-600"></span> Predicted Balance
                                </div>
                            </div>
                            <div className="h-[350px] w-full min-h-[350px]">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={forecast?.data || []}>
                                        <defs>
                                            <linearGradient id="colorCash" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                                        <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} dy={10} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} />
                                        <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e5e7eb', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                                        <ReferenceLine y={0} stroke="#ef4444" strokeDasharray="3 3" />
                                        <Area type="monotone" dataKey="predictedCashBalance" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorCash)" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>

                    {/* Advisory Section */}
                    <div className="flex flex-col gap-6">
                        <div className="p-6 rounded-2xl border bg-white shadow-sm flex flex-col">
                            <div className="flex items-center gap-2 mb-4">
                                <div className="p-2 bg-yellow-100 rounded-full"><Zap className="w-5 h-5 text-yellow-600" /></div>
                                <h3 className="text-lg font-semibold text-gray-900">AI Assistant</h3>
                            </div>

                            <div className="flex-1 mb-6 bg-gray-50 rounded-xl p-4 text-sm leading-relaxed border overflow-y-auto max-h-[200px]">
                                {aiExplanation ? (
                                    <div className="text-gray-700 whitespace-pre-line">{aiExplanation}</div>
                                ) : (
                                    <p className="text-gray-500 italic">"Based on your current trajectory, I can analyze potential risks and suggest optimizations."</p>
                                )}
                            </div>

                            <button
                                onClick={getExplanation}
                                disabled={explanationLoading}
                                className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white font-semibold rounded-lg shadow transition-colors flex items-center justify-center gap-2"
                            >
                                {explanationLoading ? (
                                    <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> Analyzing...</>
                                ) : (
                                    <><Zap className="w-4 h-4" /> Analyze Cash Position</>
                                )}
                            </button>
                        </div>

                        <div className="p-6 rounded-2xl border bg-white shadow-sm">
                            <h3 className="text-sm font-semibold mb-4 text-gray-500 uppercase tracking-wide">Quick Simulations</h3>
                            <div className="flex flex-col gap-3">
                                <button
                                    onClick={toggleInventoryDelay}
                                    className={`flex items-center gap-3 p-3 rounded-lg border transition-all text-left text-sm ${simInventoryDelay > 0 ? 'bg-blue-50 border-blue-200 text-gray-900 font-medium' : 'hover:bg-gray-50 border-gray-200'}`}
                                >
                                    <div className={`p-1.5 rounded-lg ${simInventoryDelay > 0 ? 'bg-blue-600 text-white' : 'bg-blue-100 text-blue-600'}`}>
                                        <TrendingDown className="w-4 h-4" />
                                    </div>
                                    <span>Delay Payables by 7 Days</span>
                                    {simInventoryDelay > 0 && <span className="ml-auto text-xs bg-blue-600 text-white px-2 py-0.5 rounded-full">Active</span>}
                                </button>

                                <button
                                    onClick={toggleReceivablesAccel}
                                    className={`flex items-center gap-3 p-3 rounded-lg border transition-all text-left text-sm ${simReceivablesPercent > 0 ? 'bg-green-50 border-green-200 text-gray-900 font-medium' : 'hover:bg-gray-50 border-gray-200'}`}
                                >
                                    <div className={`p-1.5 rounded-lg ${simReceivablesPercent > 0 ? 'bg-green-600 text-white' : 'bg-green-100 text-green-600'}`}>
                                        <Info className="w-4 h-4" />
                                    </div>
                                    <span>Collect 20% Receivables</span>
                                    {simReceivablesPercent > 0 && <span className="ml-auto text-xs bg-green-600 text-white px-2 py-0.5 rounded-full">Active</span>}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default Dashboard;
