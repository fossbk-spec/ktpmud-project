// Bật true khi đã cài xong email gửi mã (SMTP) để yêu cầu mã OTP lúc đăng ký.
export const REQUIRE_OTP = false

export const POINTS = { perService: 10, bigBill: 30, bigBillThreshold: 5000000 }
export const TIERS = [
  { name: 'Đồng', min: 0 }, { name: 'Bạc', min: 100 },
  { name: 'Vàng', min: 300 }, { name: 'Kim cương', min: 600 },
]
// Giữ khớp với hàm redeem_voucher trong supabase/phase2.sql
export const REWARDS = [{ points: 500, percent: 5 }, { points: 1000, percent: 10 }]
