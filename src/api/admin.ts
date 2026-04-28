import { apiClient } from './client';
import type {
  User, Organization, AuditLogEntry, SystemSettings,
  OrgDashboardStats, PlatformDashboardStats,
  PaginatedResponse, AuditQuery,
} from '../types';

export const adminApi = {
  // Users
  getAllUsers: (params: Record<string, unknown> = {}) =>
    apiClient.get<PaginatedResponse<User>>('/admin/users', { params }).then(r => r.data),

  // Stats
  getOrgStats: (orgId: string) =>
    apiClient.get<OrgDashboardStats>(`/admin/org/${orgId}/stats`).then(r => r.data),

  getPlatformStats: () =>
    apiClient.get<PlatformDashboardStats>('/admin/platform/stats').then(r => r.data),

  // Organizations
  getAllOrgs: (params: Record<string, unknown> = {}) =>
    apiClient.get<PaginatedResponse<Organization>>('/admin/organizations', { params }).then(r => r.data),

  getOrgById: (orgId: string) =>
    apiClient.get<Organization>(`/admin/organizations/${orgId}`).then(r => r.data),

  createOrg: (data: {
    name: string;
    primaryRegion: string;
    ownerEmail: string;
    ownerName: string;
  }) =>
    apiClient.post<Organization>('/admin/organizations', data).then(r => r.data),

  suspendOrg: (orgId: string) =>
    apiClient.post<Organization>(`/admin/organizations/${orgId}/suspend`).then(r => r.data),

  deleteOrg: (orgId: string) =>
    apiClient.delete(`/admin/organizations/${orgId}`).then(r => r.data),

  // System settings
  getSystemSettings: () =>
    apiClient.get<SystemSettings>('/admin/system/settings').then(r => r.data),

  updateSystemSettings: (data: Partial<SystemSettings>) =>
    apiClient.put<SystemSettings>('/admin/system/settings', data).then(r => r.data),

  // Audit
  getGlobalAudit: (params: AuditQuery = {}) =>
    apiClient.get<PaginatedResponse<AuditLogEntry>>('/admin/audit', { params }).then(r => r.data),
};
