import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:8001/api/v1',
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 10000, // 10s
});

// Add a request interceptor to include the token in headers
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor to log and normalize errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        // Attach a normalized payload for easier inspection in client
        if (error && error.response) {
            console.error('API error response', {
                url: error.config?.url,
                status: error.response.status,
                data: error.response.data,
            });
        } else if (error) {
            console.error('API network/timeout error', { message: error.message, code: error.code });
        }
        return Promise.reject(error);
    }
);

export default api;
