import { useEffect, useState } from 'react'
import { Download, Share, X } from 'lucide-react'
import { canPrompt, ios, isInstalled, installApp } from '../lib/pwa'

const deferKey = 'nd-install-later'
function visible() {
  if (isInstalled()) return false
  try { if (Number(localStorage.getItem(deferKey)) > Date.now()) return false } catch { /* phiên riêng tư */ }
  return ios || canPrompt() || /Android/.test(navigator.userAgent)
}

export default function InstallApp() {
  const [show, setShow] = useState(visible)
  const [guide, setGuide] = useState(false)
  useEffect(() => {
    const refresh = () => setShow(visible())
    const manual = () => { setShow(true); setGuide(!canPrompt()); window.scrollTo(0,0) }
    window.addEventListener('install-change',refresh)
    window.addEventListener('install-help',manual)
    return () => {
      window.removeEventListener('install-change',refresh)
      window.removeEventListener('install-help',manual)
    }
  }, [])
  const dismiss = () => {
    try { localStorage.setItem(deferKey,String(Date.now() + 7*86400000)) } catch { /* chỉ ẩn lần này */ }
    setShow(false)
  }
  if (!show || isInstalled()) return null
  return <aside className="install" aria-label="Cài ứng dụng">
    <div className="install__row">
      <img src="/icons/clinic-192.png" alt="" width="40" height="40" />
      <div><strong>Nha khoa Ngọc Diệu</strong><p>Đặt lịch nhanh từ màn hình chính</p></div>
      {!guide && <button className="install__action" onClick={async () => {
        try { if (!(await installApp())) setGuide(true); else dismiss() } catch { setGuide(true) }
      }}><Download size={15} /> Cài ứng dụng</button>}
      <button className="install__later" onClick={dismiss}>{guide ? <X aria-label="Đóng" size={18} /> : 'Để sau'}</button>
    </div>
    {guide && <p role="status" className="install__guide">{ios
      ? <>Mở bằng Safari, bấm <Share size={15} /> <b>Chia sẻ</b> → <b>Thêm vào Màn hình chính</b> → <b>Thêm</b>.</>
      : <>Mở bằng Chrome hoặc Edge, vào menu ⋮ → <b>Cài đặt ứng dụng</b> hoặc <b>Thêm vào màn hình chính</b> nếu trình duyệt hỗ trợ.</>}</p>}
  </aside>
}
