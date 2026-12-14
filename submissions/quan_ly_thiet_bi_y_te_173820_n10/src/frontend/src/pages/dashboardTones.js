// Quy tắc màu CHỈ dành cho các thẻ Tổng quan.
// Không thay đổi dữ liệu, thứ tự, phép tính hoặc API /reports/overview.
export const DASHBOARD_METRICS = [
  {key: 'devices', label: 'Thiết bị được phép xem'},
  {key: 'brokenDevices', label: 'Thiết bị đang hỏng/sửa'},
  {key: 'openRepairs', label: 'Phiếu sửa chữa chưa đóng'},
  {key: 'urgentRepairs', label: 'Yêu cầu khẩn'},
  {key: 'pendingMaterialRequests', label: 'Phiếu vật tư chưa hoàn tất'},
  {key: 'dueMaintenance', label: 'Bảo dưỡng đến hạn trong 30 ngày'},
  {key: 'dueInspections', label: 'Kiểm định đến hạn trong 30 ngày'},
  {key: 'rooms', label: 'Phòng đang theo dõi'}
];

// Giữ yêu cầu trước: bảo dưỡng/kiểm định đỏ cả khi bằng 0.
// Theo yêu cầu mới: thêm phiếu sửa chữa chưa đóng vào nhóm luôn đỏ.
const alwaysRed = new Set([
  'brokenDevices', 'openRepairs', 'urgentRepairs',
  'dueMaintenance', 'dueInspections'
]);
const alwaysGreen = new Set(['devices', 'rooms']);

export function dashboardMetricTone(key, _value) {
  if (alwaysGreen.has(key)) return 'success';
  if (alwaysRed.has(key)) return 'danger';
  if (key === 'pendingMaterialRequests') return 'accent';
  return 'neutral';
}
