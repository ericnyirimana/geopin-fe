import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { routesApi } from '../api/routes';
import type { SaveRoutePayload } from '../api/routes';

export const routeKeys = {
  all: ['routes'] as const,
  list: (params?: object) => ['routes', 'list', params] as const,
  detail: (id: string) => ['routes', id] as const,
};

export function useRoutes(params: { page?: number; limit?: number } = {}) {
  return useQuery({
    queryKey: routeKeys.list(params),
    queryFn: () => routesApi.list(params),
  });
}

export function useRoute(id: string) {
  return useQuery({
    queryKey: routeKeys.detail(id),
    queryFn: () => routesApi.getById(id),
    enabled: !!id,
  });
}

export function useSaveRoute() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: SaveRoutePayload) => routesApi.save(data),
    onSuccess: () => qc.invalidateQueries({ queryKey: routeKeys.all }),
  });
}

export function useDeleteRoute() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: routesApi.delete,
    onSuccess: () => qc.invalidateQueries({ queryKey: routeKeys.all }),
  });
}
