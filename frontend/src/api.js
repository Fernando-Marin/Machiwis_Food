import axios from 'axios';

export const API_ORIGIN = import.meta.env.VITE_API_URL || ''; // vacío en desarrollo (usa el proxy)
export const imgUrl = (path) => (path ? `${API_ORIGIN}${path}` : null);

const api = axios.create({ baseURL: `${API_ORIGIN}/api` });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
