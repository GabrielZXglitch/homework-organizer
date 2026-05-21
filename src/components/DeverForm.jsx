import { useState, useEffect } from 'react'
import { X } from '@phosphor-icons/react'
import { useLang } from '../contexts/LangContext'
import { format } from 'date-fns'

function GlassInput({ label, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[10px] font-black uppercase tracking-widest text-slate-500/80 dark:text-slate-400/80 px-1">
        {label}
      </label>
      {children}
    </div>
  )
}

const inputClass = 'w-full px-5 py-4 rounded-2xl glass text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:bg-white/50 dark:focus:bg-white/10 transition-colors text-base'

export default function DeverForm({ dever, onSave, onClose }) {
  const { t } = useLang()
  const [titulo, setTitulo] = useState('')
  const [materia, setMateria] = useState('')
  const [descricao, setDescricao] = useState('')
  const [prazo, setPrazo] = useState('')
  const [antecedencia, setAntecedencia] = useState('1')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (dever) {
      setTitulo(dever.titulo || '')
      setMateria(dever.materia || '')
      setDescricao(dever.descricao || '')
      // Format for datetime-local input
      const d = new Date(dever.prazo)
      setPrazo(format(d, "yyyy-MM-dd'T'HH:mm"))
      setAntecedencia(String(dever.antecedencia_dias || 1))
    } else {
      // Default: tomorrow at 23:59
      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 1)
      tomorrow.setHours(23, 59, 0, 0)
      setPrazo(format(tomorrow, "yyyy-MM-dd'T'HH:mm"))
    }
  }, [dever])

  async function handleSave() {
    if (!titulo.trim()) { setError(t.errorRequired); return }
    if (!prazo) { setError(t.errorRequired); return }
    setLoading(true)
    setError('')
    try {
      await onSave({
        titulo: titulo.trim(),
        materia: materia.trim() || null,
        descricao: descricao.trim() || null,
        prazo: new Date(prazo).toISOString(),
        antecedencia_dias: parseInt(antecedencia),
      })
      onClose()
    } catch {
      setError(t.errorGeneric)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" onClick={onClose}>
      {/* Backdrop */}
      <div className="absolute inset-0 backdrop-blur-md bg-black/40 animate-fade-in" />

      {/* Sheet */}
      <div
        className="relative z-10 w-full max-w-lg glass rounded-t-[2.5rem] p-6 pb-10 animate-slide-up"
        onClick={e => e.stopPropagation()}
      >
        {/* Handle + header */}
        <div className="flex items-center justify-between mb-6">
          <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600 absolute top-3 left-1/2 -translate-x-1/2" />
          <h2 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
            {dever ? t.edit : t.newAssignment}
          </h2>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-2xl glass flex items-center justify-center text-slate-500 active:scale-90 transition-transform"
          >
            <X size={18} weight="bold" />
          </button>
        </div>

        <div className="flex flex-col gap-4">
          <GlassInput label={t.title}>
            <input
              className={inputClass}
              value={titulo}
              onChange={e => setTitulo(e.target.value)}
              placeholder="Ex: Lista de exercícios"
              maxLength={100}
            />
          </GlassInput>

          <GlassInput label={t.subject}>
            <input
              className={inputClass}
              value={materia}
              onChange={e => setMateria(e.target.value)}
              placeholder="Ex: Matemática"
              maxLength={60}
            />
          </GlassInput>

          <GlassInput label={t.description}>
            <textarea
              className={`${inputClass} resize-none`}
              value={descricao}
              onChange={e => setDescricao(e.target.value)}
              placeholder="Detalhes opcionais..."
              rows={2}
              maxLength={300}
            />
          </GlassInput>

          <GlassInput label={t.deadline}>
            <input
              type="datetime-local"
              className={inputClass}
              value={prazo}
              onChange={e => setPrazo(e.target.value)}
            />
          </GlassInput>

          <GlassInput label={t.notifyBefore}>
            <select
              className={inputClass}
              value={antecedencia}
              onChange={e => setAntecedencia(e.target.value)}
            >
              <option value="1">{t.day1}</option>
              <option value="2">{t.days2}</option>
              <option value="3">{t.days3}</option>
              <option value="7">{t.days7}</option>
            </select>
          </GlassInput>

          {error && (
            <p className="text-danger text-sm font-medium text-center">{error}</p>
          )}

          <div className="flex gap-3 mt-2">
            <button
              onClick={onClose}
              className="flex-1 py-4 rounded-2xl glass text-slate-700 dark:text-slate-300 font-bold active:scale-95 transition-transform"
            >
              {t.cancel}
            </button>
            <button
              onClick={handleSave}
              disabled={loading}
              className="shine-container flex-1 py-4 rounded-2xl bg-primary/90 text-white font-bold shadow-lg shadow-primary/20 active:scale-95 transition-transform disabled:opacity-50 backdrop-blur-md"
            >
              {loading ? '...' : t.save}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
