import { useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../api/client'

export function usePolishCV() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (cvData) => api.post('/cv/polish', cvData).then(r => r.data),
    onSuccess: () => {
      // Refresh user credits
      queryClient.invalidateQueries({ queryKey: ['me'] })
    },
  })
}

export function useImportLinkedIn() {
  return useMutation({
    mutationFn: (file) => {
      const form = new FormData()
      form.append('file', file)
      return api.post('/cv/import-linkedin', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      }).then(r => r.data)
    },
  })
}
