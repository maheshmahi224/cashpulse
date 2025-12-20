import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    LogOut, LayoutDashboard, Wallet, TrendingUp, TrendingDown,
    Upload, Sparkles, Send, Settings, RefreshCw,
    Bot, Zap, CheckCircle2, Terminal, Activity, Clock,
    Search, BarChart3, AlertTriangle, DollarSign, PiggyBank
} from 'lucide-react';
import api from '../api/axios';

const AIAnalysisPage = () => {
    const navigate = useNavigate();
    const [userQuery, setUserQuery] = useState('');
    const [loading, setLoading] = useState(false);
    const [chatHistory, setChatHistory] = useState([]);
    const [activeSteps, setActiveSteps] = useState([]);
    const [toolsUsed, setToolsUsed] = useState([]);
    const [duration, setDuration] = useState(null);
    const [metrics, setMetrics] = useState(null);

    useEffect(() => {
        fetchMetrics();
    }, []);

    const fetchMetrics = async () => {
        try {
            const [salesRes, expensesRes, recRes] = await Promise.all([
                api.get('/data/sales'),
                api.get('/data/expenses'),
                api.get('/data/receivables')
            ]);
            const sales = salesRes.data || [];
            const expenses = expensesRes.data || [];
            const receivables = recRes.data || [];
            const totalSales = sales.reduce((s, x) => s + (x.amount || 0), 0);
            const totalExpenses = expenses.reduce((s, x) => s + (x.amount || 0), 0);
            const totalReceivables = receivables.filter(r => r.status !== 'Paid').reduce((s, x) => s + (x.amountDue || 0), 0);
            setMetrics({
                totalSales,
                totalExpenses,
                netProfit: totalSales - totalExpenses,
                profitMargin: totalSales > 0 ? Math.round((totalSales - totalExpenses) / totalSales * 100) : 0,
                totalReceivables,
                salesCount: sales.length,
                expensesCount: expenses.length
            });
        } catch (e) {
            console.error('Metrics error:', e);
        }
    };

    const prebuiltPrompts = [
        { title: "Cash Flow", prompt: "How's my cash flow?", icon: <DollarSign className="w-4 h-4" />, color: "from-green-500 to-emerald-600" },
        { title: "Cut Costs", prompt: "Where can I reduce expenses?", icon: <TrendingDown className="w-4 h-4" />, color: "from-red-500 to-rose-600" },
        { title: "Revenue Growth", prompt: "How to increase my revenue?", icon: <TrendingUp className="w-4 h-4" />, color: "from-blue-500 to-indigo-600" },
        { title: "Risk Analysis", prompt: "What are my business risks?", icon: <AlertTriangle className="w-4 h-4" />, color: "from-orange-500 to-amber-600" },
        { title: "Receivables", prompt: "Analyze my pending receivables", icon: <PiggyBank className="w-4 h-4" />, color: "from-purple-500 to-violet-600" },
        { title: "Overview", prompt: "Give me a complete business overview", icon: <BarChart3 className="w-4 h-4" />, color: "from-cyan-500 to-teal-600" }
    ];

    const handleQuerySubmit = async (query) => {
        if (!query.trim()) return;
        setLoading(true);
        setToolsUsed([]);
        setDuration(null);
        setChatHistory(prev => [...prev, { role: 'user', content: query }]);
        setUserQuery('');

        // Step 1: Planning
        setActiveSteps([{ id: 1, message: '🧠 Analyzing question...', status: 'running' }]);

        try {
            await new Promise(r => setTimeout(r, 300));
            setActiveSteps([
                { id: 1, message: '🧠 Analyzing question', status: 'done' },
                { id: 2, message: '🔧 Selecting tools...', status: 'running' }
            ]);

            await new Promise(r => setTimeout(r, 300));
            setActiveSteps([
                { id: 1, message: '🧠 Analyzing question', status: 'done' },
                { id: 2, message: '🔧 Selecting tools', status: 'done' },
                { id: 3, message: '⚡ Fetching data...', status: 'running' }
            ]);

            const startTime = Date.now();
            const { data } = await api.post('/ai/query', { query });
            const endTime = Date.now();

            setActiveSteps([
                { id: 1, message: '🧠 Analyzing question', status: 'done' },
                { id: 2, message: '🔧 Selecting tools', status: 'done' },
                { id: 3, message: '⚡ Fetching data', status: 'done' },
                { id: 4, message: '💬 Generating response', status: 'done' }
            ]);

            setToolsUsed(data.toolsUsed || []);
            setDuration(data.duration || `${((endTime - startTime) / 1000).toFixed(1)}s`);

            setChatHistory(prev => [...prev, {
                role: 'ai',
                content: data.response,
                toolsUsed: data.toolsUsed,
                duration: data.duration || `${((endTime - startTime) / 1000).toFixed(1)}s`
            }]);
        } catch (error) {
            setActiveSteps([{ id: 1, message: '❌ Error occurred', status: 'error' }]);
            setChatHistory(prev => [...prev, { role: 'ai', content: 'Sorry, I encountered an error. Please try again.' }]);
        }
        setLoading(false);
    };

    // Auto-scroll to bottom when new message is added
    const chatContainerRef = useRef(null);
    useEffect(() => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    }, [chatHistory, loading]);

    const parseContent = (text) => {
        if (!text) return null;
        const lines = text.split('\n');
        return lines.map((line, idx) => {
            if (line.startsWith('### ')) return <h3 key={idx} className="text-sm font-semibold text-gray-800 mt-4 mb-2">{line.replace('### ', '')}</h3>;
            if (line.startsWith('## ')) return <h2 key={idx} className="text-base font-bold text-gray-900 mt-5 mb-3">{line.replace('## ', '')}</h2>;
            if (line.startsWith('# ')) return <h1 key={idx} className="text-lg font-bold text-gray-900 mt-6 mb-3">{line.replace('# ', '')}</h1>;

            let content = line;
            const boldParts = content.split(/\*\*(.*?)\*\*/g);
            const formattedContent = boldParts.map((part, i) =>
                i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
            );

            if (line.trim().startsWith('•') || line.trim().startsWith('-') || line.trim().startsWith('*')) {
                return <li key={idx} className="ml-4 mb-1 text-sm text-gray-700">{formattedContent}</li>;
            }
            if (/^\d+\./.test(line.trim())) {
                return <li key={idx} className="ml-4 mb-2 text-sm text-gray-700 list-decimal">{formattedContent}</li>;
            }
            if (!line.trim()) return <div key={idx} className="h-2" />;
            return <p key={idx} className="mb-2 text-sm text-gray-700 leading-relaxed">{formattedContent}</p>;
        });
    };

    const Sidebar = () => (
        <aside className="w-56 bg-white border-r hidden md:flex flex-col p-4 gap-4 sticky top-0 h-screen">
            <div className="flex items-center gap-2 px-2 mb-2">
                <div className="bg-blue-600 text-white p-1.5 rounded-lg">
                    <Wallet className="w-4 h-4" />
                </div>
                <span className="text-lg font-bold text-gray-900">CashPulse</span>
            </div>
            <nav className="flex flex-col gap-1">
                <button onClick={() => navigate('/dashboard')} className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-50 text-gray-600 text-sm text-left">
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
                <button className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-50 text-blue-600 font-medium text-sm">
                    <Sparkles className="w-4 h-4" /> AI Analysis
                </button>
                <button onClick={() => navigate('/settings')} className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-50 text-gray-600 text-sm text-left">
                    <Settings className="w-4 h-4" /> Settings
                </button>
            </nav>
            <div className="mt-auto">
                <button onClick={() => { if (window.confirm('Logout?')) navigate('/'); }} className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-red-50 text-red-500 text-sm w-full">
                    <LogOut className="w-4 h-4" /> Sign Out
                </button>
            </div>
        </aside>
    );

    return (
        <div className="min-h-screen w-full bg-gray-50 text-gray-900 flex">
            <Sidebar />

            {/* Two Column Layout */}
            <div className="flex-1 flex">
                {/* Left: Chat Column */}
                <div className="flex-1 flex flex-col border-r border-gray-100 lg:mr-80">
                    {/* Chat Header - FIXED at top */}
                    <div className="fixed top-0 left-56 right-80 p-4 border-b border-gray-100 bg-white flex items-center justify-between z-10">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-xl shadow-lg">
                                <Bot className="w-5 h-5" />
                            </div>
                            <div>
                                <h1 className="text-base font-bold text-gray-900">AI Financial Advisor</h1>
                                <p className="text-xs text-gray-500">Powered by LangChain Agent</p>
                            </div>
                        </div>
                        {chatHistory.length > 0 && (
                            <button onClick={() => { setChatHistory([]); setActiveSteps([]); setToolsUsed([]); setDuration(null); }} className="flex items-center gap-2 px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors">
                                <RefreshCw className="w-4 h-4 text-gray-600" />
                                <span className="text-sm font-medium text-gray-600">New Chat</span>
                            </button>
                        )}
                    </div>

                    {/* Chat Messages - scrollable area with padding for fixed header and input */}
                    <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 space-y-4 pt-20 pb-24">
                        {chatHistory.length === 0 && (
                            <div className="h-full flex flex-col items-center justify-center text-center p-6">
                                <div className="p-4 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl shadow-xl mb-4">
                                    <Bot className="w-10 h-10 text-white" />
                                </div>
                                <h2 className="text-lg font-bold text-gray-800 mb-2">Ask Me Anything</h2>
                                <p className="text-sm text-gray-500 mb-6 max-w-sm">Get instant insights about your cash flow, expenses, revenue, and business risks.</p>

                                {/* Gradient Prebuilt Prompts */}
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 w-full max-w-lg">
                                    {prebuiltPrompts.map((item, idx) => (
                                        <button
                                            key={idx}
                                            onClick={() => handleQuerySubmit(item.prompt)}
                                            className={`p-3 text-left bg-gradient-to-br ${item.color} text-white rounded-xl hover:scale-105 hover:shadow-lg transition-all duration-200`}
                                        >
                                            <div className="flex items-center gap-2 mb-1">
                                                {item.icon}
                                                <span className="text-xs font-bold">{item.title}</span>
                                            </div>
                                        </button>
                                    ))}
                                </div>

                                {/* Quick Metrics */}
                                {metrics && (
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 w-full max-w-2xl mt-8">
                                        <div className="p-4 bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                                            <p className="text-xs text-gray-500 mb-1">Revenue</p>
                                            <p className="text-lg font-bold text-green-600">₹{(metrics.totalSales / 1000).toFixed(0)}k</p>
                                        </div>
                                        <div className="p-4 bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                                            <p className="text-xs text-gray-500 mb-1">Expenses</p>
                                            <p className="text-lg font-bold text-red-500">₹{(metrics.totalExpenses / 1000).toFixed(0)}k</p>
                                        </div>
                                        <div className="p-4 bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                                            <p className="text-xs text-gray-500 mb-1">Profit</p>
                                            <p className={`text-lg font-bold ${metrics.netProfit >= 0 ? 'text-blue-600' : 'text-red-600'}`}>₹{(metrics.netProfit / 1000).toFixed(0)}k</p>
                                        </div>
                                        <div className="p-4 bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                                            <p className="text-xs text-gray-500 mb-1">Margin</p>
                                            <p className="text-lg font-bold text-gray-900">{metrics.profitMargin}%</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {chatHistory.map((msg, idx) => (
                            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[85%] ${msg.role === 'user'
                                    ? 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white rounded-2xl rounded-br-md p-4 shadow-lg'
                                    : 'bg-white border border-gray-200 rounded-2xl rounded-bl-md p-4 shadow-sm'
                                    }`}>
                                    {msg.role === 'ai' ? (
                                        <>
                                            <div className="prose prose-sm max-w-none">
                                                {parseContent(msg.content)}
                                            </div>
                                            {/* Tools & Duration Badge */}
                                            {(msg.toolsUsed || msg.duration) && (
                                                <div className="flex flex-wrap items-center gap-2 mt-4 pt-3 border-t border-gray-100">
                                                    {msg.toolsUsed && msg.toolsUsed.length > 0 && (
                                                        <div className="flex items-center gap-1 px-2 py-1 bg-blue-50 rounded-full">
                                                            <Terminal className="w-3 h-3 text-blue-600" />
                                                            <span className="text-xs font-medium text-blue-600">
                                                                {msg.toolsUsed.join(', ')}
                                                            </span>
                                                        </div>
                                                    )}
                                                    {msg.duration && (
                                                        <div className="flex items-center gap-1 px-2 py-1 bg-green-50 rounded-full">
                                                            <Clock className="w-3 h-3 text-green-600" />
                                                            <span className="text-xs font-medium text-green-600">{msg.duration}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </>
                                    ) : (
                                        <p className="text-sm">{msg.content}</p>
                                    )}
                                </div>
                            </div>
                        ))}

                        {loading && (
                            <div className="flex justify-start">
                                <div className="bg-white border border-gray-200 p-4 rounded-2xl rounded-bl-md shadow-sm">
                                    <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"></div>
                                        <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                                        <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                                        <span className="text-xs text-gray-500 ml-2">Processing...</span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Chat Input - FIXED at bottom */}
                    <div className="fixed bottom-0 left-56 right-80 p-4 border-t border-gray-100 bg-white z-10">
                        <div className="flex items-center gap-2 bg-gray-50 rounded-xl p-2 border border-gray-100 focus-within:border-blue-300 focus-within:ring-2 focus-within:ring-blue-100 transition-all max-w-4xl mx-auto">
                            <Search className="w-4 h-4 text-gray-400 ml-2" />
                            <input
                                type="text"
                                value={userQuery}
                                onChange={(e) => setUserQuery(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleQuerySubmit(userQuery)}
                                placeholder="Ask about your finances..."
                                className="flex-1 bg-transparent px-2 py-2 text-sm focus:outline-none"
                                disabled={loading}
                            />
                            <button
                                onClick={() => handleQuerySubmit(userQuery)}
                                disabled={loading || !userQuery.trim()}
                                className="p-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-lg hover:shadow-lg disabled:opacity-50 transition-all"
                            >
                                <Send className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Right: Agent Status Column - FIXED */}
                <div className="w-80 bg-white hidden lg:block fixed right-0 top-0 h-screen border-l border-gray-100 overflow-y-auto p-5">
                    <div>
                        {/* Agent Status Header */}
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-sm font-bold text-gray-900">Agent Status</h3>
                            <div className="flex items-center gap-1.5 px-2 py-1 bg-green-50 rounded-full">
                                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                                <span className="text-xs font-medium text-green-600">Online</span>
                            </div>
                        </div>

                        {/* Processing Steps */}
                        <div className="mb-6 p-4 bg-gray-50 rounded-xl">
                            <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-4 flex items-center gap-2">
                                <Terminal className="w-3 h-3" /> Execution Pipeline
                            </h4>

                            {activeSteps.length > 0 ? (
                                <div className="space-y-3">
                                    {activeSteps.map((step, idx) => (
                                        <div key={idx} className="flex items-center gap-3 animate-in fade-in slide-in-from-left-2">
                                            {step.status === 'done' ? (
                                                <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center shadow-sm">
                                                    <CheckCircle2 className="w-3 h-3 text-white" />
                                                </div>
                                            ) : step.status === 'error' ? (
                                                <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                                                    <span className="text-white text-xs">!</span>
                                                </div>
                                            ) : (
                                                <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                                            )}
                                            <span className={`text-xs font-medium ${step.status === 'done' ? 'text-gray-600' :
                                                step.status === 'error' ? 'text-red-600' :
                                                    'text-blue-600'
                                                }`}>
                                                {step.message}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-xs text-gray-400 py-6 text-center">
                                    <Activity className="w-6 h-6 mx-auto mb-2 opacity-30" />
                                    Waiting for query...
                                </div>
                            )}
                        </div>

                        {/* Tools Used */}
                        {toolsUsed.length > 0 && (
                            <div className="mb-6 p-4 bg-blue-50 rounded-xl">
                                <h4 className="text-xs font-semibold text-blue-700 uppercase tracking-wide mb-3">Tools Used</h4>
                                <div className="flex flex-wrap gap-2">
                                    {toolsUsed.map((tool, idx) => (
                                        <span key={idx} className="px-2 py-1 bg-white text-blue-700 text-xs font-medium rounded-lg shadow-sm">
                                            {tool}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Duration */}
                        {duration && (
                            <div className="mb-6 p-4 bg-green-50 rounded-xl">
                                <h4 className="text-xs font-semibold text-green-700 uppercase tracking-wide mb-2">Response Time</h4>
                                <div className="flex items-center gap-2">
                                    <Clock className="w-4 h-4 text-green-600" />
                                    <span className="text-lg font-bold text-green-700">{duration}</span>
                                </div>
                            </div>
                        )}

                        {/* Agent Capabilities */}
                        <div className="p-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl">
                            <h4 className="text-xs font-semibold text-gray-600 uppercase tracking-wide mb-3">Capabilities</h4>
                            <ul className="space-y-2">
                                <li className="flex items-center gap-2 text-xs text-gray-600">
                                    <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div> Cash Flow Analysis
                                </li>
                                <li className="flex items-center gap-2 text-xs text-gray-600">
                                    <div className="w-1.5 h-1.5 bg-red-500 rounded-full"></div> Expense Optimization
                                </li>
                                <li className="flex items-center gap-2 text-xs text-gray-600">
                                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div> Revenue Insights
                                </li>
                                <li className="flex items-center gap-2 text-xs text-gray-600">
                                    <div className="w-1.5 h-1.5 bg-yellow-500 rounded-full"></div> Risk Detection
                                </li>
                                <li className="flex items-center gap-2 text-xs text-gray-600">
                                    <div className="w-1.5 h-1.5 bg-purple-500 rounded-full"></div> Smart Recommendations
                                </li>
                            </ul>
                        </div>

                        {/* Pro Tip */}
                        <div className="mt-4 p-4 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl text-white">
                            <h4 className="text-xs font-bold mb-2">💡 Pro Tip</h4>
                            <p className="text-xs opacity-90 leading-relaxed">
                                Ask specific questions like "What's my biggest expense category?" for better insights.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AIAnalysisPage;
