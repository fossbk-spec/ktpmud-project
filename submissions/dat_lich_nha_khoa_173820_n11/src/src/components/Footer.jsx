import { Link } from 'react-router-dom'
import { MapPin, Phone, MessageCircle } from 'lucide-react'
import Logo from './Logo'
import { isInstalled } from '../lib/pwa'

export default function Footer() {
  return (
    <footer className="footer" id="lien-he">
        <div className="footer__grid">
          <div><Link to="/" aria-label="Về trang chủ"><Logo light /></Link><p>Chăm sóc từ sự thấu hiểu.<br />Đồng hành cùng bạn trên hành trình gìn giữ nụ cười khỏe.</p></div>
          <div><h4>Liên hệ Ngọc Diệu</h4>
            <p><MapPin size={16} /> Địa chỉ: phòng khám minh họa</p>
            <p><Phone size={16} /> Hotline: dữ liệu minh họa</p>
            <p><MessageCircle size={16} /> Email: demo@example.org</p></div>
          <div><h4>Khám phá</h4>
            <Link to="/">Về Ngọc Diệu</Link>
            <Link to="/dich-vu">Dịch vụ nha khoa</Link>
            <Link to="/bac-si">Đội ngũ bác sĩ</Link>
            <Link to="/bang-gia">Bảng giá</Link>
            <Link to="/#cau-hoi">Câu hỏi thường gặp</Link>
            {!isInstalled() && <button className="install-help" onClick={() => window.dispatchEvent(new Event('install-help'))}>Cài ứng dụng</button>}</div>
          <div><h4>Thời gian làm việc</h4><p> 8:00 - 18:00  </p><p>Vui lòng đặt hẹn trước để phòng khám chuẩn bị đón tiếp bạn chu đáo hơn.</p></div>
        </div>
        <div className="footer__bar"><span>© 2026 Nha khoa Ngọc Diệu. Trân trọng từng nụ cười.</span><span>Chính sách bảo mật &nbsp;&nbsp;&nbsp; Điều khoản sử dụng</span></div>
      </footer>
  )
}
