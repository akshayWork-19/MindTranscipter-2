import { useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '@/context/AuthContext';
import { Zap, LayoutDashboard, History, Brain, LogOut } from 'lucide-react';

export default function Navbar() {
    const { logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate('/login');
    }

    const navLinks = [
        { to: '/', label: 'Dashboard', icon: LayoutDashboard },
        { to: '/sessions', label: 'Sessions', icon: History },
        { to: '/memory', label: 'Memory', icon: Brain },
    ]

    return (
        <nav className='navbar'>
            <div className='navbar-brand'>
                <Zap size={20} className='brand-icon' />
                <span>MindTranscripter</span>
            </div>
            <div className='navbar-links'>
                {navLinks.map(({ to, label, icon: Icon }) => (
                    <Link key={to} to={to} className={`nav-link ${location.pathname === to ? 'active' : ''}`} >
                        <Icon size={16} />
                        <span>{label}</span>

                    </Link >
                ))}
            </div>
            <button className='nav-logout-btn' onClick={handleLogout}>
                <LogOut size={16} />
                <span>Logout</span>
            </button>
        </nav>
    )
}