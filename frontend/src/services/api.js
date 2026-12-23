import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('agritech_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem('agritech_token')) {
      const url = error.config?.url || '';
      if (!url.includes('/auth/login') && !url.includes('/auth/register')) {
        localStorage.removeItem('agritech_token');
        localStorage.removeItem('agritech_user');
        window.dispatchEvent(new Event('agritech:unauthorized'));
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (payload) => api.post('/auth/register', payload),
  login: (payload) => api.post('/auth/login', payload),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.post(`/auth/reset-password/${token}`, { password }),
  me: () => api.get('/auth/me'),
  updateProfile: (payload) => api.put('/auth/profile', payload),
  uploadAvatar: (formData) =>
    api.post('/auth/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  getWishlist: () => api.get('/auth/wishlist'),
  toggleWishlist: (productId) => api.post(`/auth/wishlist/${productId}`),
  getSavedLands: () => api.get('/auth/saved-lands'),
  toggleSavedLand: (landId) => api.post(`/auth/saved-lands/${landId}`),
};

export const statsAPI = {
  public: () => api.get('/stats/public'),
  farmer: () => api.get('/stats/farmer'),
  buyer: () => api.get('/stats/buyer'),
  landowner: () => api.get('/stats/landowner'),
  admin: () => api.get('/stats/admin'),
};

export const categoriesAPI = {
  list: () => api.get('/categories'),
  create: (payload) => api.post('/categories', payload),
  update: (id, payload) => api.put(`/categories/${id}`, payload),
  remove: (id) => api.delete(`/categories/${id}`),
};

export const productsAPI = {
  list: (params) => api.get('/products', { params }),
  my: (params) => api.get('/products/mine', { params }),
  get: (id) => api.get(`/products/${id}`),
  create: (formData) =>
    api.post('/products', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  update: (id, formData) =>
    api.put(`/products/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  remove: (id) => api.delete(`/products/${id}`),
};

export const dealsAPI = {
  list: (params) => api.get('/deals', { params }),
  mine: () => api.get('/deals/mine'),
  create: (payload) => api.post('/deals', payload),
  update: (id, payload) => api.put(`/deals/${id}`, payload),
  remove: (id) => api.delete(`/deals/${id}`),
};

export const ordersAPI = {
  create: (payload) => api.post('/orders', payload),
  mine: (params) => api.get('/orders/mine', { params }),
  farmer: (params) => api.get('/orders/farmer', { params }),
  all: (params) => api.get('/orders', { params }),
  get: (id) => api.get(`/orders/${id}`),
  updateStatus: (id, payload) => api.patch(`/orders/${id}/status`, payload),
};

export const landsAPI = {
  list: (params) => api.get('/lands', { params }),
  mine: () => api.get('/lands/mine'),
  get: (id) => api.get(`/lands/${id}`),
  create: (formData) =>
    api.post('/lands', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  update: (id, formData) =>
    api.put(`/lands/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
  remove: (id) => api.delete(`/lands/${id}`),
};

export const leaseRequestsAPI = {
  create: (payload) => api.post('/lease-requests', payload),
  mine: () => api.get('/lease-requests/mine'),
  received: () => api.get('/lease-requests/received'),
  updateStatus: (id, payload) => api.patch(`/lease-requests/${id}/status`, payload),
};

export const complaintsAPI = {
  create: (payload) => api.post('/complaints', payload),
  mine: () => api.get('/complaints/mine'),
  all: (params) => api.get('/complaints', { params }),
  resolve: (id, payload) => api.patch(`/complaints/${id}`, payload),
};

export const usersAPI = {
  list: (params) => api.get('/users', { params }),
  toggleStatus: (id) => api.patch(`/users/${id}/toggle-status`),
  remove: (id) => api.delete(`/users/${id}`),
};

export const adminAPI = {
  moderateProduct: (id, payload) => api.patch(`/admin/products/${id}/moderate`, payload),
  moderateLand: (id, payload) => api.patch(`/admin/lands/${id}/moderate`, payload),
  listDeals: () => api.get('/admin/deals'),
  listMessages: () => api.get('/admin/messages'),
  updateMessage: (id, payload) => api.patch(`/admin/messages/${id}`, payload),
};

export const contactAPI = {
  submit: (payload) => api.post('/contact', payload),
};

export const newsletterAPI = {
  subscribe: (email) => api.post('/newsletter', { email }),
};

export const agriAPI = {
  chat: (message, language = 'en', history = []) =>
    api.post('/agribot/chat', { message, language, history }),
  streamChat: async ({ message, language = 'en', history = [], onMeta, onDelta }) => {
    const res = await fetch(`${API_BASE_URL}/agribot/stream`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, language, history }),
    });
    if (!res.ok) {
      throw new Error(`Request failed (${res.status})`);
    }
    if (!res.body || !res.body.getReader) {
      const fallback = await api.post('/agribot/chat', { message, language, history });
      if (onMeta) onMeta(fallback.data);
      if (onDelta && fallback.data?.reply) onDelta(fallback.data.reply);
      return;
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) continue;
        try {
          const event = JSON.parse(trimmed);
          if (event.type === 'meta' && onMeta) onMeta(event);
          if (event.type === 'delta' && onDelta && event.text) onDelta(event.text);
        } catch {
          // ignore malformed line fragment
        }
      }
    }
  },
  weather: (city = 'Bengaluru') => api.get('/weather', { params: { city } }),
};

export default api;
