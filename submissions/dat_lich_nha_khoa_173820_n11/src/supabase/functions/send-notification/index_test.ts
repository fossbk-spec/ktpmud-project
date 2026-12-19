// deno test --allow-env --no-lock --node-modules-dir=none .../index_test.ts
import { handle, allowedEndpoint, pushTitle } from './index.ts'
import { strict as assert } from 'node:assert'
import { createECDH, randomBytes } from 'node:crypto'

Deno.test('Bản tin ngày chỉ hiện số lượng trên màn hình khóa', () => {
  assert.equal(pushTitle('daily_schedule','3 lịch hẹn • 1 đã xác nhận • 2 chờ xác nhận'),
    'Hôm nay có 3 lịch hẹn • 1 đã xác nhận • 2 chờ xác nhận')
  assert.equal(pushTitle('daily_schedule','Hôm nay chưa có lịch hẹn.'),'Hôm nay chưa có lịch hẹn.')
  assert.equal(pushTitle('daily_schedule','Khách A 0900000000'),'Xem lịch khám hôm nay')
  assert.equal(pushTitle('reminder','09:00 ngày mai'),'Bạn có lịch hẹn hôm nay')
  assert.equal(pushTitle('reminder_15m','Khách A 0900000000'),'Sắp đến giờ khám. Vui lòng đến đúng giờ.')
})

Deno.test('Gửi thử qua fetch giả lập, không gọi thiết bị hay Supabase thật', async () => {
  const key = createECDH('prime256v1')
  key.generateKeys()
  const hook = '1'.repeat(64)
  const values = {
    PUSH_HOOK_TOKEN:hook, SUPABASE_URL:'https://demo.supabase.co', SUPABASE_SERVICE_ROLE_KEY:'test',
    VAPID_SUBJECT:'mailto:test@example.org', VAPID_PUBLIC_KEY:key.getPublicKey().toString('base64url'),
    VAPID_PRIVATE_KEY:key.getPrivateKey().toString('base64url'),
  }
  const saved = Object.keys(values).map(k => [k,Deno.env.get(k)] as const)
  for (const [k,v] of Object.entries(values)) Deno.env.set(k,v)
  const oldFetch = globalThis.fetch
  let role='admin', sent=0, removed=0
  let upcoming = false, confirmed = true
  const start = Math.floor(Date.now()/60000)*60000 + 12*60000
  let scheduled = start, actual = start
  const ttls: number[] = []
  globalThis.fetch = async (input,init) => {
    const url = new URL(input instanceof Request ? input.url : String(input))
    if (url.pathname.endsWith('notifications')) return Response.json([{
      kind:upcoming?'reminder_15m':'new',staff_only:!upcoming,user_id:'uid',created_at:new Date().toISOString(),
      appointment_id:'aid',appointment_start:new Date(scheduled).toISOString(),
    }])
    if (url.pathname.endsWith('appointments')) {
      assert.equal(url.searchParams.get('id'),'eq.aid')
      assert.equal(url.searchParams.get('user_id'),'eq.uid')
      assert.equal(url.searchParams.get('status'),'eq.confirmed')
      const local = new Date(actual + 7*3600000).toISOString()
      return Response.json(confirmed ? [{appt_date:local.slice(0,10),appt_time:local.slice(11,16)}] : [])
    }
    if (url.pathname.endsWith('profiles')) return Response.json([{role}])
    if (url.pathname.endsWith('push_subscriptions')) {
      if (init?.method === 'DELETE') {removed++;return new Response(null,{status:204})}
      return Response.json(['live','gone'].map(id=>({id,endpoint:'https://fcm.googleapis.com/'+id,
        auth:randomBytes(16).toString('base64url'),p256dh:key.getPublicKey().toString('base64url')})))
    }
    if (url.hostname !== 'fcm.googleapis.com') throw Error('unexpected request')
    assert.ok(new Headers(init?.headers).get('authorization')?.includes('vapid'))
    assert.equal(new Headers(init?.headers).get('content-encoding'),'aes128gcm')
    assert.ok(init?.body && !String(init.body).includes('Có yêu cầu'))
    ttls.push(Number(new Headers(init?.headers).get('ttl')))
    sent++
    return new Response(null,{status:url.pathname==='/gone'?410:201})
  }
  try {
    assert.equal(allowedEndpoint('https://example.org/'),false)
    const invoke = (token:string) => handle(new Request('https://example.org/',{method:'POST',headers:{'x-hook-token':token},
      body:JSON.stringify({schema:'public',table:'notifications',type:'INSERT',record:{id:crypto.randomUUID()}})}))
    assert.equal((await invoke('bad')).status,401)
    const res=await invoke(hook)
    assert.deepEqual(await res.json(),{accepted:1,expired:1,failed:0})
    assert.equal(removed,1)
    role='customer'
    await invoke(hook)
    assert.equal(sent,2)
    assert.deepEqual(ttls,[1800,1800])
    upcoming=true
    assert.deepEqual(await (await invoke(hook)).json(),{accepted:1,expired:1,failed:0})
    assert.equal(sent,4)
    assert.ok(ttls.slice(2).every(ttl=>ttl>0 && ttl<=720))
    confirmed=false
    assert.deepEqual(await (await invoke(hook)).json(),{skipped:true})
    confirmed=true
    actual=start-5*60000 // Đã đổi giờ nhưng webhook cũ mới đến.
    assert.deepEqual(await (await invoke(hook)).json(),{skipped:true})
    actual=scheduled=start-20*60000 // Đã qua giờ.
    assert.deepEqual(await (await invoke(hook)).json(),{skipped:true})
    actual=scheduled=start+30*60000 // Chưa đến lúc nhắc.
    assert.deepEqual(await (await invoke(hook)).json(),{skipped:true})
    assert.equal(sent,4)
  } finally {
    globalThis.fetch=oldFetch
    for(const [k,v] of saved) if(v===undefined) Deno.env.delete(k); else Deno.env.set(k,v)
  }
})
