import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
};

export const STATUSES = [
  { label: 'pending', color: '#f59e0b' },
  { label: 'in-progress', color: '#3b82f6' },
  { label: 'completed', color: '#10b981' },
  { label: 'on-hold', color: '#ef4444' },
  { label: 'review', color: '#8b5cf6' },
];

export const PRIORITIES = [
  { label: 'high', color: '#ef4444' },
  { label: 'medium', color: '#f59e0b' },
  { label: 'low', color: '#10b981' },
];

export const todosAPI = {
  getAll: (page = 1, limit = 10) => api.get(`/todos?page=${page}&limit=${limit}`),
  create: (title, priority = 'medium', due_date = '') =>
    api.post('/todos', { title, priority, due_date: due_date || null }),
  updateStatus: (id, status) => api.patch(`/todos/${id}`, { status }),
  update: (id, data) => api.patch(`/todos/${id}`, data),
  delete: (id) => api.delete(`/todos/${id}`),
};
