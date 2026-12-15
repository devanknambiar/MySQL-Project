import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000/api',
  headers: { 'Content-Type': 'application/json' }
});

export function getErrorMessage(error) {
  return error.response?.data?.error || error.message || 'The request could not be completed.';
}

export default api;
