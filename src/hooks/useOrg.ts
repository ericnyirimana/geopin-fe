import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { orgApi } from '../api/org';
import type { OrgUserQuery, OrgSettings } from '../types';

export const orgKeys = {
  users: (orgId: string, params?: OrgUserQuery) => ['org', orgId, 'users', params] as const,
  settings: (orgId: string) => ['org', orgId, 'settings'] as const,
  audit: (orgId: string, params?: object) => ['org', orgId, 'audit', params] as const,
};

export function useOrgUsers(orgId: string, params: OrgUserQuery = {}) {
  return useQuery({
    queryKey: orgKeys.users(orgId, params),
    queryFn: () => orgApi.getUsers(orgId, params),
    enabled: !!orgId,
  });
}

export function useInviteUser(orgId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ email, role }: { email: string; role: 'org_admin' | 'end_user' }) =>
      orgApi.inviteUser(orgId, email, role),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['org', orgId, 'users'] }),
  });
}

export function useRemoveOrgUser(orgId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: orgApi.removeUser,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['org', orgId, 'users'] }),
  });
}

export function useOrgSettings(orgId: string) {
  return useQuery({
    queryKey: orgKeys.settings(orgId),
    queryFn: () => orgApi.getSettings(orgId),
    enabled: !!orgId,
  });
}

export function useUpdateOrgSettings(orgId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<OrgSettings>) => orgApi.updateSettings(orgId, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: orgKeys.settings(orgId) }),
  });
}

export function useOrgAudit(orgId: string, params: object = {}) {
  return useQuery({
    queryKey: orgKeys.audit(orgId, params),
    queryFn: () => orgApi.getAuditLogs(orgId, params as Record<string, unknown>),
    enabled: !!orgId,
  });
}
