import { useNavigate, useLocation } from 'react-router-dom';
import { LogOut, LayoutDashboard, Wallet, TrendingUp, TrendingDown, Upload, Sparkles } from 'lucide-react';

export const Sidebar = ({ onLogout }) => {
    const navigate = useNavigate();
    const location = useLocation();

    const isActive = (path) => location.pathname === path;

    const handleLogoutClick = () => {
        if (window.confirm('Are you sure you want to logout?')) {
            onLogout();
            navigate('/');
        }
    };

    const navItems = [
        { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
        { path: '/income', icon: TrendingUp, label: 'Income' },
        { path: '/expenses', icon: TrendingDown, label: 'Expenses' },
        { path: '/upload', icon: Upload, label: 'Upload Data' },
        { path: '/ai-analysis', icon: Sparkles, label: 'AI Analysis' },
    ];

    return (
        <aside className="w-64 bg-white border-r hidden md:flex flex-col p-6 gap-6 sticky top-0 h-screen shadow-sm">
            <div className="flex items-center gap-2 mb-4">
                <div className="bg-blue-600 text-white p-1.5 rounded-lg">
                    <Wallet className="w-6 h-6" />
                </div>
                <span className="text-xl font-bold">CashPulse</span>
            </div>

            <nav className="flex flex-col gap-2">
                {nav Items.map((item) => {
                    const Icon = item.icon;
                return (
                <button
                    key={item.path}
                    onClick={() => navigate(item.path)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all text-left ${isActive(item.path)
                            ? 'bg-blue-50 text-blue-600 font-medium'
                            : 'hover:bg-gray-100 text-gray-700'
                        }`}
                >
                    <Icon className="w-5 h-5" /> {item.label}
                </button>
                );
                })}
            </nav>

            <div className="mt-auto">
                <button
                    onClick={handleLogoutClick}
                    className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-red-50 text-red-600 transition-all w-full"
                >
                    <LogOut className="w-5 h-5" /> Sign Out
                </button>
            </div>
        </aside>
    );
};
