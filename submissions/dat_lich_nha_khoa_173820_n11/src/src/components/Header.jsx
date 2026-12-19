import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, User, Menu, X } from 'lucide-react'
import Logo from './Logo'
import { BookingButton } from '../pages/Booking'
import { useAuth } from '../auth'
import InstallApp from './InstallApp'
import NotificationBell from './NotificationBell'

export default function Header({ onBooked }) {
  const [menu, setMenu] = useState(false)
  const { profile } = useAuth()
  const full = profile?.full_name?.trim()
  const isStaff = ['admin', 'subadmin'].includes(profile?.role)
  const label = isStaff ? (full || (profile.role === 'admin' ? 'Quản trị viên' : 'Phó quản trị')) : (full?.split(' ').pop() || 'Tài khoản')
  const toContact = e => {
    e.preventDefault()
    document.getElementById('lien-he')?.scrollIntoView({ behavior: 'smooth' })
  }
  return (
    <>
    <header className="nav">
      <Link to="/" aria-label="Về trang chủ"><Logo /></Link>
      {profile && <NotificationBell key={profile.id} uid={profile.id} />}
      <button className="nav__burger" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? <X size={24} /> : <Menu size={24} />}</button>
      <div className={`nav__panel ${menu ? 'open' : ''}`} onClick={() => setMenu(false)}>
        <nav>
          <Link to="/">Trang chủ</Link><Link to="/dich-vu">Dịch vụ</Link><Link to="/bang-gia">Bảng giá</Link>
          <Link to="/bac-si">Bác sĩ</Link><a href="#lien-he" onClick={toContact}>Liên hệ</a>
        </nav>
        <div className="nav__cta">
          <BookingButton onBooked={onBooked}>Đặt lịch khám <CalendarDays size={16} /></BookingButton>
          <Link className="btn btn--gold" to={profile ? '/thanh-vien' : '/dang-nhap'}><span>{profile ? label : 'Đăng nhập'}</span> <User size={16} /></Link>
        </div>
      </div>
    </header>
    <InstallApp />
    </>
  )
}
