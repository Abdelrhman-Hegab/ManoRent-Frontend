import React, { useState, useEffect, useRef, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import gsap from 'gsap';

const Login = () => {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const { setUser } = useContext(AuthContext);
    const navigate = useNavigate();
    const cardRef = useRef(null);
    const logoRef = useRef(null);
    const titleRef = useRef(null);
    const formRef = useRef(null);

    useEffect(() => {
        const tl = gsap.timeline();

        // Logo bounces in
        tl.fromTo(logoRef.current,
            { opacity: 0, scale: 0.3, rotation: -180 },
            { opacity: 1, scale: 1, rotation: 0, duration: 0.8, ease: 'back.out(1.7)' }
        )
            // Title slides up
            .fromTo(titleRef.current,
                { opacity: 0, y: 20 },
                { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' }, '-=0.3'
            )
            // Card slides up
            .fromTo(cardRef.current,
                { opacity: 0, y: 40, scale: 0.97 },
                { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: 'power3.out' }, '-=0.3'
            )
            // Form fields stagger in
            .fromTo(formRef.current?.querySelectorAll('.form-field'),
                { opacity: 0, x: -20 },
                { opacity: 1, x: 0, duration: 0.4, stagger: 0.1, ease: 'power2.out' }, '-=0.2'
            );
    }, []);

    const handleChange = (e) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const { data } = await API.post('/auth/login', formData);
            const userData = { _id: data._id, name: data.name, email: data.email, role: data.role };
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(userData));
            setUser(userData);

            // Exit animation
            gsap.to(cardRef.current, {
                opacity: 0, y: -20, scale: 0.97, duration: 0.3, ease: 'power2.in',
                onComplete: () => navigate(data.role === 'customer' ? '/machines' : '/dashboard')
            });
        } catch (err) {
            setError(err.response?.data?.message || 'Error logging in');
            gsap.fromTo(cardRef.current, { x: -8 }, { x: 0, duration: 0.4, ease: 'elastic.out(1, 0.3)' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4 overflow-hidden">

            {/* Background animated dots */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {[...Array(6)].map((_, i) => (
                    <div key={i} className="absolute w-64 h-64 rounded-full bg-sky-500/5"
                        style={{ left: `${i * 20}%`, top: `${(i % 3) * 30}%`, transform: 'translate(-50%, -50%)' }} />
                ))}
            </div>

            <div className="w-full max-w-md relative">
                {/* Logo */}
                <div className="text-center mb-6">
                    <div ref={logoRef} className="w-16 h-16 bg-sky-500 rounded-2xl flex items-center justify-center mx-auto shadow-2xl shadow-sky-500/30">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="white" width="30" height="30">
                            <path d="M17 4h-2V2h-2v2H9L7 8H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h1a3 3 0 0 0 6 0h4a3 3 0 0 0 6 0h1v-5l-5-9zM8 18a1 1 0 1 1 0-2 1 1 0 0 1 0 2zm8 0a1 1 0 1 1 0-2 1 1 0 0 1 0 2zm2-6H4v-2h3l2-4h6l3 6z" />
                        </svg>
                    </div>
                    <div ref={titleRef} className="mt-4">
                        <h1 className="text-3xl font-black text-white tracking-tight">
                            Mano<span className="text-sky-400">Rent</span>
                        </h1>
                        <p className="text-slate-500 text-sm mt-1">Machine Rental Management</p>
                    </div>
                </div>

                {/* Card */}
                <div ref={cardRef} className="bg-white rounded-3xl shadow-2xl p-8 border border-slate-100">
                    <h2 className="text-xl font-extrabold text-slate-900 mb-6">Sign In</h2>

                    {error && (
                        <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm">
                            {error}
                        </div>
                    )}

                    <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
                        <div className="form-field">
                            <label className="text-sm font-semibold text-slate-700 mb-1 block">Email Address</label>
                            <input name="email" type="email" placeholder="name@company.com"
                                value={formData.email} onChange={handleChange} required
                                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white transition-all placeholder:text-slate-400" />
                        </div>

                        <div className="form-field">
                            <label className="text-sm font-semibold text-slate-700 mb-1 block">Password</label>
                            <div className="relative">
                                <input name="password" type={showPassword ? 'text' : 'password'} placeholder="••••••••"
                                    value={formData.password} onChange={handleChange} required
                                    className="w-full p-4 pr-12 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white transition-all placeholder:text-slate-400" />
                                <button type="button" onClick={() => setShowPassword(p => !p)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-sm">
                                    {showPassword ? 'Hide' : 'Show'}
                                </button>
                            </div>
                        </div>

                        <div className="form-field">
                            <button type="submit" disabled={loading}
                                className="w-full py-4 bg-sky-500 hover:bg-sky-600 disabled:bg-sky-300 text-white font-bold rounded-2xl shadow-lg shadow-sky-200 transition-all active:scale-95 transform">
                                {loading ? 'Signing in...' : 'Sign In →'}
                            </button>
                        </div>
                    </form>

                    <p className="text-center text-slate-500 text-sm mt-6">
                        Don't have an account?{' '}
                        <Link to="/register" className="text-sky-500 font-semibold hover:underline">Create Account</Link>
                    </p>
                </div>

                <p className="text-center text-slate-600 text-xs mt-4">© 2026 ManoRent System</p>
            </div>
        </div>
    );
};

export default Login;