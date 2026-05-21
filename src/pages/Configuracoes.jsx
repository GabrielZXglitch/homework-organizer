import { useState } from 'react'
import { User, Bell, Moon, Globe, SignOut, Sun } from '@phosphor-icons/react'
import { useAuth } from '../contexts/AuthContext'
import { useLang } from '../contexts/LangContext'
import { useTheme } from '../contexts/ThemeContext'
import { useToast } from '../components/Toast'
import { subscribeToPush, unsubscribeFromPush, isPushSubscribed } from '../lib/push'
import BottomNav from '../components/BottomNav'

function Toggle({ enabled, onToggle }) {
  return (
    <button
      onClick={onToggle}
      className={`relative w-14 h-8 rounded-full transition-colors duration-200 flex-shrink-0 ${
        enabled ? 'bg-primary' : 'bg-slate-200 dark:bg-slate-800'
      }`}
    >
      <span
        className={`absolute top-1 w-6 h-6 bg-white rounded-full shadow transition-all duration-200 ${
          enabled ? 'left-7' : 'left-1'
        }`}
      />
    </button>
  )
}

function SettingRow({ icon: Icon, label, iconColor = 'text-primary', right }) {
  return (
    <div className="flex items-center gap-4 py-4 border-b border-white/10 dark:border-white/5 last:border-0">
      <div className={`w-10 h-10 rounded-2xl bg-white/30 dark:bg-white/5 flex items-center justify-center ${iconColor}`}>
        <Icon size={20} weight="duotone" />
      </div>
      <span className="flex-1 font-bold text-slate-900 dark:text-white text-base">{label}</span>
      {right}
    </div>
  )
}

export default function Configuracoes() {
  const { user, signOut } = useAuth()
  const { t, lang, setLang } = useLang()
  const { dark, toggle: toggleTheme } = useTheme()
  const { show: showToast } = useToast()
  const [notifEnabled, setNotifEnabled] = useState(isPushSubscribed)
  const [loggingOut, setLoggingOut] = useState(false)

  const initials = user?.email?.slice(0, 2).toUpperCase() || 'HW'
  const emailDisplay = user?.email || ''

  async function handleNotifToggle() {
    if (notifEnabled) {
      await unsubscribeFromPush(user.id)
      setNotifEnabled(false)
    } else {
      const sub = await subscribeToPush(user.id)
      setNotifEnabled(!!sub)
    }
  }

  async function handleLogout() {
    setLoggingOut(true)
    showToast(t.toastLogout, 'info')
    await signOut()
  }

  return (
    <div className="relative min-h-dvh bg-slate-50 dark:bg-[#030712] overflow-hidden">
      <div className="blob blob-1" style={{ opacity: 0.15 }} />
      <div className="blob blob-2" style={{ opacity: 0.15 }} />

      <div className="relative z-10 flex flex-col min-h-dvh pb-36">
        {/* Header */}
        <div className="px-6 pt-12 pb-6">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">App</p>
          <h1 className="text-3xl font-black tracking-tighter text-slate-900 dark:text-white leading-none">
            {t.settings}
          </h1>
        </div>

        <div className="px-6 flex flex-col gap-4">
          {/* Profile card */}
          <div className="glass rounded-3xl p-5 flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-primary/20 flex items-center justify-center flex-shrink-0">
              <span className="text-xl font-black text-primary">{initials}</span>
            </div>
            <div className="min-w-0">
              <p className="font-extrabold text-slate-900 dark:text-white tracking-tight">{t.profile}</p>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400 truncate">{emailDisplay}</p>
            </div>
          </div>

          {/* Settings card */}
          <div className="glass rounded-3xl px-5">
            <SettingRow
              icon={Bell}
              label={t.notifications}
              iconColor="text-warning"
              right={<Toggle enabled={notifEnabled} onToggle={handleNotifToggle} />}
            />
            <SettingRow
              icon={dark ? Moon : Sun}
              label={t.darkMode}
              iconColor="text-slate-500"
              right={<Toggle enabled={dark} onToggle={toggleTheme} />}
            />
            <SettingRow
              icon={Globe}
              label={t.language}
              iconColor="text-success"
              right={
                <div className="flex gap-2">
                  <button
                    onClick={() => setLang('pt')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-black tracking-wider transition-colors ${
                      lang === 'pt'
                        ? 'bg-primary text-white'
                        : 'glass text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    PT
                  </button>
                  <button
                    onClick={() => setLang('en')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-black tracking-wider transition-colors ${
                      lang === 'en'
                        ? 'bg-primary text-white'
                        : 'glass text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    EN
                  </button>
                </div>
              }
            />
          </div>

          {/* Logout */}
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="shine-container w-full py-4 rounded-2xl bg-danger/80 text-white font-bold tracking-tight shadow-lg shadow-danger/20 backdrop-blur-md flex items-center justify-center gap-3 active:scale-95 transition-transform disabled:opacity-50"
          >
            <SignOut size={20} weight="bold" />
            {t.logout}
          </button>
        </div>
      </div>

      <BottomNav onFabPress={() => {}} />
    </div>
  )
}
