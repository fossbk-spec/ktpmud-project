import { BookingButton } from './Booking'
import Layout from '../components/Layout'
import { doctors } from '../content/doctors'
import { IMG } from '../images'

export default function Doctors() {
  return (
    <Layout>
      <section className="section">
        <p className="eyebrow">ĐỘI NGŨ BÁC SĨ</p>
        <h1 className="h2">Gặp chuyên gia của bạn</h1>
        <div className="grid4 docs">
          {doctors.map((d, i) => (
            <article className="doc doc--full" key={i}>
              <img src={IMG.doctors[i]} alt={d.name} loading="lazy" />
              <h3>{d.name}</h3><p className="doc__role">{d.role}</p><p>{d.desc}</p>
              <BookingButton>Đặt lịch khám</BookingButton>
            </article>
          ))}
        </div>
      </section>
    </Layout>
  )
}
