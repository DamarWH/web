// src/services/api.js
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://103.175.219.112:3000',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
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

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token invalid or expired
      const currentPath = window.location.pathname;
      
      // Clear auth data
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      
      // Redirect based on current path
      if (currentPath.startsWith('/admin')) {
        // If on admin pages, redirect to admin login
        window.location.href = '/admin/login';
      } else {
        // If on user pages, redirect to user login
        window.location.href = '/login';
      }
    }
    
    // Handle 403 Forbidden (tidak punya akses)
    if (error.response?.status === 403) {
      console.error('Access denied:', error.response.data);
      // Bisa tambahkan toast notification di sini
    }
    
    return Promise.reject(error);
  }
);

export default api;