import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, User, LayoutDashboard, Home } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <nav className="bg-white border-b border-gray-100 px-6 py-4 flex justify-between items-center sticky top-0 z-50 shadow-sm">
            <Link to="/" className="flex items-center space-x-2">
                <div className="bg-primary p-2 rounded-lg">
                    <Home className="text-white w-6 h-6" />
                </div>
                <span className="text-2xl font-bold text-primary">Fixora</span>
            </Link>

            <div className="flex items-center space-x-6">
                {user ? (
                    <>
                        <Link to={`/${user.role.toLowerCase()}/dashboard`} className="flex items-center space-x-1 text-slate-600 hover:text-primary transition-colors">
                            <LayoutDashboard className="w-5 h-5" />
                            <span className="font-medium">Dashboard</span>
                        </Link>
                        <div className="flex items-center space-x-3 bg-slate-50 px-3 py-1.5 rounded-full border border-slate-100">
                            <User className="w-4 h-4 text-primary" />
                            <span className="text-sm font-semibold text-slate-700">{user.name} ({user.role})</span>
                        </div>
                        <button 
                            onClick={handleLogout}
                            className="flex items-center space-x-1 text-red-500 hover:text-red-600 transition-colors font-medium"
                        >
                            <LogOut className="w-5 h-5" />
                            <span>Logout</span>
                        </button>
                    </>
                ) : (
                    <div className="space-x-4">
                        <Link to="/login" className="text-primary font-semibold hover:text-blue-800 transition-colors">Login</Link>
                        <Link to="/register" className="btn-primary">Register</Link>
                    </div>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
