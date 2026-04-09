import React, { useState, useEffect, useContext } from 'react';
import API from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import { Truck, Users, CreditCard, Activity, Loader2 } from 'lucide-react';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer, BarChart, Bar, Legend
} from 'recharts';

const Dashboard = () => {
    const { user } = useContext(AuthContext);
    const [stats, setStats] = useState([]);
    const [chartData, setChartData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const { data: res } = await API.get('/dashboard/summary');

                const formattedStats = [
                    {
                        label: 'Total Machines',
                        value: res.totalMachines,
                        icon: <Truck size={20} />,
                        color: 'text-blue-600',
                        bg: 'bg-blue-50'
                    },
                    {
                        label: 'Active Rentals',
                        value: res.activeRentals,
                        icon: <Activity size={20} />,
                        color: 'text-emerald-600',
                        bg: 'bg-emerald-50'
                    },
                    {
                        label: 'Total Clients',
                        value: res.totalClients,
                        icon: <Users size={20} />,
                        color: 'text-violet-600',
                        bg: 'bg-violet-50'
                    },
                    {
                        label: 'Revenue',
                        value: `EGP ${(res.totalRevenue || 0).toLocaleString()}`,
                        icon: <CreditCard size={20} />,
                        color: 'text-amber-600',
                        bg: 'bg-amber-50'
                    },
                ];

                setStats(formattedStats);

                // لو مفيش بيانات نحط fallback عشان الـ chart يظهر
                if (res.revenueHistory && res.revenueHistory.length > 0) {
                    setChartData(res.revenueHistory);
                } else {
                    // fallback: آخر 7 أيام بصفر
                    const days = [];
                    for (let i = 6; i >= 0; i--) {
                        const d = new Date();
                        d.setDate(d.getDate() - i);
                        days.push({
                            name: d.toLocaleDateString('en-GB', { month: 'short', day: 'numeric' }),
                            total: 0
                        });
                    }
                    setChartData(days);
                }

            } catch (err) {
                setError('Failed to load dashboard data');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    if (loading) return (
        <div className="flex items-center justify-center min-h-[60vh]">
            <Loader2 className="w-10 h-10 text-sky-500 animate-spin" />
        </div>
    );

    return (
        <div className="p-6 space-y-8 bg-slate-50 min-h-screen">

            {/* Header */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-2xl font-black text-slate-800 tracking-tight">
                        Welcome Back, {user?.name?.split(' ')[0] || 'Admin'} 👋
                    </h1>
                    <p className="text-slate-500 text-sm">Real-time performance overview for Rent Breaker.</p>
                </div>
                <span className="text-xs font-semibold text-slate-400 bg-white border border-slate-200 px-3 py-1.5 rounded-xl">
                    {new Date().toLocaleDateString('en-GB', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </span>
            </div>

            {/* Error */}
            {error && (
                <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-600 text-sm">
                    ⚠️ {error}
                </div>
            )}

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, i) => (
                    <div
                        key={i}
                        className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all group"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className={`${stat.bg} ${stat.color} p-3 rounded-2xl group-hover:scale-110 transition-transform`}>
                                {stat.icon}
                            </div>
                        </div>
                        <p className="text-sm text-slate-400 font-bold uppercase tracking-wider">{stat.label}</p>
                        <p className="text-3xl font-black text-slate-800 mt-1">{stat.value}</p>
                    </div>
                ))}
            </div>

            {/* Revenue Area Chart */}
            <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h3 className="text-lg font-black text-slate-800">Revenue Analytics</h3>
                        <p className="text-slate-400 text-sm">Last 7 days based on completed rentals</p>
                    </div>
                </div>
                <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData}>
                            <defs>
                                <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <XAxis
                                dataKey="name"
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: '#94a3b8', fontSize: 12, fontWeight: 'bold' }}
                                dy={10}
                            />
                            <YAxis hide />
                            <Tooltip
                                formatter={(value) => [`EGP ${value.toLocaleString()}`, 'Revenue']}
                                contentStyle={{
                                    borderRadius: '16px',
                                    border: 'none',
                                    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'
                                }}
                                cursor={{ stroke: '#0ea5e9', strokeWidth: 2 }}
                            />
                            <Area
                                type="monotone"
                                dataKey="total"
                                stroke="#0ea5e9"
                                strokeWidth={4}
                                fillOpacity={1}
                                fill="url(#colorTotal)"
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Bar Chart - Revenue vs Advance */}
            <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
                <div className="mb-8">
                    <h3 className="text-lg font-black text-slate-800">Revenue vs Advance Payments</h3>
                    <p className="text-slate-400 text-sm">Comparison over recent transactions</p>
                </div>
                <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <XAxis
                                dataKey="name"
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: '#94a3b8', fontSize: 12 }}
                            />
                            <YAxis hide />
                            <Tooltip
                                formatter={(value) => [`EGP ${value.toLocaleString()}`]}
                                contentStyle={{
                                    borderRadius: '16px',
                                    border: 'none',
                                    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'
                                }}
                            />
                            <Legend />
                            <Bar dataKey="total" name="Total Revenue" fill="#0ea5e9" radius={[8, 8, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

        </div>
    );
};

export default Dashboard;