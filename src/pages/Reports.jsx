import React, { useState, useEffect } from 'react';
import API from '../api/axios';
import { Loader2, TrendingUp, Truck, Calendar, BarChart2 } from 'lucide-react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, LineChart, Line, Legend
} from 'recharts';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const Reports = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [year, setYear] = useState(new Date().getFullYear());

    const fetchReports = async () => {
        try {
            setLoading(true);
            const { data: res } = await API.get('/dashboard/reports', {
                params: { month, year }
            });
            setData(res.data);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load reports');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchReports(); }, [month, year]);

    const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);

    return (
        <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                    <h1 className="text-2xl font-extrabold text-slate-900">Reports</h1>
                    <p className="text-slate-500 text-sm mt-1">Revenue, rentals & machine utilization</p>
                </div>

                {/* Filters */}
                <div className="flex gap-3">
                    <select
                        value={month}
                        onChange={e => setMonth(Number(e.target.value))}
                        className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-500 shadow-sm"
                    >
                        {MONTHS.map((m, i) => (
                            <option key={i} value={i + 1}>{m}</option>
                        ))}
                    </select>
                    <select
                        value={year}
                        onChange={e => setYear(Number(e.target.value))}
                        className="bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-500 shadow-sm"
                    >
                        {years.map(y => (
                            <option key={y} value={y}>{y}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Error */}
            {error && (
                <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-600 text-sm">
                    ⚠️ {error}
                </div>
            )}

            {loading ? (
                <div className="flex items-center justify-center py-32">
                    <Loader2 className="w-10 h-10 text-sky-500 animate-spin" />
                </div>
            ) : data && (
                <div className="space-y-6">

                    {/* Monthly Revenue Chart */}
                    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-sky-50 rounded-xl">
                                <TrendingUp size={20} className="text-sky-600" />
                            </div>
                            <div>
                                <h3 className="font-extrabold text-slate-800">Monthly Revenue — {year}</h3>
                                <p className="text-xs text-slate-400">Total revenue per month</p>
                            </div>
                        </div>
                        <div className="h-72">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={data.monthlyRevenue}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                    <XAxis
                                        dataKey="name"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: '#94a3b8', fontSize: 12 }}
                                    />
                                    <YAxis hide />
                                    <Tooltip
                                        formatter={(value) => [`EGP ${value.toLocaleString()}`, 'Revenue']}
                                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                    />
                                    <Bar dataKey="revenue" fill="#0ea5e9" radius={[8, 8, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Daily Rentals Chart */}
                    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-emerald-50 rounded-xl">
                                <Calendar size={20} className="text-emerald-600" />
                            </div>
                            <div>
                                <h3 className="font-extrabold text-slate-800">
                                    Daily Rentals — {MONTHS[month - 1]} {year}
                                </h3>
                                <p className="text-xs text-slate-400">Number of rentals per day</p>
                            </div>
                        </div>
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={data.dailyRentals}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                    <XAxis
                                        dataKey="day"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{ fill: '#94a3b8', fontSize: 12 }}
                                    />
                                    <YAxis hide />
                                    <Tooltip
                                        contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                    />
                                    <Legend />
                                    <Line type="monotone" dataKey="count" name="Rentals" stroke="#10b981" strokeWidth={3} dot={{ fill: '#10b981' }} />
                                    <Line type="monotone" dataKey="revenue" name="Revenue (EGP)" stroke="#0ea5e9" strokeWidth={3} dot={{ fill: '#0ea5e9' }} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Machine Utilization Table */}
                    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                        <div className="p-6 flex items-center gap-3 border-b border-slate-100">
                            <div className="p-2 bg-violet-50 rounded-xl">
                                <Truck size={20} className="text-violet-600" />
                            </div>
                            <div>
                                <h3 className="font-extrabold text-slate-800">Machine Utilization</h3>
                                <p className="text-xs text-slate-400">Most rented machines by revenue</p>
                            </div>
                        </div>
                        <table className="w-full text-left">
                            <thead className="bg-slate-50 border-b border-slate-200">
                                <tr>
                                    <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">#</th>
                                    <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Machine</th>
                                    <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Rentals</th>
                                    <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Revenue</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {data.machineUtilization.length === 0 ? (
                                    <tr>
                                        <td colSpan="4" className="text-center py-10 text-slate-400">
                                            No data available
                                        </td>
                                    </tr>
                                ) : data.machineUtilization.map((m, i) => (
                                    <tr key={i} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4 text-slate-400 font-bold">#{i + 1}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 bg-violet-100 rounded-lg flex items-center justify-center">
                                                    <Truck size={14} className="text-violet-600" />
                                                </div>
                                                <span className="font-semibold text-slate-800">{m.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="px-3 py-1 bg-sky-100 text-sky-700 rounded-full text-xs font-bold">
                                                {m.totalRentals} rentals
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 font-extrabold text-slate-800">
                                            EGP {(m.totalRevenue || 0).toLocaleString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                </div>
            )}
        </div>
    );
};

export default Reports;