import { Link } from 'react-router-dom'
import { ShieldCheck } from 'lucide-react'
import { IMG } from '../images'
import '../pages.css'

export default function AuthLayout({ children }) {
  return (
    <main className="login">
      <section className="login__art" style={{ '--art': `url(${IMG.login})` }}>
        <div className="login__quote">
          <h2>Chăm chút nụ cười,<br />trọn vẹn an tâm.</h2>
          <i />
          <p><ShieldCheck size={20} /> Tận tâm chăm sóc &nbsp;·&nbsp; An tâm mỗi ngày</p>
        </div>
      </section>
      <section className="login__form">
        <Link to="/" className="login__brand"><img src={IMG.logo} alt="" /><b>NHA KHOA NGỌC DIỆU</b><em>Chạm đến nụ cười hoàn hảo</em></Link>
        {children}
        <small>© 2026 Nha khoa Ngọc Diệu. Mọi quyền được bảo lưu.</small>
      </section>
    </main>
  )
}
