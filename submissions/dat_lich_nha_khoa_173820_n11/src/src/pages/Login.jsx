import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import { signInWith } from '../auth'

export default function Login() {
  const nav = useNavigate()
  const { state } = useLocation()
  const [f, setF] = useState({ id: '', pass: '' })
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const set = k => e => setF({ ...f, [k]: e.target.value })

  const submit = async e => {
    e.preventDefault()
    if (!f.id.trim() || !f.pass) return setErr('Vui lòng nhập tài khoản và mật khẩu.')
    setBusy(true); setErr('')
    const msg = await signInWith(f.id, f.pass)
    setBusy(false)
    if (msg) return setErr(msg)
    nav(/^\/thanh-vien(\?notice=[a-f0-9-]{36})?$/i.test(state?.from) ? state.from : '/')
  }

  return (
    <AuthLayout>
      <form onSubmit={submit} noValidate>
        {state?.accountDeleted && <p className="mmsg" role="status">Tài khoản của bạn đã được xóa.</p>}
        <label>Số điện thoại / Email
          <input value={f.id} onChange={set('id')} placeholder="Nhập số điện thoại hoặc email" autoComplete="username" />
        </label>
        <label>Mật khẩu
          <input type="password" value={f.pass} onChange={set('pass')} placeholder="Nhập mật khẩu" autoComplete="current-password" />
        </label>
        {err && <p className="err" role="alert">{err}</p>}
        <div className="login__row"><span /><a href="#">Quên mật khẩu?</a></div>
        <button className="login__submit" disabled={busy}>{busy ? 'Đang đăng nhập...' : 'Đăng nhập'}</button>
      </form>
      <p className="login__alt">Chưa có tài khoản? <Link to="/dang-ky"><b>Đăng ký</b></Link></p>
      <a className="login__alt" href="/#lien-he">Liên hệ phòng khám</a>
    </AuthLayout>
  )
}
