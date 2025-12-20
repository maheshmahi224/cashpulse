import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, LayoutDashboard, Wallet, TrendingUp, TrendingDown, Upload, Sparkles, Settings, Trash2, AlertTriangle } from 'lucide-react';
import api from '../api/axios';
import AuthContext from '../contexts/AuthContext';

const SettingsPage = () => {
    const { logout, user } = useContext(AuthContext);
    const navigate = useNavigate();
    const [clearing, setClearing] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const handleClearData = async () => {
        setClearing(true);
        try {
            const { data } = await api.delete('/settings/clear-data');
            alert(`✅ Data cleared successfully!\n\nDeleted:\n• ${data.deleted.sales} sales\n• ${data.deleted.expenses} expenses\n• ${data.deleted.inventory} inventory items\n• ${data.deleted.receivables} receivables`);
            setShowConfirm(false);
            // Refresh the page to show empty state
            window.location.reload();
        } catch (error) {
            console.error('Clear data error:', error);
            alert('❌ Failed to clear data. Please try again.');
        }
        setClearing(false);
    };

    const handleLogoutClick = () => {
        if (window.confirm('Are you sure you want to logout?')) {
            logout();
            navigate('/');
        }
    };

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
                <button onClick={() => navigate('/income')} className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-100 text-gray-700 transition-all text-left">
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
                <button onClick={() => navigate('/settings')} className="flex items-center gap-3 px-4 py-3 rounded-lg bg-blue-50 text-blue-600 font-medium">
                    <Settings className="w-5 h-5" /> Settings
                </button>
            </nav>
            <div className="mt-auto">
                <button onClick={handleLogoutClick} className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-red-50 text-red-600 transition-all w-full">
                    <LogOut className="w-5 h-5" /> Sign Out
                </button>
            </div>
        </aside>
    );

    return (
        <div className="min-h-screen w-full bg-gray-50 text-gray-900 flex">
            <Sidebar />

            <main className="flex-1 p-4 md:p-8 overflow-y-auto bg-gray-50">
                <div className="max-w-4xl mx-auto">
                    <div className="mb-8">
                        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Settings</h1>
                        <p className="text-gray-600">Manage your account and application settings</p>
                    </div>

                    {/* Account Info */}
                    <div className="p-6 rounded-2xl border bg-white shadow-sm mb-6">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">Account Information</h2>
                        <div className="space-y-3">
                            <div>
                                <span className="text-sm text-gray-500">Name</span>
                                <p className="text-gray-900 font-medium">{user?.name || 'User'}</p>
                            </div>
                            <div>
                                <span className="text-sm text-gray-500">Email</span>
                                <p className="text-gray-900 font-medium">{user?.email}</p>
                            </div>
                        </div>
                    </div>

                    {/* Data Management */}
                    <div className="p-6 rounded-2xl border bg-white shadow-sm">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4">Data Management</h2>

                        <div className="border-l-4 border-red-500 bg-red-50 p-4 rounded-lg mb-6">
                            <div className="flex items-start gap-3">
                                <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
                                <div>
                                    <h3 className="font-semibold text-red-900 mb-1">Danger Zone</h3>
                                    <p className="text-sm text-red-700">
                                        Clearing data will permanently delete all your sales, expenses, inventory, and receivables records. This action cannot be undone.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {!showConfirm ? (
                            <button
                                onClick={() => setShowConfirm(true)}
                                className="flex items-center gap-2 px-6 py-3 border-2 border-red-600 text-red-600 rounded-lg hover:bg-red-50 transition-colors font-semibold"
                            >
                                <Trash2 className="w-5 h-5" />
                                Clear All Data
                            </button>
                        ) : (
                            <div className="border-2 border-red-200 rounded-lg p-4 bg-red-50">
                                <p className="text-red-900 font-semibold mb-4">
                                    ⚠️ Are you absolutely sure? This will delete ALL your data permanently!
                                </p>
                                <div className="flex gap-3">
                                    <button
                                        onClick={handleClearData}
                                        disabled={clearing}
                                        className="px-6 py-3 bg-red-600 hover:bg-red-700 disabled:bg-gray-300 text-white font-semibold rounded-lg transition-colors flex items-center gap-2"
                                    >
                                        {clearing ? (
                                            <>
                                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                                Clearing...
                                            </>
                                        ) : (
                                            <>
                                                <Trash2 className="w-4 h-4" />
                                                Yes, Clear Everything
                                            </>
                                        )}
                                    </button>
                                    <button
                                        onClick={() => setShowConfirm(false)}
                                        disabled={clearing}
                                        className="px-6 py-3 bg-gray-200 hover:bg-gray-300 disabled:bg-gray-100 text-gray-900 font-semibold rounded-lg transition-colors"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        )}

                        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                            <h4 className="font-semibold text-blue-900 mb-2">💡 Tip</h4>
                            <p className="text-sm text-blue-700">
                                After clearing data, you can upload fresh data using the <strong>Upload Data</strong> page or use the test data from <code className="bg-blue-100 px-2 py-0.5 rounded">server/test/</code> directory.
                            </p>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default SettingsPage;
