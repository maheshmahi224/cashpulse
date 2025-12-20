import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, LayoutDashboard, Wallet, TrendingUp, TrendingDown, Upload, Sparkles, Menu, X, Send, Settings, RefreshCw } from 'lucide-react';
import api from '../api/axios';

const AIAnalysisPage = () => {
    const navigate = useNavigate();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [userQuery, setUserQuery] = useState('');
    const [loading, setLoading] = useState(false);
    const [chatHistory, setChatHistory] = useState([]);
    const [metrics, setMetrics] = useState(null);

    // Fetch initial metrics
    useEffect(() => {
        fetchMetrics();
    }, []);

    const fetchMetrics = async () => {
        try {
            const [salesRes, expensesRes] = await Promise.all([
                api.get('/data/sales'),
                api.get('/data/expenses')
            ]);
            const sales = salesRes.data || [];
            const expenses = expensesRes.data || [];
            const totalSales = sales.reduce((s, x) => s + (x.amount || 0), 0);
            const totalExpenses = expenses.reduce((s, x) => s + (x.amount || 0), 0);
            setMetrics({
                totalSales,
                totalExpenses,
                netProfit: totalSales - totalExpenses,
                profitMargin: totalSales > 0 ? Math.round((totalSales - totalExpenses) / totalSales * 100) : 0,
                salesCount: sales.length,
                expensesCount: expenses.length
            });
        } catch (e) {
            console.error('Metrics error:', e);
        }
    };

    const prebuiltPrompts = [
        { title: "💰 Cash Flow", prompt: "Analyze my cash flow and give recommendations", color: "from-green-500 to-emerald-600" },
        { title: "📉 Cut Costs", prompt: "How can I reduce my expenses?", color: "from-red-500 to-rose-600" },
        { title: "📈 Grow Revenue", prompt: "Suggest strategies to increase my sales", color: "from-blue-500 to-indigo-600" },
        { title: "🏥 Health Check", prompt: "Evaluate my overall business health", color: "from-purple-500 to-violet-600" },
        { title: "⚠️ Risk Analysis", prompt: "What are the financial risks I should watch?", color: "from-orange-500 to-amber-600" },
        { title: "🔮 Forecast", prompt: "Give me a 30-day cash flow forecast", color: "from-cyan-500 to-teal-600" }
    ];

    const handleQuerySubmit = async (query) => {
        if (!query.trim()) return;
        setLoading(true);
        setChatHistory(prev => [...prev, { role: 'user', content: query }]);
        setUserQuery('');

        try {
            const { data } = await api.post('/ai/query', { query });
            setChatHistory(prev => [...prev, { role: 'ai', content: data.response }]);
        } catch (error) {
            setChatHistory(prev => [...prev, { role: 'ai', content: '⚠️ Error connecting to AI. Please try again.' }]);
        }
        setLoading(false);
    };

    // Parse markdown-like text to styled elements
    const parseContent = (text) => {
        if (!text) return null;

        const lines = text.split('\n');
        return lines.map((line, idx) => {
            // Headers
            if (line.startsWith('### ')) {
                return <h3 key={idx} className="text-lg font-bold text-gray-800 mt-4 mb-2">{line.replace('### ', '')}</h3>;
            }
            if (line.startsWith('## ')) {
                return <h2 key={idx} className="text-xl font-bold text-gray-900 mt-4 mb-2">{line.replace('## ', '')}</h2>;
            }
            if (line.startsWith('# ')) {
                return <h1 key={idx} className="text-2xl font-bold text-gray-900 mt-4 mb-3">{line.replace('# ', '')}</h1>;
            }

            // Bold text with **
            let content = line;
            const boldParts = content.split(/\*\*(.*?)\*\*/g);
            const formattedContent = boldParts.map((part, i) =>
                i % 2 === 1 ? <strong key={i} className="font-bold text-gray-900">{part}</strong> : part
            );

            // Bullet points
            if (line.trim().startsWith('•') || line.trim().startsWith('-') || line.trim().startsWith('*')) {
                return <li key={idx} className="ml-4 mb-1 text-gray-700">{formattedContent}</li>;
            }

            // Numbered lists
            if (/^\d+\./.test(line.trim())) {
                return <li key={idx} className="ml-4 mb-2 text-gray-700 list-decimal">{formattedContent}</li>;
            }

            // Empty lines
            if (!line.trim()) return <br key={idx} />;

            // Regular paragraph
            return <p key={idx} className="mb-2 text-gray-700">{formattedContent}</p>;
        });
    };

    const Sidebar = () => (
        <aside className="w-64 bg-white border-r hidden md:flex flex-col p-6 gap-6 sticky top-0 h-screen shadow-sm">
            <div className="flex items-center gap-2 mb-4">
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-2 rounded-xl"><Wallet className="w-6 h-6" /></div>
                <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">CashPulse</span>
            </div>
            <nav className="flex flex-col gap-2">
                <button onClick={() => navigate('/dashboard')} className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gray-100 text-gray-700 transition-all text-left">
                    <LayoutDashboard className="w-5 h-5" /> Dashboard
                </button>
                <button onClick={() => navigate('/income')} className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gray-100 text-gray-700 transition-all text-left">
                    <TrendingUp className="w-5 h-5" /> Income
                </button>
                <button onClick={() => navigate('/expenses')} className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gray-100 text-gray-700 transition-all text-left">
                    <TrendingDown className="w-5 h-5" /> Expenses
                </button>
                <button onClick={() => navigate('/upload')} className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gray-100 text-gray-700 transition-all text-left">
                    <Upload className="w-5 h-5" /> Upload Data
                </button>
                <button className="flex items-center gap-3 px-4 py-3 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-medium shadow-lg">
                    <Sparkles className="w-5 h-5" /> AI Analysis
                </button>
                <button onClick={() => navigate('/settings')} className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gray-100 text-gray-700 transition-all text-left">
                    <Settings className="w-5 h-5" /> Settings
                </button>
            </nav>
            <div className="mt-auto">
                <button onClick={() => { if (window.confirm('Logout?')) navigate('/'); }} className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-red-50 text-red-600 transition-all w-full">
                    <LogOut className="w-5 h-5" /> Sign Out
                </button>
            </div>
        </aside>
    );

    return (
        <div className="min-h-screen w-full bg-gradient-to-br from-gray-50 to-blue-50 text-gray-900 flex">
            <Sidebar />

            <div className="md:hidden fixed top-0 left-0 right-0 z-50 flex items-center justify-between p-4 bg-white/80 backdrop-blur-lg shadow-sm border-b">
                <div className="flex items-center gap-2">
                    <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-1.5 rounded-lg"><Wallet className="w-5 h-5" /></div>
                    <span className="font-bold text-lg">CashPulse AI</span>
                </div>
                <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2">
                    {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
            </div>

            <main className="flex-1 p-4 md:p-8 mt-16 md:mt-0 overflow-y-auto">
                {/* Header */}
                <div className="mb-6">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-3 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl shadow-lg">
                            <Sparkles className="w-8 h-8 text-white" />
                        </div>
                        <div>
                            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">AI Business Advisor</h1>
                            <p className="text-gray-500">Powered by real-time data analysis</p>
                        </div>
                    </div>
                </div>

                {/* Metrics Cards */}
                {metrics && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                        <div className="p-4 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-lg">
                            <p className="text-sm opacity-80">Total Sales</p>
                            <p className="text-2xl font-bold">₹{(metrics.totalSales / 100000).toFixed(1)}L</p>
                            <p className="text-xs opacity-70">{metrics.salesCount} transactions</p>
                        </div>
                        <div className="p-4 rounded-2xl bg-gradient-to-br from-red-500 to-rose-600 text-white shadow-lg">
                            <p className="text-sm opacity-80">Total Expenses</p>
                            <p className="text-2xl font-bold">₹{(metrics.totalExpenses / 100000).toFixed(1)}L</p>
                            <p className="text-xs opacity-70">{metrics.expensesCount} transactions</p>
                        </div>
                        <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg">
                            <p className="text-sm opacity-80">Net Profit</p>
                            <p className="text-2xl font-bold">₹{(metrics.netProfit / 100000).toFixed(1)}L</p>
                            <p className="text-xs opacity-70">{metrics.profitMargin}% margin</p>
                        </div>
                        <div className="p-4 rounded-2xl bg-gradient-to-br from-purple-500 to-violet-600 text-white shadow-lg">
                            <p className="text-sm opacity-80">Health Score</p>
                            <p className="text-2xl font-bold">{metrics.profitMargin > 20 ? '🟢 Great' : metrics.profitMargin > 10 ? '🟡 Good' : '🔴 Risk'}</p>
                            <p className="text-xs opacity-70">Based on margin</p>
                        </div>
                    </div>
                )}

                {/* Quick Prompts */}
                {chatHistory.length === 0 && (
                    <div className="mb-6">
                        <h2 className="text-lg font-semibold text-gray-700 mb-3">Quick Analysis</h2>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                            {prebuiltPrompts.map((item, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => handleQuerySubmit(item.prompt)}
                                    className={`p-4 rounded-2xl bg-gradient-to-r ${item.color} text-white font-medium shadow-lg hover:scale-105 transition-transform text-left`}
                                >
                                    <span className="text-lg">{item.title}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Chat Area */}
                {chatHistory.length > 0 && (
                    <div className="mb-6">
                        <div className="flex items-center justify-between mb-3">
                            <h2 className="text-lg font-semibold text-gray-700">Conversation</h2>
                            <button onClick={() => setChatHistory([])} className="text-sm text-blue-600 hover:underline flex items-center gap-1">
                                <RefreshCw className="w-4 h-4" /> New Chat
                            </button>
                        </div>
                        <div className="space-y-4 max-h-[500px] overflow-y-auto">
                            {chatHistory.map((msg, idx) => (
                                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                    <div className={`max-w-[85%] p-5 rounded-2xl shadow-md ${msg.role === 'user'
                                            ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white'
                                            : 'bg-white border border-gray-200'
                                        }`}>
                                        {msg.role === 'ai' ? (
                                            <div className="prose prose-sm max-w-none">
                                                {parseContent(msg.content)}
                                            </div>
                                        ) : (
                                            <p>{msg.content}</p>
                                        )}
                                    </div>
                                </div>
                            ))}
                            {loading && (
                                <div className="flex justify-start">
                                    <div className="bg-white p-5 rounded-2xl shadow-md border">
                                        <div className="flex items-center gap-2">
                                            <div className="w-3 h-3 bg-blue-500 rounded-full animate-bounce"></div>
                                            <div className="w-3 h-3 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                                            <div className="w-3 h-3 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                                            <span className="ml-2 text-gray-500">Analyzing your data...</span>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Input */}
                <div className="sticky bottom-4">
                    <div className="p-4 rounded-2xl bg-white shadow-xl border">
                        <div className="flex gap-3">
                            <input
                                type="text"
                                value={userQuery}
                                onChange={(e) => setUserQuery(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleQuerySubmit(userQuery)}
                                placeholder="Ask about your business finances..."
                                className="flex-1 px-5 py-4 bg-gray-50 border-0 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                                disabled={loading}
                            />
                            <button
                                onClick={() => handleQuerySubmit(userQuery)}
                                disabled={loading || !userQuery.trim()}
                                className="px-6 py-4 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 disabled:opacity-50 text-white font-semibold rounded-xl transition-all flex items-center gap-2 shadow-lg"
                            >
                                <Send className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default AIAnalysisPage;
