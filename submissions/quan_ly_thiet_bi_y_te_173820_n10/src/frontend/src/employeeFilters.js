/** Bộ lọc giao diện thuần túy; không chỉnh sửa dữ liệu hoặc gọi API. */
export function filterEmployees(users, {gender = '', role = '', status = ''} = {}) {
  if (!Array.isArray(users)) return [];
  return users.filter((user) => {
    const userGender = user.gender || 'UNDISCLOSED';
    const userStatus = user.enabled === false ? 'locked' : 'active';
    return (!gender || gender === userGender)
      && (!role || role === user.role)
      && (!status || status === userStatus);
  });
}
