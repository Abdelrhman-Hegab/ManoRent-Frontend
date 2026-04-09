import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../api/axios';
import gsap from 'gsap';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '', email: '', password: '', confirmPassword: '',
        role: 'customer', secretKey: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const navigate = useNavigate();
    const cardRef = useRef(null);
    const logoRef = useRef(null);
    const titleRef = useRef(null);

    useEffect(() => {
        const tl = gsap.timeline();

        tl.fromTo(logoRef.current,
            { opacity: 0, scale: 0.3, rotation: -180 },
            { opacity: 1, scale: 1, rotation: 0, duration: 0.8, ease: 'back.out(1.7)' }
        )
            .fromTo(titleRef.current,
                { opacity: 0, y: 20 },
                { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' }, '-=0.3'
            )
            .fromTo(cardRef.current,
                { opacity: 0, y: 40, scale: 0.97 },
                { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: 'power3.out' }, '-=0.3'
            );
    }, []);

    const handleChange = (e) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (formData.password !== formData.confirmPassword)
            return setError('Passwords do not match');
        if (formData.password.length < 6)
            return setError('Password must be at least 6 characters');

        setLoading(true);
        try {
            await API.post('/auth/register', {
                name: formData.name,
                email: formData.email,
                password: formData.password,
                role: formData.role,
                secretKey: formData.secretKey,
            });

            gsap.to(cardRef.current, {
                opacity: 0, y: -20, scale: 0.97, duration: 0.3, ease: 'power2.in',
                onComplete: () => navigate('/login')
            });
        } catch (err) {
            setError(err.response?.data?.message || 'Error creating account');
            gsap.fromTo(cardRef.current, { x: -8 }, { x: 0, duration: 0.4, ease: 'elastic.out(1, 0.3)' });
        } finally {
            setLoading(false);
        }
    };

    const needsKey = formData.role === 'admin' || formData.role === 'staff';

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4 py-8 overflow-hidden">

            {/* Background */}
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
                        <p className="text-slate-500 text-sm mt-1">Create your account</p>
                    </div>
                </div>

                {/* Card */}
                <div ref={cardRef} className="bg-white rounded-3xl shadow-2xl p-8 border border-slate-100">
                    <h2 className="text-xl font-extrabold text-slate-900 mb-6">Register</h2>

                    {error && (
                        <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="text-sm font-semibold text-slate-700 mb-1 block">Full Name</label>
                            <input name="name" type="text" placeholder="John Doe" value={formData.name}
                                onChange={handleChange} required
                                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white transition-all placeholder:text-slate-400" />
                        </div>

                        <div>
                            <label className="text-sm font-semibold text-slate-700 mb-1 block">Email Address</label>
                            <input name="email" type="email" placeholder="name@company.com" value={formData.email}
                                onChange={handleChange} required
                                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white transition-all placeholder:text-slate-400" />
                        </div>

                        <div>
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

                        <div>
                            <label className="text-sm font-semibold text-slate-700 mb-1 block">Confirm Password</label>
                            <input name="confirmPassword" type={showPassword ? 'text' : 'password'} placeholder="••••••••"
                                value={formData.confirmPassword} onChange={handleChange} required
                                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white transition-all placeholder:text-slate-400" />
                        </div>

                        {/* Role */}
                        <div>
                            <label className="text-sm font-semibold text-slate-700 mb-2 block">Account Type</label>
                            <div className="grid grid-cols-3 gap-2">
                                {[
                                    { value: 'customer', label: '👤 Customer', active: 'border-slate-400 bg-slate-50 text-slate-700' },
                                    { value: 'staff', label: '🛠️ Staff', active: 'border-sky-400 bg-sky-50 text-sky-700' },
                                    { value: 'admin', label: '👑 Admin', active: 'border-violet-400 bg-violet-50 text-violet-700' },
                                ].map(r => (
                                    <button key={r.value} type="button"
                                        onClick={() => setFormData(prev => ({ ...prev, role: r.value, secretKey: '' }))}
                                        className={`py-3 rounded-2xl text-sm font-bold border-2 transition-all ${formData.role === r.value ? r.active + ' scale-[1.02] shadow-sm' : 'border-slate-200 bg-white text-slate-400 hover:border-slate-300'}`}>
                                        {r.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Secret Key */}
                        {needsKey && (
                            <div className={`p-4 rounded-2xl border transition-all ${formData.role === 'admin' ? 'bg-violet-50 border-violet-200' : 'bg-sky-50 border-sky-200'}`}>
                                <label className={`text-sm font-semibold mb-1 block ${formData.role === 'admin' ? 'text-violet-700' : 'text-sky-700'}`}>
                                    {formData.role === 'admin' ? '👑 Admin Secret Key' : '🛠️ Staff Secret Key'}
                                </label>
                                <input name="secretKey" type="password" placeholder="Enter secret key..."
                                    value={formData.secretKey} onChange={handleChange} required
                                    className="w-full p-3 bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-sky-500 text-sm placeholder:text-slate-400" />
                                <p className="text-xs text-slate-400 mt-1">Contact your administrator for the secret key</p>
                            </div>
                        )}

                        <button type="submit" disabled={loading}
                            className="w-full py-4 bg-sky-500 hover:bg-sky-600 disabled:bg-sky-300 text-white font-bold rounded-2xl shadow-lg shadow-sky-200 transition-all active:scale-95 transform">
                            {loading ? 'Creating Account...' : 'Create Account →'}
                        </button>
                    </form>

                    <p className="text-center text-slate-500 text-sm mt-6">
                        Already have an account?{' '}
                        <Link to="/login" className="text-sky-500 font-semibold hover:underline">Sign In</Link>
                    </p>
                </div>

                <p className="text-center text-slate-600 text-xs mt-4">© 2026 ManoRent System</p>
            </div>
        </div>
    );
};

export default Register;