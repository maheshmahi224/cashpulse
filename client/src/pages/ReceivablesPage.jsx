import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    LogOut, LayoutDashboard, Wallet, TrendingUp, TrendingDown,
    Upload, Sparkles, Menu, X, Settings, Phone, Mail,
    Clock, AlertTriangle, User, Search,
    Flame, Zap, MessageSquare, ArrowRight, Bot
} from 'lucide-react';
import api from '../api/axios';

const ReceivablesPage = () => {
    const navigate = useNavigate();
    const [receivables, setReceivables] = useState([]);
    const [stats, setStats] = useState({ total: 0, overdue: 0, pending: 0 });
    const [loading, setLoading] = useState(true);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [dailyBurn, setDailyBurn] = useState(0);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [recRes, expRes] = await Promise.all([
                    api.get('/data/receivables'),
                    api.get('/data/expenses')
                ]);

                setReceivables(recRes.data);

                // Stats calculation
                const total = recRes.data.reduce((sum, r) => sum + r.amountDue, 0);
                const overdue = recRes.data.filter(r => r.status === 'Overdue').reduce((sum, r) => sum + r.amountDue, 0);
                const pending = recRes.data.filter(r => r.status === 'Pending').reduce((sum, r) => sum + r.amountDue, 0);
                setStats({ total, overdue, pending });

                // Daily burn calculation (last 30 days)
                const totalExp = expRes.data.reduce((sum, e) => sum + e.amount, 0);
                setDailyBurn(totalExp / 30 || 2500); // Default if no data

            } catch (error) {
                console.error('Error fetching data:', error);
            }
            setLoading(false);
        };
        fetchData();
    }, []);

    const filteredReceivables = receivables.filter(r =>
        r.customerName.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const calculateRunwayBoost = (amount) => {
        if (dailyBurn <= 0) return 0;
        return Math.round(amount / dailyBurn);
    };

    const Sidebar = () => (
        <aside className="w-64 bg-white border-r hidden md:flex flex-col p-5 gap-6 sticky top-0 h-screen shadow-sm">
            <div className="flex items-center gap-2.5 px-2">
                <div className="bg-blue-600 text-white p-1.5 rounded-lg">
                    <Wallet className="w-5 h-5" />
                </div>
                <span className="text-xl font-bold text-gray-900 tracking-tight">CashPulse</span>
            </div>
            <nav className="flex flex-col gap-1">
                <button onClick={() => navigate('/dashboard')} className="flex items-center gap-3 px-4 py-2.5 rounded-xl hover:bg-gray-50 text-gray-500 hover:text-gray-900 transition-all text-left">
                    <LayoutDashboard className="w-4 h-4" /> <span className="text-sm font-medium">Dashboard</span>
                </button>
                <button onClick={() => navigate('/income')} className="flex items-center gap-3 px-4 py-2.5 rounded-xl hover:bg-gray-50 text-gray-500 hover:text-gray-900 transition-all text-left">
                    <TrendingUp className="w-4 h-4" /> <span className="text-sm font-medium">Income</span>
                </button>
                <button onClick={() => navigate('/expenses')} className="flex items-center gap-3 px-4 py-2.5 rounded-xl hover:bg-gray-50 text-gray-500 hover:text-gray-900 transition-all text-left">
                    <TrendingDown className="w-4 h-4" /> <span className="text-sm font-medium">Expenses</span>
                </button>
                <button onClick={() => navigate('/receivables')} className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-blue-50 text-blue-600 font-bold border border-blue-100 shadow-sm">
                    <Zap className="w-4 h-4" /> <span className="text-sm">Due Payers</span>
                </button>
                <button onClick={() => navigate('/upload')} className="flex items-center gap-3 px-4 py-2.5 rounded-xl hover:bg-gray-50 text-gray-500 hover:text-gray-900 transition-all text-left">
                    <Upload className="w-4 h-4" /> <span className="text-sm font-medium">Upload Data</span>
                </button>
                <button onClick={() => navigate('/ai-analysis')} className="flex items-center gap-3 px-4 py-2.5 rounded-xl hover:bg-gray-50 text-gray-500 hover:text-gray-900 transition-all text-left">
                    <Sparkles className="w-4 h-4" /> <span className="text-sm font-medium">AI Analysis</span>
                </button>
                <button onClick={() => navigate('/settings')} className="flex items-center gap-3 px-4 py-2.5 rounded-xl hover:bg-gray-50 text-gray-500 hover:text-gray-900 transition-all text-left">
                    <Settings className="w-4 h-4" /> <span className="text-sm font-medium">Settings</span>
                </button>
            </nav>
            <div className="mt-auto px-2">
                <button onClick={() => { if (window.confirm('Are you sure you want to logout?')) navigate('/'); }} className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-red-50 text-red-500 transition-all w-full">
                    <LogOut className="w-4 h-4" /> <span className="text-sm font-medium">Sign Out</span>
                </button>
            </div>
        </aside>
    );

    return (
        <div className="min-h-screen w-full bg-[#fcfcfc] text-gray-900 flex">
            <Sidebar />

            <main className="flex-1 p-5 md:p-8 overflow-y-auto">
                <div className="max-w-7xl mx-auto">
                    <header className="mb-8 border-b border-gray-100 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <span className="px-2 py-0.5 bg-orange-50 text-orange-600 text-[9px] font-black rounded uppercase">Liquidity Injector</span>
                                <h1 className="text-xl font-bold text-gray-900 tracking-tight">Due Payers Hub</h1>
                            </div>
                            <p className="text-sm text-gray-500 uppercase tracking-wide font-medium">Recovery & Capital Reclamation Analysis.</p>
                        </div>

                        <div className="relative w-full md:w-72">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                            <input
                                type="text"
                                placeholder="Filter clients..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 bg-white border border-gray-100 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all"
                            />
                        </div>
                    </header>

                    {/* Stats Row */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm relative overflow-hidden group">
                            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Internal Accounts Receivable</div>
                            <div className="text-2xl font-bold text-blue-600 mb-1">₹{stats.total.toLocaleString()}</div>
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-tight">Runway Extension Path: <span className="text-blue-600">+{calculateRunwayBoost(stats.total)} Days</span></p>
                        </div>

                        <div className="bg-white p-5 rounded-xl border border-gray-100 shadow-sm relative overflow-hidden group">
                            <div className="text-[10px] font-bold text-red-400 uppercase tracking-widest mb-2">Dormant / Overdue Assets</div>
                            <div className="text-2xl font-bold text-red-600 mb-1">₹{stats.overdue.toLocaleString()}</div>
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-tight">Immediate reclamation advised</p>
                        </div>

                        <div className="bg-gray-900 p-5 rounded-xl shadow-lg text-white group">
                            <div className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-2">Collection Velocity</div>
                            <div className="text-2xl font-bold mb-1">84% <span className="text-[10px] text-gray-400">Yield</span></div>
                            <div className="h-1.5 w-full bg-white/10 rounded-full mt-3 overflow-hidden">
                                <div className="h-full bg-blue-500 rounded-full w-[84%]"></div>
                            </div>
                        </div>
                    </div>

                    {/* Payers Grid */}
                    {loading ? (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-pulse">
                            {[1, 2, 3].map(i => <div key={i} className="h-64 bg-gray-50 rounded-xl border border-gray-100"></div>)}
                        </div>
                    ) : filteredReceivables.length === 0 ? (
                        <div className="text-center py-20 bg-white rounded-xl border border-dashed border-gray-200">
                            <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Search className="w-6 h-6 text-gray-300" />
                            </div>
                            <h2 className="text-sm font-bold text-gray-900 mb-1">Zero Results Detected</h2>
                            <p className="text-xs text-gray-500 font-medium mb-6">No matching due entries in current ledger partition.</p>
                            <button onClick={() => navigate('/upload')} className="px-5 py-2.5 bg-gray-900 text-white text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-black transition-all">
                                Upload New Ledger
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {filteredReceivables.map((r, idx) => {
                                const runwayBoost = calculateRunwayBoost(r.amountDue);
                                const isOverdue = r.status === 'Overdue';

                                return (
                                    <div key={idx} className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 hover:border-blue-100 transition-all group">
                                        <div className="flex items-start justify-between mb-5">
                                            <div className="w-12 h-12 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-400 font-bold overflow-hidden shadow-inner">
                                                {r.customerPhoto ? (
                                                    <img src={r.customerPhoto} alt={r.customerName} className="w-full h-full object-cover opacity-80" />
                                                ) : (
                                                    <User className="w-5 h-5 opacity-20" />
                                                )}
                                            </div>
                                            <div className="text-right">
                                                <div className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded ${isOverdue ? 'bg-red-50 text-red-500' : 'bg-blue-50 text-blue-500'}`}>
                                                    {r.status}
                                                </div>
                                                <div className="text-lg font-black text-gray-900 mt-1">₹{r.amountDue.toLocaleString()}</div>
                                            </div>
                                        </div>

                                        <div className="mb-5">
                                            <h3 className="text-sm font-bold text-gray-900 truncate">{r.customerName}</h3>
                                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">Inv: {r.invoiceDate ? new Date(r.invoiceDate).toLocaleDateString() : 'N/A'}</p>
                                        </div>

                                        <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50/50 border border-gray-50 mb-5 group-hover:bg-blue-50 transition-colors">
                                            <div>
                                                <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Runway Impact</p>
                                                <p className="text-xs font-black text-blue-600">+{runwayBoost} Days Surplus</p>
                                            </div>
                                            <Zap className="w-4 h-4 text-blue-300" />
                                        </div>

                                        <div className="grid grid-cols-3 gap-2">
                                            <a href={`tel:${r.customerPhone || '123'}`} className="flex flex-col items-center justify-center p-2 rounded-lg bg-white border border-gray-100 hover:bg-gray-50 transition-all text-gray-500 hover:text-gray-900">
                                                <Phone className="w-3.5 h-3.5 mb-1" />
                                                <span className="text-[8px] font-bold uppercase tracking-widest">Call</span>
                                            </a>
                                            <a href={`mailto:${r.customerEmail || 'test@test.com'}`} className="flex flex-col items-center justify-center p-2 rounded-lg bg-white border border-gray-100 hover:bg-gray-50 transition-all text-gray-500 hover:text-gray-900">
                                                <Mail className="w-3.5 h-3.5 mb-1" />
                                                <span className="text-[8px] font-bold uppercase tracking-widest">Email</span>
                                            </a>
                                            <button className="flex flex-col items-center justify-center p-2 rounded-lg bg-white border border-gray-100 hover:bg-gray-50 transition-all text-gray-500 hover:text-gray-900">
                                                <MessageSquare className="w-3.5 h-3.5 mb-1" />
                                                <span className="text-[8px] font-bold uppercase tracking-widest">Chat</span>
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    <div className="mt-8 p-6 bg-gray-900 rounded-xl flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-125 transition-transform">
                            <Sparkles className="w-12 h-12 text-blue-400" />
                        </div>
                        <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                                <Bot className="w-4 h-4 text-blue-400" />
                                <h3 className="text-sm font-bold text-white uppercase tracking-widest">AI Capital Recovery</h3>
                            </div>
                            <p className="text-xs text-gray-400 font-medium max-w-lg leading-loose">Deploy decentralized communication protocols to accelerate settlement with high-risk debtors using autonomous recovery scripts.</p>
                        </div>
                        <button onClick={() => navigate('/ai-analysis')} className="w-full md:w-auto px-6 py-3 bg-white text-gray-900 text-[10px] font-black uppercase tracking-widest rounded-lg flex items-center justify-center gap-2 hover:bg-gray-100 transition-all">
                            Initialize Script Engine <ArrowRight className="w-3 h-3" />
                        </button>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default ReceivablesPage;
