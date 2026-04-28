import { apiClient } from './client';
import type { User, UserRole } from '../types';

export const usersApi = {
  getProfile: (userId: string) =>
    apiClient.get<User>(`/users/profile/${userId}`).then(r => r.data),

  updateProfile: (userId: string, data: {
    fullName?: string;
    email?: string;
    avatarUrl?: string | null;
  }) =>
    apiClient.put<User>(`/users/profile/${userId}`, data).then(r => r.data),

  changePassword: (userId: string, currentPassword: string, newPassword: string) =>
    apiClient.post<{ message: string }>(`/users/${userId}/change-password`, {
      currentPassword,
      newPassword,
    }).then(r => r.data),

  delete: (userId: string) =>
    apiClient.delete(`/users/${userId}`).then(r => r.data),

  updateRole: (userId: string, data: { role?: UserRole; status?: 'active' | 'suspended' }) =>
    apiClient.post<User>(`/users/${userId}/role`, data).then(r => r.data),

  impersonate: (userId: string) =>
    apiClient.post<{ token: string; user: User }>(`/users/${userId}/impersonate`).then(r => r.data),
};
