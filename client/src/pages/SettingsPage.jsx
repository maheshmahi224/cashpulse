import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, LayoutDashboard, Wallet, TrendingUp, TrendingDown, Upload, Sparkles, Settings, Trash2, AlertTriangle, Zap, User, Lock, ShieldCheck } from 'lucide-react';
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
            alert(`✅ Terminal Protocol Finalized.\n\nPurged Nodes:\n• ${data.deleted.sales} sales entries\n• ${data.deleted.expenses} expense entries\n• ${data.deleted.inventory} assets\n• ${data.deleted.receivables} obligations`);
            setShowConfirm(false);
            window.location.reload();
        } catch (error) {
            console.error('Clear data error:', error);
            alert('❌ Protocol Overridden. Failed to clear repository.');
        }
        setClearing(false);
    };

    const handleLogoutClick = () => {
        if (window.confirm('Terminate session?')) {
            logout();
            navigate('/');
        }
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
                <button onClick={() => navigate('/receivables')} className="flex items-center gap-3 px-4 py-2.5 rounded-xl hover:bg-gray-50 text-gray-500 hover:text-gray-900 transition-all text-left">
                    <Zap className="w-4 h-4" /> <span className="text-sm font-medium">Due Payers</span>
                </button>
                <button onClick={() => navigate('/upload')} className="flex items-center gap-3 px-4 py-2.5 rounded-xl hover:bg-gray-50 text-gray-500 hover:text-gray-900 transition-all text-left">
                    <Upload className="w-4 h-4" /> <span className="text-sm font-medium">Upload Data</span>
                </button>
                <button onClick={() => navigate('/ai-analysis')} className="flex items-center gap-3 px-4 py-2.5 rounded-xl hover:bg-gray-50 text-gray-500 hover:text-gray-900 transition-all text-left">
                    <Sparkles className="w-4 h-4" /> <span className="text-sm font-medium">AI Analysis</span>
                </button>
                <button onClick={() => navigate('/settings')} className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-blue-50 text-blue-600 font-bold border border-blue-100 shadow-sm">
                    <Settings className="w-4 h-4" /> <span className="text-sm">Settings</span>
                </button>
            </nav>
            <div className="mt-auto px-2">
                <button onClick={handleLogoutClick} className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-red-50 text-red-500 transition-all w-full">
                    <LogOut className="w-4 h-4" /> <span className="text-sm font-medium">Sign Out</span>
                </button>
            </div>
        </aside>
    );

    return (
        <div className="min-h-screen w-full bg-[#fcfcfc] text-gray-900 flex">
            <Sidebar />

            <main className="flex-1 p-5 md:p-8 overflow-y-auto">
                <div className="max-w-4xl mx-auto">
                    <header className="mb-8 border-b border-gray-100 pb-6">
                        <h1 className="text-xl font-bold text-gray-900 tracking-tight">System Configuration</h1>
                        <p className="text-sm text-gray-500 mt-1 uppercase tracking-wide font-medium">Global parameters and security protocols.</p>
                    </header>

                    {/* Account Info */}
                    <section className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm mb-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                                <User className="w-4 h-4" />
                            </div>
                            <h2 className="text-sm font-bold text-gray-900 tracking-tight">Identity Profile</h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div>
                                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Entity Name</span>
                                <p className="text-sm font-bold text-gray-900">{user?.name || 'Authorized Personnel'}</p>
                            </div>
                            <div>
                                <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">Authenticated Email</span>
                                <p className="text-sm font-bold text-gray-900">{user?.email}</p>
                            </div>
                        </div>
                    </section>

                    {/* Data Persistence */}
                    <section className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-gray-50 text-gray-600 rounded-lg">
                                <ShieldCheck className="w-4 h-4" />
                            </div>
                            <h2 className="text-sm font-bold text-gray-900 tracking-tight">Ledger Maintenance</h2>
                        </div>

                        <div className="bg-red-50/50 border border-red-100 p-4 rounded-xl mb-6">
                            <div className="flex items-start gap-3">
                                <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
                                <div>
                                    <h3 className="text-xs font-black text-red-900 uppercase tracking-widest mb-1">Irreversible Protocol</h3>
                                    <p className="text-xs font-medium text-red-700 leading-relaxed">
                                        Clearing current datasets will permanently wipe the localized ledger including sales, expenses, and obligations. AI models will lose training context until new data injection.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {!showConfirm ? (
                            <button
                                onClick={() => setShowConfirm(true)}
                                className="flex items-center gap-3 px-6 py-2.5 border border-red-200 text-red-600 text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-red-50 transition-all"
                            >
                                <Trash2 className="w-3.5 h-3.5" />
                                Initiate Wipe
                            </button>
                        ) : (
                            <div className="border border-red-200 rounded-xl p-4 bg-red-50/30">
                                <p className="text-xs font-bold text-red-900 mb-4 uppercase tracking-tighter">
                                    ⚠️ Final Confirmation Required
                                </p>
                                <div className="flex gap-3">
                                    <button
                                        onClick={handleClearData}
                                        disabled={clearing}
                                        className="px-6 py-2.5 bg-red-600 hover:bg-red-700 disabled:bg-gray-200 text-white text-[10px] font-black uppercase tracking-widest rounded-lg transition-all flex items-center gap-2"
                                    >
                                        {clearing ? (
                                            <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                        ) : (
                                            <Trash2 className="w-3.5 h-3.5" />
                                        )}
                                        Confirm
                                    </button>
                                    <button
                                        onClick={() => setShowConfirm(false)}
                                        disabled={clearing}
                                        className="px-6 py-2.5 bg-white border border-gray-200 text-gray-500 text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-gray-50 transition-all"
                                    >
                                        Abort
                                    </button>
                                </div>
                            </div>
                        )}

                        <div className="mt-8 p-4 bg-gray-50/50 border border-gray-100 rounded-xl relative overflow-hidden">
                            <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Technical Insight</h4>
                            <p className="text-xs text-gray-500 font-medium leading-relaxed">
                                Post-wipe, initialize the data node by navigating to <span className="font-bold text-gray-900 underline cursor-pointer" onClick={() => navigate('/upload')}>Synchronizer</span> to upload fresh datasets. Use the <code className="bg-gray-100 px-1.5 py-0.5 rounded text-[10px] text-gray-600">/test</code> directory for sandbox validation.
                            </p>
                        </div>
                    </section>
                </div>
            </main>
        </div>
    );
};

export default SettingsPage;
