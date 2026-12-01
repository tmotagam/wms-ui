import { useState, useEffect } from 'react';
import { AuthContext } from './authcontext';
import axios from 'axios';

const API = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);  // true while checking token on page load

    // On app start, check if we have a saved token and fetch user
    useEffect(() => {
        const token = sessionStorage.getItem('access_token');
        if (token) {
            axios.get(`${API}/api/auth/me/`, {
                headers: { Authorization: `Bearer ${token}` }
            })
                .then(res => setUser(res.data))
                .catch(() => sessionStorage.removeItem('access_token'))
                .finally(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, []);

    async function login(username: string, password: string) {
        const res = await axios.post(`${API}/api/auth/login/`, { username, password });
        sessionStorage.setItem('access_token', res.data.access);
        sessionStorage.setItem('refresh_token', res.data.refresh);
        // Fetch user profile
        const me = await axios.get(`${API}/api/auth/me/`, {
            headers: { Authorization: `Bearer ${res.data.access}` }
        });
        setUser(me.data);
    }

    function logout() {
        sessionStorage.removeItem('access_token');
        sessionStorage.removeItem('refresh_token');
        setUser(null);
    }

    // Wrap children — every component inside can access user, login, logout
    return (
        <AuthContext.Provider value={{ user, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}