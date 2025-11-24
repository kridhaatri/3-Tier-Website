// src/lib/api.ts
import axios, { AxiosInstance, AxiosError } from 'axios';
import type { LoginResponse, RegisterResponse, ProfileResponse, Theme } from '@/types/api';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE ||
  import.meta.env.VITE_API_URL ||
  "http://52.236.121.78:8000";

const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers = config.headers || {};
    (config.headers as any).Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (res) => res,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('access_token');
      localStorage.removeItem('user');
      window.location.href = '/auth';
    }
    return Promise.reject(error);
  }
);

function unwrap<T>(res: any): T {
  return res?.data ?? res;
}

export const api = {
  // Auth
  login: async (email: string, password: string): Promise<LoginResponse> => {
    const body = { email, username: email, password };
    const res = await apiClient.post('/api/auth/login', body);
    return unwrap<LoginResponse>(res);
  },

  // register supports (email,password,displayName) signature
  register: async (email: string, password: string, displayName?: string): Promise<RegisterResponse> => {
    const payload: any = {
      email,
      username: email,
      password,
    };
    if (displayName) payload.display_name = displayName;
    const res = await apiClient.post('/api/auth/signup', payload);
    return unwrap<RegisterResponse>(res);
  },

  logout: async () => {
    try {
      await apiClient.post('/api/auth/logout');
    } finally {
      localStorage.removeItem('access_token');
      localStorage.removeItem('user');
    }
  },

  // Profile
  getProfile: async (): Promise<ProfileResponse> => {
    const res = await apiClient.get('/api/users/me');
    return unwrap<ProfileResponse>(res);
  },

  // Update profile (frontend sends camelCase; we normalize to snake_case)
  updateProfile: async (data: { displayName?: string; bio?: string; avatarUrl?: string }) => {
    const payload: any = { ...data };
    if (payload.displayName && !payload.display_name) {
      payload.display_name = payload.displayName;
      delete payload.displayName;
    }
    if (payload.avatarUrl && !payload.avatar_url) {
      payload.avatar_url = payload.avatarUrl;
      delete payload.avatarUrl;
    }
    const res = await apiClient.put('/api/users/me', payload);
    return unwrap(res);
  },

  uploadAvatar: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const res = await apiClient.post('/api/users/me/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return unwrap(res);
  },

  // Theme
  getTheme: async (): Promise<Theme> => {
    const res = await apiClient.get('/api/theme');
    return unwrap<Theme>(res);
  },

  updateTheme: async (theme: Theme) => {
    // backend likely expects snake_case; send as-is or normalize as needed
    const payload: any = { ...theme };
    if (payload.mode) payload.mode = payload.mode;
    const res = await apiClient.put('/api/theme', payload);
    return unwrap(res);
  },

  // Users (admin)
  getUsers: async () => {
    const res = await apiClient.get('/api/users');
    return unwrap<any[]>(res);
  },

  updateUserRole: async (userId: string, role: string) => {
    const res = await apiClient.put(`/api/users/${userId}/role`, { role });
    return unwrap(res);
  },

  // Resources / stats
  getResources: async () => {
    const res = await apiClient.get('/api/resources');
    return unwrap(res);
  },

  getResourceStats: async () => {
    const res = await apiClient.get('/api/resources/stats');
    return unwrap(res);
  },
};

export default apiClient;
