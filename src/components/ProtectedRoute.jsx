import { Navigate, useLocation } from 'react-router-dom';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const ProtectedRoute = ({ children }) => {
    const { user, loading } = useContext(AuthContext);
    const token = localStorage.getItem('token');
    const location = useLocation();

    // 1. لو الـ Context لسه بيحمل بيانات المستخدم، وريه شاشة تحميل شيك بـ Tailwind
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-sky-500 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-slate-500 font-medium animate-pulse">Verifying Access...</p>
                </div>
            </div>
        );
    }

    // 2. لو مفيش Token، يرجعه للوجن مع حفظ الصفحة اللي كان عايز يدخلها
    if (!token) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    return children;
};

export default ProtectedRoute;