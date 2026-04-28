import { apiClient } from './client';
import type { AuthResponse, User } from '../types';

export const authApi = {
  login: (email: string, password: string) =>
    apiClient.post<AuthResponse>('/auth/login', { email, password }).then(r => r.data),

  signup: (fullName: string, email: string, password: string, orgId: string) =>
    apiClient.post<AuthResponse>('/auth/signup', { fullName, email, password, orgId }).then(r => r.data),

  loginWithGoogle: (googleToken: string) =>
    apiClient.post<AuthResponse>('/auth/login/google', { googleToken }).then(r => r.data),

  signupWithGoogle: (googleToken: string, orgId: string) =>
    apiClient.post<AuthResponse>('/auth/signup/google', { googleToken, orgId }).then(r => r.data),

  forgotPassword: (email: string) =>
    apiClient.post<{ message: string }>('/auth/forgot-password', { email }).then(r => r.data),

  logout: () =>
    apiClient.post('/auth/logout').then(r => r.data),

  me: () =>
    apiClient.get<User>('/auth/me').then(r => r.data),
};
