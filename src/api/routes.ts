import { apiClient } from './client';
import type { Route, PaginatedResponse } from '../types';

export type SaveRoutePayload = Omit<Route, 'id' | 'userId' | 'createdAt'>;

export const routesApi = {
  list: (params: { page?: number; limit?: number } = {}) =>
    apiClient.get<PaginatedResponse<Route>>('/routes', { params }).then(r => r.data),

  getById: (id: string) =>
    apiClient.get<Route>(`/routes/${id}`).then(r => r.data),

  save: (data: SaveRoutePayload) =>
    apiClient.post<Route>('/routes', data).then(r => r.data),

  delete: (id: string) =>
    apiClient.delete(`/routes/${id}`).then(r => r.data),
};
