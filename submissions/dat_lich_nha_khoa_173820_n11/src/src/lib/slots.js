import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import { timeSlots } from '../data'

export const FULL_MESSAGE = 'Hiện đã hết chỗ cho khoảng thời gian này, vui lòng chọn mốc thời gian khác.'
export const TAKEN_MESSAGE = 'Tài khoản này đã có lịch hẹn vào giờ này. Vui lòng chọn giờ khác.'
const clock = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Asia/Ho_Chi_Minh', dateStyle: 'short', timeStyle: 'short', hourCycle: 'h23',
})
const now = () => clock.format(new Date())
export const today = () => now().slice(0, 10)
export const isPast = (date, time) => date + ' ' + time <= now()

// Cập nhật theo phút của phòng khám, không chờ lượt tải danh sách tiếp theo.
export function useNoShowCutoff() {
  const [minute, setMinute] = useState(Date.now)
  useEffect(() => {
    let timer
    const sync = () => {
      clearTimeout(timer)
      if (document.hidden) return
      const time = Date.now()
      setMinute(time)
      timer = setTimeout(sync, 60000 - time % 60000)
    }
    sync()
    document.addEventListener('visibilitychange', sync)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])
  return clock.format(minute - 25 * 60000)
}

export function slotError(error) {
  if (error.message === 'ACCOUNT_SLOT_TAKEN') return TAKEN_MESSAGE
  if (error.message === 'SLOT_FULL') return FULL_MESSAGE
  if (error.message === 'SLOT_PAST') return 'Khung giờ này đã qua. Vui lòng chọn giờ khác.'
  if (error.message === 'INVALID_SLOT') return 'Vui lòng chọn khung giờ làm việc của phòng khám.'
}

export function useSlots(date, editId = null) {
  const [result, setResult] = useState(null)
  const [version, setVersion] = useState(0)
  const validDate = date && date >= today()
  useEffect(() => {
    if (!validDate) return
    let disposed = false
    let pending = false
    async function load() {
      if (pending || document.hidden) return
      pending = true
      const { data, error } = await supabase.rpc('appointment_slot_blocks', { p_date: date, p_edit_id: editId })
      pending = false
      if (!disposed) setResult({
        date, editId, version, error,
        blocked: new Map(data?.map(row => [row.slot, row.account_taken ? TAKEN_MESSAGE : FULL_MESSAGE])),
      })
    }
    load()
    const timer = setInterval(load, 15000)
    window.addEventListener('focus', load)
    document.addEventListener('visibilitychange', load)
    return () => {
      disposed = true
      clearInterval(timer)
      window.removeEventListener('focus', load)
      document.removeEventListener('visibilitychange', load)
    }
  }, [date, editId, validDate, version])

  const current = result && result.date === date && result.editId === editId && result.version === version ? result : null
  const ready = Boolean(validDate && current && !current.error)
  const reason = time => {
    if (!ready || !timeSlots.includes(time)) return ''
    if (isPast(date, time)) return 'Khung giờ này đã qua. Vui lòng chọn giờ khác.'
    return current.blocked.get(time) || ''
  }
  return {
    validDate, ready, error: current?.error, reason,
    available: time => ready && timeSlots.includes(time) && !reason(time),
    refresh: () => setVersion(v => v + 1),
  }
}
