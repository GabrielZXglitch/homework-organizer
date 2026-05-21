import { useState } from 'react'
import { SignOut, User } from '@phosphor-icons/react'
import { useAuth } from '../contexts/AuthContext'
import { useLang } from '../contexts/LangContext'
import { useDeveres } from '../hooks/useDeveres'
import DeverCard from '../components/DeverCard'
import DeverForm from '../components/DeverForm'
import BottomNav from '../components/BottomNav'
import { useToast } from '../components/Toast'

function Skeleton() {
  return (
    <div className="glass rounded-3xl p-5 border-l-4 border-l-primary animate-pulse-slow">
      <div className="flex gap-4">
        <div className="w-10 h-10 rounded-2xl bg-slate-200 dark:bg-slate-700" />
        <div className="flex-1 space-y-2">
          <div className="h-5 bg-slate-200 dark:bg-slate-700 rounded-xl w-3/4" />
          <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded-xl w-1/3" />
          <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded-xl w-1/2" />
        </div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { user, signOut } = useAuth()
  const { t } = useLang()
  const { deveres, loading, criar, editar, deletar, concluir } = useDeveres()
  const { show: showToast } = useToast()
  const [formOpen, setFormOpen] = useState(false)
  const [editingDever, setEditingDever] = useState(null)
  const [completingDever, setCompletingDever] = useState(null)

  // Dynamically import CompletionModal to avoid circular deps
  const [CompletionModal, setCompletionModal] = useState(null)

  async function handleSave(data) {
    if (editingDever) {
      await editar(editingDever.id, data)
      showToast(t.toastUpdated, 'success')
    } else {
      await criar(data)
      showToast(t.toastCreated, 'success')
    }
    setEditingDever(null)
    setFormOpen(false)
  }

  async function handleDelete(id) {
    await deletar(id)
    showToast(t.toastDeleted, 'info')
  }

  function handleEdit(dever) {
    setEditingDever(dever)
    setFormOpen(true)
  }

  function handleComplete(dever) {
    setCompletingDever(dever)
  }

  async function handleConfirmComplete(dever, fotoPath) {
    await concluir(dever.id, fotoPath)
    setCompletingDever(null)
    showToast(t.toastCompleted, 'success')
  }

  const initials = user?.email?.slice(0, 2).toUpperCase() || 'HW'

  return (
    <div className="relative min-h-dvh bg-slate-50 dark:bg-[#030712] overflow-hidden">
      {/* Blobs */}
      <div className="blob blob-1" />
      <div className="blob blob-2" />

      {/* Scroll container */}
      <div className="relative z-10 flex flex-col min-h-dvh pb-36">
        {/* Header */}
        <div className="px-6 pt-12 pb-6 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">{t.pending}</p>
            <h1 className="text-3xl font-black tracking-tighter text-slate-900 dark:text-white leading-none">
              {t.appName}
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <div className="glass rounded-full px-3 py-2 flex items-center gap-2 shadow">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
                <span className="text-xs font-black text-primary">{initials}</span>
              </div>
            </div>
          </div>
        </div>

        {/* List */}
        <div className="px-6 flex flex-col gap-4 flex-1">
          {loading ? (
            <>
              <Skeleton />
              <Skeleton />
              <Skeleton />
            </>
          ) : deveres.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-20">
              <p className="text-5xl mb-4">🎉</p>
              <p className="text-xl font-black text-slate-900 dark:text-white tracking-tight">{t.emptyPending}</p>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">{t.emptyPendingDesc}</p>
            </div>
          ) : (
            deveres.map(dever => (
              <DeverCard
                key={dever.id}
                dever={dever}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onComplete={handleComplete}
              />
            ))
          )}
        </div>
      </div>

      {/* Bottom nav */}
      <BottomNav onFabPress={() => { setEditingDever(null); setFormOpen(true) }} />

      {/* Form modal */}
      {formOpen && (
        <DeverForm
          dever={editingDever}
          onSave={handleSave}
          onClose={() => { setFormOpen(false); setEditingDever(null) }}
        />
      )}

      {/* Completion modal */}
      {completingDever && (
        <CompletionModalLazy
          dever={completingDever}
          onConfirm={handleConfirmComplete}
          onClose={() => setCompletingDever(null)}
        />
      )}
    </div>
  )
}

// Lazy inline — Phase 4 will replace with real component
function CompletionModalLazy({ dever, onConfirm, onClose }) {
  const { t } = useLang()
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4" onClick={onClose}>
      <div className="absolute inset-0 backdrop-blur-md bg-black/40" />
      <div
        className="relative z-10 glass w-full max-w-sm rounded-[2.5rem] p-8 animate-zoom-in"
        onClick={e => e.stopPropagation()}
      >
        <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white mb-4">{t.completeTitle}</h2>
        <p className="text-slate-600 dark:text-slate-300 mb-6 font-medium">{dever.titulo}</p>
        <div className="flex gap-3">
          <button onClick={onClose} className="flex-1 py-4 rounded-2xl glass font-bold text-slate-700 dark:text-slate-300">{t.cancel}</button>
          <button
            onClick={() => onConfirm(dever, null)}
            className="shine-container flex-1 py-4 rounded-2xl bg-success/90 text-white font-bold shadow-lg shadow-success/20 backdrop-blur-md"
          >
            {t.confirmComplete}
          </button>
        </div>
      </div>
    </div>
  )
}
