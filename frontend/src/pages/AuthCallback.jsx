import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { authKeys } from '../hooks/useAuth'

export default function AuthCallback() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const handled = useRef(false)

  useEffect(() => {
    if (handled.current) return
    handled.current = true

    const params = new URLSearchParams(window.location.search)
    const token = params.get('token')

    if (token) {
      localStorage.setItem('token', token)
      queryClient.invalidateQueries({ queryKey: authKeys.currentUser })
      if (params.get('existing') === 'true') {
        toast('This email is already registered with a password. Signed in anyway.', {
          icon: '⚠️',
          style: { background: '#fff8e1', color: '#7a5c00', border: '1px solid #f0c040' },
        })
      } else {
        toast.success('Signed in with Google!')
      }
      navigate('/app', { replace: true })
    } else {
      const error = params.get('error')
      if (error === 'not_registered') {
        toast.error('No account found for this Google email. Please register first.')
      } else {
        toast.error('Google sign-in failed. Please try again.')
      }
      navigate('/login', { replace: true })
    }
  }, [navigate, queryClient])

  return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 size={32} className="animate-spin" style={{ color: '#8a7a50' }} />
    </div>
  )
}
