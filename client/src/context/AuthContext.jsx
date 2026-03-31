import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('fixora_token');
        const hydrateUser = async () => {
            if (!token) {
                setLoading(false);
                return;
            }

            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

            try {
                const res = await axios.get('http://localhost:5001/api/auth/me');
                setUser(res.data.user);
                localStorage.setItem('fixora_user', JSON.stringify(res.data.user));
            } catch (error) {
                localStorage.removeItem('fixora_token');
                localStorage.removeItem('fixora_user');
                delete axios.defaults.headers.common['Authorization'];
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        hydrateUser();
    }, []);

    const login = async (email, password) => {
        const res = await axios.post('http://localhost:5001/api/auth/login', { email, password });
        setUser(res.data.user);
        localStorage.setItem('fixora_token', res.data.token);
        localStorage.setItem('fixora_user', JSON.stringify(res.data.user));
        axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
        return res.data;
    };

    const register = async (userData) => {
        const res = await axios.post('http://localhost:5001/api/auth/register', userData);
        setUser(res.data.user);
        localStorage.setItem('fixora_token', res.data.token);
        localStorage.setItem('fixora_user', JSON.stringify(res.data.user));
        axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
        return res.data;
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('fixora_token');
        localStorage.removeItem('fixora_user');
        delete axios.defaults.headers.common['Authorization'];
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
};
