import { useQueryClient, useQuery, useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import apiClient from '../api/client'

// ── Query keys ──────────────────────────────────────────────────────────────
export const authKeys = {
  currentUser: ['auth', 'me'],
}

// ── Fetch current authenticated user ────────────────────────────────────────
export function useCurrentUser() {
  const token = localStorage.getItem('token')

  return useQuery({
    queryKey: authKeys.currentUser,
    queryFn: async () => {
      const { data } = await apiClient.get('/auth/me')
      return data
    },
    // Only run when a token exists
    enabled: Boolean(token),
    retry: false,
  })
}

// ── Login mutation ───────────────────────────────────────────────────────────
export function useLogin() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  return useMutation({
    mutationFn: async ({ email, password }) => {
      // FastAPI OAuth2 expects form-encoded body for /auth/login
      const formData = new URLSearchParams()
      formData.append('username', email)
      formData.append('password', password)

      const { data } = await apiClient.post('/auth/login', formData, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      })
      return data
    },
    onSuccess: (data) => {
      localStorage.setItem('token', data.access_token)
      queryClient.invalidateQueries({ queryKey: authKeys.currentUser })
      toast.success('Welcome back!')
      navigate('/app')
    },
    onError: (error) => {
      const message =
        error.response?.data?.detail || 'Login failed. Please check your credentials.'
      toast.error(message)
    },
  })
}

// ── Register mutation ────────────────────────────────────────────────────────
export function useRegister() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  return useMutation({
    mutationFn: async ({ email, password }) => {
      const { data } = await apiClient.post('/auth/register', { email, password })
      return data
    },
    onSuccess: (data) => {
      localStorage.setItem('token', data.access_token)
      queryClient.invalidateQueries({ queryKey: authKeys.currentUser })
      toast.success('Account created! You have 3 free optimizations.')
      navigate('/app')
    },
    onError: (error) => {
      const message =
        error.response?.data?.detail || 'Registration failed. Please try again.'
      toast.error(message)
    },
  })
}

// ── Logout helper ────────────────────────────────────────────────────────────
export function useLogout() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  return () => {
    localStorage.removeItem('token')
    queryClient.clear()
    toast.success('Logged out successfully.')
    navigate('/')
  }
}

// ── isAuthenticated convenience boolean ─────────────────────────────────────
export function useIsAuthenticated() {
  return Boolean(localStorage.getItem('token'))
}
