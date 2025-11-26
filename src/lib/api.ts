import axios from 'axios';

const API_URL = 'http://localhost:4000';

export const api = axios.create({
  baseURL: API_URL,
});

// Add token to requests automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authApi = {
  login: async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },
};

export const machinesApi = {
  getAll: async () => {
    const response = await api.get('/machines');
    return response.data;
  },
  
  getOne: async (id: number) => {
    const response = await api.get(`/machines/${id}`);
    return response.data;
  },
  
  update: async (id: number, data: any) => {
    const response = await api.post(`/machines/${id}/update`, data);
    return response.data;
  },
};
