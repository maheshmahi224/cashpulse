import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    LogOut, LayoutDashboard, Wallet, TrendingUp, TrendingDown,
    Upload, Sparkles, Menu, X, Settings, Zap, Search,
    ArrowUpDown, Filter, Download, MoreHorizontal, CheckCircle2,
    Calendar, User, Tag, Clock
} from 'lucide-react';
import api from '../api/axios';

const IncomePage = () => {
    const navigate = useNavigate();
    const [sales, setSales] = useState([]);
    const [filteredSales, setFilteredSales] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortBy, setSortBy] = useState('newest'); // 'newest', 'oldest', 'highest', 'lowest'

    useEffect(() => {
        fetchSales();
    }, []);

    const fetchSales = async () => {
        try {
            const { data } = await api.get('/data/sales');
            setSales(data);
            setFilteredSales(data);
        } catch (error) {
            console.error('Error fetching sales:', error);
        }
        setLoading(false);
    };

    useEffect(() => {
        let result = [...sales];

        // Search
        if (searchTerm) {
            result = result.filter(s =>
                (s.description?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
                (s.paymentType?.toLowerCase() || '').includes(searchTerm.toLowerCase())
            );
        }

        // Sort
        result.sort((a, b) => {
            if (sortBy === 'newest') return new Date(b.date) - new Date(a.date);
            if (sortBy === 'oldest') return new Date(a.date) - new Date(b.date);
            if (sortBy === 'highest') return b.amount - a.amount;
            if (sortBy === 'lowest') return a.amount - b.amount;
            return 0;
        });

        setFilteredSales(result);
    }, [searchTerm, sortBy, sales]);

    const totalIncome = sales.reduce((sum, sale) => sum + sale.amount, 0);
    const avgDailyIncome = sales.length > 0 ? totalIncome / 30 : 0;
    const uniqueStreams = new Set(sales.map(s => s.paymentType)).size;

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
                <button onClick={() => navigate('/income')} className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-blue-50 text-blue-600 font-bold border border-blue-100 shadow-sm">
                    <TrendingUp className="w-4 h-4" /> <span className="text-sm">Income</span>
                </button>
                <button onClick={() => navigate('/expenses')} className="flex items-center gap-3 px-4 py-2.5 rounded-xl hover:bg-gray-50 text-gray-500 hover:text-gray-900 transition-all text-left">
                    <TrendingDown className="w-4 h-4" /> <span className="text-sm font-medium">Expenses</span>
                </button>
                <button onClick={() => navigate('/receivables')} className="flex items-center gap-3 px-4 py-2.5 rounded-xl hover:bg-gray-50 text-gray-500 hover:text-gray-900 transition-all text-left">
                    <Zap className="w-4 h-4" /> <span className="text-sm font-medium">Due Payers</span>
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

    const getPaymentColor = (type) => {
        switch (type) {
            case 'UPI': return 'bg-purple-50 text-purple-600 border-purple-100';
            case 'Cash': return 'bg-green-50 text-green-600 border-green-100';
            case 'Card': return 'bg-blue-50 text-blue-600 border-blue-100';
            case 'Credit': return 'bg-orange-50 text-orange-600 border-orange-100';
            default: return 'bg-gray-50 text-gray-600 border-gray-100';
        }
    };

    return (
        <div className="min-h-screen w-full bg-[#fcfcfc] text-gray-900 flex">
            <Sidebar />
            <main className="flex-1 p-5 md:p-8 overflow-y-auto">
                <div className="max-w-7xl mx-auto space-y-8">
                    {/* Glassy Header */}
                    <header className="p-8 rounded-2xl bg-white/70 backdrop-blur-md border border-white/20 shadow-xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-110 transition-transform">
                            <TrendingUp className="w-24 h-24 text-blue-600" />
                        </div>
                        <div className="relative z-10">
                            <h1 className="text-2xl font-black text-gray-900 tracking-tight">Revenue Analytics</h1>
                            <p className="text-xs text-gray-500 font-bold uppercase tracking-[0.2em] mt-1">Strategic yield & pattern identification</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-10 relative z-10">
                            <div className="space-y-1">
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Aggregate Income</p>
                                <div className="text-3xl font-black text-green-600">₹{totalIncome.toLocaleString()}</div>
                                <p className="text-[10px] text-gray-400 font-bold">30d cycle visibility</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Daily Yield Mean</p>
                                <div className="text-3xl font-black text-gray-900">₹{avgDailyIncome.toFixed(0).toLocaleString()}</div>
                                <p className="text-[10px] text-gray-400 font-bold">Injected capital per cycle</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Voucher Volume</p>
                                <div className="text-3xl font-black text-gray-900">{sales.length}</div>
                                <p className="text-[10px] text-gray-400 font-bold">Total analyzed entries</p>
                            </div>
                            <div className="space-y-1">
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Source Channels</p>
                                <div className="text-3xl font-black text-blue-600">{uniqueStreams}</div>
                                <p className="text-[10px] text-gray-400 font-bold">Unique revenue identifiers</p>
                            </div>
                        </div>
                    </header>

                    {/* Filter Bar */}
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="relative flex-1 group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4 group-focus-within:text-blue-500 transition-colors" />
                            <input
                                type="text"
                                placeholder="Search by description or channel..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-12 pr-4 py-3 bg-white border border-gray-100 rounded-xl shadow-sm focus:outline-none focus:ring-4 focus:ring-blue-500/5 focus:border-blue-500 transition-all font-bold text-sm"
                            />
                        </div>
                        <div className="flex items-center gap-3">
                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                className="px-4 py-3 bg-white border border-gray-100 rounded-xl shadow-sm text-xs font-black uppercase tracking-widest focus:outline-none focus:border-blue-500 transition-all cursor-pointer"
                            >
                                <option value="newest">Latest First</option>
                                <option value="oldest">Historical First</option>
                                <option value="highest">Yield: Highest</option>
                                <option value="lowest">Yield: Lowest</option>
                            </select>
                            <button className="p-3 bg-white border border-gray-100 rounded-xl shadow-sm hover:bg-gray-50 transition-all">
                                <Download className="w-4 h-4 text-gray-500" />
                            </button>
                        </div>
                    </div>

                    {/* Ledger Table */}
                    <div className="bg-white rounded-2xl border border-gray-100 shadow-xl overflow-hidden group">
                        <div className="px-6 py-4 border-b border-gray-50 bg-gray-50/50 flex items-center justify-between">
                            <h3 className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Central Revenue Ledger</h3>
                            <span className="text-[9px] font-black bg-blue-50 text-blue-600 px-2 py-0.5 rounded tracking-[0.1em]">
                                VIEWING {filteredSales.length} OF {sales.length}
                            </span>
                        </div>

                        {loading ? (
                            <div className="text-center py-24">
                                <div className="w-10 h-10 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                                <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Querying Database...</p>
                            </div>
                        ) : filteredSales.length === 0 ? (
                            <div className="text-center py-24 border-2 border-dashed border-gray-50 m-6 rounded-2xl">
                                <Search className="w-12 h-12 text-gray-200 mx-auto mb-4" />
                                <h2 className="text-sm font-bold text-gray-900 mb-1">Zero Results Detected</h2>
                                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-6">No matching vouchers in this ledger partition.</p>
                                <button onClick={() => { setSearchTerm(''); setSortBy('newest'); }} className="px-5 py-2.5 bg-gray-900 text-white text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-black transition-all">
                                    Refresh View
                                </button>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="bg-gray-50/30">
                                            <th className="py-4 px-6 text-[9px] font-black text-gray-400 uppercase tracking-widest">Metadata</th>
                                            <th className="py-4 px-6 text-[9px] font-black text-gray-400 uppercase tracking-widest">Channel / Source</th>
                                            <th className="py-4 px-6 text-[9px] font-black text-gray-400 uppercase tracking-widest">Description</th>
                                            <th className="py-4 px-6 text-[9px] font-black text-gray-400 uppercase tracking-widest text-right">Yield</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-50">
                                        {filteredSales.map((sale, idx) => (
                                            <tr key={idx} className="group hover:bg-gray-50/50 transition-all cursor-pointer">
                                                <td className="py-5 px-6">
                                                    <div className="flex flex-col">
                                                        <span className="text-xs font-black text-gray-900 flex items-center gap-1.5">
                                                            <Calendar className="w-3 h-3 text-gray-400" />
                                                            {new Date(sale.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                                                        </span>
                                                        <span className="text-[9px] font-bold text-gray-400 mt-1 flex items-center gap-1.5 uppercase tracking-tighter">
                                                            <Clock className="w-2.5 h-2.5" /> ID: {sale._id?.slice(-8).toUpperCase() || `TRXN-${idx}`}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="py-5 px-6">
                                                    <div className={`px-2 py-1 rounded-md border text-[9px] font-black uppercase tracking-widest inline-flex items-center gap-1.5 ${getPaymentColor(sale.paymentType)}`}>
                                                        <Tag className="w-2.5 h-2.5" />
                                                        {sale.paymentType || 'General'}
                                                    </div>
                                                </td>
                                                <td className="py-5 px-6">
                                                    <div className="flex flex-col">
                                                        <span className="text-sm font-bold text-gray-900 group-hover:text-blue-600 transition-colors uppercase tracking-tight">{sale.description || 'Revenue Protocol Entry'}</span>
                                                        <span className="text-[9px] font-black text-blue-500 uppercase tracking-[0.2em] mt-1">CREDIT VERIFIED • NO-DUE</span>
                                                    </div>
                                                </td>
                                                <td className="py-5 px-6 text-right">
                                                    <div className="flex flex-col items-end">
                                                        <span className="text-base font-black text-green-600">+₹{sale.amount.toLocaleString()}</span>
                                                        <div className="flex items-center gap-1.5 mt-0.5">
                                                            <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                                                            <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Verified</span>
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        <div className="px-6 py-4 bg-gray-50/30 border-t border-gray-50 flex items-center justify-between">
                            <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Tactical Revenue Terminal v1.0 • Session Secured</p>
                            <div className="flex gap-2">
                                <button className="p-1 px-2 hover:bg-gray-100 rounded text-[9px] font-black text-gray-400 uppercase tracking-widest transition-all">Prev</button>
                                <button className="p-1 px-2 hover:bg-gray-100 rounded text-[9px] font-black text-gray-400 uppercase tracking-widest transition-all">Next</button>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default IncomePage;
