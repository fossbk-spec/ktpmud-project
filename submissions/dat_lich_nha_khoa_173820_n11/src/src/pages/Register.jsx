import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import { supabase } from '../lib/supabase'
import { normPhone } from '../auth'
import { REQUIRE_OTP } from '../config'

export default function Register() {
  const nav = useNavigate()
  const [f, setF] = useState({ name: '', email: '', phone: '', pass: '', pass2: '', code: '' })
  const [sentTo, setSentTo] = useState('') // email đã được gửi mã
  const [err, setErr] = useState('')
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)
  const [cool, setCool] = useState(0)
  const set = k => e => setF({ ...f, [k]: e.target.value })
  const email = f.email.trim().toLowerCase()
  const phone = normPhone(f.phone)

  useEffect(() => {
    if (cool <= 0) return
    const t = setTimeout(() => setCool(cool - 1), 1000)
    return () => clearTimeout(t)
  }, [cool])

  const check = () =>
    !f.name.trim() ? 'Vui lòng nhập họ tên.'
    : !/^\S+@\S+\.\S+$/.test(email) ? 'Email chưa đúng.'
    : !/^0\d{9}$/.test(phone) ? 'Số điện thoại chưa đúng (ví dụ 0912345678).'
    : f.pass.length < 8 ? 'Mật khẩu cần ít nhất 8 ký tự.'
    : f.pass !== f.pass2 ? 'Mật khẩu nhập lại chưa khớp.' : ''

  // Nút "Lấy mã": tạo tài khoản chờ xác thực và gửi mã qua email
  const getCode = async () => {
    const bad = check()
    if (bad) return setErr(bad)
    setBusy(true); setErr(''); setInfo('')
    if (sentTo === email) {
      const { error } = await supabase.auth.resend({ type: 'signup', email })
      setBusy(false)
      if (error) return setErr('Chưa gửi lại được, vui lòng thử sau ít phút.')
    } else {
      const { data: used } = await supabase.rpc('email_for_login', { p: phone })
      if (used) { setBusy(false); return setErr('Số điện thoại này đã được đăng ký.') }
      const { data, error } = await supabase.auth.signUp({
        email, password: f.pass, options: { data: { full_name: f.name.trim(), phone } },
      })
      setBusy(false)
      if (error) {
        console.error(error)
        return setErr(/rate|limit/i.test(error.message) ? 'Gửi mã quá nhiều lần, vui lòng thử lại sau ít phút.' : 'Không gửi được mã: ' + error.message)
      }
      if (data.user?.identities?.length === 0) return setErr('Email này đã được đăng ký.')
      setSentTo(email)
    }
    setCool(60)
    setInfo(`Đã gửi mã đến ${email}. Kiểm tra cả mục thư rác.`)
  }

  // Nút "Đăng ký": xác nhận mã rồi hoàn tất
  const submit = async e => {
    e.preventDefault()
    const bad = check()
    if (bad) return setErr(bad)
    if (!REQUIRE_OTP) {
      setBusy(true); setErr('')
      const { data: used } = await supabase.rpc('email_for_login', { p: phone })
      if (used) { setBusy(false); return setErr('Số điện thoại này đã được đăng ký.') }
      const { data, error } = await supabase.auth.signUp({ email, password: f.pass, options: { data: { full_name: f.name.trim(), phone } } })
      setBusy(false)
      if (error) return setErr('Không đăng ký được: ' + error.message)
      if (data.user?.identities?.length === 0) return setErr('Email này đã được đăng ký.')
      if (!data.session) return setErr('Tài khoản đã tạo nhưng đang chờ xác thực email. Hãy tắt "Confirm email" trong Supabase.')
      return nav('/')
    }
    if (!sentTo) return setErr('Vui lòng bấm "Lấy mã" để nhận mã xác thực qua email.')
    if (sentTo !== email) return setErr('Email đã thay đổi, vui lòng bấm "Lấy mã" lại.')
    if (!f.code.trim()) return setErr('Vui lòng nhập mã xác thực.')
    setBusy(true); setErr('')
    const { error } = await supabase.auth.verifyOtp({ email, token: f.code.trim(), type: 'signup' })
    setBusy(false)
    if (error) return setErr('Mã không đúng hoặc đã hết hạn.')
    nav('/')
  }

  return (
    <AuthLayout>
      <form onSubmit={submit} noValidate>
        <label>Họ và tên<input value={f.name} onChange={set('name')} placeholder="Nhập họ tên của bạn" autoComplete="name" /></label>
        <label>Email<input type="email" value={f.email} onChange={set('email')} placeholder="Nhập email" autoComplete="email" /></label>
        <label>Số điện thoại<input value={f.phone} onChange={set('phone')} placeholder="Nhập số điện thoại" inputMode="tel" autoComplete="tel" /></label>
        <label>Mật khẩu mới<input type="password" value={f.pass} onChange={set('pass')} placeholder="Ít nhất 8 ký tự" autoComplete="new-password" /></label>
        <label>Nhập lại mật khẩu<input type="password" value={f.pass2} onChange={set('pass2')} placeholder="Nhập lại mật khẩu" autoComplete="new-password" /></label>
        <div className="otp-field" hidden={!REQUIRE_OTP}>
          <label htmlFor="otp">Mã xác thực (OTP)</label>
          <div className="otp-row">
            <input id="otp" className="otp" value={f.code} onChange={set('code')} maxLength={8} inputMode="numeric" autoComplete="one-time-code" placeholder="Nhập mã" />
            <button type="button" className="otp-btn" onClick={getCode} disabled={busy || cool > 0}>
              {cool > 0 ? `Gửi lại (${cool}s)` : sentTo ? 'Gửi lại mã' : 'Lấy mã'}
            </button>
          </div>
        </div>
        {info && <p className="ok" role="status">{info}</p>}
        {err && <p className="err" role="alert">{err}</p>}
        <button className="login__submit" disabled={busy}>{busy ? 'Vui lòng đợi...' : 'Đăng ký'}</button>
      </form>
      <p className="login__alt">Đã có tài khoản? <Link to="/dang-nhap"><b>Đăng nhập</b></Link></p>
    </AuthLayout>
  )
}
