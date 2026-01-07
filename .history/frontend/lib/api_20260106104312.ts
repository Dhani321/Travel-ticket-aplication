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
          console.log(`[API] Request to ${config.url} with token: ${token.substring(0, 20)}...`);
        } else {
          console.warn(`[API] Request to ${config.url} WITHOUT token`);
        }
      }
      return config;
    },
    (error) => {
      console.error('[API] Request error:', error);
      return Promise.reject(error);
    }
  );

  // Add response interceptor to handle 401 errors
  api.interceptors.response.use(
    (response) => {
      console.log(`[API] Response from ${response.config.url}:`, response.status);
      return response;
    },
    (error) => {
      console.error('[API] Response error:', error.response?.status, error.response?.data);
      
      if (error.response?.status === 401) {
        console.error('[API] 401 Unauthorized - Token invalid or expired');
        // Token invalid or expired - clear localStorage
        if (typeof window !== 'undefined') {
          const hadToken = !!localStorage.getItem('token');
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          
          if (hadToken) {
            console.log('[API] Cleared expired token, redirecting to login');
            // Show message only once
            if (!window.location.pathname.includes('/login')) {
              alert('Sesi Anda telah berakhir. Silakan login kembali.');
              window.location.href = '/login';
            }
          }
        }
      }
      return Promise.reject(error);
    }
  );
});

export default { userAPI, routeAPI, bookingAPI };
