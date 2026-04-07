import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import apiClient from '../api/client'

// ── Query keys ──────────────────────────────────────────────────────────────
export const optimizeKeys = {
  history: ['optimize', 'history'],
  detail: (id) => ['optimize', id],
}

// ── Upload resume as file (multipart) ───────────────────────────────────────
export function useUploadResume() {
  return useMutation({
    mutationFn: async (file) => {
      const formData = new FormData()
      formData.append('file', file)
      // Do NOT set Content-Type manually — axios sets it with the correct multipart boundary
      const { data } = await apiClient.post('/resume/upload', formData)
      return data
    },
    onError: (error) => {
      const message = error.response?.data?.detail || 'Failed to upload resume.'
      toast.error(message)
    },
  })
}

// ── Submit resume as plain text ──────────────────────────────────────────────
export function useTextResume() {
  return useMutation({
    mutationFn: async (resumeText) => {
      const { data } = await apiClient.post('/resume/text', { raw_text: resumeText })
      return data
    },
    onError: (error) => {
      const message = error.response?.data?.detail || 'Failed to submit resume text.'
      toast.error(message)
    },
  })
}

// ── Run optimization ─────────────────────────────────────────────────────────
export function useOptimize() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ resumeId, jobDescription }) => {
      const { data } = await apiClient.post('/optimize', {
        resume_id: resumeId ?? undefined,
        job_text: jobDescription ?? undefined,
      })
      return data
    },
    onSuccess: () => {
      // Refresh history so new entry appears in dashboard
      queryClient.invalidateQueries({ queryKey: optimizeKeys.history })
    },
    onError: (error) => {
      const message =
        error.response?.data?.detail || 'Optimization failed. Please try again.'
      toast.error(message)
    },
  })
}

// ── Fetch a single optimization result ──────────────────────────────────────
export function useOptimization(id) {
  return useQuery({
    queryKey: optimizeKeys.detail(id),
    queryFn: async () => {
      const { data } = await apiClient.get(`/optimize/${id}`)
      return data
    },
    enabled: Boolean(id),
    staleTime: 60_000,
  })
}

// ── Fetch optimization history for current user ──────────────────────────────
export function useOptimizationHistory() {
  return useQuery({
    queryKey: optimizeKeys.history,
    queryFn: async () => {
      const { data } = await apiClient.get('/optimize/history')
      return data?.items ?? data
    },
    staleTime: 30_000,
  })
}
