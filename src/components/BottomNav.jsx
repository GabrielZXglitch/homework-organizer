import { useNavigate, useLocation } from 'react-router-dom'
import { House, Image, GearSix, Plus } from '@phosphor-icons/react'

const NAV_ITEMS = [
  { path: '/', icon: House, label: 'Home' },
  { path: null, icon: Plus, label: 'Add', isFab: true },
  { path: '/historico', icon: Image, label: 'History' },
  { path: '/configuracoes', icon: GearSix, label: 'Settings' },
]

export default function BottomNav({ onFabPress }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()

  return (
    <div className="fixed bottom-8 left-6 right-6 z-40">
      <div className="relative glass rounded-3xl h-20 shadow-2xl flex items-center justify-around px-2">
        {NAV_ITEMS.map(({ path, icon: Icon, label, isFab }) => {
          if (isFab) {
            return (
              <div key="fab" className="relative flex items-center justify-center" style={{ marginTop: '-40px' }}>
                <button
                  onClick={onFabPress}
                  className="w-16 h-16 rounded-full bg-primary text-white shadow-xl shadow-primary/40 flex items-center justify-center active:scale-90 transition-transform"
                >
                  <Plus size={28} weight="bold" />
                </button>
              </div>
            )
          }

          const active = pathname === path || (path !== '/' && pathname.startsWith(path))
          return (
            <button
              key={path}
              onClick={() => navigate(path)}
              className={`w-12 h-12 rounded-2xl flex flex-col items-center justify-center gap-0.5 transition-colors ${
                active
                  ? 'bg-primary/10 text-primary'
                  : 'text-slate-400 dark:text-slate-500'
              }`}
            >
              <Icon size={24} weight={active ? 'fill' : 'regular'} />
            </button>
          )
        })}
      </div>
    </div>
  )
}
