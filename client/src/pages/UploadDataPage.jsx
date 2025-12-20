import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, LayoutDashboard, Wallet, TrendingUp, TrendingDown, Upload as UploadIcon, Sparkles, Menu, X, FileSpreadsheet, Check, Settings, Zap, ArrowRight } from 'lucide-react';
import api from '../api/axios';

const UploadDataPage = () => {
    const navigate = useNavigate();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [salesFile, setSalesFile] = useState(null);
    const [expensesFile, setExpensesFile] = useState(null);
    const [inventoryFile, setInventoryFile] = useState(null);
    const [receivablesFile, setReceivablesFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [uploadStatus, setUploadStatus] = useState({});

    const handleFileChange = (type, e) => {
        const file = e.target.files[0];
        if (file) {
            switch (type) {
                case 'sales': setSalesFile(file); break;
                case 'expenses': setExpensesFile(file); break;
                case 'inventory': setInventoryFile(file); break;
                case 'receivables': setReceivablesFile(file); break;
            }
        }
    };

    const uploadFile = async (type, file) => {
        if (!file) return;
        const formData = new FormData();
        formData.append('file', file);
        try {
            const endpoint = `/upload/${type}`;
            await api.post(endpoint, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            setUploadStatus(prev => ({ ...prev, [type]: 'success' }));
        } catch (error) {
            console.error(`Error uploading ${type}:`, error);
            setUploadStatus(prev => ({ ...prev, [type]: 'error' }));
        }
    };

    const handleUploadAll = async () => {
        setUploading(true);
        setUploadStatus({});
        await Promise.all([
            salesFile && uploadFile('sales', salesFile),
            expensesFile && uploadFile('expenses', expensesFile),
            inventoryFile && uploadFile('inventory', inventoryFile),
            receivablesFile && uploadFile('receivables', receivablesFile)
        ]);
        setUploading(false);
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
                <button onClick={() => navigate('/upload')} className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-blue-50 text-blue-600 font-bold border border-blue-100 shadow-sm">
                    <UploadIcon className="w-4 h-4" /> <span className="text-sm">Upload Data</span>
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

    const FileUploadCard = ({ title, type, file, onChange, status }) => (
        <div className="p-5 rounded-xl border border-gray-100 bg-white shadow-sm hover:border-blue-100 transition-all">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-gray-900 tracking-tight">{title}</h3>
                {status === 'success' && <Check className="w-4 h-4 text-green-600" />}
                {status === 'error' && <span className="text-red-500 font-black text-[9px] uppercase tracking-widest px-1.5 py-0.5 bg-red-50 rounded">Failed</span>}
            </div>
            <div className="border border-dashed border-gray-200 rounded-lg p-6 text-center hover:bg-gray-50 transition-colors cursor-pointer relative group">
                <input
                    type="file"
                    accept=".csv,.xlsx,.xls"
                    onChange={onChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <FileSpreadsheet className="w-8 h-8 text-gray-300 mx-auto mb-3 group-hover:scale-110 transition-transform" />
                <p className="text-xs font-bold text-gray-600 mb-1">
                    {file ? file.name : 'Choose File / Drag & Drop'}
                </p>
                <p className="text-[10px] text-gray-400 font-medium tracking-wide">XLSX or CSV structure preferred</p>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen w-full bg-[#fcfcfc] text-gray-900 flex">
            <Sidebar />
            <main className="flex-1 p-5 md:p-8 overflow-y-auto">
                <div className="max-w-7xl mx-auto">
                    <header className="mb-8 border-b border-gray-100 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <h1 className="text-xl font-bold text-gray-900 tracking-tight">Data Synchronizer</h1>
                            <p className="text-sm text-gray-500 mt-1 uppercase tracking-wide font-medium">Integrated ledger ingestion portal.</p>
                        </div>
                        <button
                            onClick={handleUploadAll}
                            disabled={uploading || (!salesFile && !expensesFile && !inventoryFile && !receivablesFile)}
                            className="px-6 py-2.5 bg-gray-900 hover:bg-black disabled:bg-gray-200 text-white text-[10px] font-black uppercase tracking-widest rounded-lg shadow-lg transition-all flex items-center justify-center gap-3"
                        >
                            {uploading ? (
                                <>
                                    <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    Processing...
                                </>
                            ) : (
                                <>
                                    <UploadIcon className="w-3 h-3" />
                                    Synchronize Ledger
                                </>
                            )}
                        </button>
                    </header>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                        <FileUploadCard title="Internal Sales" type="sales" file={salesFile} onChange={(e) => handleFileChange('sales', e)} status={uploadStatus.sales} />
                        <FileUploadCard title="Expense Distributions" type="expenses" file={expensesFile} onChange={(e) => handleFileChange('expenses', e)} status={uploadStatus.expenses} />
                        <FileUploadCard title="Asset / Inventory" type="inventory" file={inventoryFile} onChange={(e) => handleFileChange('inventory', e)} status={uploadStatus.inventory} />
                        <FileUploadCard title="Receivables Ledger" type="receivables" file={receivablesFile} onChange={(e) => handleFileChange('receivables', e)} status={uploadStatus.receivables} />
                    </div>

                    <div className="p-6 rounded-xl border border-gray-100 bg-white shadow-sm relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform">
                            <Zap className="w-16 h-16 text-blue-600" />
                        </div>
                        <h3 className="text-sm font-bold text-gray-900 mb-6 tracking-tight">Structural Constraints</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            <div className="space-y-2">
                                <div className="text-[10px] font-black text-blue-600 uppercase tracking-widest border-b border-blue-100 pb-1">Sales</div>
                                <p className="text-[11px] font-bold text-gray-500 leading-relaxed uppercase tracking-wide">Date, Amount, Reference</p>
                            </div>
                            <div className="space-y-2">
                                <div className="text-[10px] font-black text-red-600 uppercase tracking-widest border-b border-red-100 pb-1">Expenses</div>
                                <p className="text-[11px] font-bold text-gray-500 leading-relaxed uppercase tracking-wide">Date, Category, Amount, Ref</p>
                            </div>
                            <div className="space-y-2">
                                <div className="text-[10px] font-black text-orange-600 uppercase tracking-widest border-b border-orange-100 pb-1">Inventory</div>
                                <p className="text-[11px] font-bold text-gray-500 leading-relaxed uppercase tracking-wide">Item, Quantity, Cost, Due Date</p>
                            </div>
                            <div className="space-y-2">
                                <div className="text-[10px] font-black text-purple-600 uppercase tracking-widest border-b border-purple-100 pb-1">Receivables</div>
                                <p className="text-[11px] font-bold text-gray-500 leading-relaxed uppercase tracking-wide">Client, Amount, Expected Payment</p>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default UploadDataPage;
