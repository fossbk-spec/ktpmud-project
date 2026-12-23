import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { Crown, Gift, LogOut, Pencil, Ban } from 'lucide-react'
import Layout from '../components/Layout'
import ApptTable, { fmtDate, STATUS } from '../components/ApptTable'
import TimeSlots from '../components/TimeSlots'
import { isPast, slotError, today, useSlots } from '../lib/slots'
import Pager from '../components/Pager'
import AdminPanel, { useAdminData } from '../components/AdminPanel'
import DeleteAccount from '../components/DeleteAccount'
import { supabase } from '../lib/supabase'
import { useAuth } from '../auth'
import { bookingServices, generalConsultation, vnd } from '../data'
import { BookingButton } from './Booking'
import { TIERS, REWARDS, POINTS } from '../config'

const SIZE = 10
const num = n => n.toLocaleString('vi-VN')
const TABS = [['all', 'Tất cả'], ['upcoming', 'Sắp tới'], ['completed', STATUS.completed], ['cancelled', STATUS.cancelled], ['no_show', STATUS.no_show]]
const inTab = (a, k) => k === 'all' || (k === 'upcoming' ? ['pending', 'confirmed'].includes(a.status) : a.status === k)

export default function Member() {
  const nav = useNavigate()
  const [params] = useSearchParams()
  const noticeId = params.get('notice')
  const [notice,setNotice] = useState(null)
  const { session, profile, loading, signOut, clearDeletedSession, refreshProfile } = useAuth()
  const uid = session?.user.id
  const pid = profile?.id
  const isStaff = ['admin', 'subadmin'].includes(profile?.role)
  const focus = notice && notice.id === noticeId && notice.user_id === uid ? notice : null
  const scheduleDay = isStaff && ['daily_schedule','calls'].includes(focus?.kind) ? focus.reminder_day : null
  const adm = useAdminData(isStaff, scheduleDay)
  const [appts, setAppts] = useState([])
  const [vouchers, setVouchers] = useState([])
  const [tab, setTab] = useState('all')
  const [page, setPage] = useState(1)
  const [reward, setReward] = useState(false)
  const [edit, setEdit] = useState(null)
  const [saving, setSaving] = useState(false)
  const slots = useSlots(edit?.appt_date || '', edit?.id)
  const previous = useRef([])
  const request = useRef(null)
  const [msg, setMsg] = useState('')
  const [leaving, setLeaving] = useState(false)

  const loadAppointments = useCallback(async () => {
    const id = Symbol()
    request.current = id
    const { data, error } = await supabase.from('appointments').select('*').eq('user_id', uid).order('appt_date', { ascending: false })
    if (id !== request.current || error) return
    const active = new Set(previous.current.filter(a => inTab(a, 'upcoming')).map(a => a.id))
    const cancelled = data.find(a => active.has(a.id) && a.status === 'cancelled' && a.cancellation_reason)
    if (cancelled) setMsg(`Phòng khám đã hủy lịch ${cancelled.appt_time} ngày ${fmtDate(cancelled.appt_date)}. Lý do: ${cancelled.cancellation_reason}`)
    previous.current = data
    setAppts(data)
    setEdit(e => e && data.some(a => a.id === e.id && inTab(a, 'upcoming')) ? e : null)
  }, [uid])
  const load = useCallback(() => {
    loadAppointments()
    supabase.from('vouchers').select('*').eq('user_id', uid).order('created_at', { ascending: false })
      .then(v => { if (!v.error) setVouchers(v.data) })
  }, [uid, loadAppointments])
  useEffect(() => {
    if (!uid || uid !== pid || isStaff) return
    load()
    const refresh = () => { if (!document.hidden) loadAppointments() }
    const timer = setInterval(refresh, 15000)
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      request.current = null
      previous.current = []
      clearInterval(timer)
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [uid, pid, isStaff, load, loadAppointments])

  useEffect(() => {
    if (!noticeId || !uid || uid !== pid) return
    let active = true
    const resolve = async () => {
      const { data } = await supabase.from('notifications').select('id,user_id,appointment_id,kind,title,reminder_day')
        .eq('user_id',uid).eq('id',noticeId).maybeSingle()
      if (!active) return
      setNotice(data || { id:noticeId, user_id:uid, title:'Thông báo không còn khả dụng.' })
      setTab('all'); setPage(1)
      if (data) {
        window.requestAnimationFrame(() => document.getElementById('notice-focus')?.scrollIntoView())
        await supabase.from('notifications').update({is_read:true}).eq('id',noticeId).eq('user_id',uid)
        window.dispatchEvent(new Event('inbox-refresh'))
      }
    }
    resolve()
    return () => { active = false }
  },[uid,pid,noticeId])
  if (leaving) return null
  if (!loading && !session) return <Navigate to="/dang-nhap" replace state={{ from: '/thanh-vien' + (noticeId ? '?notice='+noticeId : '') }} />
  if (!profile) return <Layout><main className="acc"><p>Đang tải...</p></main></Layout>

  const out = async () => { setLeaving(true); await signOut(); nav('/') }
  const afterDelete = async () => {
    setLeaving(true)
    await clearDeletedSession(uid)
    nav('/dang-nhap', { replace: true, state: { accountDeleted: true } })
  }
  const showActive = () => {
    if (noticeId) nav('/thanh-vien', { replace: true })
    setTab('upcoming')
    setPage(1)
    loadAppointments()
    requestAnimationFrame(() => document.getElementById('member-appointments')?.scrollIntoView({ block: 'center' }))
  }
  const d0 = new Date(profile.created_at)
  const since = `tháng ${String(d0.getMonth() + 1).padStart(2, '0')}/${d0.getFullYear()}`

  // --- thẻ điểm thưởng (khách)
  const pts = profile.points
  const lifetime = appts.filter(a => a.status === 'completed').reduce((s, a) => s + a.points_awarded, 0)
  const total = Math.max(lifetime, pts)
  const tier = [...TIERS].reverse().find(t => total >= t.min)
  const next = TIERS.find(t => t.min > total)
  const pct = next ? Math.round(((total - tier.min) / (next.min - tier.min)) * 100) : 100

  // --- danh sách lịch (khách): chia tab, mỗi trang 10 lịch
  const list = appts.filter(a => focus?.appointment_id ? a.id === focus.appointment_id : inTab(a, tab))
  const pages = Math.max(1, Math.ceil(list.length / SIZE))
  const cur = Math.min(page, pages)
  const rows = list.slice((cur - 1) * SIZE, cur * SIZE)

  const canChange = a => inTab(a, 'upcoming') && !isPast(a.appt_date, a.appt_time)
  const cancel = async a => {
    if (!window.confirm('Bạn chắc chắn muốn hủy lịch hẹn này?')) return
    const { error } = await supabase.rpc('cancel_appointment', { aid: a.id })
    setMsg(error ? 'Chưa hủy được, vui lòng thử lại.' : 'Đã hủy lịch hẹn.'); load()
  }
  const save = async () => {
    if (saving || !slots.available(edit.appt_time)) return
    setSaving(true)
    const { error } = await supabase.rpc('edit_appointment', { aid: edit.id, p_service: edit.service, p_date: edit.appt_date, p_time: edit.appt_time, p_note: edit.note || null })
    setSaving(false)
    if (error) {
      const reason = slotError(error)
      if (reason) slots.refresh()
      setEdit(e => e && { ...e, error: reason || 'Chưa lưu được, vui lòng thử lại.', appt_time: reason ? '' : e.appt_time })
      return
    }
    setEdit(null); setMsg('Đã cập nhật. Phòng khám sẽ xác nhận lại lịch mới.'); load()
  }
  const redeem = async r => {
    const { error } = await supabase.rpc('redeem_voucher', { pct: r.percent })
    setMsg(error ? 'Chưa đổi được: ' + error.message : `Đã đổi voucher giảm ${r.percent}%.`)
    refreshProfile(); load()
  }
  const set = k => e => setEdit({ ...edit, [k]: e.target.value, ...(k === 'appt_date' && { appt_time: '' }), error: '' })
  const actions = a => canChange(a) ? (
    <>
      <button className="abtn" disabled={saving} onClick={() => setEdit({ id: a.id, service: a.service, appt_date: a.appt_date, appt_time: a.appt_time, note: a.note })}><Pencil size={14} /> Sửa lịch</button>
      <button className="abtn abtn--no" disabled={saving} onClick={() => cancel(a)}><Ban size={14} /> Hủy lịch</button>
    </>
  ) : a.status === 'cancelled' ? (
    <BookingButton className="abtn abtn--link" services={a.service === generalConsultation ? [] : a.service.split('; ')} onBooked={load}>Đặt lại lịch →</BookingButton>
  ) : null
  const expand = a => canChange(a) && edit?.id === a.id && (
    <div className="aedit">
      <select disabled={saving} value={edit.service} onChange={set('service')}>{[...new Set([edit.service, ...bookingServices])].map(s => <option key={s}>{s}</option>)}</select>
      <input type="date" disabled={saving} min={today()} value={edit.appt_date} onChange={set('appt_date')} />
      <TimeSlots key={edit.appt_date} slots={slots} value={edit.appt_time} busy={saving} error={edit.error}
        onChange={time => setEdit({ ...edit, appt_time: time, error: '' })} />
      <textarea disabled={saving} rows={2} value={edit.note || ''} onChange={set('note')} placeholder="Ghi chú cho phòng khám" />
      <div className="acts"><button className="abtn abtn--ok" disabled={saving || !slots.available(edit.appt_time)} onClick={save}>Lưu thay đổi</button><button className="abtn" disabled={saving} onClick={() => setEdit(null)}>Đóng</button></div>
    </div>
  )

  // --- thống kê (admin)
  const count = s => adm.appts.filter(a => a.status === s).length
  const dayCount = adm.appts.filter(a => a.appt_date === (scheduleDay || today()) && ['pending', 'confirmed'].includes(a.status)).length

  return (
    <Layout onBooked={isStaff ? adm.load : load}>
      <main className="acc">
        <nav className="crumb"><Link to="/">← Trang chủ</Link></nav>
        <div className="acc__top">
          <h1>Tài khoản của tôi</h1>
          <button className="logout" onClick={out}><LogOut size={16} /> Đăng xuất</button>
        </div>

        <div className="acc__cards">
          <section className="pcard">
            <small className="lbl">HỒ SƠ CÁ NHÂN</small>
            <div className="pname">
              <h2>{profile.full_name || (isStaff ? 'Quản trị viên' : 'Thành viên')}</h2>
              {isStaff
                ? <span className="tierpill">{profile.role === 'admin' ? 'Quản trị viên' : 'Phó quản trị'}</span>
                : <><Crown size={20} className="crown" /><span className="tierpill">Hạng {tier.name}</span></>}
            </div>
            <p className="since">{isStaff ? 'Tài khoản' : 'Thành viên'} từ {since}</p>
            <hr />
            <div className="pinfo">
              <div><small>Số điện thoại</small><b>{profile.phone || '—'}</b></div>
              <div><small>Email</small><b>{profile.email}</b></div>
            </div>
            {profile.role === 'customer' && pid === uid && (
              <DeleteAccount key={uid} uid={uid} email={session.user.email}
                hasActive={appts.some(a => a.user_id === uid && inTab(a, 'upcoming'))}
                onViewActive={showActive} onDeleted={afterDelete} />
            )}
          </section>

          {isStaff ? (
            <section className="rcard">
              <div className="rcard__head"><small>{scheduleDay ? 'LỊCH NGÀY ' + fmtDate(scheduleDay) : 'QUẢN TRỊ NGỌC DIỆU'}</small></div>
              <div className="rcard__pts"><b>{count('pending')}</b><span>lịch chờ xác nhận</span></div>
              <div className="rstats">
                <div><b>{count('confirmed')}</b><small>Đã xác nhận</small></div>
                <div><b>{dayCount}</b><small>{scheduleDay ? 'Lịch còn hiệu lực' : 'Lịch hôm nay'}</small></div>
                <div><b>{adm.members.filter(m => m.role === 'customer').length}</b><small>Thành viên</small></div>
              </div>
            </section>
          ) : (
            <section className="rcard">
              <div className="rcard__head"><small>NGỌC DIỆU REWARDS</small><Crown size={26} /></div>
              <div className="rcard__pts">
                <b>{num(pts)}</b><span>điểm khả dụng</span>
                <button className="btn btn--gold" onClick={() => setReward(!reward)}><Gift size={16} /> Đổi thưởng</button>
              </div>
              <div className="rcard__row"><span>{next ? `Tiến tới hạng ${next.name}` : 'Bạn đang ở hạng cao nhất'}</span>{next && <span>{num(total)} / {num(next.min)} điểm</span>}</div>
              <div className="rbar"><i style={{ width: pct + '%' }} /></div>
              {next && <p className="rcard__tip">Thêm {num(next.min - total)} điểm để mở khóa đặc quyền mới</p>}
              <small>Tổng điểm đã tích lũy: {num(total)} điểm</small>
            </section>
          )}
        </div>

        {msg && <p className="mmsg" role="status">{msg}</p>}

        {!isStaff && reward && (
          <section className="acard acard--pad">
            <h2>Đổi thưởng</h2>
            <p>Mỗi lần sử dụng dịch vụ được cộng <b>{POINTS.perService} điểm</b>. Hóa đơn trên {vnd(POINTS.bigBillThreshold)} được cộng <b>{POINTS.bigBill} điểm</b>.</p>
            <div className="rw">
              {REWARDS.map(r => (
                <div key={r.points} className="rw__item">
                  <b>Voucher giảm {r.percent}%</b><span>{num(r.points)} điểm</span>
                  <button className="btn btn--green" disabled={pts < r.points} onClick={() => redeem(r)}>Đổi ngay</button>
                </div>
              ))}
            </div>
            <h3>Voucher của bạn</h3>
            {vouchers.length ? vouchers.map(v => <p key={v.id} className="vch"><b>{v.code}</b> giảm {v.percent}% · {v.used ? 'Đã dùng' : 'Chưa dùng'}</p>) : <p>Bạn chưa có voucher nào.</p>}
          </section>
        )}

        {focus && <div id="notice-focus" className="notice-focus" role="status">
          <b>{scheduleDay ? 'Lịch khám ngày ' + fmtDate(scheduleDay) : focus.title}</b><Link to="/thanh-vien" replace>Xem tất cả lịch →</Link>
        </div>}
        {isStaff ? (
          <section className="acard">
            <div className="acard__head"><div><h2>Quản trị</h2><p>Quản lý lịch hẹn, thành viên và phân quyền.</p></div></div>
            <AdminPanel key={focus?.id || 'main'} data={adm} isAdmin={profile.role === 'admin'} focus={focus} />
          </section>
        ) : (
          <section className="acard" id="member-appointments">
            <div className="acard__head">
              <div><h2>Lịch hẹn của tôi</h2><p>Quản lý các cuộc hẹn và hành trình chăm sóc nụ cười của bạn.</p></div>
              <BookingButton onBooked={load}>+ Đặt lịch mới</BookingButton>
            </div>
            <div className="stabs" hidden={!!focus?.appointment_id}>
              {TABS.map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => { setTab(k); setPage(1) }}>{l} ({appts.filter(a => inTab(a, k)).length})</button>)}
            </div>
            {rows.length
              ? <ApptTable rows={rows} start={(cur - 1) * SIZE} renderActions={actions} renderExpand={expand} />
              : <p className="empty">Chưa có lịch hẹn trong mục này. <BookingButton className="abtn abtn--link" onBooked={load}>Đặt lịch khám</BookingButton></p>}
            <Pager total={list.length} page={cur} size={SIZE} onPage={setPage} />
          </section>
        )}
      </main>
    </Layout>
  )
}
