import { Fragment } from 'react'
import { vnd } from '../data'

export const STATUS = { pending: 'Chờ xác nhận', confirmed: 'Đã xác nhận', cancelled: 'Đã hủy', completed: 'Đã hoàn thành', no_show: 'Không đến' }
export const fmtDate = d => d.split('-').reverse().join('/')

// Bảng lịch hẹn dùng chung cho khách và admin
const svc = a => <td><b>{a.service}</b></td>
const when = a => <td className="c-time"><b>{a.appt_time}</b><small>{fmtDate(a.appt_date)}</small></td>
const cus = a => <td><b>{a.name}</b><small>{a.phone}</small>{!a.user_id && a.phone && <small>Khách vãng lai</small>}</td>

export default function ApptTable({ rows, start = 0, admin, renderActions, renderExpand }) {
  return (
    <div className="tscroll">
      <table className={`atbl atbl--fixed ${admin ? 'atbl--adm' : ''}`}>
        <thead>
          <tr>
            <th className="c-stt">STT</th>
            {admin ? <><th className="c-cus">Khách</th><th className="c-time">Thời gian</th><th className="c-svc">Dịch vụ</th></>
              : <><th className="c-svc">Dịch vụ</th><th className="c-time">Thời gian</th></>}
            <th>Ghi chú</th><th className="c-st">Trạng thái</th><th className="c-act">Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((a, i) => {
            const extra = renderExpand?.(a)
            const acts = renderActions?.(a)
            return (
              <Fragment key={a.id}>
                <tr>
                  <td className="c-stt">{String(start + i + 1).padStart(2, '0')}</td>
                  {admin ? <>{cus(a)}{when(a)}{svc(a)}</> : <>{svc(a)}{when(a)}</>}
                  <td className="anote">
                    {a.note || (!a.cancellation_reason && '—')}
                    {a.status === 'cancelled' && a.cancellation_reason && (
                      <p className="cancel-reason"><strong>Lý do phòng khám hủy</strong>{a.cancellation_reason}</p>
                    )}
                  </td>
                  <td>
                    <span className={`st st--${a.status}`}>{STATUS[a.status]}</span>
                    {a.status === 'completed' && (a.user_id || !admin) && <small className="pts">+{a.points_awarded} điểm{admin && a.amount ? ` · ${vnd(a.amount)}` : ''}</small>}
                  </td>
                  <td className="acol">{acts ? <div className="acts">{acts}</div> : <span className="dash">—</span>}</td>
                </tr>
                {extra && <tr className="xrow"><td colSpan={admin ? 7 : 6}>{extra}</td></tr>}
              </Fragment>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
