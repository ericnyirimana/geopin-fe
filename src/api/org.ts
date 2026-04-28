import { apiClient } from './client';
import type { User, OrgSettings, AuditLogEntry, OrgUserQuery, PaginatedResponse, UserRole } from '../types';

export const orgApi = {
  getUsers: (orgId: string, params: OrgUserQuery = {}) =>
    apiClient.get<PaginatedResponse<User>>(`/org/${orgId}/users`, { params }).then(r => r.data),

  inviteUser: (orgId: string, email: string, role: 'org_admin' | 'end_user') =>
    apiClient.post<User>(`/org/${orgId}/users/invite`, { email, role }).then(r => r.data),

  removeUser: (userId: string) =>
    apiClient.delete(`/org/users/${userId}`).then(r => r.data),

  exportCsvUrl: (orgId: string) =>
    `${import.meta.env.VITE_API_URL ?? 'http://localhost:3000'}/api/org/${orgId}/users/export/csv`,

  getSettings: (orgId: string) =>
    apiClient.get<OrgSettings>(`/org/${orgId}/settings`).then(r => r.data),

  updateSettings: (orgId: string, data: Partial<OrgSettings>) =>
    apiClient.put<OrgSettings>(`/org/${orgId}/settings`, data).then(r => r.data),

  getAuditLogs: (orgId: string, params: Record<string, unknown> = {}) =>
    apiClient.get<PaginatedResponse<AuditLogEntry>>(`/org/${orgId}/audit`, { params }).then(r => r.data),
};

// suppress unused import warning for UserRole (used by callers)
export type { UserRole };
