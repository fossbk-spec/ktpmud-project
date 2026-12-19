import { handleDelete } from './index.ts'

const user = { id: 'owner', email: 'sample@example.com' }
const input = { confirm: true, password: 'test password' }

function check(ok: boolean) {
  if (!ok) throw Error('Unexpected deletion result')
}

function invoke(body: object, send: Parameters<typeof handleDelete>[1], token = 'current') {
  return handleDelete(new Request('https://example.com', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token },
    body: JSON.stringify(body),
  }), send)
}

Deno.test('Reject missing confirmation, invalid token and user ID supplied by browser', async () => {
  const offline = () => { throw Error('No network expected') }
  check((await invoke(input, offline, '')).status === 401)
  check((await invoke({ ...input, confirm: false }, offline)).status === 400)
  check((await invoke({ ...input, user_id: 'someone' }, offline)).status === 400)
})

Deno.test('Only the verified owner can reach the RPC, and only DELETED means success', async () => {
  const env = {
    SUPABASE_URL: 'https://example.com', SUPABASE_ANON_KEY: 'public', SUPABASE_SERVICE_ROLE_KEY: 'private',
  }
  const previous = Object.keys(env).map(key => [key, Deno.env.get(key)] as const)
  try {
    for (const [key, value] of Object.entries(env)) Deno.env.set(key, value)
    for (const [code, status, rpc, logout] of [
      ['SESSION_EXPIRED', 401, false, false], ['WRONG_PASSWORD', 403, false, false],
      ['MISMATCH', 401, false, true], ['RATE_LIMITED', 429, false, false],
      ['NOT_CUSTOMER', 403, true, true], ['ACTIVE_APPOINTMENTS', 409, true, true],
      ['NOT_CONFIGURED', 503, true, true], ['DELETED', 200, true, false],
    ] as const) {
      let called = false, revoked = false
      const response = await invoke(input, async (url, init) => {
        const headers = new Headers(init.headers)
        const auth = headers.get('Authorization')
        if (url.endsWith('/user')) {
          check(auth === 'Bearer current')
          return Response.json(user, { status: code === 'SESSION_EXPIRED' ? 401 : 200 })
        }
        if (url.endsWith('grant_type=password')) {
          const credentials = await new Request(url, init).json()
          check(credentials.email === user.email && credentials.password === input.password && headers.get('apikey') === 'public')
          if (code === 'WRONG_PASSWORD') return Response.json({ error_code: 'invalid_credentials' }, { status: 400 })
          if (code === 'RATE_LIMITED') return new Response(null, { status: 429 })
          return Response.json({ access_token: 'temporary', user: code === 'MISMATCH' ? { id: 'other' } : user })
        }
        if (url.endsWith('logout?scope=local')) {
          revoked = auth === 'Bearer temporary'
          return new Response(null, { status: 204 })
        }
        check(url.endsWith('/rpc/delete_customer_account') && auth === 'Bearer private')
        check(init.body === JSON.stringify({ p_user_id: user.id }))
        called = true
        return Response.json(code, { status: code === 'NOT_CONFIGURED' ? 404 : 200 })
      })
      check(response.status === status && called === rpc && revoked === logout)
      check((await response.json()).code === (code === 'MISMATCH' ? 'SESSION_EXPIRED' : code))
    }
  } finally {
    for (const [key, value] of previous) {
      if (value === undefined) Deno.env.delete(key)
      else Deno.env.set(key, value)
    }
  }
})
