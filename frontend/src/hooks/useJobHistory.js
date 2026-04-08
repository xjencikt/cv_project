import { useQuery } from '@tanstack/react-query'
import api from '../api/client'

export function useJobHistory() {
  return useQuery({
    queryKey: ['job-history'],
    queryFn: async () => {
      const { data } = await api.get('/jobs/history')
      return data
    },
  })
}

export function useJobHistoryDetail(id) {
  return useQuery({
    queryKey: ['job-history', id],
    queryFn: async () => {
      const { data } = await api.get(`/jobs/history/${id}`)
      return data
    },
    enabled: !!id,
  })
}
