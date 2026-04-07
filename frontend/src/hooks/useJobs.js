import { useMutation } from '@tanstack/react-query'
import api from '../api/client'

export function useMatchJobs() {
  return useMutation({
    mutationFn: ({ cv_text, towns }) =>
      api.post('/jobs/match', { cv_text, towns }).then(r => r.data),
  })
}
