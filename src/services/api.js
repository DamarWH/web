// src/services/api.js
// ✅ PRODUCTION-READY API CLIENT dengan Shared-System Architecture
import axios from 'axios';

const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000');

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// ─── Request Interceptor: Pasang token ke header ───
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
}, (error) => Promise.reject(error));

// ─── Response Interceptor: Handle 401 / 403 ───
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      const currentPath = window.location.pathname;
      window.location.href = currentPath.startsWith('/admin') ? '/login' : '/login';
    }
    if (error.response?.status === 403) {
      console.error('Access denied:', error.response.data);
    }
    return Promise.reject(error);
  }
);

// ─── Image URL Helper ─────────────────────────────
export const getImageUrl = (foto) => {
  if (!foto) return '/placeholder-batik.jpg';
  let base = BASE_URL.replace(/\/$/, '');
  if (base.includes('damargtg.store') && !base.startsWith('https://')) {
    base = base.replace('http://', 'https://');
  }
  if (typeof foto !== 'string') return '/placeholder-batik.jpg';
  if (foto.includes('/uploads/')) {
    const filename = foto.split('/uploads/').pop();
    return `${base}/uploads/${filename}`;
  }
  if (!foto.startsWith('/') && !foto.startsWith('http')) return `${base}/uploads/${foto}`;
  if (foto.startsWith('http://api.damargtg.store')) return foto.replace('http://', 'https://');
  return foto.startsWith('/') ? `${base}${foto}` : foto;
};

// ─── Secure URL Helper (for AI SSL) ───────────────
export const getSecureUrl = (url) => {
  if (!url) return url;
  if (url.includes('damargtg.store') && url.startsWith('http://')) {
    return url.replace('http://', 'https://');
  }
  return url;
};

// ─── Auth Helpers ─────────────────────────────────
export const getStoredUser = () => {
  try { return JSON.parse(localStorage.getItem('user') || '{}'); }
  catch { return {}; }
};

export const getStoredToken = () => localStorage.getItem('token');

export const isLoggedIn = () => !!getStoredToken();

export const getUserRole = () => getStoredUser()?.role || 'pengguna';

export const isAdmin = () => getUserRole() === 'admin';

// ─── API Domain Services ──────────────────────────

/** AUTH */
export const authService = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (email, password, display_name) => api.post('/auth/register', { email, password, display_name }),
  logout: (refreshToken) => api.post('/auth/logout', { refreshToken }),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (current_password, new_password) => api.put('/auth/password', { current_password, new_password }),
};

/** PRODUK */
export const productService = {
  getAll: (page = 1, limit = 100) => api.get('/products', { params: { page, limit } }),
  getById: (id) => api.get(`/products/${id}`),
  create: (formData) => api.post('/products', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id, formData) => api.put(`/products/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id) => api.delete(`/products/${id}`),
};

/** KERANJANG */
export const cartService = {
  get: () => api.get('/cart'),
  add: (id_produk_varian, quantity = 1) => api.post('/cart', { id_produk_varian, quantity }),
  updateQty: (id_keranjang, quantity) => api.put(`/cart/${id_keranjang}`, { quantity }),
  remove: (id_keranjang) => api.delete(`/cart/${id_keranjang}`),
  clear: () => api.delete('/cart/clear'),
};

/** PESANAN */
export const orderService = {
  checkout: (metode_pembayaran, metode_pengiriman) =>
    api.post('/orders/checkout', { metode_pembayaran, metode_pengiriman }),
  getMyOrders: () => api.get('/orders/my-orders'),
  uploadPaymentProof: (id_pesanan, file) => {
    const fd = new FormData();
    fd.append('file', file);
    return api.post(`/orders/${id_pesanan}/payment-proof`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
  },
};

/** ALAMAT */
export const addressService = {
  getAll: () => api.get('/users/addresses'),
  add: (data) => api.post('/users/addresses', data),
  setUtama: (id) => api.put(`/users/addresses/${id}/utama`),
  delete: (id) => api.delete(`/users/addresses/${id}`),
};

/** ADMIN */
export const adminService = {
  getAllOrders: (status, page = 1) => api.get('/admin/orders', { params: { status, page } }),
  updateOrderStatus: (orderId, status) => api.put(`/admin/orders/${orderId}/status`, { status }),
  addTracking: (orderId, trackingNumber, shippingMethod) =>
    api.put(`/admin/orders/${orderId}/tracking`, { trackingNumber, shippingMethod }),
  getStats: () => api.get('/admin/orders/stats/overview'),
  getReport: (startDate, endDate) => api.get('/orders/admin/report', { params: { startDate, endDate } }),
};

export default api;