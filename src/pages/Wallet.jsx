import React, { useState, useEffect } from 'react';
import API from '../api/axios';
import {
    ArrowUpRight, ArrowDownLeft, Wallet as WalletIcon,
    TrendingUp, Loader2, Plus, Trash2, X, RefreshCw
} from 'lucide-react';
import { AreaChart, Area, XAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

const EMPTY_FORM = {
    type: 'income',
    amount: '',
    description: '',
    clientName: '',
    date: new Date().toISOString().split('T')[0]
};

const TYPE_FILTERS = ['All', 'income', 'expense'];

const Wallet = () => {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [stats, setStats] = useState({ balance: 0, income: 0, expenses: 0 });
    const [chartData, setChartData] = useState([]);
    const [filter, setFilter] = useState('All');

    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState(EMPTY_FORM);
    const [formLoading, setFormLoading] = useState(false);
    const [formError, setFormError] = useState('');

    const fetchTransactions = async () => {
        try {
            setLoading(true);
            const { data } = await API.get('/transactions');
            setTransactions(data);

            const income = data.filter(t => t.type === 'income').reduce((acc, curr) => acc + curr.amount, 0);
            const expenses = data.filter(t => t.type === 'expense').reduce((acc, curr) => acc + curr.amount, 0);
            setStats({ income, expenses, balance: income - expenses });

            // Chart — آخر 7 أيام
            const days = [];
            for (let i = 6; i >= 0; i--) {
                const d = new Date();
                d.setDate(d.getDate() - i);
                const label = d.toLocaleDateString('en-GB', { month: 'short', day: 'numeric' });
                const dayStr = d.toISOString().split('T')[0];

                const dayIncome = data
                    .filter(t => t.type === 'income' && t.date?.startsWith(dayStr))
                    .reduce((acc, curr) => acc + curr.amount, 0);

                const dayExpense = data
                    .filter(t => t.type === 'expense' && t.date?.startsWith(dayStr))
                    .reduce((acc, curr) => acc + curr.amount, 0);

                days.push({ name: label, income: dayIncome, expense: dayExpense });
            }
            setChartData(days);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load wallet data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchTransactions(); }, []);

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        setFormLoading(true);
        setFormError('');
        try {
            await API.post('/transactions', formData);
            setShowModal(false);
            setFormData(EMPTY_FORM);
            fetchTransactions();
        } catch (err) {
            setFormError(err.response?.data?.message || 'Something went wrong');
        } finally { setFormLoading(false); }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this transaction?')) return;
        try { await API.delete(`/transactions/${id}`); fetchTransactions(); }
        catch (err) { alert(err.response?.data?.message || 'Failed to delete'); }
    };

    const filtered = filter === 'All' ? transactions : transactions.filter(t => t.type === filter);

    if (loading) return (
        <div className="flex items-center justify-center min-h-[60vh]">
            <Loader2 className="w-10 h-10 text-sky-500 animate-spin" />
        </div>
    );

    return (
        <div className="p-6 space-y-6">

            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-black text-slate-800 tracking-tight">Wallet 💰</h1>
                    <p className="text-slate-500 text-sm mt-1">Auto-synced with rentals & maintenance</p>
                </div>
                <div className="flex gap-2">
                    <button onClick={fetchTransactions}
                        className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-500 hover:text-sky-500 transition-colors shadow-sm">
                        <RefreshCw size={18} />
                    </button>
                    <button onClick={() => { setShowModal(true); setFormData(EMPTY_FORM); setFormError(''); }}
                        className="flex items-center gap-2 bg-sky-500 hover:bg-sky-600 text-white px-4 py-2.5 rounded-xl text-sm font-bold transition-all shadow-lg shadow-sky-200 active:scale-95">
                        <Plus size={18} /> Add
                    </button>
                </div>
            </div>

            {error && <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-600 text-sm">⚠️ {error}</div>}

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-slate-900 p-6 rounded-2xl text-white relative overflow-hidden">
                    <p className="text-slate-400 text-xs font-semibold uppercase tracking-widest">Balance</p>
                    <p className="text-3xl font-black mt-1">EGP {stats.balance.toLocaleString()}</p>
                    <WalletIcon className="absolute -right-4 -bottom-4 w-20 h-20 text-white/5" />
                </div>
                <div className="bg-emerald-50 border border-emerald-200 p-6 rounded-2xl">
                    <p className="text-emerald-600 text-xs font-semibold uppercase tracking-widest">Total Income</p>
                    <p className="text-3xl font-black mt-1 text-emerald-700">EGP {stats.income.toLocaleString()}</p>
                </div>
                <div className="bg-red-50 border border-red-200 p-6 rounded-2xl">
                    <p className="text-red-600 text-xs font-semibold uppercase tracking-widest">Total Expenses</p>
                    <p className="text-3xl font-black mt-1 text-red-700">EGP {stats.expenses.toLocaleString()}</p>
                </div>
            </div>

            {/* Chart */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6">
                <h3 className="font-extrabold text-slate-800 mb-4">Last 7 Days</h3>
                <div className="h-52">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={chartData}>
                            <defs>
                                <linearGradient id="income" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="expense" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                            <Tooltip
                                formatter={(value, name) => [`EGP ${value.toLocaleString()}`, name === 'income' ? 'Income' : 'Expense']}
                                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                            />
                            <Area type="monotone" dataKey="income" stroke="#10b981" strokeWidth={2} fill="url(#income)" />
                            <Area type="monotone" dataKey="expense" stroke="#ef4444" strokeWidth={2} fill="url(#expense)" />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Transactions */}
            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    <h3 className="text-lg font-black text-slate-800">
                        Transactions <span className="text-sm font-semibold text-slate-400">({filtered.length})</span>
                    </h3>
                    {/* Filter Tabs */}
                    <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
                        {TYPE_FILTERS.map(f => (
                            <button key={f} onClick={() => setFilter(f)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all capitalize ${filter === f ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>
                                {f}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="space-y-2">
                    {filtered.length === 0 ? (
                        <div className="text-center py-16 text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                            <p className="font-medium">No transactions found</p>
                        </div>
                    ) : filtered.map(t => (
                        <div key={t._id}
                            className="bg-white p-4 rounded-2xl border border-slate-100 flex justify-between items-center hover:border-sky-100 hover:shadow-md transition-all group">
                            <div className="flex items-center gap-3">
                                <div className={`p-2.5 rounded-xl ${t.type === 'income' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                                    {t.type === 'income' ? <ArrowUpRight size={20} /> : <ArrowDownLeft size={20} />}
                                </div>
                                <div>
                                    <p className="font-bold text-slate-800 text-sm">{t.clientName || t.description || 'Transaction'}</p>
                                    {t.description && t.clientName && <p className="text-xs text-slate-400">{t.description}</p>}
                                    <p className="text-xs text-slate-400">{new Date(t.date).toLocaleDateString('en-GB')}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className={`text-base font-black ${t.type === 'income' ? 'text-emerald-600' : 'text-red-600'}`}>
                                    {t.type === 'income' ? '+' : '-'} EGP {t.amount.toLocaleString()}
                                </span>
                                <button onClick={() => handleDelete(t._id)}
                                    className="p-1.5 rounded-lg bg-slate-50 hover:bg-red-50 text-slate-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100">
                                    <Trash2 size={15} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-extrabold text-slate-900">Add Transaction</h2>
                            <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600"><X size={22} /></button>
                        </div>
                        {formError && <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm">{formError}</div>}
                        <form onSubmit={handleFormSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                {['income', 'expense'].map(type => (
                                    <button key={type} type="button" onClick={() => setFormData(prev => ({ ...prev, type }))}
                                        className={`py-3 rounded-xl font-bold text-sm transition-all capitalize ${formData.type === type
                                            ? type === 'income' ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-200' : 'bg-red-500 text-white shadow-lg shadow-red-200'
                                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                                        {type === 'income' ? '↑ Income' : '↓ Expense'}
                                    </button>
                                ))}
                            </div>
                            {[
                                { label: 'Amount (EGP)', name: 'amount', type: 'number', placeholder: '0', min: '1', required: true },
                                { label: 'Client Name', name: 'clientName', type: 'text', placeholder: 'e.g. Ahmed Mohamed' },
                                { label: 'Description', name: 'description', type: 'text', placeholder: 'e.g. Rental payment' },
                            ].map(field => (
                                <div key={field.name}>
                                    <label className="text-sm font-semibold text-slate-700 mb-1 block">{field.label}</label>
                                    <input type={field.type} placeholder={field.placeholder} min={field.min} required={field.required}
                                        value={formData[field.name]}
                                        onChange={e => setFormData(prev => ({ ...prev, [field.name]: e.target.value }))}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-sky-500" />
                                </div>
                            ))}
                            <div>
                                <label className="text-sm font-semibold text-slate-700 mb-1 block">Date</label>
                                <input type="date" value={formData.date} required
                                    onChange={e => setFormData(prev => ({ ...prev, date: e.target.value }))}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-sky-500" />
                            </div>
                            <button type="submit" disabled={formLoading}
                                className={`w-full py-3 font-bold rounded-xl transition-all text-white ${formData.type === 'income' ? 'bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-300' : 'bg-red-500 hover:bg-red-600 disabled:bg-red-300'}`}>
                                {formLoading ? 'Saving...' : `Add ${formData.type === 'income' ? 'Income' : 'Expense'}`}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Wallet;