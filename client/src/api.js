import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const errorMessage = (err) =>
  err.response?.data?.error || 'Cannot reach the server. Please try again.';

export const todayStr = () => new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD

export default api;
