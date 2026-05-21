import { X } from '@phosphor-icons/react'

export default function PhotoModal({ src, onClose }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 animate-fade-in"
      onClick={onClose}
    >
      <button
        onClick={onClose}
        className="absolute top-6 right-6 w-10 h-10 rounded-2xl glass flex items-center justify-center text-white z-10"
      >
        <X size={20} weight="bold" />
      </button>
      <img
        src={src}
        alt="Prova de conclusão"
        className="max-w-full max-h-full object-contain rounded-3xl"
        onClick={e => e.stopPropagation()}
      />
    </div>
  )
}
