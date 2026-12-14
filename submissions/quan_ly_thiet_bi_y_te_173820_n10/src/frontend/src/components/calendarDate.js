/* Ngày chỉ dùng chuỗi YYYY-MM-DD, không chuyển múi giờ qua toISOString(). */
export const isISODate = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && (() => {
  const [y,m,d] = value.split('-').map(Number);
  const check = new Date(Date.UTC(y,m-1,d));
  return check.getUTCFullYear() === y && check.getUTCMonth() === m-1 && check.getUTCDate() === d;
})();
export const dateParts = iso => isISODate(iso) ? iso.split('-').map(Number) : null;
export const dateISO = (year,month,day) => `${String(year).padStart(4,'0')}-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
export const shiftDay = (iso, days) => {
  const parts = dateParts(iso);
  if (!parts) return '';
  const d = new Date(Date.UTC(parts[0],parts[1]-1,parts[2]+days));
  return dateISO(d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate());
};
export const shiftMonth = (year, month, offset) => {
  const d = new Date(Date.UTC(year,month-1+offset,1));
  return [d.getUTCFullYear(), d.getUTCMonth()+1];
};
export const daysInMonth = (year,month) => new Date(Date.UTC(year,month,0)).getUTCDate();
export const weekdayMonday = (year,month,day) => (new Date(Date.UTC(year,month-1,day)).getUTCDay()+6)%7;
export const withinDateRange = (iso,min,max) => isISODate(iso) && (!isISODate(min) || iso>=min) && (!isISODate(max) || iso<=max);
export const monthHasDate = (year,month,min,max) => dateISO(year,month,daysInMonth(year,month)) >= (isISODate(min)?min:'0000-01-01') && dateISO(year,month,1) <= (isISODate(max)?max:'9999-12-31');
export const displayDate = iso => isISODate(iso) ? `${iso.slice(8,10)}/${iso.slice(5,7)}/${iso.slice(0,4)}` : '';
