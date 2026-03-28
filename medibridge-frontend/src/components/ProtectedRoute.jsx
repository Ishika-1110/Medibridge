import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles, requiredStatus }) => {
    const { user, isAuthenticated, isPending, isApproved, isRejected } = useAuth();
    const location = useLocation();

    // 1. Check authentication
    if (!isAuthenticated) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    // 2. Check Role (Admin, Seller, Buyer)
    if (allowedRoles && !allowedRoles.includes(user.role)) {
        // Redirection based on user's current status and role
        if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
        return <Navigate to="/dashboard" replace />;
    }

    // 3. Status Check (Pending, Approved, Rejected)
    // Only check status if user is NOT an admin
    if (user.role !== 'admin') {
        if (requiredStatus) {
            if (user.status !== requiredStatus) {
                // If user is rejected and trying to access an approved page, redirect to rejected
                if (isRejected && requiredStatus === 'approved') {
                    return <Navigate to="/rejected" replace />;
                }
                // If user is pending and trying to access an approved page, redirect to onboarding
                if (isPending && requiredStatus === 'approved') {
                    return <Navigate to="/onboarding" replace />;
                }
                // If user is already approved and trying to access onboarding, redirect to dashboard
                if (isApproved && requiredStatus === 'pending') {
                    return <Navigate to="/dashboard" replace />;
                }
            }
        }
    }

    return children;
};

export default ProtectedRoute;
