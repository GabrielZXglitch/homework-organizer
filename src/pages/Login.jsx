import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Envelope, Lock, GoogleLogo } from '@phosphor-icons/react'
import { useAuth } from '../contexts/AuthContext'
import { useLang } from '../contexts/LangContext'

function GlassInput({ label, icon: Icon, type = 'text', value, onChange, placeholder }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[10px] font-black uppercase tracking-widest text-slate-500/80 dark:text-slate-400/80 px-1">
        {label}
      </label>
      <div className="relative">
        {Icon && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
            <Icon size={18} />
          </div>
        )}
        <input
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          className={`w-full ${Icon ? 'pl-11' : 'pl-5'} pr-5 py-4 rounded-2xl glass text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:bg-white/50 dark:focus:bg-white/10 transition-colors text-base`}
        />
      </div>
    </div>
  )
}

export default function Login() {
  const [isSignup, setIsSignup] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { signIn, signUp, signInWithGoogle } = useAuth()
  const navigate = useNavigate()
  const { t } = useLang()

  async function handleSubmit(e) {
    e.preventDefault()
    if (!email || !password) { setError(t.errorRequired); return }
    setLoading(true)
    setError('')
    try {
      if (isSignup) {
        await signUp(email, password)
      } else {
        await signIn(email, password)
      }
      navigate('/')
    } catch (err) {
      setError(isSignup ? t.errorSignup : t.errorLogin)
    } finally {
      setLoading(false)
    }
  }

  async function handleGoogle() {
    setLoading(true)
    setError('')
    try {
      await signInWithGoogle()
    } catch {
      setError(t.errorGeneric)
      setLoading(false)
    }
  }

  return (
    <div className="relative min-h-dvh flex flex-col items-center justify-center overflow-hidden bg-slate-50 dark:bg-[#030712] px-6 py-10">
      {/* Blobs */}
      <div className="blob blob-1" />
      <div className="blob blob-2" />
      <div className="blob blob-3" />

      {/* Card */}
      <div className="relative z-10 w-full max-w-sm glass rounded-[2.5rem] p-8 animate-zoom-in">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-4">
            <span className="text-2xl font-black text-primary">H</span>
          </div>
          <h1 className="text-3xl font-black tracking-tighter text-slate-900 dark:text-white leading-none">
            {t.welcome}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium">
            Homework Organizer
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <GlassInput
            label={t.email}
            icon={Envelope}
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="você@email.com"
          />
          <GlassInput
            label={t.password}
            icon={Lock}
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="••••••••"
          />

          {error && (
            <p className="text-danger text-sm font-medium text-center px-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="shine-container mt-2 w-full py-4 rounded-2xl bg-primary/90 text-white font-bold tracking-tight shadow-lg shadow-primary/20 active:scale-95 transition-transform backdrop-blur-md disabled:opacity-50"
          >
            {loading ? '...' : (isSignup ? t.signup : t.login)}
          </button>
        </form>

        {/* Divider */}
        <div className="flex items-center gap-3 my-5">
          <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
          <span className="text-xs font-black tracking-widest text-slate-400">{t.orDivider}</span>
          <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
        </div>

        {/* Google */}
        <button
          onClick={handleGoogle}
          disabled={loading}
          className="shine-container w-full py-4 rounded-2xl glass flex items-center justify-center gap-3 font-bold text-slate-900 dark:text-white active:scale-95 transition-transform disabled:opacity-50"
        >
          <GoogleLogo size={20} weight="bold" />
          {t.googleAuth}
        </button>

        {/* Toggle */}
        <p className="text-center text-sm text-slate-500 dark:text-slate-400 mt-6 font-medium">
          {isSignup ? t.hasAccount : t.noAccount}{' '}
          <button
            onClick={() => { setIsSignup(s => !s); setError('') }}
            className="text-primary font-bold"
          >
            {isSignup ? t.loginHere : t.createHere}
          </button>
        </p>
      </div>
    </div>
  )
}
