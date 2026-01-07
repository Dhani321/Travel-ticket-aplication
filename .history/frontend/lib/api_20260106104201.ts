import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost';

export const userAPI = axios.create({
  baseURL: `${API_BASE_URL}:3001/api`,
});

export const routeAPI = axios.create({
  baseURL: `${API_BASE_URL}:3002/api`,
});

export const bookingAPI = axios.create({
  baseURL: `${API_BASE_URL}:3003/api`,
});

// Add token to requests
[userAPI, routeAPI, bookingAPI].forEach(api => {
  api.interceptors.request.use(
    (config) => {
      // Only access localStorage in browser environment
      if (typeof window !== 'undefined') {
        const token = localStorage.getItem('token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      }
      return config;
    },
    (error) => {
      return Promise.reject(error);
    }
  );

  // Add response interceptor to handle 401 errors
  api.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401) {
        // Token invalid or expired - clear localStorage
        if (typeof window !== 'undefined') {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          // Redirect to login if not already there
          if (!window.location.pathname.includes('/login')) {
            window.location.href = '/login';
          }
        }
      }
      return Promise.reject(error);
    }
  );
});

export default { userAPI, routeAPI, bookingAPI };
