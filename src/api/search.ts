import { apiClient } from './client';
import type { SearchResult } from '../types';

export const searchApi = {
  global: (q: string) =>
    apiClient.get<SearchResult[]>('/search', { params: { q } }).then(r => r.data),
};
