import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

const Onboarding = () => {
    const { user, updateStatus } = useAuth();
    const [status, setStatus] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    
    const [formData, setFormData] = useState({
        entity_type: user?.role === 'seller' ? 'pharmacy' : 'ngo',
        license_number: '',
        org_registration_number: '',
        address: '',
        city: '',
        state: '',
        pincode: '',
        contact_number: '',
    });

    const navigate = useNavigate();

    useEffect(() => {
        const fetchStatus = async () => {
            try {
                const { data } = await api.get('/onboarding/status');
                setStatus(data.data.approval_status);
                if (data.data.approval_status === 'approved') {
                    updateStatus('approved');
                    navigate('/dashboard');
                }
            } catch (err) {
                console.error('Failed to fetch status:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchStatus();
    }, [navigate, updateStatus]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSubmitting(true);

        try {
            await api.post('/onboarding/submit', formData);
            setStatus('pending');
        } catch (err) {
            setError(err.response?.data?.message || 'Submission failed. Please check your data.');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div className="flex-1 flex items-center justify-center">Loading...</div>;

    if (status === 'pending') {
        return (
            <div className="flex-1 flex items-center justify-center p-4 bg-gray-50">
                <div className="max-w-md w-full p-8 bg-white rounded-xl shadow-lg border border-primary-100 text-center space-y-6">
                    <div className="w-16 h-16 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center mx-auto">
                        <svg className="w-8 h-8 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900">Application Pending</h2>
                    <p className="text-gray-600">
                        Thank you for submitting your onboarding details. Our admin team is currently reviewing your application. 
                    </p>
                    <div className="p-4 bg-gray-50 rounded-lg text-sm text-gray-500">
                        We'll update your dashboard access once you are verified.
                    </div>
                    <button 
                        onClick={() => window.location.reload()}
                        className="btn-primary w-full"
                    >
                        Refresh status
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="flex-1 py-12 px-4 sm:px-6 lg:px-8 bg-gray-50 overflow-y-auto">
            <div className="max-w-2xl mx-auto bg-white p-8 rounded-xl shadow-sm border border-gray-200">
                <div className="mb-8 border-b pb-4">
                    <h2 className="text-3xl font-extrabold text-gray-900">Entity Onboarding</h2>
                    <p className="mt-2 text-gray-500">Please provide your medical entity details for verification.</p>
                </div>

                <form className="space-y-6" onSubmit={handleSubmit}>
                    {error && (
                        <div className="p-4 bg-red-50 text-red-700 text-sm rounded-md border border-red-200">
                            {error}
                        </div>
                    )}

                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                        <div className="col-span-2">
                            <label className="block text-sm font-medium text-gray-700">Entity Type</label>
                            <select
                                name="entity_type"
                                className="input-field mt-1"
                                value={formData.entity_type}
                                onChange={handleChange}
                            >
                                {user?.role === 'seller' ? (
                                    <>
                                        <option value="pharmacy">Pharmacy</option>
                                        <option value="hospital">Hospital (Seller)</option>
                                    </>
                                ) : (
                                    <>
                                        <option value="ngo">NGO</option>
                                        <option value="hospital">Hospital (Buyer)</option>
                                    </>
                                )}
                            </select>
                        </div>

                        {user?.role === 'seller' ? (
                            <div className="col-span-2">
                                <label className="block text-sm font-medium text-gray-700">Drug License Number</label>
                                <input
                                    name="license_number"
                                    type="text"
                                    required
                                    className="input-field mt-1"
                                    placeholder="e.g. DL-12345/2023"
                                    value={formData.license_number}
                                    onChange={handleChange}
                                />
                            </div>
                        ) : formData.entity_type === 'ngo' ? (
                            <div className="col-span-2">
                                <label className="block text-sm font-medium text-gray-700">Organization Registration Number</label>
                                <input
                                    name="org_registration_number"
                                    type="text"
                                    required
                                    className="input-field mt-1"
                                    placeholder="e.g. REG-NGO-123456"
                                    value={formData.org_registration_number}
                                    onChange={handleChange}
                                />
                            </div>
                        ) : null}

                        <div className="col-span-2">
                            <label className="block text-sm font-medium text-gray-700">Full Address</label>
                            <input
                                name="address"
                                type="text"
                                required
                                className="input-field mt-1"
                                value={formData.address}
                                onChange={handleChange}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">City</label>
                            <input
                                name="city"
                                type="text"
                                required
                                className="input-field mt-1"
                                value={formData.city}
                                onChange={handleChange}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">State</label>
                            <select
                                name="state"
                                className="input-field mt-1"
                                required
                                value={formData.state}
                                onChange={handleChange}
                            >
                                <option value="">Select State</option>
                                <option value="Maharashtra">Maharashtra</option>
                                <option value="Delhi">Delhi</option>
                                <option value="Karnataka">Karnataka</option>
                                <option value="Tamil Nadu">Tamil Nadu</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Pincode</label>
                            <input
                                name="pincode"
                                type="text"
                                required
                                className="input-field mt-1"
                                placeholder="6 digits"
                                value={formData.pincode}
                                onChange={handleChange}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700">Contact Mobile</label>
                            <input
                                name="contact_number"
                                type="text"
                                required
                                className="input-field mt-1"
                                placeholder="10 digits"
                                value={formData.contact_number}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    <div className="pt-6 border-t">
                        <button
                            type="submit"
                            disabled={submitting}
                            className={`w-full flex justify-center py-3 px-4 border border-transparent text-lg font-bold rounded-md text-white shadow-sm ${submitting ? 'bg-primary-400' : 'bg-primary-600 hover:bg-primary-700'} focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500`}
                        >
                            {submitting ? 'Submitting Application...' : 'Submit Application for Review'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default Onboarding;
