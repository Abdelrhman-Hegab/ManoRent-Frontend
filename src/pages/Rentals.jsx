import React, { useState, useEffect, useContext } from 'react';
import { Plus, X, ClipboardList, Truck, User, Clock, CheckCircle, Search, ThumbsUp, ThumbsDown, Trash2 } from 'lucide-react';
import API from '../api/axios';
import { AuthContext } from '../context/AuthContext';

const STATUS_COLORS = {
    Active: 'bg-emerald-100 text-emerald-700 border border-emerald-200',
    Completed: 'bg-slate-100 text-slate-600 border border-slate-200',
    Pending: 'bg-amber-100 text-amber-700 border border-amber-200',
    Rejected: 'bg-red-100 text-red-700 border border-red-200',
};

const EMPTY_FORM = { machine: '', customer: '', startDate: '', endDate: '', advancePayment: 0 };

const Rentals = () => {
    const { user } = useContext(AuthContext);
    const isAdmin = user?.role === 'admin';
    const isStaff = user?.role === 'staff';
    const canManage = isAdmin || isStaff;

    const [rentals, setRentals] = useState([]);
    const [machines, setMachines] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState('');

    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState(EMPTY_FORM);
    const [formLoading, setFormLoading] = useState(false);
    const [formError, setFormError] = useState('');
    const [pricePreview, setPricePreview] = useState(null);

    const fetchRentals = async () => {
        try {
            setLoading(true);
            const { data } = await API.get('/rentals');
            setRentals(data.data || []);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load rentals');
        } finally {
            setLoading(false);
        }
    };

    const fetchMachinesAndCustomers = async () => {
        try {
            const [machinesRes, customersRes] = await Promise.all([
                API.get('/machines', { params: { status: 'Available' } }),
                API.get('/customers'),
            ]);
            setMachines(machinesRes.data.data || []);
            setCustomers(customersRes.data || []);
        } catch (err) {
            console.error('Failed to load machines/customers', err);
        }
    };

    useEffect(() => { fetchRentals(); fetchMachinesAndCustomers(); }, []);

    useEffect(() => {
        if (formData.machine && formData.startDate && formData.endDate) {
            const machine = machines.find(m => m._id === formData.machine);
            if (machine) {
                const diffDays = Math.ceil((new Date(formData.endDate) - new Date(formData.startDate)) / (1000 * 60 * 60 * 24)) || 1;
                setPricePreview({ days: diffDays, total: diffDays * machine.rentalPricePerDay, pricePerDay: machine.rentalPricePerDay });
            }
        } else setPricePreview(null);
    }, [formData.machine, formData.startDate, formData.endDate]);

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        setFormLoading(true);
        setFormError('');
        try {
            await API.post('/rentals', formData);
            setShowModal(false);
            fetchRentals();
            fetchMachinesAndCustomers();
        } catch (err) {
            setFormError(err.response?.data?.message || 'Something went wrong');
        } finally { setFormLoading(false); }
    };

    const handleReturn = async (id) => {
        if (!window.confirm('Mark this rental as returned?')) return;
        try { await API.put(`/rentals/return/${id}`); fetchRentals(); fetchMachinesAndCustomers(); }
        catch (err) { alert(err.response?.data?.message || 'Failed to return machine'); }
    };

    const handleApprove = async (id) => {
        if (!window.confirm('Approve this rental request?')) return;
        try { await API.put(`/rentals/approve/${id}`); fetchRentals(); fetchMachinesAndCustomers(); }
        catch (err) { alert(err.response?.data?.message || 'Failed to approve'); }
    };

    const handleReject = async (id) => {
        if (!window.confirm('Reject this rental request?')) return;
        try { await API.put(`/rentals/reject/${id}`); fetchRentals(); }
        catch (err) { alert(err.response?.data?.message || 'Failed to reject'); }
    };

    // ✅ Delete — Admin فقط
    const handleDelete = async (id) => {
        if (!window.confirm('Delete this rental permanently?')) return;
        try {
            await API.delete(`/rentals/${id}`);
            setRentals(prev => prev.filter(r => r._id !== id));
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to delete rental');
        }
    };

    const pendingCount = rentals.filter(r => r.status === 'Pending').length;

    const filtered = rentals.filter(r => {
        const matchSearch =
            r.machine?.name?.toLowerCase().includes(search.toLowerCase()) ||
            r.customer?.name?.toLowerCase().includes(search.toLowerCase());
        const matchStatus = filterStatus ? r.status === filterStatus : true;
        return matchSearch && matchStatus;
    });

    return (
        <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-extrabold text-slate-900">Rentals</h1>
                    <p className="text-slate-500 text-sm mt-1">Track and manage equipment contracts</p>
                </div>
                <div className="flex items-center gap-3">
                    {pendingCount > 0 && (
                        <span className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-100 text-amber-700 text-xs font-bold rounded-xl border border-amber-200">
                            ⏳ {pendingCount} Pending Request{pendingCount > 1 ? 's' : ''}
                        </span>
                    )}
                    <button onClick={() => { setFormData(EMPTY_FORM); setFormError(''); setPricePreview(null); setShowModal(true); }}
                        className="flex items-center gap-2 bg-sky-500 hover:bg-sky-600 text-white px-5 py-2.5 rounded-xl font-semibold transition-all shadow-lg shadow-sky-200 active:scale-95">
                        <Plus size={18} /> New Rental
                    </button>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-4 flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                    <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input type="text" placeholder="Search by machine or customer..." value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-500" />
                </div>
                <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
                    className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-500">
                    <option value="">All Status</option>
                    <option value="Pending">Pending</option>
                    <option value="Active">Active</option>
                    <option value="Completed">Completed</option>
                    <option value="Rejected">Rejected</option>
                </select>
            </div>

            {error && <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-600 text-sm">⚠️ {error}</div>}

            {/* Rentals Grid */}
            {loading ? (
                <div className="flex items-center justify-center py-20">
                    <div className="w-10 h-10 border-4 border-sky-500 border-t-transparent rounded-full animate-spin"></div>
                </div>
            ) : filtered.length === 0 ? (
                <div className="py-20 bg-white rounded-3xl border border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400">
                    <ClipboardList size={48} className="mb-4 opacity-20" />
                    <p className="font-medium text-lg text-slate-500">No rentals found</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {filtered.map(rental => (
                        <div key={rental._id}
                            className={`bg-white p-6 rounded-2xl border shadow-sm hover:shadow-md transition-shadow ${rental.status === 'Pending' ? 'border-amber-200 bg-amber-50/30' : 'border-slate-100'}`}>
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-sky-50 rounded-xl text-sky-600"><Truck size={20} /></div>
                                    <div>
                                        <h4 className="font-bold text-slate-800">{rental.machine?.name || 'Unknown Machine'}</h4>
                                        <p className="text-xs text-slate-400">ID: {rental._id.slice(-6)}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${STATUS_COLORS[rental.status]}`}>
                                        {rental.status}
                                    </span>
                                    {/* ✅ Delete — Admin فقط */}
                                    {isAdmin && (
                                        <button onClick={() => handleDelete(rental._id)}
                                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-red-50 text-slate-400 hover:text-red-500 transition-colors">
                                            <Trash2 size={14} />
                                        </button>
                                    )}
                                </div>
                            </div>

                            <div className="space-y-2 mb-4">
                                <div className="flex items-center gap-2 text-sm text-slate-500">
                                    <User size={14} className="text-slate-400" />
                                    <span>{rental.customer?.name || 'Customer Request'}</span>
                                    {rental.customer?.phone && <><span className="text-slate-300">•</span><span>{rental.customer.phone}</span></>}
                                </div>
                                <div className="flex items-center gap-2 text-sm text-slate-500">
                                    <Clock size={14} className="text-slate-400" />
                                    <span>{new Date(rental.startDate).toLocaleDateString('en-GB')} → {new Date(rental.endDate).toLocaleDateString('en-GB')}</span>
                                </div>
                            </div>

                            <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                                <div>
                                    <p className="text-xs text-slate-400">Total Rent</p>
                                    <p className="text-xl font-extrabold text-slate-800">EGP {(rental.totalRent || 0).toLocaleString()}</p>
                                    {rental.advancePayment > 0 && (
                                        <p className="text-xs text-emerald-600 font-medium">Advance: EGP {rental.advancePayment.toLocaleString()}</p>
                                    )}
                                </div>

                                <div className="flex gap-2">
                                    {rental.status === 'Pending' && canManage && (
                                        <>
                                            <button onClick={() => handleApprove(rental._id)}
                                                className="flex items-center gap-1.5 px-3 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold rounded-xl transition-colors">
                                                <ThumbsUp size={14} /> Approve
                                            </button>
                                            <button onClick={() => handleReject(rental._id)}
                                                className="flex items-center gap-1.5 px-3 py-2 bg-red-500 hover:bg-red-600 text-white text-xs font-bold rounded-xl transition-colors">
                                                <ThumbsDown size={14} /> Reject
                                            </button>
                                        </>
                                    )}
                                    {rental.status === 'Active' && canManage && (
                                        <button onClick={() => handleReturn(rental._id)}
                                            className="flex items-center gap-2 px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-semibold rounded-xl text-sm transition-colors">
                                            <CheckCircle size={16} /> Return
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8 max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-extrabold text-slate-900">New Rental</h2>
                            <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600"><X size={22} /></button>
                        </div>
                        {formError && <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm">{formError}</div>}
                        <form onSubmit={handleFormSubmit} className="space-y-4">
                            <div>
                                <label className="text-sm font-semibold text-slate-700 mb-1 block">Machine</label>
                                <select value={formData.machine} onChange={e => setFormData(prev => ({ ...prev, machine: e.target.value }))} required
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-sky-500">
                                    <option value="">Select a machine...</option>
                                    {machines.map(m => <option key={m._id} value={m._id}>{m.name} — EGP {m.rentalPricePerDay}/day</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="text-sm font-semibold text-slate-700 mb-1 block">Customer</label>
                                <select value={formData.customer} onChange={e => setFormData(prev => ({ ...prev, customer: e.target.value }))} required
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-sky-500">
                                    <option value="">Select a customer...</option>
                                    {customers.map(c => <option key={c._id} value={c._id}>{c.name} — {c.phone}</option>)}
                                </select>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-sm font-semibold text-slate-700 mb-1 block">Start Date</label>
                                    <input type="date" value={formData.startDate} onChange={e => setFormData(prev => ({ ...prev, startDate: e.target.value }))} required
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-sky-500" />
                                </div>
                                <div>
                                    <label className="text-sm font-semibold text-slate-700 mb-1 block">End Date</label>
                                    <input type="date" value={formData.endDate} onChange={e => setFormData(prev => ({ ...prev, endDate: e.target.value }))} required
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-sky-500" />
                                </div>
                            </div>
                            {pricePreview && (
                                <div className="p-4 bg-sky-50 border border-sky-200 rounded-xl">
                                    <p className="text-xs text-sky-600 font-semibold uppercase tracking-wider mb-2">Price Preview</p>
                                    <div className="flex justify-between text-sm text-slate-700">
                                        <span>{pricePreview.days} days × EGP {pricePreview.pricePerDay}</span>
                                        <span className="font-extrabold text-sky-700">EGP {pricePreview.total.toLocaleString()}</span>
                                    </div>
                                </div>
                            )}
                            <div>
                                <label className="text-sm font-semibold text-slate-700 mb-1 block">Advance Payment (EGP)</label>
                                <input type="number" placeholder="0" min="0" value={formData.advancePayment}
                                    onChange={e => setFormData(prev => ({ ...prev, advancePayment: e.target.value }))}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-sky-500" />
                            </div>
                            <button type="submit" disabled={formLoading}
                                className="w-full py-3 bg-sky-500 hover:bg-sky-600 disabled:bg-sky-300 text-white font-bold rounded-xl transition-all">
                                {formLoading ? 'Creating...' : 'Create Rental'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Rentals;