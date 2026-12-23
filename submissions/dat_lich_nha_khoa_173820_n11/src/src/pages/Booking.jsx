import { useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { CalendarDays, ArrowRight, CheckCircle2, X } from 'lucide-react'
import { generalConsultation } from '../data'
import TimeSlots from '../components/TimeSlots'
import { slotError, today, useSlots } from '../lib/slots'
import { supabase } from '../lib/supabase'
import { useAuth, normPhone } from '../auth'
import '../pages.css'

function Field({ label, err, req, children }) {
  return (
    <div className="field">
      <label>{label}{req && ' *'}{children}</label>
      {err && <p className="err" role="alert">{err}</p>}
    </div>
  )
}

export function BookingButton({ className = 'btn btn--green', children, services, onBooked }) {
  const [open, setOpen] = useState(false)
  return <>
    <button type="button" className={className} aria-haspopup="dialog" onClick={() => setOpen(true)}>{children}</button>
    {open && <Booking services={services} onDismiss={() => setOpen(false)} onBooked={onBooked} />}
  </>
}

export default function Booking({ services = [], onDismiss, onBooked }) {
  const dialog = useRef(null)
  const { session, profile } = useAuth()
  const [fields, setFields] = useState({ date: '', time: '', note: '' })
  const [errs, setErrs] = useState({})
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const staff = ['admin','subadmin'].includes(profile?.role)
  const name = fields.name ?? (staff ? '' : profile?.full_name ?? '')
  const phone = fields.phone ?? (staff ? '' : profile?.phone ?? '')
  const slots = useSlots(sent ? '' : fields.date)

  useLayoutEffect(() => {
    const el = dialog.current
    el.showModal()
    return () => el.close()
  }, [])

  const dismiss = () => {
    if (busy) return
    onDismiss()
    if (sent) onBooked?.()
  }
  const change = (key, value) => {
    const reset = key === 'date' ? { time: '' } : {}
    setFields({ ...fields, ...reset, [key]: value })
    setErrs({ ...errs, ...reset, [key]: null, form: null })
  }
  const set = key => e => change(key, e.target.value)

  const submit = async ev => {
    ev.preventDefault()
    if (busy) return
    const e = {}
    if (!name.trim()) e.name = 'Vui lòng nhập họ tên.'
    if (!/^(0|\+84)\d{9}$/.test(phone.replace(/\s/g, ''))) e.phone = 'Số điện thoại chưa đúng (ví dụ 0912345678).'
    if (!fields.date) e.date = 'Vui lòng chọn ngày.'
    else if (fields.date < today()) e.date = 'Ngày khám không được ở quá khứ.'
    else if (!slots.available(fields.time)) e.time = slots.reason(fields.time) || 'Vui lòng chọn khung giờ.'
    setErrs(e)
    if (Object.keys(e).length) return
    setBusy(true)
    try {
      const { error } = await supabase.from('appointments').insert({
        user_id: staff ? null : session?.user.id ?? null, name: name.trim(), phone: normPhone(phone),
        // appointments.service là NOT NULL, kể cả khi khách chưa biết cần điều trị gì.
        service: services.join('; ') || generalConsultation,
        appt_date: fields.date, appt_time: fields.time, note: fields.note.trim() || null,
      })
      if (error) throw error
      setSent(true)
    } catch (error) {
      const reason = slotError(error)
      if (reason) {
        slots.refresh()
        setFields(f => ({ ...f, time: '' }))
        setErrs({ time: reason })
      } else setErrs({ form: 'Chưa gửi được yêu cầu, vui lòng thử lại hoặc gọi hotline.' })
    } finally {
      setBusy(false)
    }
  }

  return createPortal(
    <dialog className="book" ref={dialog} aria-labelledby="booking-title"
      onCancel={e => { e.preventDefault(); dismiss() }}
      onClick={e => { if (e.target === e.currentTarget) dismiss() }}>
      <div className="book__card">
        <header>
          <h2 id="booking-title">{sent ? 'Đã gửi yêu cầu đặt lịch' : 'Đặt lịch khám'}</h2>
          <button type="button" className="book__close" aria-label="Đóng" onClick={dismiss} disabled={busy}><X size={22} /></button>
        </header>
        {sent ? (
          <div className="book__ok" role="status">
            <CheckCircle2 size={48} />
            {staff ? <p>Đã ghi nhận lịch của {name}. Vui lòng liên hệ {phone} để xác nhận lịch cho khách.</p>
              : <p>Cảm ơn {name}. Phòng khám sẽ liên hệ qua số {phone} để xác nhận. Lịch hẹn chỉ có hiệu lực sau khi được xác nhận.</p>}
            <button type="button" className="book__submit" onClick={dismiss}>Hoàn tất</button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <small>{staff ? 'Đặt hộ khách vãng lai · Lịch không gắn với tài khoản nhân viên.' : '* Thông tin bắt buộc'}</small>
            <div className="two">
              <Field label="Họ và tên" err={errs.name} req><input required value={name} onChange={set('name')} placeholder="Nhập họ tên của bạn" autoComplete="name" /></Field>
              <Field label="Số điện thoại" err={errs.phone} req><input required value={phone} onChange={set('phone')} placeholder="Nhập số điện thoại" type="tel" autoComplete="tel" /></Field>
            </div>
            {services.length > 0 && (
              <div className="book__services">
                <b>Dịch vụ quan tâm</b>
                <ul className="pickedlist">{services.map((n, i) => <li key={i}>{n}</li>)}</ul>
              </div>
            )}
            <Field label="Ngày mong muốn" err={errs.date} req>
              <span className="sel"><input required type="date" min={today()} disabled={busy} value={fields.date} onChange={set('date')} /><CalendarDays size={20} /></span>
            </Field>
            <TimeSlots key={fields.date} slots={slots} value={fields.time} onChange={time => change('time', time)} error={errs.time} busy={busy} />
            <Field label="Lời nhắn cho phòng khám">
              <textarea rows={2} value={fields.note} onChange={set('note')} placeholder="Chia sẻ điều bạn muốn được tư vấn (không bắt buộc)" />
            </Field>
            <small>Thông tin của bạn được dùng để liên hệ tư vấn và xác nhận lịch hẹn.</small>
            {errs.form && <p className="err" role="alert">{errs.form}</p>}
            <div className="book__foot">
              <small>Lịch hẹn chỉ có hiệu lực sau khi phòng khám xác nhận.</small>
              <button type="submit" className="book__submit" disabled={busy || !slots.available(fields.time)}>{busy ? 'Đang gửi...' : 'Đặt lịch khám'} <ArrowRight size={18} /></button>
            </div>
          </form>
        )}
      </div>
    </dialog>,
    document.body,
  )
}
