import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { CheckCircle } from '@phosphor-icons/react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'
import { useLang } from '../contexts/LangContext'
import BottomNav from '../components/BottomNav'
import PhotoModal from '../components/PhotoModal'

function Skeleton() {
  return (
    <div className="aspect-square rounded-3xl bg-slate-200 dark:bg-slate-800 animate-pulse-slow" />
  )
}

export default function Historico() {
  const { user } = useAuth()
  const { t, lang } = useLang()
  const [deveres, setDeveres] = useState([])
  const [loading, setLoading] = useState(true)
  const [signedUrls, setSignedUrls] = useState({})
  const [selectedPhoto, setSelectedPhoto] = useState(null)

  useEffect(() => {
    if (!user) return
    supabase
      .from('deveres')
      .select('*')
      .eq('user_id', user.id)
      .eq('concluido', true)
      .order('concluido_em', { ascending: false })
      .then(({ data }) => {
        setDeveres(data || [])
        setLoading(false)
        // Fetch signed URLs for deveres with photos
        const withPhotos = (data || []).filter(d => d.foto_prova_path)
        if (withPhotos.length === 0) return
        Promise.all(
          withPhotos.map(d =>
            supabase.storage
              .from('provas-deveres')
              .createSignedUrl(d.foto_prova_path, 3600)
              .then(({ data: urlData }) => [d.id, urlData?.signedUrl])
          )
        ).then(entries => {
          setSignedUrls(Object.fromEntries(entries.filter(([, u]) => u)))
        })
      })
  }, [user])

  const locale = lang === 'pt' ? ptBR : undefined

  return (
    <div className="relative min-h-dvh bg-slate-50 dark:bg-[#030712] overflow-hidden">
      <div className="blob blob-1" style={{ opacity: 0.2 }} />
      <div className="blob blob-2" style={{ opacity: 0.2 }} />

      <div className="relative z-10 flex flex-col min-h-dvh pb-36">
        {/* Header */}
        <div className="px-6 pt-12 pb-6">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">{t.completedOn}</p>
          <h1 className="text-3xl font-black tracking-tighter text-slate-900 dark:text-white leading-none">
            {t.history}
          </h1>
        </div>

        {/* Grid */}
        <div className="px-6">
          {loading ? (
            <div className="grid grid-cols-2 gap-4">
              {[...Array(4)].map((_, i) => <Skeleton key={i} />)}
            </div>
          ) : deveres.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-20">
              <p className="text-5xl mb-4">📚</p>
              <p className="text-xl font-black text-slate-900 dark:text-white tracking-tight">{t.emptyHistory}</p>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">{t.emptyHistoryDesc}</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              {deveres.map(dever => {
                const photoUrl = signedUrls[dever.id]
                const date = dever.concluido_em ? new Date(dever.concluido_em) : null

                return (
                  <div
                    key={dever.id}
                    className="shine-container group aspect-square rounded-3xl overflow-hidden relative glass cursor-pointer"
                    onClick={() => photoUrl && setSelectedPhoto(photoUrl)}
                  >
                    {photoUrl ? (
                      <>
                        <img
                          src={photoUrl}
                          alt={dever.titulo}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                      </>
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-success/10">
                        <CheckCircle size={48} weight="duotone" className="text-success" />
                      </div>
                    )}

                    {/* Info overlay */}
                    <div className="absolute bottom-0 left-0 right-0 p-3">
                      <p className="text-white text-xs font-extrabold tracking-tight leading-tight truncate drop-shadow">
                        {dever.titulo}
                      </p>
                      {dever.materia && (
                        <p className="text-white/70 text-[10px] font-bold uppercase tracking-wider truncate">
                          {dever.materia}
                        </p>
                      )}
                      {date && (
                        <p className="text-white/60 text-[10px] font-medium mt-0.5">
                          {format(date, "dd/MM", { locale })}
                        </p>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      <BottomNav onFabPress={() => {}} />

      {selectedPhoto && (
        <PhotoModal src={selectedPhoto} onClose={() => setSelectedPhoto(null)} />
      )}
    </div>
  )
}
