import { useQuery } from '@tanstack/react-query'
import apiClient from '../api/client'

export const cvHistoryKeys = {
  list: ['cv', 'history'],
  detail: (id) => ['cv', 'history', id],
}

export function useCVPolishHistory() {
  return useQuery({
    queryKey: cvHistoryKeys.list,
    queryFn: async () => {
      const { data } = await apiClient.get('/cv/history')
      return data
    },
    staleTime: 30_000,
  })
}

export function useCVPolishDetail(id) {
  return useQuery({
    queryKey: cvHistoryKeys.detail(id),
    queryFn: async () => {
      const { data } = await apiClient.get(`/cv/history/${id}`)
      return data
    },
    enabled: Boolean(id),
    staleTime: 60_000,
  })
}
