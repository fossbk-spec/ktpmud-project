// JWT verification stays ON. No user ID, email or service key from the browser.
const headers = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Cache-Control': 'no-store',
}
const reply = (status: number, code: string) => Response.json({ code }, { status, headers })

type Send = (url: string, init: RequestInit) => Promise<Response>

export async function handleDelete(req: Request, request: Send = fetch) {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers })
  if (req.method !== 'POST') return reply(405, 'METHOD_NOT_ALLOWED')
  const bearer = req.headers.get('authorization')
  if (!bearer || !/^Bearer \S+$/i.test(bearer)) return reply(401, 'SESSION_EXPIRED')
  if (!req.headers.get('content-type')?.startsWith('application/json')) return reply(400, 'INVALID_REQUEST')
  const body = await req.json().catch(() => null)
  if (body?.confirm !== true || typeof body.password !== 'string' || !body.password ||
      Object.keys(body).some(key => key !== 'password' && key !== 'confirm')) {
    return reply(400, 'INVALID_REQUEST')
  }

  const url = Deno.env.get('SUPABASE_URL')
  const key = Deno.env.get('SUPABASE_ANON_KEY')
  const service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (!url || !key || !service) return reply(503, 'NOT_CONFIGURED')
  const json = { 'Content-Type': 'application/json' }
  let temporaryToken: string | undefined
  try {
    const session = await request(url + '/auth/v1/user', {
      headers: { apikey: key, Authorization: bearer },
    })
    if (!session.ok) return session.status >= 500 ? reply(503, 'UNAVAILABLE') : reply(401, 'SESSION_EXPIRED')
    const user = await session.json()
    if (!user.id || !user.email) return reply(401, 'SESSION_EXPIRED')

    // Sign in separately so a failed attempt never replaces the browser session.
    const check = await request(url + '/auth/v1/token?grant_type=password', {
      method: 'POST', headers: { ...json, apikey: key },
      body: JSON.stringify({ email: user.email, password: body.password }),
    })
    if (check.status === 429) return reply(429, 'RATE_LIMITED')
    if (!check.ok) {
      const error = await check.json().catch(() => null)
      return error?.error_code === 'invalid_credentials' ? reply(403, 'WRONG_PASSWORD') : reply(503, 'UNAVAILABLE')
    }
    const verified = await check.json()
    temporaryToken = verified.access_token
    if (!temporaryToken || verified.user?.id !== user.id) return reply(401, 'SESSION_EXPIRED')

    const deletion = await request(url + '/rest/v1/rpc/delete_customer_account', {
      method: 'POST',
      headers: { ...json, apikey: service, Authorization: 'Bearer ' + service },
      body: JSON.stringify({ p_user_id: user.id }),
    })
    if (!deletion.ok) return reply(503, deletion.status === 404 ? 'NOT_CONFIGURED' : 'UNAVAILABLE')
    switch (await deletion.json()) {
      case 'ACTIVE_APPOINTMENTS': return reply(409, 'ACTIVE_APPOINTMENTS')
      case 'NOT_CUSTOMER': return reply(403, 'NOT_CUSTOMER')
      case 'SESSION_EXPIRED': return reply(401, 'SESSION_EXPIRED')
      case 'DELETED':
        temporaryToken = undefined // Auth sessions were removed in the same transaction.
        return reply(200, 'DELETED')
      default: return reply(503, 'UNAVAILABLE')
    }
  } catch {
    return reply(503, 'UNAVAILABLE')
  } finally {
    if (temporaryToken) {
      await request(url + '/auth/v1/logout?scope=local', {
        method: 'POST', headers: { apikey: key, Authorization: 'Bearer ' + temporaryToken },
      }).catch(() => {})
    }
  }
}

if (import.meta.main || Deno.env.get('DENO_DEPLOYMENT_ID')) Deno.serve((req) => handleDelete(req))
