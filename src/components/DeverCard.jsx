import { WarningCircle, ClockClockwise, CalendarBlank, CheckCircle, PencilSimple, Trash, CheckFat } from '@phosphor-icons/react'
import { format, isPast, isWithinInterval, addDays } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { useLang } from '../contexts/LangContext'

function getStatus(dever) {
  if (dever.concluido) return 'concluido'
  const prazo = new Date(dever.prazo)
  if (isPast(prazo)) return 'atrasado'
  if (isWithinInterval(prazo, { start: new Date(), end: addDays(new Date(), 1) })) return 'urgente'
  return 'normal'
}

const STATUS_CONFIG = {
  atrasado: {
    border: 'border-l-8 border-l-danger',
    bg: 'bg-danger/5',
    badgeBg: 'bg-danger/10 text-danger',
    icon: WarningCircle,
    iconColor: 'text-danger',
  },
  urgente: {
    border: 'border-l-8 border-l-warning',
    bg: 'bg-warning/5',
    badgeBg: 'bg-warning/10 text-warning',
    icon: ClockClockwise,
    iconColor: 'text-warning',
  },
  normal: {
    border: 'border-l-4 border-l-primary',
    bg: 'bg-white/40 dark:bg-black/20',
    badgeBg: null,
    icon: CalendarBlank,
    iconColor: 'text-primary',
  },
  concluido: {
    border: 'border-l-4 border-l-success',
    bg: 'bg-success/5 opacity-60',
    badgeBg: 'bg-success/10 text-success',
    icon: CheckCircle,
    iconColor: 'text-success',
  },
}

export default function DeverCard({ dever, onEdit, onDelete, onComplete }) {
  const { t, lang } = useLang()
  const status = getStatus(dever)
  const cfg = STATUS_CONFIG[status]
  const Icon = cfg.icon
  const prazo = new Date(dever.prazo)

  const badgeLabel = {
    atrasado: t.overdue,
    urgente: t.urgent,
    concluido: t.completed,
    normal: null,
  }[status]

  return (
    <div className={`shine-container glass rounded-3xl p-5 ${cfg.border} ${cfg.bg} transition-all duration-200`}>
      <div className="flex items-start gap-4">
        {/* Icon */}
        <div className={`flex-shrink-0 w-10 h-10 rounded-2xl bg-white/30 dark:bg-white/5 flex items-center justify-center ${cfg.iconColor}`}>
          <Icon size={22} weight="duotone" />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1">
            <h3 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight truncate">
              {dever.titulo}
            </h3>
            {badgeLabel && (
              <span className={`flex-shrink-0 text-[9px] font-black tracking-[0.2em] px-2 py-1 rounded-full ${cfg.badgeBg}`}>
                {badgeLabel}
              </span>
            )}
          </div>

          {dever.materia && (
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">
              {dever.materia}
            </p>
          )}

          {dever.descricao && (
            <p className="text-sm font-medium text-slate-600 dark:text-slate-300 leading-relaxed mb-2 line-clamp-2">
              {dever.descricao}
            </p>
          )}

          <p className="text-xs font-bold text-slate-400 dark:text-slate-500">
            {format(prazo, "dd 'de' MMM, HH:mm", { locale: ptBR })}
          </p>
        </div>
      </div>

      {/* Actions */}
      {status !== 'concluido' && (
        <div className="flex gap-2 mt-4 pt-4 border-t border-white/20 dark:border-white/5">
          <button
            onClick={() => onComplete(dever)}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-2xl bg-success/10 text-success font-bold text-sm active:scale-95 transition-transform"
          >
            <CheckFat size={16} weight="fill" />
            {t.complete}
          </button>
          <button
            onClick={() => onEdit(dever)}
            className="w-10 h-10 flex items-center justify-center rounded-2xl glass text-slate-600 dark:text-slate-300 active:scale-95 transition-transform"
          >
            <PencilSimple size={18} weight="bold" />
          </button>
          <button
            onClick={() => onDelete(dever.id)}
            className="w-10 h-10 flex items-center justify-center rounded-2xl bg-danger/10 text-danger active:scale-95 transition-transform"
          >
            <Trash size={18} weight="bold" />
          </button>
        </div>
      )}
    </div>
  )
}
