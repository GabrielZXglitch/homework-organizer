import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Stack, Bell, Camera } from '@phosphor-icons/react'
import { useLang } from '../contexts/LangContext'

const slides = [
  {
    icon: Stack,
    useLogo: true,
    colorClass: 'text-primary',
    bgClass: 'bg-primary/10',
    titleKey: 'slide1Title',
    descKey: 'slide1Desc',
    blob1: '#2563EB',
    blob2: '#16A34A',
  },
  {
    icon: Bell,
    colorClass: 'text-warning',
    bgClass: 'bg-warning/10',
    titleKey: 'slide2Title',
    descKey: 'slide2Desc',
    blob1: '#D97706',
    blob2: '#2563EB',
  },
  {
    icon: Camera,
    colorClass: 'text-success',
    bgClass: 'bg-success/10',
    titleKey: 'slide3Title',
    descKey: 'slide3Desc',
    blob1: '#16A34A',
    blob2: '#D97706',
  },
]

export default function Onboarding() {
  const [current, setCurrent] = useState(0)
  const navigate = useNavigate()
  const { t } = useLang()

  const slide = slides[current]
  const Icon = slide.icon
  const isLast = current === slides.length - 1

  function next() {
    if (isLast) {
      localStorage.setItem('onboarded', '1')
      navigate('/login')
    } else {
      setCurrent(c => c + 1)
    }
  }

  return (
    <div className="relative min-h-dvh flex flex-col items-center justify-between overflow-hidden bg-slate-50 dark:bg-[#030712] px-6 py-10">
      {/* Animated blobs */}
      <div className="blob blob-1" style={{ background: slide.blob1 }} />
      <div className="blob blob-2" style={{ background: slide.blob2 }} />
      <div className="blob blob-3" style={{ background: '#DC2626' }} />

      {/* Content */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center gap-8 w-full max-w-sm">
        {/* Icon / Logo */}
        {slide.useLogo ? (
          <img
            src="/icons/logo.png"
            alt="Homework Organizer"
            className="w-16 h-16 rounded-2xl object-cover animate-zoom-in"
          />
        ) : (
          <div className={`w-32 h-32 rounded-[2.5rem] ${slide.bgClass} flex items-center justify-center glass animate-zoom-in`}>
            <Icon size={64} weight="duotone" className={slide.colorClass} />
          </div>
        )}

        {/* Text */}
        <div className="text-center space-y-3 animate-fade-in">
          <h1 className="text-4xl font-black tracking-tighter leading-none text-slate-900 dark:text-white">
            {t[slide.titleKey]}
          </h1>
          <p className="text-base font-medium leading-relaxed text-slate-600 dark:text-slate-400">
            {t[slide.descKey]}
          </p>
        </div>

        {/* Slide indicators */}
        <div className="flex gap-2 items-center">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === current
                  ? 'w-12 bg-primary'
                  : 'w-2 bg-slate-300 dark:bg-slate-700'
              }`}
              aria-label={`Slide ${i + 1}`}
            />
          ))}
        </div>
      </div>

      {/* CTA button */}
      <div className="relative z-10 w-full max-w-sm mx-auto">
        <button
          onClick={next}
          className="shine-container w-full py-4 rounded-2xl bg-primary/90 text-white font-bold tracking-tight shadow-lg shadow-primary/20 active:scale-95 transition-transform backdrop-blur-md"
        >
          {isLast ? t.start : t.next}
        </button>
      </div>
    </div>
  )
}
