import { apiClient } from './client';
import type { Address, AddressQuery, PaginatedResponse } from '../types';

export const addressesApi = {
  list: (params: AddressQuery = {}) =>
    apiClient.get<PaginatedResponse<Address>>('/addresses', { params }).then(r => r.data),

  getById: (id: string) =>
    apiClient.get<Address>(`/addresses/${id}`).then(r => r.data),

  getByCode: (code: string) =>
    apiClient.get<Address>(`/addresses/code/${code}`).then(r => r.data),

  create: (data: {
    name: string;
    category: string;
    description?: string;
    lat: number;
    lng: number;
    isPublic?: boolean;
  }) =>
    apiClient.post<Address>('/addresses', data).then(r => r.data),

  update: (id: string, data: {
    name?: string;
    category?: string;
    description?: string;
    isPublic?: boolean;
  }) =>
    apiClient.put<Address>(`/addresses/${id}`, data).then(r => r.data),

  delete: (id: string) =>
    apiClient.delete(`/addresses/${id}`).then(r => r.data),

  share: (id: string) =>
    apiClient.post<{ shareUrl: string; code: string }>(`/addresses/${id}/share`).then(r => r.data),

  exportCsvUrl: () => `${import.meta.env.VITE_API_URL ?? 'http://localhost:3000'}/api/addresses/export/csv`,
};
