import { useRef, useState } from 'react'
import imageCompression from 'browser-image-compression'
import { Camera, ArrowsCounterClockwise } from '@phosphor-icons/react'
import { useLang } from '../contexts/LangContext'

export default function FotoUpload({ onFile }) {
  const inputRef = useRef(null)
  const [preview, setPreview] = useState(null)
  const [loading, setLoading] = useState(false)
  const { t } = useLang()

  async function handleChange(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setLoading(true)
    try {
      const compressed = await imageCompression(file, {
        maxSizeMB: 0.3,
        maxWidthOrHeight: 1280,
        useWebWorker: true,
      })
      const url = URL.createObjectURL(compressed)
      setPreview(url)
      onFile(compressed)
    } catch {
      // fallback: use original
      const url = URL.createObjectURL(file)
      setPreview(url)
      onFile(file)
    } finally {
      setLoading(false)
    }
  }

  function retake() {
    setPreview(null)
    onFile(null)
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleChange}
      />

      {preview ? (
        <div className="relative aspect-[4/3] rounded-3xl overflow-hidden">
          <img src={preview} alt="preview" className="w-full h-full object-cover" />
          <button
            onClick={retake}
            className="absolute bottom-3 right-3 glass rounded-2xl px-3 py-2 flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white"
          >
            <ArrowsCounterClockwise size={16} weight="bold" />
            {t.retake}
          </button>
        </div>
      ) : (
        <button
          onClick={() => inputRef.current?.click()}
          disabled={loading}
          className="w-full aspect-[4/3] rounded-3xl glass border-dashed border-2 border-primary/40 flex flex-col items-center justify-center gap-3 text-primary active:scale-98 transition-transform"
        >
          {loading ? (
            <div className="w-8 h-8 rounded-full border-4 border-primary border-t-transparent animate-spin" />
          ) : (
            <>
              <Camera size={40} weight="duotone" />
              <span className="font-bold text-sm">{t.takePhoto}</span>
              <span className="text-xs text-slate-500 dark:text-slate-400">{t.photoOptional}</span>
            </>
          )}
        </button>
      )}
    </div>
  )
}
