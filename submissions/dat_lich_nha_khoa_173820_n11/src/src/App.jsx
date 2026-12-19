import { useEffect } from 'react'
import { Routes, Route, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Booking from './pages/Booking'
import { groups } from './data'
import Services from './pages/Services'
import Doctors from './pages/Doctors'
import Member from './pages/Member'
import Prices from './pages/Prices'

function Transition({ children }) {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    else window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, hash])
  return <div key={pathname} className="route">{children}</div>
}

// Giữ các đường dẫn đặt lịch đã chia sẻ trước khi chuyển sang hộp thoại.
function BookingLink() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const group = groups.find(g => g.name === params.get('dich-vu'))
  return <>
    <Home />
    <Booking services={group ? [group.name] : []} onDismiss={() => navigate('/', { replace: true })} />
  </>
}

export default function App() {
  return (
    <Transition>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/dich-vu" element={<Services />} />
      <Route path="/bang-gia" element={<Prices />} />
      <Route path="/bac-si" element={<Doctors />} />
      <Route path="/dang-nhap" element={<Login />} />
      <Route path="/dang-ky" element={<Register />} />
      <Route path="/dat-lich" element={<BookingLink />} />
      <Route path="/quan-tri" element={<Navigate to="/thanh-vien" replace />} />
      <Route path="/thanh-vien" element={<Member />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </Transition>
  )
}
