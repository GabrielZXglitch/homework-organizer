import { useState } from 'react'
import { X, CheckFat } from '@phosphor-icons/react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { useLang } from '../contexts/LangContext'
import { useToast } from './Toast'
import FotoUpload from './FotoUpload'

export default function CompletionModal({ dever, onConfirm, onClose }) {
  const { user } = useAuth()
  const { t } = useLang()
  const { show: showToast } = useToast()
  const [file, setFile] = useState(null)
  const [loading, setLoading] = useState(false)

  async function handleConfirm() {
    setLoading(true)
    let fotoPath = null

    if (file) {
      const path = `${user.id}/${dever.id}.jpg`
      const { error } = await supabase.storage
        .from('provas-deveres')
        .upload(path, file, { upsert: true, contentType: 'image/jpeg' })
      if (error) {
        showToast(t.toastPhotoError, 'error')
        setLoading(false)
        return
      }
      fotoPath = path
    }

    await onConfirm(dever, fotoPath)
    setLoading(false)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4" onClick={onClose}>
      <div className="absolute inset-0 backdrop-blur-md bg-black/40 animate-fade-in" />
      <div
        className="relative z-10 glass w-full max-w-sm rounded-[2.5rem] p-8 animate-zoom-in"
        onClick={e => e.stopPropagation()}
      >
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 w-9 h-9 rounded-2xl glass flex items-center justify-center text-slate-500"
        >
          <X size={18} weight="bold" />
        </button>

        {/* Header */}
        <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white mb-1">
          {t.completeTitle}
        </h2>
        <p className="text-sm font-bold text-primary mb-1 truncate">{dever.titulo}</p>
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-6">
          {t.completeDesc}
        </p>

        {/* Photo upload */}
        <FotoUpload onFile={setFile} />

        {/* Actions */}
        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 py-4 rounded-2xl glass text-slate-700 dark:text-slate-300 font-bold active:scale-95 transition-transform"
          >
            {t.cancel}
          </button>
          <button
            onClick={handleConfirm}
            disabled={loading}
            className="shine-container flex-1 py-4 rounded-2xl bg-success/90 text-white font-bold shadow-lg shadow-success/20 backdrop-blur-md flex items-center justify-center gap-2 active:scale-95 transition-transform disabled:opacity-50"
          >
            {loading ? (
              <div className="w-5 h-5 rounded-full border-2 border-white border-t-transparent animate-spin" />
            ) : (
              <>
                <CheckFat size={18} weight="fill" />
                {t.confirmComplete}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
