import { createContext, useContext, useState, useCallback } from 'react'
import { CheckCircle, XCircle, Info } from '@phosphor-icons/react'

const ToastContext = createContext(null)

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const show = useCallback((message, type = 'info') => {
    const id = Date.now()
    setToasts(t => [...t, { id, message, type }])
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3000)
  }, [])

  return (
    <ToastContext.Provider value={{ show }}>
      {children}
      <div className="fixed bottom-28 left-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map(toast => (
          <ToastItem key={toast.id} {...toast} />
        ))}
      </div>
    </ToastContext.Provider>
  )
}

function ToastItem({ message, type }) {
  const icons = {
    success: <CheckCircle size={20} weight="fill" className="text-success" />,
    error: <XCircle size={20} weight="fill" className="text-danger" />,
    info: <Info size={20} weight="fill" className="text-primary" />,
  }

  return (
    <div className="glass rounded-2xl px-4 py-3 flex items-center gap-3 shadow-lg animate-slide-up pointer-events-auto">
      {icons[type]}
      <p className="text-sm font-bold text-slate-900 dark:text-white flex-1">{message}</p>
    </div>
  )
}

export function useToast() {
  return useContext(ToastContext)
}
