import { useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../api/client'

export function usePolishCV() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (cvData) => api.post('/api/cv/polish', cvData).then(r => r.data),
    onSuccess: () => {
      // Refresh user credits
      queryClient.invalidateQueries({ queryKey: ['me'] })
    },
  })
}
