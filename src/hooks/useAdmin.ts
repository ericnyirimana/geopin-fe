import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../api/admin';
import type { AuditQuery, SystemSettings } from '../types';

export function useAdminUsers(params: Record<string, unknown> = {}) {
  return useQuery({
    queryKey: ['admin', 'users', params],
    queryFn: () => adminApi.getAllUsers(params),
  });
}

export function useOrgStats(orgId: string) {
  return useQuery({
    queryKey: ['admin', 'stats', 'org', orgId],
    queryFn: () => adminApi.getOrgStats(orgId),
    enabled: !!orgId,
  });
}

export function usePlatformStats() {
  return useQuery({
    queryKey: ['admin', 'stats', 'platform'],
    queryFn: adminApi.getPlatformStats,
  });
}

export function useAdminOrgs(params: Record<string, unknown> = {}) {
  return useQuery({
    queryKey: ['admin', 'orgs', params],
    queryFn: () => adminApi.getAllOrgs(params),
  });
}

export function useCreateOrg() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminApi.createOrg,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'orgs'] }),
  });
}

export function useSuspendOrg() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminApi.suspendOrg,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'orgs'] }),
  });
}

export function useDeleteOrg() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: adminApi.deleteOrg,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'orgs'] }),
  });
}

export function useSystemSettings() {
  return useQuery({
    queryKey: ['admin', 'system-settings'],
    queryFn: adminApi.getSystemSettings,
  });
}

export function useUpdateSystemSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<SystemSettings>) => adminApi.updateSystemSettings(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin', 'system-settings'] }),
  });
}

export function useGlobalAudit(params: AuditQuery = {}) {
  return useQuery({
    queryKey: ['admin', 'audit', params],
    queryFn: () => adminApi.getGlobalAudit(params),
  });
}
