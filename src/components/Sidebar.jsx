import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard, Truck, ClipboardList, Wallet,
    Users, UserCheck, Wrench, BarChart2, X, LogOut
} from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const Sidebar = ({ onClose }) => {
    const { user, logout } = useContext(AuthContext);
    const role = user?.role;

    // الصفحات المشتركة
    const sharedItems = [
        { name: 'Dashboard', icon: <LayoutDashboard size={18} />, path: '/dashboard', roles: ['admin', 'staff'] },
        { name: 'Machines', icon: <Truck size={18} />, path: '/machines', roles: ['admin', 'staff', 'customer'] },
        { name: 'Rentals', icon: <ClipboardList size={18} />, path: '/rentals', roles: ['admin', 'staff'] },
        { name: 'Customers', icon: <UserCheck size={18} />, path: '/customers', roles: ['admin', 'staff'] },
        { name: 'Maintenance', icon: <Wrench size={18} />, path: '/maintenance', roles: ['admin', 'staff'] },
        { name: 'My Rentals', icon: <ClipboardList size={18} />, path: '/my-rentals', roles: ['customer'] },
    ];

    // الصفحات الخاصة بالـ Admin فقط
    const adminItems = [
        { name: 'Wallet', icon: <Wallet size={18} />, path: '/wallet' },
        { name: 'Reports', icon: <BarChart2 size={18} />, path: '/reports' },
        { name: 'System Users', icon: <Users size={18} />, path: '/users' },
    ];

    const menuItems = sharedItems.filter(item => item.roles.includes(role));
    const avatarColor = role === 'admin' ? 'bg-violet-500' : role === 'staff' ? 'bg-sky-500' : 'bg-slate-500';

    return (
        <aside className="w-64 h-full bg-slate-900 text-slate-300 flex flex-col">

            {/* Logo */}
            <div className="px-5 py-4 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 bg-sky-500 rounded-lg flex items-center justify-center shadow-md shadow-sky-500/20 flex-shrink-0">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" width="18" height="18">
                            <path d="M17 4h-2V2h-2v2H9L7 8H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h1a3 3 0 0 0 6 0h4a3 3 0 0 0 6 0h1v-5l-5-9zM8 18a1 1 0 1 1 0-2 1 1 0 0 1 0 2zm8 0a1 1 0 1 1 0-2 1 1 0 0 1 0 2zm2-6H4v-2h3l2-4h6l3 6z" />
                        </svg>
                    </div>
                    <span className="text-white font-black text-lg tracking-tight">Mano<span className="text-sky-400">Rent</span></span>
                </div>
                <button onClick={onClose} className="md:hidden p-1.5 rounded-lg hover:bg-slate-800 text-slate-600 hover:text-white transition-colors">
                    <X size={16} />
                </button>
            </div>

            {/* Nav */}
            <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto">
                {/* Shared Items */}
                {menuItems.map((item) => (
                    <NavLink
                        key={item.name}
                        to={item.path}
                        onClick={onClose}
                        className={({ isActive }) => `
                            flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-all duration-150 text-sm
                            ${isActive ? 'bg-sky-500 text-white' : 'text-slate-500 hover:bg-slate-800 hover:text-slate-200'}
                        `}
                    >
                        {item.icon}
                        <span>{item.name}</span>
                    </NavLink>
                ))}

                {/* Admin Only Section */}
                {role === 'admin' && (
                    <>
                        <div className="pt-4 pb-1 px-3">
                            <p className="text-xs font-semibold text-slate-600 uppercase tracking-widest">Admin</p>
                        </div>
                        {adminItems.map((item) => (
                            <NavLink
                                key={item.name}
                                to={item.path}
                                onClick={onClose}
                                className={({ isActive }) => `
                                    flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-all duration-150 text-sm
                                    ${isActive ? 'bg-violet-500 text-white' : 'text-slate-500 hover:bg-slate-800 hover:text-slate-200'}
                                `}
                            >
                                {item.icon}
                                <span>{item.name}</span>
                            </NavLink>
                        ))}
                    </>
                )}
            </nav>

            {/* User + Logout */}
            <div className="p-3 border-t border-slate-800/50">
                <div className="flex items-center gap-2.5 px-3 py-2 mb-1">
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-white font-bold text-xs flex-shrink-0 ${avatarColor}`}>
                        {user?.name?.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                        <p className="text-slate-300 text-xs font-semibold truncate">{user?.name}</p>
                        <p className="text-slate-600 text-xs truncate">{role}</p>
                    </div>
                </div>
                <button onClick={logout}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-500 hover:bg-red-500/10 hover:text-red-400 transition-all text-sm font-medium">
                    <LogOut size={16} />
                    <span>Logout</span>
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;