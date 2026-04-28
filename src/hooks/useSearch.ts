import { useQuery } from '@tanstack/react-query';
import { searchApi } from '../api/search';

export function useSearch(q: string) {
  return useQuery({
    queryKey: ['search', q],
    queryFn: () => searchApi.global(q),
    enabled: q.trim().length >= 2,
    staleTime: 10_000,
  });
}
