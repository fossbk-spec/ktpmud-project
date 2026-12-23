import { groups } from './content/priceList'

export { groups }
// 8 nhóm dịch vụ hiện ở trang chủ
export const FEATURED = ['implant', 'nguoi-lon', 'tre-em', 'han-rang', 'su-co-dinh', 'chinh-nha', 'tay-trang', 'cao-rang']
export const featured = FEATURED.map(s => groups.find(g => g.slug === s))
export const generalConsultation = 'Khám & tư vấn tổng quát'
export const bookingServices = [generalConsultation, ...groups.map(g => g.name)]

export const timeSlots = (() => {
  const out = []
  for (const [a, b] of [[8, 11.5], [13.5, 17]])
    for (let t = a; t <= b; t += 0.5) out.push(`${String(Math.floor(t)).padStart(2, '0')}:${t % 1 ? '30' : '00'}`)
  return out
})()

// Bỏ dấu để tìm kiếm không phân biệt dấu: "nieng" khớp "Niềng"
export const fold = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd')
export const vnd = n => n.toLocaleString('vi-VN') + 'đ'
