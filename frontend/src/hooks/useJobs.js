import { useMutation } from '@tanstack/react-query'
import api from '../api/client'

export function useMatchJobs() {
  return useMutation({
    mutationFn: ({ file, towns }) => {
      const form = new FormData()
      form.append('file', file)
      form.append('towns', JSON.stringify(towns))
      return api.post('/jobs/match', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      }).then(r => r.data)
    },
  })
}
