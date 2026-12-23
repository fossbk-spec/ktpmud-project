import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from './lib/supabase'
import { disablePush, forgetDeletedDevice } from './lib/pwa'

const Ctx = createContext({ session: null, profile: null, loading: true, signOut() {}, clearDeletedSession, refreshProfile() {} })
export const useAuth = () => useContext(Ctx)
export const normPhone = p => p.replace(/[\s.-]/g, '').replace(/^\+84/, '0')

// Trả về null nếu thành công, hoặc câu báo lỗi
export async function signInWith(identifier, password) {
  let email = identifier.trim()
  if (!email.includes('@')) {
    const { data } = await supabase.rpc('email_for_login', { p: normPhone(email) })
    if (!data) return 'Sai tài khoản hoặc mật khẩu.'
    email = data
  }
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (!error) return null
  return /not confirmed/i.test(error.message) ? 'Tài khoản chưa xác thực email.' : 'Sai tài khoản hoặc mật khẩu.'
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); if (!data.session) setLoading(false) })
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s)
      if (!s) { setProfile(null); setLoading(false) }
    })
    return () => sub.subscription.unsubscribe()
  }, [])

  const uid = session?.user?.id
  useEffect(() => {
    if (!uid) return
    let active = true
    const checkProfile = async () => {
      if (document.hidden) return
      const { data, error } = await supabase.from('profiles').select('*').eq('id', uid).maybeSingle()
      if (!active) return
      if (error) {
        setLoading(false)
        return
      }
      // JWT của máy khác có thể còn hạn dù hồ sơ và phiên đã bị xóa.
      if (!data) {
        await clearDeletedSession(uid)
        return
      }
      setProfile(data)
      setLoading(false)
    }
    checkProfile()
    document.addEventListener('visibilitychange', checkProfile)
    return () => {
      active = false
      document.removeEventListener('visibilitychange', checkProfile)
    }
  }, [uid, tick])

  const signOut = async () => {
    try { await disablePush(uid) } catch { /* Luôn cho phép đăng xuất khi mất mạng. */ }
    return supabase.auth.signOut({ scope: 'local' })
  }
  return <Ctx.Provider value={{ session, profile, loading, signOut, clearDeletedSession, refreshProfile: () => setTick(t => t + 1) }}>{children}</Ctx.Provider>
}

async function clearDeletedSession(uid) {
  // Chỉ dọn đúng tài khoản, kể cả khi tab khác vừa chuyển người dùng.
  const { data } = await supabase.auth.getSession()
  if (data.session?.user.id !== uid) return
  forgetDeletedDevice(uid).catch(() => {})
  await supabase.auth.signOut({ scope: 'local' }).catch(() => {})
}
