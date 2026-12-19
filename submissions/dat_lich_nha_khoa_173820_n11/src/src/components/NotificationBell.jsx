import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { Bell, BellRing, X, CalendarDays, CheckCheck } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { checkDevice, disablePush, enablePush, ios, pushSupported, standalone } from '../lib/pwa'

const format = new Intl.DateTimeFormat('vi-VN', { timeZone:'Asia/Ho_Chi_Minh', dateStyle:'short', timeStyle:'short' })

export default function NotificationBell({ uid }) {
  const dialog = useRef(null)
  const [open,setOpen] = useState(false)
  const [entries,setEntries] = useState(null)
  const [unread,setUnread] = useState(0)
  const [enabled,setEnabled] = useState(false)
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState('')
  const [offline,setOffline] = useState(false)
  const nav = useNavigate()
  useEffect(() => {
    let active = true
    async function refresh() {
      if (document.hidden) return
      const { count, error } = await supabase.from('notifications').select('id',{count:'exact',head:true})
        .eq('user_id',uid).eq('is_read',false)
      if (!active) return
      setOffline(!!error)
      if (error) return
      setUnread(count || 0)
      if (!open) return
      const result = await supabase.from('notifications').select('id,title,message,is_read,created_at')
        .eq('user_id',uid).order('created_at',{ascending:false}).limit(50)
      if (!active) return
      setOffline(!!result.error)
      if (!result.error) setEntries(result.data)
    }
    checkDevice(uid).then(on => { if (active) setEnabled(on) }).catch(() => {})
    refresh()
    const timer = setInterval(refresh,30000)
    window.addEventListener('inbox-refresh',refresh)
    document.addEventListener('visibilitychange',refresh)
    return () => {
      active = false
      clearInterval(timer)
      window.removeEventListener('inbox-refresh',refresh)
      document.removeEventListener('visibilitychange',refresh)
    }
  }, [uid,open])
  async function toggle() {
    setError(''); setBusy(true)
    try {
      if (enabled) await disablePush(uid)
      else await enablePush(uid)
      setEnabled(!enabled)
    } catch (e) {
      setError(e.name === 'Error' ? e.message : 'Chưa thể thay đổi thông báo. Vui lòng kiểm tra kết nối và quyền của trình duyệt.')
    } finally { setBusy(false) }
  }
  async function markAll() {
    setBusy(true)
    const { error } = await supabase.from('notifications').update({ is_read:true }).eq('user_id',uid).eq('is_read',false)
    setBusy(false)
    if (error) setError('Chưa cập nhật được trạng thái đọc.')
    else window.dispatchEvent(new Event('inbox-refresh'))
  }
  return <>
    <button className="bell" aria-label={`Thông báo, ${unread} chưa đọc`} aria-haspopup="dialog"
      onClick={() => { setError(''); setOpen(true); dialog.current.showModal() }}>
      <Bell size={21} />{unread>0 && <b>{unread>99?'99+':unread}</b>}
    </button>
    {createPortal(<dialog className="book inbox" ref={dialog} aria-labelledby="inbox-title"
      onClose={() => setOpen(false)} onClick={e => { if (e.target === e.currentTarget) dialog.current.close() }}>
      <div className="book__card">
        <header><h2 id="inbox-title">Thông báo</h2>
          <button className="book__close" aria-label="Đóng" onClick={() => dialog.current.close()}><X size={20} /></button>
        </header>
        <div className="inbox__pref">
          <BellRing size={20} />
          {pushSupported() ? <>
            <div><b>Trên thiết bị này</b><p>{enabled ? 'Đang nhận thông báo đẩy' : 'Nhận tin khi bạn đóng trang'}</p></div>
            <button disabled={busy || offline} onClick={toggle}>{busy?'Đang xử lý…':enabled?'Tắt':'Bật thông báo'}</button>
          </> : <p>{ios && !standalone() ? 'Thêm web vào Màn hình chính rồi mở ứng dụng để bật thông báo.' : 'Thiết bị này chỉ xem được thông báo trong web. Cần HTTPS và trình duyệt hỗ trợ Web Push.'}</p>}
        </div>
        {error && <p role="alert" className="err">{error}</p>}
        <div className="inbox__top"><strong>Gần đây</strong>
          {unread>0 && <button className="lnk" disabled={busy} onClick={markAll}><CheckCheck size={16} /> Đọc tất cả</button>}
        </div>
        {offline ? <p role="status">Chưa tải được thông báo. <button className="lnk" onClick={() => window.dispatchEvent(new Event('inbox-refresh'))}>Thử lại</button></p>
          : !entries ? 'Đang tải…' : !entries.length ? <p>Bạn chưa có thông báo nào.</p> :
          entries.map(n => <button className={'inbox__item'+(n.is_read?'':' unread')} key={n.id}
            onClick={() => { dialog.current.close(); nav('/thanh-vien?notice='+n.id) }}>
            <CalendarDays size={18} />
            <span><b>{n.title}</b><span>{n.message}</span><small>{format.format(new Date(n.created_at))}</small></span>
            {!n.is_read && <i aria-label="Chưa đọc" />}
          </button>)}
      </div>
    </dialog>,document.body)}
  </>
}
