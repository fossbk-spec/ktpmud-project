import { supabase } from './supabase'

export const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
export const standalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone
export const pushSupported = () => window.isSecureContext && 'serviceWorker' in navigator &&
  'PushManager' in window && 'Notification' in window && (!ios || standalone())

let promptEvent
let installed = false
let worker
export const canPrompt = () => !!promptEvent
export const isInstalled = () => installed || standalone()
const refresh = () => window.dispatchEvent(new Event('install-change'))
export function startPwa() {
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault()
    promptEvent = event
    refresh()
  })
  window.addEventListener('appinstalled', () => {
    installed = true
    promptEvent = null
    refresh()
  })
  if ('serviceWorker' in navigator && window.isSecureContext) {
    worker = navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' })
      .then(() => navigator.serviceWorker.ready).catch(() => null)
    navigator.serviceWorker.addEventListener('message', e => {
      if (e.data?.type === 'inbox-refresh') window.dispatchEvent(new Event('inbox-refresh'))
    })
  }
}

export async function installApp() {
  const event = promptEvent
  if (!event) return false
  promptEvent = null
  await event.prompt()
  if ((await event.userChoice).outcome === 'accepted') installed = true
  refresh()
  return true
}

const ownerKey = 'nd-push-account'
export async function deviceSubscription() {
  if (!pushSupported()) return null
  const registration = await worker
  return registration?.pushManager.getSubscription()
}

export async function enablePush(uid) {
  if (await Notification.requestPermission() !== 'granted') throw Error('Chưa được cấp quyền. Hãy cho phép thông báo trong cài đặt của thiết bị.')
  const url = import.meta.env.VITE_SUPABASE_URL + '/functions/v1/send-notification'
  const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(10000) })
  const key = response.ok && (await response.json()).publicKey
  if (!key) throw Error('Máy chủ thông báo chưa sẵn sàng. Bạn vẫn có thể xem tin trong mục này.')
  const registration = await worker
  if (!registration) throw Error('Không đăng ký được ứng dụng. Bạn hãy tải lại trang.')
  let sub = await registration.pushManager.getSubscription()
  if (sub && localStorage.getItem(ownerKey) !== uid) {
    await sub.unsubscribe()
    sub = null
  }
  sub ??= await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key })
  const { endpoint, keys } = sub.toJSON()
  const { error } = await supabase.from('push_subscriptions').upsert({
    user_id: uid, endpoint, auth: keys.auth, p256dh: keys.p256dh,
  }, { onConflict: 'endpoint' })
  if (error) {
    await sub.unsubscribe()
    throw Error('Chưa lưu được thiết bị. Vui lòng kiểm tra cấu hình thông báo và thử lại.')
  }
  localStorage.setItem(ownerKey, uid)
}

export async function disablePush(uid) {
  const sub = await deviceSubscription()
  localStorage.removeItem(ownerKey)
  if (!sub) return
  const endpoint = sub.endpoint
  const removed = await sub.unsubscribe().catch(() => false)
  const { error } = await supabase.from('push_subscriptions').delete()
    .eq('user_id',uid).eq('endpoint',endpoint).abortSignal(AbortSignal.timeout(5000))
  if (!removed && error) throw Error('Chưa tắt được thông báo. Hãy tắt quyền trong cài đặt trình duyệt.')
}

// Server đã xóa mọi đăng ký của tài khoản. Chỉ dọn thiết bị nếu vẫn đúng chủ.
export async function forgetDeletedDevice(uid) {
  if (localStorage.getItem(ownerKey) !== uid) return
  localStorage.removeItem(ownerKey)
  // Không chờ serviceWorker.ready khi trình duyệt đã tắt hoặc gỡ worker.
  const registration = await navigator.serviceWorker?.getRegistration('/')
  const sub = await registration?.pushManager?.getSubscription()
  if (!localStorage.getItem(ownerKey)) await sub?.unsubscribe()
}

export async function checkDevice(uid) {
  const owner = localStorage.getItem(ownerKey)
  const sub = await deviceSubscription()
  if (owner && owner !== uid && sub) {
    await sub.unsubscribe()
    localStorage.removeItem(ownerKey)
    return false
  }
  return !!sub && owner === uid && Notification.permission === 'granted'
}
