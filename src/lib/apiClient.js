import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api';

// Simple pub/sub for token changes
const listeners = new Set();
export function onTokenChange(cb){ listeners.add(cb); return () => listeners.delete(cb); }
function emitToken(token){ listeners.forEach(l=>l(token)); }

export function getToken(){ return localStorage.getItem('authToken') || ''; }
export function setToken(token){ if(token){ localStorage.setItem('authToken', token); } else { localStorage.removeItem('authToken'); } emitToken(token); }

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000
});

api.interceptors.request.use(cfg => {
  const t = getToken();
  if(t) cfg.headers.Authorization = `Bearer ${t}`;
  return cfg;
});

api.interceptors.response.use(r=>r, err => {
  if(err.response && err.response.status === 401){
    // auto logout on unauthorized
    setToken('');
  }
  return Promise.reject(err);
});

// Helper wrappers
export const fetchTransactions = (params) => api.get('/payments/transactions', { params }).then(r=>r.data);
export const fetchTransactionsBySchool = (schoolId, params) => api.get(`/payments/transactions/school/${schoolId}`, { params }).then(r=>r.data);
export const checkTransactionStatus = (orderId) => api.get(`/payments/transaction-status/${orderId}`).then(r=>r.data);
export const checkPaymentStatus = (collectRequestId, orderId) => api.get(`/payments/status/${collectRequestId}`, { params: { order_id: orderId }}).then(r=>r.data);

// Auth (minimal, extend if backend exposes endpoints differently)
export const login = (email, password) => api.post('/auth/login', { email, password }).then(r=>{
  if(r.data?.token) setToken(r.data.token);
  return r.data;
});
export const logout = () => api.post('/auth/logout').finally(()=> setToken(''));
export const register = (payload) => api.post('/auth/register', payload).then(r=>r.data);
export const getCurrentUser = () => api.get('/auth/me').then(r=>r.data);
