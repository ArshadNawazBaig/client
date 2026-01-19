import axios from 'axios';
import type { Customer, Loan } from '@/store/atoms';

const api = axios.create({
  baseURL: 'http://localhost:5001/api', 
});

// Add a request interceptor to include the token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Add a response interceptor to handle 401 errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Redirect to login if unauthorized
      if (typeof window !== 'undefined' && !window.location.pathname.includes('/login')) {
         window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const loginUser = async (email: string, password: string) => {
  const response = await api.post('/auth/login', { email, password });
  return response.data;
};

export const registerUser = async (userData: { name: string; email: string; password: string; role: string }) => { // Dev helper
    const response = await api.post('/auth/register', userData);
    return response.data;
};

export const getCustomers = async () => {
  const response = await api.get('/customers');
  return response.data;
};

export const createCustomer = async (customerData: Omit<Customer, '_id' | 'createdAt'>) => {
  const response = await api.post('/customers', customerData);
  return response.data;
};

export const updateCustomer = async (id: string, customerData: Partial<Omit<Customer, '_id' | 'createdAt'>>) => {
  const response = await api.put(`/customers/${id}`, customerData);
  return response.data;
};

export const deleteCustomer = async (id: string) => {
  const response = await api.delete(`/customers/${id}`);
  return response.data;
};

export const getLoans = async () => {
  const response = await api.get('/loans');
  return response.data;
};

export const createLoan = async (loanData: { customer: string; amount: number; interestRate: number; duration: number; startDate: string }) => {
  const response = await api.post('/loans', loanData);
  return response.data;
};

export const updateLoan = async (id: string, loanData: Partial<Omit<Loan, '_id' | 'createdAt'>>) => {
  const response = await api.put(`/loans/${id}`, loanData);
  return response.data;
};

export const deleteLoan = async (id: string) => {
  const response = await api.delete(`/loans/${id}`);
  return response.data;
};

export const makePayment = async (id: string, amount: number) => {
  const response = await api.post(`/loans/${id}/pay`, { amount });
  return response.data;
};

export default api;
