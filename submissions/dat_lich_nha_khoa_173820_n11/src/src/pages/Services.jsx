import { Link } from 'react-router-dom'
import { BookingButton } from './Booking'
import Layout from '../components/Layout'
import { groups } from '../data'
import { infoOf } from '../content/serviceInfo'
import { IMG } from '../images'

export default function Services() {
  return (
    <Layout>
      <section className="section">
        <p className="eyebrow">DỊCH VỤ NHA KHOA</p>
        <h1 className="h2">Dịch vụ tại Ngọc Diệu</h1>
        <div className="chips">{groups.map(g => <a key={g.slug} href={`#${g.slug}`}>{g.name}</a>)}</div>
        <div className="svlist">
          {groups.map(g => {
            const info = infoOf(g.slug)
            return (
              <article className="sv" id={g.slug} key={g.slug}>
                <img src={IMG.group(g.slug)} alt={g.name} loading="lazy" />
                <div>
                  <h2>{g.name}</h2>
                  <p className="sv__intro">{info.intro}</p>
                  <h3>Vì sao nên chọn dịch vụ này?</h3>
                  <ul>{info.why.map(w => <li key={w}>{w}</li>)}</ul>
                  <div className="row">
                    <Link className="btn btn--green" to={`/bang-gia#${g.slug}`}>Xem bảng giá</Link>
                    <BookingButton className="btn btn--gold" services={[g.name]}>Đặt lịch</BookingButton>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </section>
    </Layout>
  )
}
