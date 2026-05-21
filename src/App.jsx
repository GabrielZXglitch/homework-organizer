import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { LangProvider } from './contexts/LangContext'
import { ThemeProvider } from './contexts/ThemeContext'
import ProtectedRoute from './components/ProtectedRoute'
import Onboarding from './pages/Onboarding'
import Login from './pages/Login'

// Phase 3+ pages (stubs until implemented)
const Dashboard = () => <div className="flex items-center justify-center min-h-dvh bg-slate-50 dark:bg-[#030712] text-slate-900 dark:text-white font-bold text-2xl">Dashboard</div>
const Historico = () => <div className="flex items-center justify-center min-h-dvh bg-slate-50 dark:bg-[#030712] text-slate-900 dark:text-white font-bold text-2xl">Histórico</div>
const Configuracoes = () => <div className="flex items-center justify-center min-h-dvh bg-slate-50 dark:bg-[#030712] text-slate-900 dark:text-white font-bold text-2xl">Configurações</div>

export default function App() {
  return (
    <ThemeProvider>
      <LangProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/onboarding" element={<Onboarding />} />
              <Route path="/login" element={<Login />} />
              <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
              <Route path="/historico" element={<ProtectedRoute><Historico /></ProtectedRoute>} />
              <Route path="/configuracoes" element={<ProtectedRoute><Configuracoes /></ProtectedRoute>} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </LangProvider>
    </ThemeProvider>
  )
}
