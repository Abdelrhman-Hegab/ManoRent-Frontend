import React, { useState, useEffect, useContext } from 'react';
import { Plus, X, Wrench, Trash2, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import API from '../api/axios';
import { AuthContext } from '../context/AuthContext';

const STATUS_COLORS = {
    Pending: 'bg-amber-100 text-amber-700 border border-amber-200',
    'In Progress': 'bg-blue-100 text-blue-700 border border-blue-200',
    Completed: 'bg-emerald-100 text-emerald-700 border border-emerald-200',
};

const EMPTY_FORM = {
    machine: '', issue: '', cost: 0,
    date: new Date().toISOString().split('T')[0],
    nextMaintenanceDate: '', status: 'Pending', notes: ''
};

const Maintenance = () => {
    const { user } = useContext(AuthContext);
    const isAdmin = user?.role === 'admin';
    const isStaff = user?.role === 'staff';
    const canEdit = isAdmin; // Staff يشوف بس مش يعدل

    const [maintenances, setMaintenances] = useState([]);
    const [machines, setMachines] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [showModal, setShowModal] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [formData, setFormData] = useState(EMPTY_FORM);
    const [formLoading, setFormLoading] = useState(false);
    const [formError, setFormError] = useState('');

    const fetchMaintenances = async () => {
        try {
            setLoading(true);
            const { data } = await API.get('/maintenance');
            setMaintenances(data.data || []);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load maintenance records');
        } finally { setLoading(false); }
    };

    const fetchMachines = async () => {
        try {
            const { data } = await API.get('/machines');
            setMachines(data.data || []);
        } catch (err) { console.error('Failed to load machines', err); }
    };

    useEffect(() => { fetchMaintenances(); fetchMachines(); }, []);

    const openCreate = () => { setEditingItem(null); setFormData(EMPTY_FORM); setFormError(''); setShowModal(true); };

    const openEdit = (item) => {
        setEditingItem(item);
        setFormData({
            machine: item.machine?._id || '', issue: item.issue, cost: item.cost,
            date: new Date(item.date).toISOString().split('T')[0],
            nextMaintenanceDate: item.nextMaintenanceDate ? new Date(item.nextMaintenanceDate).toISOString().split('T')[0] : '',
            status: item.status, notes: item.notes || ''
        });
        setFormError('');
        setShowModal(true);
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        setFormLoading(true);
        setFormError('');
        try {
            if (editingItem) { await API.put(`/maintenance/${editingItem._id}`, formData); }
            else { await API.post('/maintenance', formData); }
            setShowModal(false);
            fetchMaintenances();
            fetchMachines();
        } catch (err) {
            setFormError(err.response?.data?.message || 'Something went wrong');
        } finally { setFormLoading(false); }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this maintenance record?')) return;
        try { await API.delete(`/maintenance/${id}`); setMaintenances(prev => prev.filter(m => m._id !== id)); }
        catch (err) { alert(err.response?.data?.message || 'Failed to delete'); }
    };

    const handleStatusChange = async (item, newStatus) => {
        try {
            await API.put(`/maintenance/${item._id}`, { ...item, status: newStatus, machine: item.machine?._id });
            fetchMaintenances();
            fetchMachines();
        } catch (err) { alert(err.response?.data?.message || 'Failed to update status'); }
    };

    const totalCost = maintenances.reduce((acc, m) => acc + (m.cost || 0), 0);
    const pending = maintenances.filter(m => m.status === 'Pending').length;
    const inProgress = maintenances.filter(m => m.status === 'In Progress').length;

    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-extrabold text-slate-900">Maintenance</h1>
                    <p className="text-slate-500 text-sm mt-1">
                        {canEdit ? 'Track and manage machine maintenance' : 'View machine maintenance records'}
                    </p>
                </div>
                {/* Admin فقط يضيف record */}
                {canEdit && (
                    <button onClick={openCreate}
                        className="flex items-center gap-2 bg-sky-500 hover:bg-sky-600 text-white px-5 py-2.5 rounded-xl font-semibold transition-all shadow-lg shadow-sky-200 active:scale-95">
                        <Plus size={18} /> Add Record
                    </button>
                )}
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { label: 'Total Records', value: maintenances.length, color: 'text-slate-700' },
                    { label: 'Pending', value: pending, color: 'text-amber-700' },
                    { label: 'In Progress', value: inProgress, color: 'text-blue-700' },
                    { label: 'Total Cost', value: `EGP ${totalCost.toLocaleString()}`, color: 'text-red-700' },
                ].map((stat, i) => (
                    <div key={i} className="bg-white border border-slate-200 rounded-2xl shadow-sm p-4">
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{stat.label}</p>
                        <p className={`text-2xl font-extrabold mt-1 ${stat.color}`}>{stat.value}</p>
                    </div>
                ))}
            </div>

            {error && <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-600 text-sm">⚠️ {error}</div>}

            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                            <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Machine</th>
                            <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Issue</th>
                            <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
                            <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Cost</th>
                            <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                            {canEdit && <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Actions</th>}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {loading ? (
                            <tr><td colSpan="6" className="text-center py-16 text-slate-400">
                                <div className="animate-spin w-8 h-8 border-4 border-sky-500 border-t-transparent rounded-full mx-auto mb-3"></div>
                                Loading...
                            </td></tr>
                        ) : maintenances.length === 0 ? (
                            <tr><td colSpan="6" className="text-center py-16 text-slate-400">
                                <Wrench size={40} className="mx-auto mb-3 opacity-20" />
                                <p>No maintenance records found</p>
                            </td></tr>
                        ) : maintenances.map(item => (
                            <tr key={item._id} className="hover:bg-slate-50 transition-colors">
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center">
                                            <Wrench size={14} className="text-amber-600" />
                                        </div>
                                        <span className="font-semibold text-slate-800">{item.machine?.name || '—'}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-slate-600 max-w-xs truncate">{item.issue}</td>
                                <td className="px-6 py-4 text-slate-500 text-sm">{new Date(item.date).toLocaleDateString('en-GB')}</td>
                                <td className="px-6 py-4 font-semibold text-slate-700">EGP {(item.cost || 0).toLocaleString()}</td>
                                <td className="px-6 py-4">
                                    {canEdit ? (
                                        <select value={item.status} onChange={e => handleStatusChange(item, e.target.value)}
                                            className={`px-3 py-1 rounded-full text-xs font-bold border-0 outline-none cursor-pointer ${STATUS_COLORS[item.status]}`}>
                                            <option value="Pending">Pending</option>
                                            <option value="In Progress">In Progress</option>
                                            <option value="Completed">Completed</option>
                                        </select>
                                    ) : (
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${STATUS_COLORS[item.status]}`}>{item.status}</span>
                                    )}
                                </td>
                                {/* Admin فقط يشوف Actions */}
                                {canEdit && (
                                    <td className="px-6 py-4">
                                        <div className="flex justify-center gap-2">
                                            <button onClick={() => openEdit(item)} className="p-2 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-500 hover:text-blue-600 transition-colors"><Wrench size={15} /></button>
                                            <button onClick={() => handleDelete(item._id)} className="p-2 rounded-lg bg-slate-100 hover:bg-red-50 text-slate-500 hover:text-red-600 transition-colors"><Trash2 size={15} /></button>
                                        </div>
                                    </td>
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Modal — Admin فقط */}
            {showModal && canEdit && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8 max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-extrabold text-slate-900">{editingItem ? 'Edit Record' : 'Add Maintenance Record'}</h2>
                            <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600"><X size={22} /></button>
                        </div>
                        {formError && <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm">{formError}</div>}
                        <form onSubmit={handleFormSubmit} className="space-y-4">
                            <div>
                                <label className="text-sm font-semibold text-slate-700 mb-1 block">Machine</label>
                                <select value={formData.machine} onChange={e => setFormData(prev => ({ ...prev, machine: e.target.value }))} required
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-sky-500">
                                    <option value="">Select a machine...</option>
                                    {machines.map(m => <option key={m._id} value={m._id}>{m.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="text-sm font-semibold text-slate-700 mb-1 block">Issue Description</label>
                                <input type="text" placeholder="e.g. Engine overheating" value={formData.issue}
                                    onChange={e => setFormData(prev => ({ ...prev, issue: e.target.value }))} required
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-sky-500" />
                            </div>
                            <div>
                                <label className="text-sm font-semibold text-slate-700 mb-1 block">Cost (EGP)</label>
                                <input type="number" placeholder="0" min="0" value={formData.cost}
                                    onChange={e => setFormData(prev => ({ ...prev, cost: e.target.value }))}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-sky-500" />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-sm font-semibold text-slate-700 mb-1 block">Date</label>
                                    <input type="date" value={formData.date} required
                                        onChange={e => setFormData(prev => ({ ...prev, date: e.target.value }))}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-sky-500" />
                                </div>
                                <div>
                                    <label className="text-sm font-semibold text-slate-700 mb-1 block">Next Maintenance</label>
                                    <input type="date" value={formData.nextMaintenanceDate}
                                        onChange={e => setFormData(prev => ({ ...prev, nextMaintenanceDate: e.target.value }))}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-sky-500" />
                                </div>
                            </div>
                            <div>
                                <label className="text-sm font-semibold text-slate-700 mb-1 block">Status</label>
                                <select value={formData.status} onChange={e => setFormData(prev => ({ ...prev, status: e.target.value }))}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-sky-500">
                                    <option value="Pending">Pending</option>
                                    <option value="In Progress">In Progress</option>
                                    <option value="Completed">Completed</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-sm font-semibold text-slate-700 mb-1 block">Notes (Optional)</label>
                                <textarea placeholder="Additional notes..." value={formData.notes} rows={3}
                                    onChange={e => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-sky-500 resize-none" />
                            </div>
                            <button type="submit" disabled={formLoading}
                                className="w-full py-3 bg-sky-500 hover:bg-sky-600 disabled:bg-sky-300 text-white font-bold rounded-xl transition-all">
                                {formLoading ? 'Saving...' : editingItem ? 'Update Record' : 'Add Record'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Maintenance;