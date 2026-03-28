import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        const storedUser = localStorage.getItem('user');
        return storedUser ? JSON.parse(storedUser) : null;
    });
    const [loading, setLoading] = useState(true);

    const login = (userData, tokens) => {
        localStorage.setItem('access_token', tokens.access_token);
        localStorage.setItem('refresh_token', tokens.refresh_token);
        localStorage.setItem('user', JSON.stringify(userData));
        setUser(userData);
    };

    const logout = async () => {
        try {
            await api.post('/auth/logout');
        } catch (error) {
            console.error('Logout failed:', error);
        } finally {
            localStorage.clear();
            setUser(null);
        }
    };

    const updateStatus = (newStatus) => {
        const updatedUser = { ...user, status: newStatus };
        localStorage.setItem('user', JSON.stringify(updatedUser));
        setUser(updatedUser);
    };

    useEffect(() => {
        const checkAuth = async () => {
            if (localStorage.getItem('access_token')) {
                try {
                    const { data } = await api.get('/auth/me');
                    login(data.data, {
                        access_token: localStorage.getItem('access_token'),
                        refresh_token: localStorage.getItem('refresh_token')
                    });
                } catch (error) {
                    console.error('Initial auth check failed:', error);
                    localStorage.clear();
                    setUser(null);
                }
            }
            setLoading(false);
        };
        checkAuth();
    }, []);

    const value = {
        user,
        loading,
        login,
        logout,
        updateStatus,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
        isPending: user?.role !== 'admin' && user?.status === 'pending',
        isApproved: user?.role === 'admin' || user?.status === 'approved',
        isRejected: user?.status === 'rejected'
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
