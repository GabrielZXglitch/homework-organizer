import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../contexts/AuthContext'

export function useDeveres() {
  const { user } = useAuth()
  const [deveres, setDeveres] = useState([])
  const [loading, setLoading] = useState(true)

  const listar = useCallback(async () => {
    if (!user) return
    const { data, error } = await supabase
      .from('deveres')
      .select('*')
      .eq('user_id', user.id)
      .eq('concluido', false)
      .order('prazo', { ascending: true })
    if (!error) setDeveres(data || [])
    setLoading(false)
  }, [user])

  useEffect(() => {
    listar()
    if (!user) return

    const channel = supabase
      .channel('deveres-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'deveres', filter: `user_id=eq.${user.id}` }, () => {
        listar()
      })
      .subscribe()

    return () => supabase.removeChannel(channel)
  }, [user, listar])

  async function criar(dever) {
    const { data, error } = await supabase
      .from('deveres')
      .insert({ ...dever, user_id: user.id })
      .select()
      .single()
    if (error) throw error
    return data
  }

  async function editar(id, updates) {
    const { error } = await supabase
      .from('deveres')
      .update(updates)
      .eq('id', id)
      .eq('user_id', user.id)
    if (error) throw error
  }

  async function deletar(id) {
    const { error } = await supabase
      .from('deveres')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)
    if (error) throw error
  }

  async function concluir(id, foto_prova_path = null) {
    const { error } = await supabase
      .from('deveres')
      .update({ concluido: true, concluido_em: new Date().toISOString(), foto_prova_path })
      .eq('id', id)
      .eq('user_id', user.id)
    if (error) throw error
  }

  return { deveres, loading, criar, editar, deletar, concluir, refresh: listar }
}
