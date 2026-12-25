const KEY = 'toanhung_access_token';
export const session = {
  get: () => sessionStorage.getItem(KEY),
  set: token => sessionStorage.setItem(KEY, token),
  clear: () => sessionStorage.removeItem(KEY),
};
export async function api(path, options = {}) {
  const { method = 'GET', body, formData, token } = options;
  const headers = {};
  const value = token ?? session.get();
  if (value) headers.Authorization = `Bearer ${value}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const response = await fetch(`/api${path}`, {
    method,
    headers,
    body: formData ?? (body !== undefined ? JSON.stringify(body) : undefined),
  });
  if (!response.ok) {
    let error;
    try { error = (await response.json()).error; } catch { /* ignore */ }
    throw new Error(error || (response.status === 401 ? 'Phiên đăng nhập không hợp lệ hoặc hết hạn.' :
      response.status === 403 ? 'Bạn không có quyền thực hiện thao tác này. Nếu bạn vừa đổi thông tin tài khoản, hãy đăng xuất rồi đăng nhập lại.' : `Lỗi HTTP ${response.status}`));
  }
  if (response.status === 204) return null;
  return response.json();
}
export async function download(path, filename) {
  const response = await fetch(`/api${path}`, { headers: { Authorization: `Bearer ${session.get()}` } });
  if (!response.ok) throw new Error(`Không thể tải tệp (HTTP ${response.status})`);
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');anchor.href = url;anchor.download = filename;document.body.append(anchor);anchor.click();anchor.remove();
  URL.revokeObjectURL(url);
}
export const fmt = value => value === null || value === undefined || value === '' ? '—' : String(value);
export const date = value => value ? new Date(value).toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' }) : '—';
export const dateOnly = value => value ? String(value).slice(0, 10).split('-').reverse().join('/') : '—';
export const localDate = () => new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Ho_Chi_Minh',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
export const number = v => Number(v || 0).toLocaleString('vi-VN');
export const valueOf = form => Object.fromEntries(new FormData(form).entries());
export const numeric = (value) => value === '' || value === undefined || value === null ? null : Number(value);
export const asInstant = localValue => localValue ? new Date(localValue).toISOString() : null;
export const roleNames = {
  DIRECTOR:'Giám đốc', ACCOUNTANT:'Kế toán', VTTB_HEAD:'Trưởng phòng VTTBYT',
  VTTB_STAFF:'Nhân viên VTTBYT', TECHNICIAN:'Nhân viên kỹ thuật', CLINIC_STAFF:'Nhân viên phòng khám',
};
export const genderNames = {MALE:'Nam',FEMALE:'Nữ',OTHER:'Khác',UNDISCLOSED:'Chưa cập nhật'};
export const genderOptions = [{value:'MALE',label:'Nam'},{value:'FEMALE',label:'Nữ'},{value:'OTHER',label:'Khác'},{value:'UNDISCLOSED',label:'Chưa cập nhật'}];
export const statusNames = {
  IN_STOCK:'Trong kho', IN_USE:'Đang sử dụng', BROKEN:'Báo hỏng', IN_REPAIR:'Đang sửa', OUT_OF_SERVICE:'Ngừng sử dụng',
  NEW:'Mới', PROPOSED:'Đã đề xuất', APPROVED:'Đã duyệt', ISSUED:'Đã xuất', PARTIAL_RECEIVED:'Nhận một phần', RECEIVED:'Đã nhận', REJECTED:'Từ chối',
  ASSESSED:'Đã đánh giá', ASSIGNED:'Đã giao kỹ thuật', IN_PROGRESS:'Đang xử lý', WAITING_CONFIRM:'Chờ phòng xác nhận', COMPLETED:'Hoàn tất',
  PENDING:'Chờ duyệt', OPEN:'Chưa hoàn thành', MAINTENANCE:'Bảo dưỡng', INSPECTION:'Kiểm định', REPAIR:'Sửa chữa', REPLACE:'Điều chuyển thiết bị thay',
};
export const status = text => statusNames[text] || text || '—';
