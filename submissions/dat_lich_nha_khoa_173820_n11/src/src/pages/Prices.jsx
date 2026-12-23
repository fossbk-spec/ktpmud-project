import { useMemo, useState } from 'react'
import { BookingButton } from './Booking'
import { ArrowRight } from 'lucide-react'
import Layout from '../components/Layout'
import { groups, fold, vnd } from '../data'
import { IMG } from '../images'

export default function Prices() {
  const [q, setQ] = useState('')
  const [slug, setSlug] = useState('')
  const [sel, setSel] = useState({})

  const key = fold(q.trim())
  const shown = useMemo(() => groups
    .filter(g => !slug || g.slug === slug)
    .map(g => ({ ...g, items: key ? g.items.filter(i => fold(i.name).includes(key)) : g.items }))
    .filter(g => g.items.length), [key, slug])

  const toggle = id => setSel(s => ({ ...s, [id]: !s[id] }))
  const picked = groups.flatMap(g => g.items.map(i => ({ ...i, id: `${g.slug}|${i.name}` }))).filter(i => sel[i.id])
  const total = picked.reduce((s, i) => s + i.price, 0)

  return (
    <Layout>
      <section className="section prices">
        <p className="eyebrow">BẢNG GIÁ</p>
        <h1 className="h2">Bảng giá dịch vụ nha khoa 2026</h1>
        <div className="pfilter">
          <label>Chọn dịch vụ
            <select value={slug} onChange={e => setSlug(e.target.value)}>
              <option value="">Tất cả dịch vụ</option>
              {groups.map(g => <option key={g.slug} value={g.slug}>{g.name}</option>)}
            </select>
          </label>
          <input className="svcsearch" value={q} onChange={e => setQ(e.target.value)} placeholder="Tìm dịch vụ, ví dụ: nhổ, sứ, tẩy..." />
        </div>

        {shown.map(g => (
          <div className="pgrp" id={g.slug} key={g.slug}>
            <table className="ptable">
              <thead><tr><th>{g.name}</th><th>Giá</th><th>Chọn</th></tr></thead>
              <tbody>
                {g.items.map(i => {
                  const id = `${g.slug}|${i.name}`
                  return (
                    <tr key={id} className={sel[id] ? 'on' : ''} onClick={() => toggle(id)}>
                      <td>{i.name}</td>
                      <td className="pprice">{vnd(i.price)}</td>
                      <td><input type="checkbox" checked={!!sel[id]} onChange={() => toggle(id)} onClick={e => e.stopPropagation()} aria-label={`Chọn ${i.name}`} /></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            <aside className="pimg"><img src={IMG.group(g.slug)} alt={g.name} loading="lazy" /></aside>
          </div>
        ))}
        {!shown.length && <p>Không tìm thấy dịch vụ phù hợp. Thử gõ từ ngắn hơn.</p>}

        <div className="pbar" role="region" aria-label="Dịch vụ đã chọn và đặt lịch">
          <div aria-live="polite" aria-atomic="true">
            {picked.length ? <>
              <span>Đã chọn {picked.length} dịch vụ</span>
              <p>Tạm tính <b>{vnd(total)}</b></p>
            </> : <b>Chưa chọn dịch vụ?</b>}
            <small>{picked.length ? 'Giá tham khảo, có thể thay đổi sau khi khám.' : 'Bạn có thể đặt lịch để bác sĩ tư vấn.'}</small>
          </div>
          <BookingButton services={picked.map(i => i.name)}>Đặt lịch khám <ArrowRight size={16} /></BookingButton>
        </div>
      </section>
    </Layout>
  )
}
