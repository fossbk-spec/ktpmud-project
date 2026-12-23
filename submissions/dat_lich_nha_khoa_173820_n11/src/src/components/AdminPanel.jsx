import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { RefreshCw, Check, BadgeCheck, Ban, CalendarClock, CalendarDays, UserX, Trash2 } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { fold, vnd } from '../data'
import { TIERS, POINTS } from '../config'
import ApptTable, { STATUS, fmtDate } from './ApptTable'
import Pager from './Pager'
import { today, useNoShowCutoff, useSlots, slotError } from '../lib/slots'
import TimeSlots from './TimeSlots'

const SIZE = 10
const tierOf = p => [...TIERS].reverse().find(t => p >= t.min).name
const clamp = (list, page) => { const pages = Math.max(1, Math.ceil(list.length / SIZE)); const cur = Math.min(page, pages); return [cur, list.slice((cur - 1) * SIZE, cur * SIZE)] }

export function useAdminData(enabled, scheduleDay) {
  const [result, setResult] = useState(null)
  const [members, setMembers] = useState([])
  const [err, setErr] = useState('')
  const request = useRef(null)
  const load = useCallback(async () => {
    const id = Symbol()
    request.current = id
    const appointments = supabase.from('appointments').select('*')
    const [a, m] = await Promise.all([
      scheduleDay
        ? appointments.eq('appt_date', scheduleDay).order('appt_time').order('created_at')
        : appointments.order('created_at', { ascending: false }),
      supabase.from('profiles').select('*').order('created_at', { ascending: false }),
    ])
    if (request.current !== id) return
    if (a.error || m.error) return setErr('Không tải được dữ liệu: ' + (a.error || m.error).message)
    setErr(''); setResult({ day: scheduleDay, appts: a.data }); setMembers(m.data)
  }, [scheduleDay])
  useEffect(() => {
    if (!enabled) return
    const refresh = () => { if (!document.hidden) load() }
    refresh()
    const timer = setInterval(refresh,30000)
    window.addEventListener('inbox-refresh',refresh)
    document.addEventListener('visibilitychange',refresh)
    return () => {
      request.current = null
      clearInterval(timer)
      window.removeEventListener('inbox-refresh',refresh)
      document.removeEventListener('visibilitychange',refresh)
    }
  }, [enabled, load])
  const ready = result?.day === scheduleDay && result !== null
  return { appts: ready ? result.appts : [], members, err, load, scheduleDay, ready }
}

function AppointmentDialog({ appointment, reschedule, onClose, onSuccess }) {
  const dialog = useRef(null)
  const [reason, setReason] = useState('')
  const [date, setDate] = useState(appointment.appt_date < today() ? today() : appointment.appt_date)
  const [time, setTime] = useState('')
  const slots = useSlots(reschedule ? date : '', appointment.id)
  const unchanged = date === appointment.appt_date && time === appointment.appt_time
  const valid = reschedule ? !unchanged && slots.available(time) : !!reason.trim()
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    const el = dialog.current
    el.showModal()
    return () => el.close()
  }, [])
  const submit = async e => {
    e.preventDefault()
    if (sending || !valid) return
    setSending(true)
    const { error } = reschedule
      ? await supabase.rpc('admin_reschedule_appointment', {
          aid: appointment.id, p_date: date, p_time: time,
          expected_date: appointment.appt_date, expected_time: appointment.appt_time, expected_status: appointment.status,
        })
      : await supabase.rpc('staff_cancel_appointment', { aid: appointment.id, p_reason: reason.trim() })
    setSending(false)
    if (error) {
      const blocked = slotError(error)
      if (blocked) {
        setTime('')
        slots.refresh()
      }
      return setError(blocked || (reschedule
        ? 'Không thể đổi lịch. Vui lòng tải lại danh sách để kiểm tra giờ và trạng thái.'
        : 'Không thể hủy lịch. Vui lòng tải lại danh sách để kiểm tra trạng thái.'))
    }
    onSuccess(reschedule ? 'Đã đổi lịch sang ' + time + ' ngày ' + fmtDate(date) + '.' : 'Đã hủy lịch.')
  }
  return createPortal(
    <dialog ref={dialog} className={reschedule ? 'book reschedule-dialog' : 'book cancel-dialog'} aria-labelledby="appointment-title"
      onCancel={e => { e.preventDefault(); if (!sending) onClose() }}>
      <div className="book__card">
        <header><h2 id="appointment-title">{reschedule ? 'Đổi lịch hẹn' : 'Hủy lịch hẹn'}</h2></header>
        <form onSubmit={submit}>
          <p><strong>{appointment.name}</strong> · {appointment.appt_time} ngày {fmtDate(appointment.appt_date)}</p>
          {reschedule ? <>
            <div className="field">
              <label>Ngày khám mới *
                <span className="sel">
                  <input type="date" required min={today()} value={date} disabled={sending}
                    onChange={e => { setDate(e.target.value); setTime(''); setError('') }} />
                  <CalendarDays size={20} />
                </span>
              </label>
            </div>
            <TimeSlots key={date} slots={slots} value={time} busy={sending}
              onChange={t => { setTime(t); setError('') }} />
            <small>{unchanged ? 'Vui lòng chọn khung giờ khác với lịch hiện tại.' :
              'Lịch mới giữ trạng thái “' + STATUS[appointment.status] + '”.'}
              {!appointment.user_id && ' Vui lòng gọi ' + appointment.phone + ' để báo giờ mới cho khách.'}</small>
          </> : <>
            <div className="field">
              <label>Lý do hủy lịch *
                <textarea rows={3} maxLength={500} required disabled={sending} value={reason}
                  onChange={e => setReason(e.target.value)} placeholder="Nhập lời giải thích cho khách hàng…" />
              </label>
            </div>
            <small>{appointment.user_id ? 'Khách sẽ thấy lý do trong mục Lịch hẹn của tôi.' : 'Khách vãng lai không có tài khoản. Vui lòng gọi ' + appointment.phone + ' để báo hủy.'}</small>
          </>}
          {error && <p className="err" role="alert">{error}</p>}
          <div className="book__foot">
            <button type="button" className="abtn" disabled={sending} onClick={onClose}>Giữ lịch</button>
            <button className="book__submit" disabled={sending || !valid}>{sending ? 'Đang lưu…' : reschedule ? 'Xác nhận đổi lịch' : 'Xác nhận hủy'}</button>
          </div>
        </form>
      </div>
    </dialog>, document.body,
  )
}

function DeleteCustomerDialog({ customer, onClose, onDeleted }) {
  const dialog = useRef(null)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    const el = dialog.current
    el.showModal()
    return () => el.close()
  }, [])

  const remove = async () => {
    if (sending || error) return
    setSending(true)
    try {
      const { data, error: failure } = await supabase.rpc('admin_delete_customer', {
        p_customer_id: customer.id,
      }).abortSignal(AbortSignal.timeout(20000))
      if (!failure && data === 'DELETED') return onDeleted()
      const messages = {
        ACTIVE_APPOINTMENTS: 'Khách còn lịch chờ hoặc đã xác nhận. Hãy xử lý các lịch này trước khi xóa tài khoản.',
        NOT_CUSTOMER: 'Tài khoản này không còn là khách hàng. Không thể xóa tài khoản nhân sự.',
        CUSTOMER_NOT_FOUND: 'Tài khoản này không còn trong danh sách.',
        FORBIDDEN: 'Chỉ quản trị viên mới có quyền xóa tài khoản khách hàng.',
        SESSION_EXPIRED: 'Phiên quản trị đã hết hạn. Vui lòng đăng nhập lại.',
      }
      setError(failure?.code === 'PGRST202'
        ? 'Chức năng xóa tài khoản chưa được cấu hình trên máy chủ.'
        : messages[data] || 'Chưa xác nhận được kết quả. Vui lòng tải lại danh sách để kiểm tra.')
    } catch {
      setError('Chưa xác nhận được kết quả. Vui lòng tải lại danh sách để kiểm tra.')
    } finally {
      setSending(false)
    }
  }

  return createPortal(
    <dialog ref={dialog} className="book cancel-dialog delete-dialog" aria-labelledby="delete-customer-title"
      onCancel={e => { e.preventDefault(); if (!sending) onClose() }}>
      <div className="book__card">
        <header><h2 id="delete-customer-title">Xóa tài khoản khách hàng?</h2></header>
        <div className="delete-dialog__blocked">
          <p><strong>{customer.full_name || 'Khách hàng'}</strong><br />
            {[customer.phone, customer.email].filter(Boolean).join(' · ') || customer.id}</p>
          {error ? <p role="alert" className="err">{error}</p> : <>
            <p>Khách sẽ mất hồ sơ, điểm thưởng, voucher và thông báo. Thao tác này không thể hoàn tác.</p>
            <p>Phòng khám vẫn giữ lịch sử hẹn đã đóng sau khi xóa tên, số điện thoại, ghi chú và lý do hủy.</p>
          </>}
          <div className="book__foot">
            <button className="abtn" disabled={sending} onClick={onClose}>{error ? 'Đóng' : 'Giữ tài khoản'}</button>
            {!error && <button className="book__submit" disabled={sending} onClick={remove}>
              {sending ? 'Đang xóa…' : 'Xóa vĩnh viễn'}
            </button>}
          </div>
        </div>
      </div>
    </dialog>, document.body,
  )
}

export default function AdminPanel({ data, isAdmin, focus }) {
  const { appts, members, err, load, scheduleDay, ready } = data
  const noShowCutoff = useNoShowCutoff()
  const [tab, setTab] = useState('appts')
  const [sub, setSub] = useState(scheduleDay ? 'active' : 'all')
  const [page, setPage] = useState(1)
  const [mpage, setMpage] = useState(1)
  const [q, setQ] = useState('')
  const [mq, setMq] = useState('')
  const [day, setDay] = useState(scheduleDay || '')
  const [done, setDone] = useState(null)
  const [dialog, setDialog] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [contact, setContact] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  const base = useMemo(() => {
    if (focus?.appointment_id) return appts.filter(a => a.id === focus.appointment_id)
    const k = fold(q.trim())
    return appts.filter(a => (!day || a.appt_date === day) && (!k || fold(`${a.name} ${a.phone} ${a.service}`).includes(k)))
  }, [appts, q, day, focus])
  const byStatus = s => s === 'all' ? base : base.filter(a =>
    s === 'active' ? ['pending','confirmed'].includes(a.status) : a.status === s)
  const list = byStatus(sub)
  const [cur, rows] = clamp(list, page)
  const mlist = useMemo(() => {
    const k = fold(mq.trim())
    return members.filter(m => !k || fold(`${m.full_name} ${m.phone || ''} ${m.email || ''}`).includes(k))
  }, [members, mq])
  const [mcur, mrows] = clamp(mlist, mpage)

  const run = async (fn, ok) => {
    setBusy(true); setMsg('')
    const { error, data: res } = await fn()
    setBusy(false)
    setMsg(error ? 'Lỗi: ' + error.message : ok(res))
    if (!error) load()
  }
  const approve = a => run(() => supabase.rpc('confirm_appointment', { aid: a.id }), () => 'Đã xác nhận lịch hẹn.')
  const markNoShow = a => {
    if (!window.confirm(`Xác nhận ${a.name} không đến khám lúc ${a.appt_time} ngày ${fmtDate(a.appt_date)}? Lịch sẽ đóng và không cộng điểm.`)) return
    setDone(null)
    run(() => supabase.rpc('mark_appointment_no_show', {
      aid: a.id, expected_date: a.appt_date, expected_time: a.appt_time,
    }), () => 'Đã ghi nhận khách không đến.')
  }
  const complete = () => {
    const d = done
    const amount = d.amount ? Number(String(d.amount).replace(/\D/g, '')) : null
    setDone(null)
    run(() => supabase.rpc('complete_appointment', { aid: d.a.id, p_amount: amount }),
      pts => `Đã ghi nhận sử dụng dịch vụ${d.a.user_id ? ` (+${pts} điểm cho thành viên)` : ' (khách vãng lai, không có điểm)'}.`)
  }
  const setRole = (c, role) => run(() => supabase.rpc('set_staff_role', { p_contact: c, p_role: role }),
    () => (role === 'subadmin' ? 'Đã cấp quyền phó quản trị.' : 'Đã gỡ quyền phó quản trị.'))
  const grant = async e => { e.preventDefault(); if (contact.trim()) { await setRole(contact, 'subadmin'); setContact('') } }

  const actions = a => !['pending', 'confirmed'].includes(a.status) ? null : (
    <>
      {a.status === 'pending' && <button className="abtn abtn--ok" disabled={busy} onClick={() => approve(a)}><Check size={14} /> Xác nhận</button>}
      {isAdmin && <button className="abtn" disabled={busy} onClick={() => setDialog({ appointment: a, reschedule: true })}><CalendarClock size={14} /> Đổi lịch</button>}
      <button className="abtn abtn--use" disabled={busy} onClick={() => setDone({ a, amount: '' })}><BadgeCheck size={14} /> Đã dùng dịch vụ</button>
      {a.status === 'confirmed' && a.appt_date + ' ' + a.appt_time <= noShowCutoff &&
        <button className="abtn abtn--no-show" disabled={busy} onClick={() => markNoShow(a)}><UserX size={14} /> Không đến</button>}
      <button className="abtn abtn--no" disabled={busy} onClick={() => setDialog({ appointment: a, reschedule: false })}><Ban size={14} /> Hủy</button>
    </>
  )
  const expand = a => done?.a.id === a.id && ['pending','confirmed'].includes(a.status) && (
    <div className="adone">
      <input inputMode="numeric" value={done.amount} onChange={e => setDone({ ...done, amount: e.target.value })} placeholder="Số tiền hóa đơn (đ), có thể bỏ trống" />
      <small>Trên {vnd(POINTS.bigBillThreshold)}: +{POINTS.bigBill} điểm, còn lại +{POINTS.perService} điểm</small>
      <div className="acts"><button className="abtn abtn--ok" disabled={busy} onClick={complete}>Lưu</button><button className="abtn" onClick={() => setDone(null)}>Đóng</button></div>
    </div>
  )
  const SUBS = [['all', 'Tất cả'], ['pending', STATUS.pending], ['confirmed', STATUS.confirmed], ['completed', STATUS.completed], ['cancelled', STATUS.cancelled], ['no_show', STATUS.no_show]]
  if (scheduleDay) SUBS.unshift(['active','Còn hiệu lực'])

  return (
    <div className="apanel">
      {isAdmin && deleteTarget && <DeleteCustomerDialog customer={deleteTarget}
        onClose={() => { setDeleteTarget(null); load() }}
        onDeleted={() => {
          setDeleteTarget(null)
          setMsg('Đã xóa tài khoản khách hàng.')
          load()
        }} />}
      {dialog && <AppointmentDialog {...dialog} onClose={() => setDialog(null)} onSuccess={message => {
        setMsg(dialog.appointment.user_id ? message : message + ' Vui lòng gọi ' + dialog.appointment.phone + ' để thông báo cho khách.')
        setDialog(null)
        setDone(null)
        load()
      }} />}
      {!focus?.appointment_id && <div className="tabs">
        <button className={tab === 'appts' ? 'on' : ''} onClick={() => setTab('appts')}>Lịch hẹn</button>
        <button className={tab === 'members' ? 'on' : ''} onClick={() => setTab('members')}>Thành viên</button>
        {isAdmin && <button className={tab === 'roles' ? 'on' : ''} onClick={() => setTab('roles')}>Phân quyền</button>}
        <button className="lnk" onClick={load}><RefreshCw size={14} /> Tải lại</button>
      </div>}
      {(msg || err) && <p className="mmsg" role="status">{msg || err}</p>}

      {tab === 'appts' && (
        <>
          {!focus?.appointment_id && <div className="stabs">{SUBS.map(([k, l]) => <button key={k} className={sub === k ? 'on' : ''} onClick={() => { setSub(k); setPage(1) }}>{l} ({byStatus(k).length})</button>)}</div>}
          {!focus?.appointment_id && <div className="afilter">
            <input value={q} onChange={e => { setQ(e.target.value); setPage(1) }} placeholder="Tìm tên, số điện thoại, dịch vụ..." />
            {!scheduleDay && <input type="date" value={day} onChange={e => { setDay(e.target.value); setPage(1) }} />}
            {(q || (day && !scheduleDay)) && <button className="abtn" onClick={() => { setQ(''); setDay(scheduleDay || ''); setPage(1) }}>Xóa lọc</button>}
          </div>}
          {!ready ? !err && <p className="empty" role="status">Đang tải lịch hẹn…</p>
            : rows.length ? <ApptTable admin rows={rows} start={(cur - 1) * SIZE} renderActions={actions} renderExpand={expand} />
            : <p className="empty">Không có lịch hẹn phù hợp.</p>}
          <Pager total={list.length} page={cur} size={SIZE} onPage={setPage} />
        </>
      )}

      {tab === 'members' && (
        <>
          <div className="afilter"><input value={mq} onChange={e => { setMq(e.target.value); setMpage(1) }} placeholder="Tìm tên, số điện thoại, email..." /></div>
          <div className="tscroll">
            <table className="atbl">
              <thead><tr><th>STT</th><th>Họ tên</th><th>Số điện thoại</th><th>Email</th><th>Điểm / Hạng</th><th>Ngày tham gia</th>{isAdmin && <th>Thao tác</th>}</tr></thead>
              <tbody>
                {mrows.map((m, i) => (
                  <tr key={m.id}>
                    <td>{String((mcur - 1) * SIZE + i + 1).padStart(2, '0')}</td>
                    <td><b>{m.full_name || (m.role === 'admin' ? 'Quản trị viên' : m.role === 'subadmin' ? 'Phó quản trị' : '—')}</b></td><td>{m.phone || '—'}</td><td>{m.email}</td>
                    <td>{m.role === 'customer' ? `${m.points} điểm · ${tierOf(m.points)}` : <span className="st st--completed">{m.role === 'admin' ? 'Quản trị viên' : 'Phó quản trị'}</span>}</td>
                    <td>{new Date(m.created_at).toLocaleDateString('vi-VN')}</td>
                    {isAdmin && <td>{m.role === 'customer'
                      ? <button className="abtn abtn--no" disabled={busy}
                          aria-label={'Xóa tài khoản của ' + (m.full_name || m.email || m.phone)}
                          onClick={() => { setMsg(''); setDeleteTarget(m) }}>
                          <Trash2 size={14} /> Xóa
                        </button>
                      : '—'}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!mrows.length && <p className="empty">Không có thành viên phù hợp.</p>}
          <Pager total={mlist.length} page={mcur} size={SIZE} onPage={setMpage} label="thành viên" />
        </>
      )}

      {tab === 'roles' && isAdmin && (
        <div className="rolebox">
          <p>Phó quản trị xem và xử lý lịch hẹn, xem thông tin thành viên, nhưng không thể cấp quyền cho người khác. Tài khoản cần đã đăng ký trên web.</p>
          <form className="afilter" onSubmit={grant}>
            <input value={contact} onChange={e => setContact(e.target.value)} placeholder="Email hoặc số điện thoại" />
            <button className="btn btn--green" disabled={busy}>Cấp quyền</button>
          </form>
          <h3>Tài khoản quản trị</h3>
          {members.filter(m => m.role !== 'customer').map(m => (
            <div className="arow" key={m.id}>
              <div><b>{m.full_name || m.email}</b><p>{m.email}{m.phone ? ` · ${m.phone}` : ''}</p></div>
              <div className="aside">
                <span className="st st--completed">{m.role === 'admin' ? 'Quản trị viên' : 'Phó quản trị'}</span>
                {m.role === 'subadmin' && <button className="abtn abtn--no" onClick={() => window.confirm('Gỡ quyền phó quản trị của tài khoản này?') && setRole(m.email, 'customer')}>Gỡ quyền</button>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
