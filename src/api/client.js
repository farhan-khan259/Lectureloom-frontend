import axios from 'axios';
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
  timeout: 30000
});
export const get = url => api.get(url).then(r => r.data);
export const post = (url, data, config) => api.post(url, data, config).then(r => r.data);
export const put = (url, data) => api.put(url, data).then(r => r.data);
export const remove = url => api.delete(url).then(r => r.data);
export const errorMessage = error => error?.response?.data?.message || (error?.code === 'ERR_NETWORK' ? 'Cannot reach the server. Check your connection and try again.' : error?.message || 'Something went wrong. Please try again.');
export const mediaUrl = id => `${api.defaults.baseURL}/lectures/${id}/media`;
