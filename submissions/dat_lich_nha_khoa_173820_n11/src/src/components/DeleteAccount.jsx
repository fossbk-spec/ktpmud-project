import { useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Trash2, X } from 'lucide-react'
import { supabase } from '../lib/supabase'

const messages = {
  WRONG_PASSWORD: 'Mật khẩu chưa đúng. Vui lòng nhập lại.',
  SESSION_EXPIRED: 'Phiên đăng nhập đã thay đổi. Vui lòng đăng nhập lại.',
  NOT_CUSTOMER: 'Chỉ tài khoản khách hàng mới được tự xóa.',
  RATE_LIMITED: 'Bạn đã thử quá nhiều lần. Vui lòng đợi vài phút rồi thử lại.',
  NOT_CONFIGURED: 'Chức năng xóa tài khoản chưa được cấu hình. Vui lòng liên hệ phòng khám.',
  UNAVAILABLE: 'Chưa xác nhận được kết quả. Vui lòng tải lại trang để kiểm tra tài khoản.',
}

async function requestDeletion(uid, password) {
  const { data: { session } } = await supabase.auth.getSession()
  if (session?.user.id !== uid) return 'SESSION_EXPIRED'
  const { data, error } = await supabase.functions.invoke('delete-account', {
    headers: { Authorization: 'Bearer ' + session.access_token },
    body: { password, confirm: true },
    timeout: 20000,
  })
  if (!error) return data?.code === 'DELETED' ? 'DELETED' : 'UNAVAILABLE'
  const response = error.context
  if (response?.status === 401) return 'SESSION_EXPIRED'
  if (response?.status === 404) return 'NOT_CONFIGURED'
  const code = response instanceof Response && (await response.json())?.code
  return code === 'ACTIVE_APPOINTMENTS' || Object.hasOwn(messages, code) ? code : 'UNAVAILABLE'
}

export default function DeleteAccount({ uid, email, hasActive, onViewActive, onDeleted }) {
  const dialog = useRef(null)
  const [password, setPassword] = useState('')
  const [confirmed, setConfirmed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState('')
  const blocked = hasActive || result === 'ACTIVE_APPOINTMENTS'

  function reset() {
    setPassword('')
    setConfirmed(false)
    setResult('')
  }

  async function submit(event) {
    event.preventDefault()
    if (busy || blocked || !password || !confirmed) return
    setBusy(true)
    setResult('')
    const code = await requestDeletion(uid, password).catch(() => 'UNAVAILABLE')
    setPassword('')
    if (code === 'DELETED') return onDeleted()
    setResult(code)
    setBusy(false)
  }

  return <>
    <button type="button" className="delete-account" onClick={() => dialog.current.showModal()}>
      <Trash2 size={15} /> Xóa tài khoản
    </button>
    {createPortal(
      <dialog ref={dialog} className="book cancel-dialog delete-dialog" aria-labelledby="delete-title"
        onCancel={e => { if (busy) e.preventDefault() }} onClose={reset}>
        <div className="book__card">
          <header>
            <h2 id="delete-title">Xóa tài khoản</h2>
            <button type="button" className="book__close" aria-label="Đóng" disabled={busy}
              onClick={() => dialog.current.close()}><X size={20} /></button>
          </header>
          {blocked && !busy ? <div className="delete-dialog__blocked">
            <p role="alert">Bạn còn lịch chờ xác nhận hoặc đã xác nhận. Hãy hủy lịch sắp tới trước khi xóa tài khoản. Nếu lịch đã qua giờ, vui lòng liên hệ phòng khám để cập nhật trạng thái.</p>
            <button className="btn btn--green" onClick={() => { dialog.current.close(); onViewActive() }}>Xem lịch cần xử lý</button>
          </div> : <form onSubmit={submit}>
            <p>Bạn sẽ mất hồ sơ, điểm thưởng, voucher và thông báo của <b>{email}</b> trên mọi thiết bị.</p>
            <p>Phòng khám giữ lịch sử hẹn đã kết thúc và xóa tên, số điện thoại, ghi chú cùng lý do hủy khỏi các lịch gắn với tài khoản này.</p>
            <div className="field">
              <input type="hidden" value={email || ''} autoComplete="username" />
              <label>Mật khẩu hiện tại
                <input type="password" required autoComplete="current-password" disabled={busy} value={password}
                  onChange={e => { setPassword(e.target.value); setResult('') }} />
              </label>
            </div>
            <label className="delete-dialog__confirm">
              <input type="checkbox" required checked={confirmed} disabled={busy}
                onChange={e => setConfirmed(e.target.checked)} />
              Tôi hiểu rằng không thể khôi phục tài khoản sau khi xóa.
            </label>
            {messages[result] && <p className="err" role="alert">{messages[result]}</p>}
            <div className="book__foot">
              <button type="button" className="abtn" disabled={busy} onClick={() => dialog.current.close()}>Giữ tài khoản</button>
              <button className="book__submit" disabled={busy || !confirmed || !password}>
                {busy ? 'Đang xóa…' : 'Xóa vĩnh viễn'}
              </button>
            </div>
          </form>}
        </div>
      </dialog>, document.body,
    )}
  </>
}
