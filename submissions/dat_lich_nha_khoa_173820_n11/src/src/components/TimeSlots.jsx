import { useState } from 'react'
import { Clock } from 'lucide-react'
import { timeSlots } from '../data'
import { FULL_MESSAGE, TAKEN_MESSAGE } from '../lib/slots'

export default function TimeSlots({ slots, value, onChange, error, busy }) {
  const [hint, setHint] = useState('')
  const message = slots.reason(hint) || slots.reason(value) || error
  return (
    <fieldset className="slots" disabled={busy}>
      <legend><Clock size={16} /> Khung giờ mong muốn *</legend>
      {!slots.validDate ? <p>Chọn ngày để xem giờ khám còn trống.</p>
        : slots.error ? <p role="alert">Chưa tải được giờ trống. <button type="button" className="lnk" onClick={slots.refresh}>Thử lại</button></p>
        : !slots.ready ? <p role="status">Đang kiểm tra chỗ trống…</p>
        : <>
          <div className="slots__grid">
            {timeSlots.map(t => {
              const reason = slots.reason(t)
              const label = reason === TAKEN_MESSAGE ? 'Trùng lịch' : reason === FULL_MESSAGE ? 'Hết chỗ' : 'Đã qua'
              return (
                <button key={t} type="button" aria-disabled={!!reason}
                  aria-pressed={!reason && value === t} aria-label={reason ? t + ' · ' + label : t}
                  onPointerEnter={e => { if (e.pointerType === 'mouse') setHint(t) }}
                  onPointerLeave={e => { if (e.pointerType === 'mouse') setHint('') }}
                  onFocus={() => setHint(t)} onBlur={() => setHint('')}
                  onClick={() => {
                    const blocked = slots.reason(t)
                    setHint(blocked ? t : '')
                    if (!blocked) onChange(t)
                  }}>
                  {t}{reason && <span>{label}</span>}
                </button>
              )
            })}
          </div>
          <p className={message ? 'slots__hint' : ''} aria-live="polite">
            {message || (timeSlots.some(slots.available) ? 'Giờ khám được tính theo giờ Việt Nam.' : 'Ngày này không còn giờ trống. Vui lòng chọn ngày khác.')}
          </p>
        </>}
      {!slots.validDate && error && <p className="err" role="alert">{error}</p>}
    </fieldset>
  )
}
