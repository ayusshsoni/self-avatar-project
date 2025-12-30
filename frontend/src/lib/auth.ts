import { useState, useEffect } from 'react';
import api from './api';
import { useRouter } from 'next/navigation';

export interface User {
    id: number;
    email: string;
    full_name: string;
    is_active: boolean;
    is_superuser: boolean;
}

export const useAuth = () => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const fetchUser = async () => {
            const token = localStorage.getItem('token');
            if (!token) {
                setLoading(false);
                return;
            }

            try {
                const response = await api.get('/users/me');
                setUser(response.data);
            } catch (error) {
                console.error('Failed to fetch user', error);
                localStorage.removeItem('token');
            } finally {
                setLoading(false);
            }
        };

        fetchUser();
    }, []);

    const login = async (email: string, password: string) => {
        const formData = new FormData();
        formData.append('username', email);
        formData.append('password', password);

        const response = await api.post('/login/access-token', formData, {
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded'
            }
        });
        localStorage.setItem('token', response.data.access_token);
        const userResponse = await api.get('/users/me');
        setUser(userResponse.data);
        router.push('/dashboard');
    };

    const register = async (email: string, password: string, fullName: string) => {
        try {
            const response = await api.post('/users/', {
                email,
                password,
                full_name: fullName,
            });
            await login(email, password);
            return response.data;
        } catch (error: any) {
            // Provide detailed logs for debugging
            console.error('Registration failed', {
                message: error.message,
                code: error.code,
                url: error.config?.url,
                response: error.response ? { status: error.response.status, data: error.response.data } : undefined,
                toJSON: typeof error.toJSON === 'function' ? error.toJSON() : undefined,
            });

            // Prefer server-provided detail when available
            if (error.response && error.response.data) {
                const detail = error.response.data.detail ?? error.response.data;
                const msg = typeof detail === 'string' ? detail : JSON.stringify(detail);
                throw new Error(msg);
            }

            // Timeout
            if (error.code === 'ECONNABORTED') {
                throw new Error('Request timed out');
            }

            // network or other error
            throw new Error(error.message || 'Network Error');
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        setUser(null);
        router.push('/login');
    };

    return { user, loading, login, register, logout };
};
