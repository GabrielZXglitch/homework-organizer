// Service Worker for Homework Organizer PWA
// Workbox injection point (filled by vite-plugin-pwa build)
self.__WB_MANIFEST;

self.addEventListener('push', (event) => {
  const data = event.data ? event.data.json() : {}
  event.waitUntil(
    self.registration.showNotification(data.title || 'Homework Organizer', {
      body: data.body || 'Você tem um dever próximo do prazo!',
      icon: '/icons/icon-192.png',
      badge: '/icons/icon-192.png',
      data: { url: data.url || '/' },
    })
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  event.waitUntil(clients.openWindow(event.notification.data?.url || '/'))
})
