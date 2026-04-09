import React, { useState, useEffect, useContext } from 'react';
import { Plus, Edit, Trash2, Search, X, User } from 'lucide-react';
import API from '../api/axios';
import { AuthContext } from '../context/AuthContext';

const EMPTY_FORM = { name: '', phone: '', nationalId: '', address: '' };

const Customers = () => {
    const { user } = useContext(AuthContext);
    const isAdmin = user?.role === 'admin';

    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');

    const [showModal, setShowModal] = useState(false);
    const [editingCustomer, setEditingCustomer] = useState(null);
    const [formData, setFormData] = useState(EMPTY_FORM);
    const [formLoading, setFormLoading] = useState(false);
    const [formError, setFormError] = useState('');

    const fetchCustomers = async () => {
        try {
            setLoading(true);
            const { data } = await API.get('/customers');
            setCustomers(data);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load customers');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchCustomers(); }, []);

    const filtered = customers.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.phone.includes(search) ||
        c.nationalId.includes(search)
    );

    const openCreate = () => { setEditingCustomer(null); setFormData(EMPTY_FORM); setFormError(''); setShowModal(true); };

    const openEdit = (customer) => {
        setEditingCustomer(customer);
        setFormData({ name: customer.name, phone: customer.phone, nationalId: customer.nationalId, address: customer.address || '' });
        setFormError('');
        setShowModal(true);
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        setFormLoading(true);
        setFormError('');
        try {
            if (editingCustomer) { await API.put(`/customers/${editingCustomer._id}`, formData); }
            else { await API.post('/customers', formData); }
            setShowModal(false);
            fetchCustomers();
        } catch (err) {
            setFormError(err.response?.data?.message || 'Something went wrong');
        } finally { setFormLoading(false); }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this customer?')) return;
        try { await API.delete(`/customers/${id}`); setCustomers(prev => prev.filter(c => c._id !== id)); }
        catch (err) { alert(err.response?.data?.message || 'Failed to delete'); }
    };

    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-extrabold text-slate-900">Customers</h1>
                    <p className="text-slate-500 text-sm mt-1">
                        {isAdmin ? 'Manage all rental customers' : 'View rental customers'}
                    </p>
                </div>
                {/* Admin فقط يضيف customer */}
                {isAdmin && (
                    <button onClick={openCreate}
                        className="flex items-center gap-2 bg-sky-500 hover:bg-sky-600 text-white px-5 py-2.5 rounded-xl font-semibold transition-all shadow-lg shadow-sky-200 active:scale-95">
                        <Plus size={18} /> Add Customer
                    </button>
                )}
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-4">
                <div className="relative">
                    <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input type="text" placeholder="Search by name, phone, or national ID..." value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm outline-none focus:ring-2 focus:ring-sky-500" />
                </div>
            </div>

            {error && <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-600 text-sm">⚠️ {error}</div>}

            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm px-6 py-4 flex items-center gap-3">
                <div className="w-10 h-10 bg-sky-100 rounded-xl flex items-center justify-center">
                    <User size={20} className="text-sky-600" />
                </div>
                <div>
                    <p className="text-xs text-slate-500 uppercase tracking-wider">Total Customers</p>
                    <p className="text-2xl font-extrabold text-slate-800">{customers.length}</p>
                </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                            <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Customer</th>
                            <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Phone</th>
                            <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">National ID</th>
                            <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Address</th>
                            <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Rentals</th>
                            {isAdmin && <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider text-center">Actions</th>}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {loading ? (
                            <tr><td colSpan="6" className="text-center py-16 text-slate-400">
                                <div className="animate-spin w-8 h-8 border-4 border-sky-500 border-t-transparent rounded-full mx-auto mb-3"></div>
                                Loading customers...
                            </td></tr>
                        ) : filtered.length === 0 ? (
                            <tr><td colSpan="6" className="text-center py-16 text-slate-400">No customers found</td></tr>
                        ) : filtered.map(customer => (
                            <tr key={customer._id} className="hover:bg-slate-50 transition-colors">
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-9 h-9 rounded-xl bg-sky-500 flex items-center justify-center text-white font-bold text-sm">
                                            {customer.name.charAt(0).toUpperCase()}
                                        </div>
                                        <span className="font-semibold text-slate-800">{customer.name}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-slate-600">{customer.phone}</td>
                                <td className="px-6 py-4 text-slate-500 font-mono text-sm">{customer.nationalId}</td>
                                <td className="px-6 py-4 text-slate-500">{customer.address || '—'}</td>
                                <td className="px-6 py-4">
                                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600">{customer.totalRentals || 0}</span>
                                </td>
                                {/* Admin فقط يشوف Edit/Delete */}
                                {isAdmin && (
                                    <td className="px-6 py-4">
                                        <div className="flex justify-center gap-2">
                                            <button onClick={() => openEdit(customer)} className="p-2 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-500 hover:text-blue-600 transition-colors"><Edit size={16} /></button>
                                            <button onClick={() => handleDelete(customer._id)} className="p-2 rounded-lg bg-slate-100 hover:bg-red-50 text-slate-500 hover:text-red-600 transition-colors"><Trash2 size={16} /></button>
                                        </div>
                                    </td>
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Modal — Admin فقط */}
            {showModal && isAdmin && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-extrabold text-slate-900">{editingCustomer ? 'Edit Customer' : 'Add New Customer'}</h2>
                            <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600"><X size={22} /></button>
                        </div>
                        {formError && <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-sm">{formError}</div>}
                        <form onSubmit={handleFormSubmit} className="space-y-4">
                            {[
                                { label: 'Full Name', name: 'name', type: 'text', placeholder: 'Ahmed Mohamed', required: true },
                                { label: 'Phone Number', name: 'phone', type: 'text', placeholder: '01012345678', required: true },
                                { label: 'National ID', name: 'nationalId', type: 'text', placeholder: '12345678901234', required: true },
                                { label: 'Address', name: 'address', type: 'text', placeholder: 'Cairo, Egypt', required: false },
                            ].map(field => (
                                <div key={field.name}>
                                    <label className="text-sm font-semibold text-slate-700 mb-1 block">{field.label}</label>
                                    <input type={field.type} placeholder={field.placeholder} value={formData[field.name]}
                                        onChange={e => setFormData(prev => ({ ...prev, [field.name]: e.target.value }))}
                                        required={field.required}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-sky-500" />
                                </div>
                            ))}
                            <button type="submit" disabled={formLoading}
                                className="w-full py-3 bg-sky-500 hover:bg-sky-600 disabled:bg-sky-300 text-white font-bold rounded-xl transition-all">
                                {formLoading ? 'Saving...' : editingCustomer ? 'Update Customer' : 'Add Customer'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Customers;