import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { addressesApi } from '../api/addresses';
import type { AddressQuery } from '../types';

export const addressKeys = {
  all: ['addresses'] as const,
  list: (params: AddressQuery) => ['addresses', 'list', params] as const,
  detail: (id: string) => ['addresses', id] as const,
  byCode: (code: string) => ['addresses', 'code', code] as const,
};

export function useAddresses(params: AddressQuery = {}) {
  return useQuery({
    queryKey: addressKeys.list(params),
    queryFn: () => addressesApi.list(params),
  });
}

export function useAddress(id: string) {
  return useQuery({
    queryKey: addressKeys.detail(id),
    queryFn: () => addressesApi.getById(id),
    enabled: !!id,
  });
}

export function useAddressByCode(code: string) {
  return useQuery({
    queryKey: addressKeys.byCode(code),
    queryFn: () => addressesApi.getByCode(code),
    enabled: !!code,
  });
}

export function useCreateAddress() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: addressesApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: addressKeys.all }),
  });
}

export function useUpdateAddress() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Parameters<typeof addressesApi.update>[1] }) =>
      addressesApi.update(id, data),
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: addressKeys.all });
      qc.invalidateQueries({ queryKey: addressKeys.detail(id) });
    },
  });
}

export function useDeleteAddress() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: addressesApi.delete,
    onSuccess: () => qc.invalidateQueries({ queryKey: addressKeys.all }),
  });
}

export function useShareAddress() {
  return useMutation({
    mutationFn: addressesApi.share,
  });
}
