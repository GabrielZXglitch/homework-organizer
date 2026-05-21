// Edge Function: notificar-deveres
// Cron: every hour — sends push notifications for upcoming homework deadlines
// Set VAPID_PRIVATE_KEY and VAPID_SUBJECT secrets in Supabase Dashboard > Settings > Edge Functions

import { createClient } from 'npm:@supabase/supabase-js@2'
import webpush from 'npm:web-push@3'

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!
const SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
const VAPID_PUBLIC = Deno.env.get('VAPID_PUBLIC_KEY') ?? ''
const VAPID_PRIVATE = Deno.env.get('VAPID_PRIVATE_KEY') ?? ''
const VAPID_SUBJECT = Deno.env.get('VAPID_SUBJECT') ?? 'mailto:admin@homeworkorganizer.app'

webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC, VAPID_PRIVATE)

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY)

Deno.serve(async (_req) => {
  try {
    // Find deveres that should be notified
    const { data: deveres, error } = await supabase
      .from('deveres')
      .select('id, user_id, titulo, materia, prazo, antecedencia_dias')
      .eq('concluido', false)
      .eq('notificado', false)
      .lte('prazo', new Date(Date.now() + 8 * 24 * 60 * 60 * 1000).toISOString()) // within 8 days

    if (error) return new Response(JSON.stringify({ error: error.message }), { status: 500 })
    if (!deveres || deveres.length === 0) return new Response('No deveres to notify', { status: 200 })

    const now = new Date()
    const notified: string[] = []

    for (const dever of deveres) {
      const prazo = new Date(dever.prazo)
      const threshold = new Date(prazo.getTime() - dever.antecedencia_dias * 24 * 60 * 60 * 1000)

      if (now < threshold) continue // Not time to notify yet

      // Get user's push subscription
      const { data: sub } = await supabase
        .from('push_subscriptions')
        .select('endpoint, keys')
        .eq('user_id', dever.user_id)
        .single()

      if (!sub) continue

      const payload = JSON.stringify({
        title: `📚 Dever próximo do prazo!`,
        body: `${dever.titulo}${dever.materia ? ` — ${dever.materia}` : ''} vence em ${prazo.toLocaleDateString('pt-BR')}`,
        url: '/',
      })

      try {
        await webpush.sendNotification(
          { endpoint: sub.endpoint, keys: sub.keys as any },
          payload
        )
        notified.push(dever.id)
      } catch (_e) {
        // Subscription may be expired — remove it
        await supabase.from('push_subscriptions').delete().eq('user_id', dever.user_id)
      }
    }

    // Mark notified
    if (notified.length > 0) {
      await supabase.from('deveres').update({ notificado: true }).in('id', notified)
    }

    return new Response(JSON.stringify({ notified: notified.length }), {
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), { status: 500 })
  }
})
