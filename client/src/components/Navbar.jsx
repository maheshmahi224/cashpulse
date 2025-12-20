import { useNavigate, useLocation } from 'react-router-dom';
import { useContext } from 'react';
import { LayoutDashboard, UploadCloud, TrendingUp, AlertTriangle, LogOut } from 'lucide-react';
import AuthContext from '../contexts/AuthContext';

const Navbar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { user, logout } = useContext(AuthContext);

    const isActive = (path) => location.pathname === path;

    return (
        <nav style={{
            background: '#ffffff',
            borderBottom: '1px solid #dadce0',
            padding: '0.75rem 2rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            position: 'sticky',
            top: 0,
            zIndex: 100,
            boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }} onClick={() => navigate('/')}>
                {/* Logo: Simple styled text or icon */}
                <div style={{
                    color: '#1a73e8',
                    fontWeight: 'bold',
                    fontSize: '1.5rem',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem'
                }}>
                    <span style={{ fontSize: '1.2rem', background: '#e8f0fe', padding: '0.25rem 0.5rem', borderRadius: '4px' }}>CP</span>
                    <span>CashPulse</span>
                </div>
            </div>

            <div style={{ display: 'flex', gap: '2rem' }}>
                <NavItem
                    icon={<LayoutDashboard size={20} />}
                    text="Dashboard"
                    active={isActive('/dashboard')}
                    onClick={() => navigate('/dashboard')}
                />
                <NavItem
                    icon={<UploadCloud size={20} />}
                    text="Upload Data"
                    active={isActive('/upload')}
                    onClick={() => navigate('/upload')}
                />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                {user ? (
                    <>
                        <span style={{ color: '#5f6368', fontSize: '0.875rem', fontWeight: 500 }}>
                            {user.name}
                        </span>
                        <button onClick={() => { logout(); navigate('/login'); }} className="btn btn-outline" style={{ padding: '0.4rem 1rem', fontSize: '0.875rem', border: '1px solid #dadce0' }}>
                            Logout
                        </button>
                    </>
                ) : (
                    <button onClick={() => navigate('/login')} className="btn btn-primary" style={{ padding: '0.5rem 1.25rem' }}>
                        Sign In
                    </button>
                )}
            </div>
        </nav>
    );
};

const NavItem = ({ icon, text, active, onClick }) => (
    <div
        onClick={onClick}
        style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            cursor: 'pointer',
            color: active ? '#1a73e8' : '#5f6368',
            fontWeight: active ? 600 : 500,
            position: 'relative',
            padding: '0.5rem 0'
        }}
    >
        {icon}
        <span>{text}</span>
        {active && (
            <div style={{
                position: 'absolute',
                bottom: '-2px',
                left: 0,
                right: 0,
                height: '3px',
                background: '#1a73e8',
                borderRadius: '3px 3px 0 0'
            }} />
        )}
    </div>
);

export default Navbar;
