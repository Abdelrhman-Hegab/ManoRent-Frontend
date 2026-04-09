import React, { useState, useEffect } from 'react';
import API from '../api/axios';

const ROLE_COLORS = {
    admin: 'bg-violet-100 text-violet-700',
    staff: 'bg-sky-100 text-sky-700',
    customer: 'bg-slate-100 text-slate-600',
};

const AVATAR_COLORS = {
    admin: 'bg-violet-500',
    staff: 'bg-sky-500',
    customer: 'bg-slate-400',
};

const Users = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const { data } = await API.get('/users');
            setUsers(data);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load users');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchUsers(); }, []);

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this user?')) return;
        try {
            await API.delete(`/users/${id}`);
            setUsers(prev => prev.filter(u => u._id !== id));
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to delete user');
        }
    };

    const handleRoleChange = async (id, newRole) => {
        try {
            const { data } = await API.put(`/users/${id}/role`, { role: newRole });
            setUsers(prev => prev.map(u => u._id === id ? data : u));
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to update role');
        }
    };

    const filtered = users.filter(u =>
        u.name.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="p-6 space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-extrabold text-slate-900">System Users</h1>
                    <p className="text-slate-500 text-sm mt-1">Manage roles and access</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-2xl px-4 py-2 flex items-center gap-2 shadow-sm">
                    <span className="text-slate-400 text-sm">TOTAL</span>
                    <span className="text-2xl font-extrabold text-slate-800">{users.length}</span>
                </div>
            </div>

            {error && (
                <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-600 text-sm">⚠️ {error}</div>
            )}

            {/* Search */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-4">
                <input type="text" placeholder="Search by name or email..." value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-sky-500 text-sm" />
            </div>

            {/* Table */}
            <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                <div className="grid grid-cols-12 px-6 py-3 bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    <div className="col-span-3">User</div>
                    <div className="col-span-3">Email</div>
                    <div className="col-span-2">Role</div>
                    <div className="col-span-2">Joined</div>
                    <div className="col-span-2 text-center">Change Role</div>
                    <div className="col-span-1 text-right">Delete</div>
                </div>

                {loading ? (
                    <div className="text-center py-16 text-slate-400">
                        <div className="animate-spin w-8 h-8 border-4 border-sky-500 border-t-transparent rounded-full mx-auto mb-3"></div>
                        Loading users...
                    </div>
                ) : filtered.length === 0 ? (
                    <div className="text-center py-16 text-slate-400">No users found</div>
                ) : filtered.map((user, index) => (
                    <div key={user._id}
                        className={`grid grid-cols-12 px-6 py-4 items-center hover:bg-slate-50 transition-colors ${index !== filtered.length - 1 ? 'border-b border-slate-100' : ''}`}>

                        {/* Name */}
                        <div className="col-span-3 flex items-center gap-3">
                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-sm flex-shrink-0 ${AVATAR_COLORS[user.role] || 'bg-slate-400'}`}>
                                {user.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <p className="font-semibold text-slate-800 text-sm">{user.name}</p>
                                <p className="text-xs text-slate-400">#{user._id.slice(-6)}</p>
                            </div>
                        </div>

                        {/* Email */}
                        <div className="col-span-3 text-sm text-slate-600 truncate">{user.email}</div>

                        {/* Role Badge */}
                        <div className="col-span-2">
                            <span className={`px-3 py-1 rounded-full text-xs font-bold ${ROLE_COLORS[user.role] || 'bg-slate-100 text-slate-600'}`}>
                                {user.role.toUpperCase()}
                            </span>
                        </div>

                        {/* Joined */}
                        <div className="col-span-2 text-xs text-slate-400">
                            {new Date(user.createdAt).toLocaleDateString('en-GB')}
                        </div>

                        {/* Role Select */}
                        <div className="col-span-2 flex justify-center">
                            <select
                                value={user.role}
                                onChange={e => handleRoleChange(user._id, e.target.value)}
                                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-semibold outline-none focus:ring-2 focus:ring-sky-500 cursor-pointer"
                            >
                                <option value="admin">Admin</option>
                                <option value="staff">Staff</option>
                                <option value="customer">Customer</option>
                            </select>
                        </div>

                        {/* Delete */}
                        <div className="col-span-1 flex justify-end">
                            <button onClick={() => handleDelete(user._id)}
                                className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-red-100 text-slate-400 hover:text-red-600 flex items-center justify-center transition-colors">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Users;