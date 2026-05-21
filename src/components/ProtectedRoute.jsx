import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function ProtectedRoute({ children }) {
  const { session } = useAuth()

  // Still loading session
  if (session === undefined) {
    return (
      <div className="flex items-center justify-center min-h-dvh bg-slate-50 dark:bg-[#030712]">
        <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
      </div>
    )
  }

  if (!session) {
    const onboarded = localStorage.getItem('onboarded')
    return <Navigate to={onboarded ? '/login' : '/onboarding'} replace />
  }

  return children
}
