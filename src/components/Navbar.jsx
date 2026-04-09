import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { LogOut, Menu } from 'lucide-react';

const Navbar = ({ onMenuToggle }) => {
    const { logout, user } = useContext(AuthContext);

    const roleColors = {
        admin: 'bg-violet-500',
        staff: 'bg-sky-500',
        customer: 'bg-slate-400',
    };

    const roleBadge = {
        admin: 'bg-violet-100 text-violet-600',
        staff: 'bg-sky-100 text-sky-600',
        customer: 'bg-slate-100 text-slate-500',
    };

    return (
        <nav className="w-full h-14 bg-white border-b border-slate-100 flex items-center justify-between px-4 sticky top-0 z-50">

            {/* Left — Menu + Logo */}
            <div className="flex items-center gap-2.5">
                <button onClick={onMenuToggle}
                    className="md:hidden p-2 rounded-xl hover:bg-slate-100 text-slate-400 transition-colors">
                    <Menu size={20} />
                </button>

                <div className="flex items-center gap-2">
                    <div className="w-7 h-7 bg-sky-500 rounded-lg flex items-center justify-center shadow-sm flex-shrink-0">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" width="16" height="16">
                            <path d="M17 4h-2V2h-2v2H9L7 8H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h1a3 3 0 0 0 6 0h4a3 3 0 0 0 6 0h1v-5l-5-9zM8 18a1 1 0 1 1 0-2 1 1 0 0 1 0 2zm8 0a1 1 0 1 1 0-2 1 1 0 0 1 0 2zm2-6H4v-2h3l2-4h6l3 6z" />
                        </svg>
                    </div>
                    {/* ✅ الاسم يظهر دايماً */}
                    <span className="text-slate-800 font-black text-base tracking-tight">
                        Mano<span className="text-sky-500">Rent</span>
                    </span>
                </div>
            </div>

            {/* Right — User + Logout */}
            <div className="flex items-center gap-2">
                {/* User Avatar + Name */}
                <div className="flex items-center gap-2">
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-white font-bold text-sm flex-shrink-0 ${roleColors[user?.role] || 'bg-slate-400'}`}>
                        {user?.name?.charAt(0).toUpperCase()}
                    </div>
                    {/* ✅ الاسم يظهر دايماً */}
                    <div>
                        <p className="text-sm font-bold text-slate-700 leading-none truncate max-w-[80px] sm:max-w-none">
                            {user?.name}
                        </p>
                        <span className={`text-xs font-bold px-1.5 py-0.5 rounded-md ${roleBadge[user?.role]}`}>
                            {user?.role}
                        </span>
                    </div>
                </div>

                {/* Logout */}
                <button onClick={logout}
                    className="flex items-center gap-1.5 text-slate-400 hover:text-red-500 text-sm font-medium transition-all p-2 hover:bg-red-50 rounded-xl ml-1">
                    <LogOut size={16} />
                </button>
            </div>
        </nav>
    );
};

export default Navbar;