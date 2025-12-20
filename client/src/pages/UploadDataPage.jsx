import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, LayoutDashboard, Wallet, TrendingUp, TrendingDown, Upload as UploadIcon, Sparkles, Menu, X, FileSpreadsheet, Check, Settings } from 'lucide-react';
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
                <button onClick={() => navigate('/upload')} className="flex items-center gap-3 px-4 py-3 rounded-lg bg-blue-50 text-blue-600 font-medium">
                    <UploadIcon className="w-5 h-5" /> Upload Data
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

    const FileUploadCard = ({ title, type, file, onChange, status }) => (
        <div className="p-6 rounded-2xl border bg-white shadow-sm">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
                {status === 'success' && <Check className="w-6 h-6 text-green-600" />}
                {status === 'error' && <span className="text-red-600 text-sm">Failed</span>}
            </div>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-500 transition-colors cursor-pointer relative">
                <input
                    type="file"
                    accept=".csv,.xlsx,.xls"
                    onChange={onChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <FileSpreadsheet className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-sm text-gray-600 mb-1">
                    {file ? file.name : 'Click to upload or drag and drop'}
                </p>
                <p className="text-xs text-gray-400">CSV or Excel files only</p>
            </div>
        </div>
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
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Upload Business Data</h1>
                    <p className="text-gray-600">Import your sales, expenses, inventory, and receivables data</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    <FileUploadCard title="Sales Data" type="sales" file={salesFile} onChange={(e) => handleFileChange('sales', e)} status={uploadStatus.sales} />
                    <FileUploadCard title="Expenses Data" type="expenses" file={expensesFile} onChange={(e) => handleFileChange('expenses', e)} status={uploadStatus.expenses} />
                    <FileUploadCard title="Inventory Data" type="inventory" file={inventoryFile} onChange={(e) => handleFileChange('inventory', e)} status={uploadStatus.inventory} />
                    <FileUploadCard title="Receivables Data" type="receivables" file={receivablesFile} onChange={(e) => handleFileChange('receivables', e)} status={uploadStatus.receivables} />
                </div>
                <div className="flex justify-center">
                    <button
                        onClick={handleUploadAll}
                        disabled={uploading || (!salesFile && !expensesFile && !inventoryFile && !receivablesFile)}
                        className="px-8 py-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white font-semibold rounded-lg shadow-lg transition-colors flex items-center gap-3"
                    >
                        {uploading ? (
                            <>
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                Uploading...
                            </>
                        ) : (
                            <>
                                <UploadIcon className="w-5 h-5" />
                                Upload All Files
                            </>
                        )}
                    </button>
                </div>
                <div className="mt-12 p-6 rounded-2xl border bg-blue-50 border-blue-200">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">File Format Guidelines</h3>
                    <ul className="space-y-2 text-sm text-gray-700">
                        <li className="flex items-start gap-2">
                            <span className="text-blue-600">•</span>
                            <span><strong>Sales:</strong> Date, Amount, Description (optional)</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="text-blue-600">•</span>
                            <span><strong>Expenses:</strong> Date, Category, Amount, Description (optional)</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="text-blue-600">•</span>
                            <span><strong>Inventory:</strong> Item Name, Quantity, Reorder Cost, Expected Payment Date</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="text-blue-600">•</span>
                            <span><strong>Receivables:</strong> Customer Name, Amount Due, Expected Payment Date</span>
                        </li>
                    </ul>
                </div>
            </main>
        </div>
    );
};

export default UploadDataPage;
