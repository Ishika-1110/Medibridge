import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import RejectModal from '../components/RejectModal';

const AdminDashboard = () => {
    const [activeTab, setActiveTab] = useState('pending');
    const [entities, setEntities] = useState([]);
    const [auditLogs, setAuditLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    
    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedEntity, setSelectedEntity] = useState(null);

    const fetchData = async () => {
        setLoading(true);
        setError('');
        try {
            if (activeTab === 'pending') {
                const { data } = await api.get('/admin/entities/pending');
                setEntities(data.data);
            } else if (activeTab === 'all') {
                const { data } = await api.get('/admin/entities/all');
                setEntities(data.data);
            } else if (activeTab === 'audit') {
                const { data } = await api.get('/admin/audit-logs');
                setAuditLogs(data.data);
            }
        } catch (err) {
            setError('Failed to fetch data. Please try again.');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [activeTab]);

    const handleApprove = async (id) => {
        if (!window.confirm('Are you sure you want to approve this entity?')) return;
        try {
            await api.post(`/admin/entities/${id}/approve`);
            fetchData(); // Refresh list
        } catch (err) {
            alert('Approval failed: ' + (err.response?.data?.message || 'Unknown error'));
        }
    };

    const handleRejectClick = (entity) => {
        setSelectedEntity(entity);
        setIsModalOpen(true);
    };

    const handleRejectConfirm = async (reason) => {
        try {
            await api.post(`/admin/entities/${selectedEntity.id}/reject`, { rejection_reason: reason });
            setIsModalOpen(false);
            fetchData(); // Refresh list
        } catch (err) {
            alert('Rejection failed: ' + (err.response?.data?.message || 'Unknown error'));
        }
    };

    return (
        <div className="flex-1 bg-gray-50 p-6 sm:p-10 overflow-y-auto">
            <div className="max-w-7xl mx-auto space-y-8">
                <header className="flex justify-between items-end">
                    <div>
                        <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">Admin Control Panel</h1>
                        <p className="text-gray-500 mt-2">Manage medical entity verifications and platform security.</p>
                    </div>
                    <div className="flex bg-white p-1 rounded-lg shadow-sm border border-gray-200">
                        {['pending', 'all', 'audit'].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`px-4 py-2 text-sm font-bold rounded-md transition capitalize ${activeTab === tab ? 'bg-primary-600 text-white shadow-md' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'}`}
                            >
                                {tab === 'audit' ? 'Audit Logs' : tab}
                            </button>
                        ))}
                    </div>
                </header>

                <main className="min-h-[500px]">
                    {error && (
                        <div className="mb-6 p-4 bg-red-50 text-red-700 border border-red-200 rounded-lg">
                            {error}
                        </div>
                    )}

                    {loading ? (
                        <div className="text-center py-20 text-gray-500 animate-pulse font-medium">Loading platform data...</div>
                    ) : (
                        <>
                            {activeTab === 'audit' ? (
                                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                                    <table className="min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">Time</th>
                                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">Action</th>
                                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">Actor ID</th>
                                                <th className="px-6 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-widest">Metadata</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-200">
                                            {auditLogs.map((log) => (
                                                <tr key={log.id} className="hover:bg-gray-50 transition">
                                                    <td className="px-6 py-4 whitespace-nowrap text-xs text-gray-500">{new Date(log.timestamp).toLocaleString()}</td>
                                                    <td className="px-6 py-4 whitespace-nowrap"><span className="px-2 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-bold">{log.action}</span></td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{log.actor_id}</td>
                                                    <td className="px-6 py-4 text-xs text-gray-400 font-mono truncate max-w-xs">{JSON.stringify(log.metadata)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    {entities.length === 0 ? (
                                        <div className="col-span-2 text-center py-20 bg-white rounded-xl border-2 border-dashed border-gray-200">
                                            <p className="text-gray-400 italic">No entities found in this category.</p>
                                        </div>
                                    ) : (
                                        entities.map((entity) => (
                                            <div key={entity.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition card-shadow">
                                                <div className="flex justify-between items-start mb-4">
                                                    <div>
                                                        <h3 className="text-lg font-bold text-gray-900">{entity.user_name}</h3>
                                                        <p className="text-xs font-medium text-primary-600 bg-primary-50 px-2 py-0.5 rounded-full inline-block mt-1">{entity.entity_type} — {entity.user_role}</p>
                                                    </div>
                                                    <span className={`px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${entity.approval_status === 'pending' ? 'bg-yellow-100 text-yellow-700' : entity.approval_status === 'approved' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                                        {entity.approval_status}
                                                    </span>
                                                </div>
                                                
                                                <div className="space-y-3 pt-4 border-t text-sm border-gray-50">
                                                    <div className="flex justify-between"><span className="text-gray-500 font-medium">Email</span><span className="text-gray-900">{entity.user_email}</span></div>
                                                    <div className="flex justify-between"><span className="text-gray-500 font-medium">Location</span><span className="text-gray-900">{entity.city}, {entity.state}</span></div>
                                                    <div className="flex justify-between"><span className="text-gray-500 font-medium font-mono text-xs uppercase tracking-tight">License/Reg #</span><span className="text-gray-900 font-bold">{entity.license_number || entity.org_registration_number}</span></div>
                                                    <div className="flex justify-between"><span className="text-gray-500 font-medium">Submitted</span><span className="text-gray-900">{new Date(entity.created_at).toLocaleDateString()}</span></div>
                                                </div>

                                                {entity.approval_status === 'pending' && (
                                                    <div className="mt-6 flex space-x-3">
                                                        <button 
                                                            onClick={() => handleApprove(entity.id)}
                                                            className="flex-1 btn-primary justify-center font-bold"
                                                        >
                                                            Approve
                                                        </button>
                                                        <button 
                                                            onClick={() => handleRejectClick(entity)}
                                                            className="flex-1 bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 rounded-md py-2 text-sm font-bold transition"
                                                        >
                                                            Reject
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        ))
                                    )}
                                </div>
                            )}
                        </>
                    )}
                </main>
            </div>

            <RejectModal 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)} 
                onConfirm={handleRejectConfirm}
                entityName={selectedEntity?.user_name}
            />
        </div>
    );
};

export default AdminDashboard;
