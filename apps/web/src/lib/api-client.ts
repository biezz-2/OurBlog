import axios from 'axios';

const API_GATEWAY_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export const apiClient = axios.create({
  baseURL: API_GATEWAY_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to add auth token
apiClient.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

export const contentApi = {
  getPosts: (orgId: string) => 
    apiClient.get('/api/content/posts', { headers: { 'x-org-id': orgId } }),
  
  createPost: (orgId: string, data: any) => 
    apiClient.post('/api/content/posts', data, { headers: { 'x-org-id': orgId } }),
};

export const authApi = {
  login: (credentials: any) => 
    apiClient.post('/api/auth/login', credentials),
  
  register: (data: any) => 
    apiClient.post('/api/auth/register', data),
  
  getMe: () => 
    apiClient.get('/api/auth/me'),
};
