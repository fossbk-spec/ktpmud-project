import { useState } from 'react'
import { ArrowRight, MessageCircle, Plus, Minus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BookingButton } from './Booking'
import '../App.css'
import { featured } from '../data'
import { doctors } from '../content/doctors'
import { IMG } from '../images'
import Header from '../components/Header'
import Footer from '../components/Footer'

const steps = [
  ['01', 'Chọn lịch phù hợp', 'Gửi yêu cầu online. Phòng khám sẽ liên hệ xác nhận lịch hẹn với bạn.'],
  ['02', 'Thăm khám & lắng nghe', 'Chia sẻ mong muốn, kiểm tra tình trạng răng miệng và trao đổi cùng bác sĩ.'],
  ['03', 'Cùng chọn hướng chăm sóc', 'Phương án và chi phí dự kiến trước khi quyết định điều trị.'],
]
const faqs = [
  ['Đặt lịch online đã được xác nhận ngay chưa?', 'Chưa. Sau khi bạn gửi thông tin, phòng khám sẽ liên hệ xác nhận dịch vụ, ngày và khung giờ phù hợp. Bạn vui lòng chờ xác nhận trước khi đến khám.'],
  ['Tôi cần chuẩn bị gì trước buổi khám?', 'Mang theo giấy tờ tùy thân, phim chụp cũ (nếu có) và danh sách thuốc bạn đang dùng.'],
  ['Tôi có thể đổi ngày hoặc khung giờ đã đặt không?', 'Có. Trước giờ hẹn, thành viên có thể chọn Sửa lịch trong mục Lịch hẹn của tôi. Nếu giờ mới đã kín, lịch cũ vẫn được giữ. Nếu đặt không cần tài khoản, bạn vui lòng gọi phòng khám để đổi lịch.'],
  ['Làm sao để biết chi phí điều trị dự kiến?', 'Bác sĩ sẽ thông báo chi phí dự kiến sau khi thăm khám, trước khi bắt đầu điều trị.'],
  ['Tôi có cần đăng nhập để gửi yêu cầu đặt lịch?', 'Không bắt buộc. Bạn chỉ cần nhập họ tên, số điện thoại và chọn ngày, giờ mong muốn. Bác sĩ có thể tư vấn dịch vụ khi bạn đến khám.'],
]


export default function App() {
  const [open, setOpen] = useState(0)
  return (
    <div className="page">

      <Header />

      <section className="hero">
        <div className="hero__text">
          <p className="eyebrow">NHA KHOA NGỌC DIỆU • CHĂM SÓC TỪ SỰ THẤU HIỂU</p>
          <h1><span>Chạm đến nụ cười</span><span>hoàn hảo</span></h1>
          <p className="hero__lead">Dành cho bạn và gia đình một trải nghiệm nha khoa nhẹ nhàng. Cùng Ngọc Diệu tìm giải pháp chăm sóc răng miệng phù hợp, bắt đầu từ một cuộc hẹn.</p>
          <div className="row">
            <BookingButton>Đặt lịch khám <ArrowRight size={16} /></BookingButton>
            <a className="btn btn--gold" href="#dich-vu">Khám phá dịch vụ</a>
          </div>
        </div>
        <div className="hero__img"><img src={IMG.hero} alt="Không gian tiếp đón tại Nha khoa Ngọc Diệu" fetchPriority="high" /></div>
      </section>

      <section className="section" id="dich-vu">
        <p className="eyebrow">DỊCH VỤ NHA KHOA</p>
        <h2 className="h2 h2--center">Chăm sóc sức khỏe răng miệng toàn diện</h2>
        <div className="grid4">
          {featured.map(g => (
            <Link className="svc" key={g.slug} to={`/dich-vu#${g.slug}`}>
              <div className="svc__img"><img src={IMG.group(g.slug)} alt={g.name} loading="lazy" /></div>
              <h3>{g.name}</h3>
            </Link>
          ))}
        </div>
        <p className="more"><Link to="/bang-gia">Xem toàn bộ bảng giá <ArrowRight size={14} /></Link></p>
      </section>

      <section className="section" id="ve-chung-toi">
        <p className="eyebrow">ĐỘI NGŨ BÁC SĨ</p>
        <h2 className="h2">Gặp chuyên gia của bạn</h2>
        <div className="grid4 scroll-x">
          {doctors.map((d, i) => (
            <Link className="doc" key={i} to="/bac-si">
              <img src={IMG.doctors[i]} alt={d.name} loading="lazy" />
              <h3>{d.name}</h3><p>{d.role}</p>
            </Link>
          ))}
        </div>
        <p className="more"><Link to="/bac-si">Xem đội ngũ bác sĩ <ArrowRight size={14} /></Link></p>
      </section>

      <section className="section">
        <p className="eyebrow">KHÔNG GIAN & QUY TRÌNH THĂM KHÁM</p>
        <h2 className="h2 h2--italic">Vì sao chọn Ngọc Diệu ?</h2>
        <div className="grid-2 scroll-x">
          <img loading="lazy" className="roomimg" src={IMG.rooms[0]} alt="Không gian phòng khám" />
          <img loading="lazy" className="roomimg" src={IMG.rooms[1]} alt="Phòng thăm khám" />
        </div>
        <div className="grid3 steps">
          {steps.map(([n, t, d]) => (
            <div className="step" key={n}><span className="step__n">{n}</span><div><h3>{t}</h3><p>{d}</p></div></div>
          ))}
        </div>
      </section>

      <section className="section faq" id="cau-hoi">
        <div>
          <p className="eyebrow">CÂU HỎI THƯỜNG GẶP</p>
          <h2 className="h2 h2--italic">Giải đáp nhanh</h2>
          <p className="faq__lead">Một vài điều hữu ích trước cuộc hẹn đầu tiên của bạn tại Ngọc Diệu.</p>
          <a className="faq__help" href="#lien-he"><MessageCircle size={20} /> Bạn cần hỗ trợ thêm? Liên hệ</a>
        </div>
        <div className="faq__list">
          {faqs.map(([q, a], i) => (
            <div className="faq__item" key={q}>
              <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>
                {q}{open === i ? <Minus size={16} /> : <Plus size={16} />}
              </button>
              {open === i && <p>{a}</p>}
            </div>
          ))}
        </div>
      </section>

      <Footer />
    </div>
  )
}
