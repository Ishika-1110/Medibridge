import React, { useState } from 'react';

const RejectModal = ({ isOpen, onClose, onConfirm, entityName }) => {
    const [reason, setReason] = useState('');
    const [error, setError] = useState('');

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        if (reason.length < 10) {
            return setError('Please provide at least 10 characters.');
        }
        onConfirm(reason);
        setReason('');
        setError('');
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50">
            <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 animate-in fade-in zoom-in duration-200">
                <div className="flex justify-between items-center mb-4 pb-2 border-b">
                    <h3 className="text-xl font-bold text-gray-900">Reject Application</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
                
                <p className="text-gray-600 mb-4 text-sm">
                    Rejecting application for <span className="font-bold text-gray-800">{entityName}</span>. 
                    The applicant will see this reason on their dashboard.
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {error && <p className="text-red-600 text-xs font-medium">{error}</p>}
                    <textarea
                        autoFocus
                        required
                        className="w-full h-32 p-3 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500 text-sm"
                        placeholder="Provide details on why this application is being rejected..."
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                    ></textarea>
                    
                    <div className="flex justify-end space-x-3 pt-4">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="btn-primary bg-red-600 hover:bg-red-700 text-white transition"
                        >
                            Confirm Rejection
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default RejectModal;
