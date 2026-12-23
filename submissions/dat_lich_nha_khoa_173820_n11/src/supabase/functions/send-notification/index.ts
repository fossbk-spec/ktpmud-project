// Supabase Edge Function. Only a database hook knows PUSH_HOOK_TOKEN.
// Never trust a client to supply the recipient, message, URL or appointment.
import { createClient } from 'npm:@supabase/supabase-js@2'
import webpush from 'npm:web-push@3.6.7'

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, OPTIONS' }
const config = (name: string) => Deno.env.get(name) || ''
const reply = (status: number, data: object) => Response.json(data, { status })
const idPattern = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i

// Only send to HTTPS push services used by supported browsers. Don't follow redirects.
export function allowedEndpoint(endpoint: string) {
  try {
    const u = new URL(endpoint)
    return u.protocol === 'https:' && !u.username && !u.password && !u.port &&
      (['fcm.googleapis.com','updates.push.services.mozilla.com','push.services.mozilla.com','web.push.apple.com',
        'android.googleapis.com','wns.windows.com','push.apple.com'].includes(u.hostname)
        || u.hostname.endsWith('.notify.windows.com') || u.hostname.endsWith('.wns.windows.com')
        || u.hostname.endsWith('.push.apple.com'))
  } catch { return false }
}

const titles: Record<string,string> = {
  new: 'Có yêu cầu đặt lịch mới', changed: 'Có lịch hẹn vừa thay đổi',
  cancelled: 'Có lịch hẹn đã hủy', confirmed: 'Lịch hẹn đã được xác nhận',
  completed: 'Đã hoàn thành buổi khám', calls: 'Lịch khám hôm nay',
  reminder: 'Bạn có lịch hẹn hôm nay',
  reminder_15m: 'Sắp đến giờ khám. Vui lòng đến đúng giờ.',
}

// Chỉ đưa số lượng lên màn hình khóa, không chuyển tiếp nội dung tùy ý.
export function pushTitle(kind: string, message: string) {
  if (kind !== 'daily_schedule') return titles[kind] || 'Có thông báo mới'
  if (message === 'Hôm nay chưa có lịch hẹn.') return message
  const counts = /^(\d+) lịch hẹn • (\d+) đã xác nhận • (\d+) chờ xác nhận$/.exec(message)
  return counts
    ? `Hôm nay có ${counts[1]} lịch hẹn • ${counts[2]} đã xác nhận • ${counts[3]} chờ xác nhận`
    : 'Xem lịch khám hôm nay'
}

export async function handle(req: Request) {
  if (req.method === 'OPTIONS') return new Response(null, { headers: cors })
  const publicKey = config('VAPID_PUBLIC_KEY')
  const privateKey = config('VAPID_PRIVATE_KEY')
  const subject = config('VAPID_SUBJECT')
  const token = config('PUSH_HOOK_TOKEN')
  const configured = publicKey && privateKey && subject && token.length >= 32
  if (req.method === 'GET') return Response.json({ publicKey: configured ? publicKey : null }, { headers: cors })
  if (req.method !== 'POST' || !token || req.headers.get('x-hook-token') !== token) return reply(401,{error:'Unauthorized'})
  if (!configured) return reply(503,{error:'Missing push secrets'})
  const event = await req.json().catch(() => null)
  const id = event?.record?.id
  if (event?.type !== 'INSERT' || event?.schema !== 'public' || event?.table !== 'notifications'
      || typeof id !== 'string' || !idPattern.test(id)) return reply(400,{error:'Invalid event'})
  const serverKey = config('SUPABASE_SERVICE_ROLE_KEY') || JSON.parse(config('SUPABASE_SECRET_KEYS') || '{}').default
  const db = createClient(config('SUPABASE_URL'), serverKey, { auth: { persistSession:false, autoRefreshToken:false } })
  // Atomic claim prevents two webhook deliveries from sending the same notification.
  const {data: n, error} = await db.from('notifications').update({ push_attempted_at:new Date().toISOString() })
    .eq('id',id).is('push_attempted_at',null).eq('is_read',false)
    .select('user_id,kind,message,staff_only,created_at,appointment_id,appointment_start').maybeSingle()
  if (error) return reply(500,{error:'Cannot load notification'})
  if (!n) return reply(200,{skipped:true})
  if (n.staff_only) {
    const role = await db.from('profiles').select('role').eq('id',n.user_id).maybeSingle()
    if (role.error) return reply(500,{error:'Role check failed'})
    if (!['admin','subadmin'].includes(role.data?.role)) return reply(200,{skipped:true})
  }
  let title = pushTitle(n.kind,n.message)
  let expiresAt: number | undefined
  if (n.kind === 'reminder_15m') {
    // Webhook có thể đến sau khi khách đổi giờ, hủy hoặc đã khám xong.
    const current = await db.from('appointments').select('appt_date,appt_time')
      .eq('id',n.appointment_id).eq('user_id',n.user_id).eq('status','confirmed').maybeSingle()
    if (current.error) return reply(500,{error:'Appointment check failed'})
    const a = current.data
    if (!a || !/^([01]\d|2[0-3]):[0-5]\d$/.test(a.appt_time)) return reply(200,{skipped:true})
    expiresAt = Date.parse(a.appt_date + 'T' + a.appt_time + ':00+07:00')
    const remaining = expiresAt - Date.now()
    if (expiresAt !== Date.parse(n.appointment_start) || remaining <= 0 || remaining > 15 * 60000) {
      return reply(200,{skipped:true})
    }
    title = 'Bạn có lịch khám lúc ' + a.appt_time + '. Vui lòng đến đúng giờ.'
  }
  const devices = await db.from('push_subscriptions').select('id,endpoint,p256dh,auth')
    .eq('user_id',n.user_id).lte('created_at', n.created_at)
  if (devices.error) return reply(500,{error:'Cannot load subscriptions'})
  const payload = JSON.stringify({ id, title })
  let accepted = 0, expired = 0, failed = 0
  for (const d of devices.data) {
    const ttl = expiresAt === undefined ? 1800 : Math.floor((expiresAt - Date.now()) / 1000)
    if (ttl <= 0) break
    if (!allowedEndpoint(d.endpoint)) { failed++; continue }
    try {
      const push = webpush.generateRequestDetails({endpoint:d.endpoint, keys:{auth:d.auth,p256dh:d.p256dh}},
        payload, { TTL: ttl, vapidDetails:{ subject, publicKey, privateKey } })
      const response = await fetch(d.endpoint, {
        method:'POST', headers:push.headers, body:push.body, redirect:'error', signal:AbortSignal.timeout(6500),
      })
      await response.body?.cancel()
      if (response.ok) accepted++
      else if ([404,410].includes(response.status)) {
        await db.from('push_subscriptions').delete().eq('id',d.id).eq('user_id',n.user_id)
        expired++
      } else failed++
    } catch { failed++ }
  }
  return reply(failed ? 502 : 200,{accepted,expired,failed})
}
if (import.meta.main || Deno.env.get('DENO_DEPLOYMENT_ID')) Deno.serve(handle)
