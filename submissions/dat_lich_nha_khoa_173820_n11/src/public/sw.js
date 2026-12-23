// Chỉ xử lý Web Push. Không lưu cache trang cá nhân, API hoặc khung giờ.
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()))
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()))

self.addEventListener('push', event => {
  let data = {}
  try { data = event.data?.json() || {} } catch { /* dùng thông báo mặc định */ }
  const id = /^[a-f0-9-]{36}$/i.test(data.id) ? data.id : ''
  event.waitUntil(Promise.all([
    self.registration.showNotification('Nha khoa Ngọc Diệu', {
      body: data.title || 'Bạn có thông báo mới',
      icon: '/icons/clinic-192.png', data: { id }, tag: id || 'clinic', lang: 'vi',
    }),
    self.clients.matchAll({type:'window'}).then(list => {
      for (const client of list) client.postMessage({type:'inbox-refresh'})
    }),
  ]))
})
self.addEventListener('notificationclick', event => {
  const id = event.notification.data?.id
  event.notification.close()
  const url = new URL('/thanh-vien', self.location.origin)
  if (id) url.searchParams.set('notice',id)
  // Không chuyển trang đang điền biểu mẫu.
  event.waitUntil(self.clients.openWindow(url.href))
})
