import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, LayoutDashboard, Wallet, TrendingUp, TrendingDown, Upload, Sparkles, Menu, X, Settings } from 'lucide-react';
import api from '../api/axios';

const IncomePage = () => {
    const navigate = useNavigate();
    const [sales, setSales] = useState([]);
    const [loading, setLoading] = useState(true);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    useEffect(() => {
        fetchSales();
    }, []);

    const fetchSales = async () => {
        try {
            const { data } = await api.get('/data/sales');
            setSales(data);
        } catch (error) {
            console.error('Error fetching sales:', error);
        }
        setLoading(false);
    };

    const totalIncome = sales.reduce((sum, sale) => sum + sale.amount, 0);
    const avgDailyIncome = sales.length > 0 ? totalIncome / 30 : 0;

    const Sidebar = () => (
        <aside className="w-64 bg-white border-r hidden md:flex flex-col p-6 gap-6 sticky top-0 h-screen shadow-sm">
            <div className="flex items-center gap-2 mb-4">
                <div className="bg-blue-600 text-white p-1.5 rounded-lg"><Wallet className="w-6 h-6" /></div>
                <span className="text-xl font-bold">CashPulse</span>
            </div>
            <nav className="flex flex-col gap-2">
                <button onClick={() => navigate('/dashboard')} className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-100 text-gray-700 transition-all text-left">
                    <LayoutDashboard className="w-5 h-5" /> Dashboard
                </button>
                <button onClick={() => navigate('/income')} className="flex items-center gap-3 px-4 py-3 rounded-lg bg-blue-50 text-blue-600 font-medium">
                    <TrendingUp className="w-5 h-5" /> Income
                </button>
                <button onClick={() => navigate('/expenses')} className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-100 text-gray-700 transition-all text-left">
                    <TrendingDown className="w-5 h-5" /> Expenses
                </button>
                <button onClick={() => navigate('/upload')} className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-100 text-gray-700 transition-all text-left">
                    <Upload className="w-5 h-5" /> Upload Data
                </button>
                <button onClick={() => navigate('/ai-analysis')} className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-100 text-gray-700 transition-all text-left">
                    <Sparkles className="w-5 h-5" /> AI Analysis
                </button>
                <button onClick={() => navigate('/settings')} className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-100 text-gray-700 transition-all text-left">
                    <Settings className="w-5 h-5" /> Settings
                </button>
            </nav>
            <div className="mt-auto">
                <button onClick={() => { if (window.confirm('Are you sure you want to logout?')) navigate('/'); }} className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-red-50 text-red-600 transition-all w-full">
                    <LogOut className="w-5 h-5" /> Sign Out
                </button>
            </div>
        </aside>
    );

    return (
        <div className="min-h-screen w-full bg-gray-50 text-gray-900 flex">
            <Sidebar />
            <div className="md:hidden fixed top-0 left-0 right-0 z-50 flex items-center justify-between p-4 bg-white shadow-sm border-b">
                <div className="flex items-center gap-2">
                    <div className="bg-blue-600 text-white p-1.5 rounded-lg"><Wallet className="w-5 h-5" /></div>
                    <span className="font-bold text-lg">CashPulse</span>
                </div>
                <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2">
                    {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
            </div>
            <main className="flex-1 p-4 md:p-8 mt-16 md:mt-0 overflow-y-auto bg-gray-50">
                <div className="mb-8">
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Income & Sales</h1>
                    <p className="text-gray-600">Track your sales and revenue streams</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="p-6 rounded-2xl border bg-white shadow-sm">
                        <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Total Sales (30d)</div>
                        <div className="text-3xl font-bold text-green-600 mb-1">₹{totalIncome.toLocaleString()}</div>
                        <p className="text-sm text-gray-500">{sales.length} transactions</p>
                    </div>
                    <div className="p-6 rounded-2xl border bg-white shadow-sm">
                        <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Avg Daily Income</div>
                        <div className="text-3xl font-bold text-gray-900 mb-1">₹{avgDailyIncome.toFixed(0).toLocaleString()}</div>
                        <p className="text-sm text-gray-500">Per day average</p>
                    </div>
                    <div className="p-6 rounded-2xl border bg-white shadow-sm">
                        <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">This Month</div>
                        <div className="text-3xl font-bold text-gray-900 mb-1">{sales.length}</div>
                        <p className="text-sm text-gray-500">Total sales recorded</p>
                    </div>
                </div>
                <div className="p-6 rounded-2xl border bg-white shadow-sm">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Sales</h3>
                    {loading ? (
                        <div className="text-center py-8 text-gray-500">Loading sales data...</div>
                    ) : sales.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                            <p className="mb-4">No sales data found</p>
                            <button onClick={() => navigate('/upload')} className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                                Upload Sales Data
                            </button>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b">
                                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Date</th>
                                        <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600">Description</th>
                                        <th className="text-right py-3 px-4 text-sm font-semibold text-gray-600">Amount</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {sales.map((sale, idx) => (
                                        <tr key={idx} className="border-b hover:bg-gray-50">
                                            <td className="py-3 px-4 text-sm text-gray-700">
                                                {new Date(sale.date).toLocaleDateString('en-IN')}
                                            </td>
                                            <td className="py-3 px-4 text-sm text-gray-900">
                                                {sale.description || 'Sale'}
                                            </td>
                                            <td className="py-3 px-4 text-sm font-semibold text-green-600 text-right">
                                                ₹{sale.amount.toLocaleString()}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
};

export default IncomePage;
