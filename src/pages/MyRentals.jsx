import React, { useState, useEffect, useContext } from 'react';
import { ClipboardList, Truck, Clock, X } from 'lucide-react';
import API from '../api/axios';
import { AuthContext } from '../context/AuthContext';

const STATUS_COLORS = {
    Pending: 'bg-amber-100 text-amber-700 border border-amber-200',
    Active: 'bg-emerald-100 text-emerald-700 border border-emerald-200',
    Completed: 'bg-slate-100 text-slate-600 border border-slate-200',
    Rejected: 'bg-red-100 text-red-700 border border-red-200',
};

const MyRentals = () => {
    const { user } = useContext(AuthContext);
    const [rentals, setRentals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchMyRentals = async () => {
            try {
                const { data } = await API.get('/rentals/my-rentals');
                setRentals(data.data || []);
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to load rentals');
            } finally {
                setLoading(false);
            }
        };
        fetchMyRentals();
    }, []);

    return (
        <div className="p-6 space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-extrabold text-slate-900">My Rentals</h1>
                <p className="text-slate-500 text-sm mt-1">Track your rental requests</p>
            </div>

            {/* Error */}
            {error && (
                <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-600 text-sm">
                    ⚠️ {error}
                </div>
            )}

            {/* Rentals */}
            {loading ? (
                <div className="flex items-center justify-center py-20">
                    <div className="w-10 h-10 border-4 border-sky-500 border-t-transparent rounded-full animate-spin"></div>
                </div>
            ) : rentals.length === 0 ? (
                <div className="py-20 bg-white rounded-3xl border border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400">
                    <ClipboardList size={48} className="mb-4 opacity-20" />
                    <p className="font-medium text-lg text-slate-500">No rental requests yet</p>
                    <p className="text-sm">Go to Machines and request a rental</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {rentals.map(rental => (
                        <div key={rental._id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-sky-50 rounded-xl text-sky-600">
                                        <Truck size={20} />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-slate-800">{rental.machine?.name || 'Unknown Machine'}</h4>
                                        <p className="text-xs text-slate-400">EGP {rental.machine?.rentalPricePerDay}/day</p>
                                    </div>
                                </div>
                                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${STATUS_COLORS[rental.status]}`}>
                                    {rental.status}
                                </span>
                            </div>

                            <div className="space-y-2 mb-4">
                                <div className="flex items-center gap-2 text-sm text-slate-500">
                                    <Clock size={14} className="text-slate-400" />
                                    <span>
                                        {new Date(rental.startDate).toLocaleDateString('en-GB')} →{' '}
                                        {new Date(rental.endDate).toLocaleDateString('en-GB')}
                                    </span>
                                </div>
                            </div>

                            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                                <div>
                                    <p className="text-xs text-slate-400">Total Rent</p>
                                    <p className="text-xl font-extrabold text-slate-800">
                                        EGP {(rental.totalRent || 0).toLocaleString()}
                                    </p>
                                </div>
                                {rental.status === 'Pending' && (
                                    <span className="text-xs text-amber-600 bg-amber-50 px-3 py-1.5 rounded-xl font-semibold">
                                        ⏳ Awaiting approval
                                    </span>
                                )}
                                {rental.status === 'Rejected' && (
                                    <span className="text-xs text-red-600 bg-red-50 px-3 py-1.5 rounded-xl font-semibold">
                                        ❌ Rejected
                                    </span>
                                )}
                                {rental.status === 'Active' && (
                                    <span className="text-xs text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-xl font-semibold">
                                        ✅ Approved
                                    </span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyRentals;