import React, { useState, useEffect, useContext } from 'react';
import { Plus, Edit, Trash2, Wrench, CheckCircle, Search, X, CalendarDays } from 'lucide-react';
import API from '../api/axios';
import { AuthContext } from '../context/AuthContext';

const STATUS_COLORS = {
    Available: 'bg-emerald-100 text-emerald-700',
    Rented: 'bg-amber-100 text-amber-700',
    Maintenance: 'bg-red-100 text-red-700',
};

const EMPTY_FORM = { name: '', capacity: '', rentalPricePerDay: '', location: '', status: 'Available' };
const EMPTY_REQUEST = { startDate: '', endDate: '' };

const Machines = () => {
    const { user } = useContext(AuthContext);
    const isAdmin = user?.role === 'admin';
    const isStaff = user?.role === 'staff';
    const isCustomer = user?.role === 'customer';

    const [machines, setMachines] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState('');

    const [showModal, setShowModal] = useState(false);
    const [editingMachine, setEditingMachine] = useState(null);
    const [formData, setFormData] = useState(EMPTY_FORM);
    const [formLoading, setFormLoading] = useState(false);
    const [formError, setFormError] = useState('');

    const [showRequestModal, setShowRequestModal] = useState(false);
    const [requestingMachine, setRequestingMachine] = useState(null);
    const [requestData, setRequestData] = useState(EMPTY_REQUEST);
    const [requestLoading, setRequestLoading] = useState(false);
    const [requestError, setRequestError] = useState('');
    const [requestSuccess, setRequestSuccess] = useState('');
    const [pricePreview, setPricePreview] = useState(null);

    const fetchMachines = async () => {
        try {
            setLoading(true);
            const params = {};
            if (filterStatus) params.status = filterStatus;
            if (search) params.name = search;
            const { data } = await API.get('/machines', { params });
            setMachines(data.data);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load machines');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchMachines(); }, [filterStatus]);

    useEffect(() => {
        if (requestingMachine && requestData.startDate && requestData.endDate) {
            const start = new Date(requestData.startDate);
            const end = new Date(requestData.endDate);
            if (end >= start) {
                const diffDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) || 1;
                setPricePreview({ days: diffDays, total: diffDays * requestingMachine.rentalPricePerDay });
            }
        } else setPricePreview(null);
    }, [requestData.startDate, requestData.endDate, requestingMachine]);

    const handleSearch = (e) => { e.preventDefault(); fetchMachines(); };

    const openCreate = () => { setEditingMachine(null); setFormData(EMPTY_FORM); setFormError(''); setShowModal(true); };

    const openEdit = (machine) => {
        setEditingMachine(machine);
        setFormData({ name: machine.name, capacity: machine.capacity, rentalPricePerDay: machine.rentalPricePerDay, location: machine.location || '', status: machine.status });
        setFormError('');
        setShowModal(true);
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        setFormLoading(true);
        setFormError('');
        try {
            if (editingMachine) { await API.put(`/machines/${editingMachine._id}`, formData); }
            else { await API.post('/machines', formData); }
            setShowModal(false);
            fetchMachines();
        } catch (err) {
            setFormError(err.response?.data?.message || 'Something went wrong');
        } finally { setFormLoading(false); }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this machine?')) return;
        try { await API.delete(`/machines/${id}`); setMachines(prev => prev.filter(m => m._id !== id)); }
        catch (err) { alert(err.response?.data?.message || 'Failed to delete'); }
    };

    const handleMaintenance = async (machine) => {
        const url = `/machines/${machine._id}/${machine.status !== 'Maintenance' ? 'maintenance-start' : 'maintenance-finish'}`;
        try { await API.put(url); fetchMachines(); }
        catch (err) { alert(err.response?.data?.message || 'Failed to update maintenance'); }
    };

    const openRequest = (machine) => {
        setRequestingMachine(machine);
        setRequestData(EMPTY_REQUEST);
        setRequestError('');
        setRequestSuccess('');
        setPricePreview(null);
        setShowRequestModal(true);
    };

    const handleRequestSubmit = async (e) => {
        e.preventDefault();
        setRequestLoading(true);
        setRequestError('');
        try {
            await API.post('/rentals/request', { machine: requestingMachine._id, ...requestData });
            setRequestSuccess('✅ Request submitted! Awaiting approval.');
            setTimeout(() => setShowRequestModal(false), 2000);
        } catch (err) {
            setRequestError(err.response?.data?.message || 'Failed to submit request');
        } finally { setRequestLoading(false); }
    };

    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-extrabold text-slate-900">Equipment Fleet</h1>
                    <p className="text-slate-500 text-sm mt-1">
                        {isCustomer ? 'Browse available machines and request a rental' : 'Manage all rental machines'}
                    </p>
                </div>
                {/* Admin فقط يضيف ماكينة */}
                {isAdmin && (
                    <button onClick={openCreate} className="flex items-center gap-2 bg-sky-500 hover:bg-sky-600 text-white px-5 py-2.5 rounded-xl font-semibold transition-all shadow-lg shadow-sky-200 active:scale-95">
                        <Plus size={18} /> Add Machine
                    </button>
                )}
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-4 flex flex-col sm:flex-row gap-3">
                <form onSubmit={handleSearch} className="flex-1 flex gap-2">
                    <input type="text" placeholder="Search by name..." value={search} onChange={e => setSearch(e.target.value)}
                        className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-500" />
                    <button type="submit" className="bg-sky-500 hover:bg-sky-600 text-white px-4 py-2.5 rounded-xl transition-colors"><Search size={16} /></button>
                </form>
                <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
                    className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-500">
                    <option value="">All Status</option>
                    <option value="Available">Available</option>
                    <option value="Rented">Rented</option>
                    <option value="Maintenance">Maintenance</option>
                </select>
            </div>

            {error && <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-600 text-sm">⚠️ {error}</div>}

            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                            <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Machine</th>
                            <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Capacity</th>
                            <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Price/Day</th>
                            <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Location</th>
                            <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                            {(isAdmin || isCustomer) && <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Actions</th>}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {loading ? (
                            <tr><td colSpan="6" className="text-center py-16 text-slate-400">
                                <div className="animate-spin w-8 h-8 border-4 border-sky-500 border-t-transparent rounded-full mx-auto mb-3"></div>
                                Loading machines...
                            </td></tr>
                        ) : machines.length === 0 ? (
                            <tr><td colSpan="6" className="text-center py-16 text-slate-400">No machines found</td></tr>
                        ) : machines.map(machine => (
                            <tr key={machine._id} className="hover:bg-slate-50 transition-colors">
                                <td className="px-6 py-4 font-semibold text-slate-800">{machine.name}</td>
                                <td className="px-6 py-4 text-slate-600">{machine.capacity || '—'}</td>
                                <td className="px-6 py-4 text-slate-700 font-semibold">EGP {machine.rentalPricePerDay}</td>
                                <td className="px-6 py-4 text-slate-500">{machine.location || '—'}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${STATUS_COLORS[machine.status]}`}>{machine.status}</span>
                                </td>
                                {(isAdmin || isCustomer) && (
                                    <td className="px-6 py-4">
                                        <div className="flex justify-center gap-2">
                                            {/* Customer — Request */}
                                            {isCustomer && machine.status === 'Available' && (
                                                <button onClick={() => openRequest(machine)}
                                                    className="flex items-center gap-1.5 px-3 py-1.5 bg-sky-500 hover:bg-sky-600 text-white text-xs font-bold rounded-lg transition-colors">
                                                    <CalendarDays size={14} /> Request Rental
                                                </button>
                                            )}
                                            {isCustomer && machine.status !== 'Available' && (
                                                <span className="text-xs text-slate-400 italic">Not available</span>
                                            )}
                                            {/* Admin — Full Control */}
                                            {isAdmin && (<>
                                                <button onClick={() => handleMaintenance(machine)}
                                                    className={`p-2 rounded-lg transition-colors ${machine.status === 'Maintenance' ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100' : 'bg-slate-100 text-slate-500 hover:bg-amber-50 hover:text-amber-600'}`}>
                                                    {machine.status === 'Maintenance' ? <CheckCircle size={16} /> : <Wrench size={16} />}
                                                </button>
                                                <button onClick={() => openEdit(machine)} className="p-2 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-500 hover:text-blue-600 transition-colors"><Edit size={16} /></button>
                                                <button onClick={() => handleDelete(machine._id)} className="p-2 rounded-lg bg-slate-100 hover:bg-red-50 text-slate-500 hover:text-red-600 transition-colors"><Trash2 size={16} /></button>
                                            </>)}
                                        </div>
                                    </td>
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Admin Modal */}
            {showModal && isAdmin && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-extrabold text-slate-900">{editingMachine ? 'Edit Machine' : 'Add New Machine'}</h2>
                            <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600"><X size={22} /></button>
                        </div>
                        {formError && <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm">{formError}</div>}
                        <form onSubmit={handleFormSubmit} className="space-y-4">
                            {[
                                { label: 'Machine Name', name: 'name', type: 'text', placeholder: 'e.g. Excavator CAT-320' },
                                { label: 'Capacity', name: 'capacity', type: 'text', placeholder: 'e.g. 20 tons' },
                                { label: 'Price Per Day (EGP)', name: 'rentalPricePerDay', type: 'number', placeholder: '500' },
                                { label: 'Location', name: 'location', type: 'text', placeholder: 'e.g. Cairo' },
                            ].map(field => (
                                <div key={field.name}>
                                    <label className="text-sm font-semibold text-slate-700 mb-1 block">{field.label}</label>
                                    <input type={field.type} placeholder={field.placeholder} value={formData[field.name]}
                                        onChange={e => setFormData(prev => ({ ...prev, [field.name]: e.target.value }))}
                                        required={field.name !== 'location'}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-sky-500" />
                                </div>
                            ))}
                            <div>
                                <label className="text-sm font-semibold text-slate-700 mb-1 block">Status</label>
                                <select value={formData.status} onChange={e => setFormData(prev => ({ ...prev, status: e.target.value }))}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-sky-500">
                                    <option value="Available">Available</option>
                                    <option value="Rented">Rented</option>
                                    <option value="Maintenance">Maintenance</option>
                                </select>
                            </div>
                            <button type="submit" disabled={formLoading}
                                className="w-full py-3 bg-sky-500 hover:bg-sky-600 disabled:bg-sky-300 text-white font-bold rounded-xl transition-all">
                                {formLoading ? 'Saving...' : editingMachine ? 'Update Machine' : 'Add Machine'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* Customer Request Modal */}
            {showRequestModal && requestingMachine && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8">
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h2 className="text-xl font-extrabold text-slate-900">Request Rental</h2>
                                <p className="text-sm text-slate-500 mt-1">{requestingMachine.name}</p>
                            </div>
                            <button onClick={() => setShowRequestModal(false)} className="text-slate-400 hover:text-slate-600"><X size={22} /></button>
                        </div>
                        <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4 mb-4 space-y-1">
                            <div className="flex justify-between text-sm"><span className="text-slate-600">Price per day</span><span className="font-bold text-sky-700">EGP {requestingMachine.rentalPricePerDay}</span></div>
                            {requestingMachine.capacity && <div className="flex justify-between text-sm"><span className="text-slate-600">Capacity</span><span className="font-semibold text-slate-700">{requestingMachine.capacity}</span></div>}
                            {requestingMachine.location && <div className="flex justify-between text-sm"><span className="text-slate-600">Location</span><span className="font-semibold text-slate-700">{requestingMachine.location}</span></div>}
                        </div>
                        {requestError && <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm">{requestError}</div>}
                        {requestSuccess && <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-600 text-sm">{requestSuccess}</div>}
                        <form onSubmit={handleRequestSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-sm font-semibold text-slate-700 mb-1 block">Start Date</label>
                                    <input type="date" value={requestData.startDate} min={new Date().toISOString().split('T')[0]}
                                        onChange={e => setRequestData(prev => ({ ...prev, startDate: e.target.value }))} required
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-sky-500" />
                                </div>
                                <div>
                                    <label className="text-sm font-semibold text-slate-700 mb-1 block">End Date</label>
                                    <input type="date" value={requestData.endDate} min={requestData.startDate || new Date().toISOString().split('T')[0]}
                                        onChange={e => setRequestData(prev => ({ ...prev, endDate: e.target.value }))} required
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-sky-500" />
                                </div>
                            </div>
                            {pricePreview && (
                                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
                                    <p className="text-xs text-emerald-600 font-semibold uppercase tracking-wider mb-1">Estimated Cost</p>
                                    <div className="flex justify-between text-sm text-slate-700">
                                        <span>{pricePreview.days} days × EGP {requestingMachine.rentalPricePerDay}</span>
                                        <span className="font-extrabold text-emerald-700">EGP {pricePreview.total.toLocaleString()}</span>
                                    </div>
                                </div>
                            )}
                            <button type="submit" disabled={requestLoading}
                                className="w-full py-3 bg-sky-500 hover:bg-sky-600 disabled:bg-sky-300 text-white font-bold rounded-xl transition-all">
                                {requestLoading ? 'Submitting...' : 'Submit Request'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Machines;