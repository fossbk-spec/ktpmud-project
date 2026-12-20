
'use strict';

const crypto = require('crypto');

function generateRandomPassword(length = 12) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  const randomBytes = crypto.randomBytes(length);

  return Array.from(randomBytes, (byte, index) => {
    if (index >= length) return '';
    return chars[byte % chars.length];
  }).join('');
}

function createSeedData(env = process.env) {
  const classes = [
    'Điện tử 01-K69',
    'Điện tử 02-K69',
    'Kỹ thuật Điện 01-K69',
    'Cơ điện tử 01-K68',
    'Tự động hóa 01-K69',
  ];

  const rooms = [];
  const roomCounts = {};

  for (let floor = 1; floor <= 3; floor++) {
    for (let number = 1; number <= 6; number++) {
      const id = `B5-${floor}0${number}`;
      const capacity = id === 'B5-102' ? 4 : id === 'B5-201' ? 8 : 6;
      const isMaint = id === 'B5-202';

      rooms.push({
        id: id,
        floor: floor,
        type: `Phòng ${capacity} người`,
        capacity: capacity,
        status: isMaint ? 'Đang bảo trì' : 'Còn trống',
        assets: isMaint
          ? 'Đang bảo dưỡng hệ thống ống nước & vòi sen'
          : `1 Điều hòa, 1 Bình nóng lạnh, ${Math.ceil(capacity / 2)} Giường tầng, 1 Wifi, ${capacity} Tủ sắt`,
      });

      roomCounts[id] = 0;
    }
  }

  const openRooms = rooms.filter(room => room.status === 'Còn trống');
  const sharedDemoStudentPass = (env.DEMO_STUDENT_PASSWORD || '').trim();

  const students = [];
  let roomIndex = 0;

  for (let i = 1; i <= 100; i++) {
    const pad = String(i).padStart(3, '0');
    const mssv = `SV_DEMO_${pad}`;

    while (
      roomIndex < openRooms.length - 1 &&
      roomCounts[openRooms[roomIndex].id] >= openRooms[roomIndex].capacity
    ) {
      roomIndex++;
    }

    const roomId = openRooms[roomIndex].id;
    roomCounts[roomId]++;

    const student = {
      mssv: mssv,
      name: `Sinh viên Mẫu ${pad}`,
      className: classes[(i - 1) % classes.length],
      room: roomId,
      phone: `DEMO_PHONE_${pad}`,
      email: `sv${pad}@example.com`,
      username: mssv,
      password: sharedDemoStudentPass || generateRandomPassword(12),
      status: i === 2 ? 'Chờ duyệt trả phòng' : 'Đang ở',
    };

    students.push(student);
  }

  const managerUsername = (env.MANAGER_USERNAME || 'quanly_b5').trim();
  const managerEmail = (env.MANAGER_EMAIL || 'manager@example.com').trim();
  const managerPassword =
    (env.MANAGER_PASSWORD || '').trim() || generateRandomPassword(14);

  if (!env.MANAGER_PASSWORD && env.NODE_ENV !== 'test') {
    console.log('[SEED] Da tao mat khau quan ly ngau nhien.');
  }

  const repairs = [
    {
      id: 'SC001',
      room: 'B5-101',
      asset: 'Vòi sen / Nước',
      desc: 'Vòi sen phòng tắm bị rò nước mạnh',
      image: '',
      reporter: 'Sinh viên Mẫu 001 (SV_DEMO_001)',
      date: '25/11/2026',
      status: 'Đã hoàn thành',
      reply: 'Đã cử thợ kỹ thuật thay vòi sen mới',
    },
    {
      id: 'SC002',
      room: 'B5-102',
      asset: 'Điều hòa',
      desc: 'Điều hòa bật không mát, báo đèn nhấp nháy',
      image: '',
      reporter: 'Sinh viên Mẫu 007 (SV_DEMO_007)',
      date: '29/11/2026',
      status: 'Đang xử lý',
      reply: 'Đã tiếp nhận, dự kiến kiểm tra trong ngày',
    },
  ];

  const feedbacks = [
    {
      id: 'PA001',
      student: 'Sinh viên Mẫu 001 (SV_DEMO_001)',
      title: 'Đề xuất bổ sung thêm máy giặt tầng 1',
      content: 'Cuối tuần máy giặt khu B5 thường xuyên quá tải, mong BQL bổ sung thêm.',
      date: '26/11/2026',
      status: 'Đã giải quyết',
      response: 'BQL đã ghi nhận và lên kế hoạch lắp thêm 2 máy giặt vào tháng tới.',
    },
  ];

  const bills = [
    {
      id: 'HD1001',
      room: 'B5-101',
      month: '11/2026',
      roomFee: 800000,
      utilFee: 350000,
      status: 'Chưa thanh toán',
    },
    {
      id: 'HD1002',
      room: 'B5-102',
      month: '11/2026',
      roomFee: 750000,
      utilFee: 330000,
      status: 'Đã thanh toán',
    },
    {
      id: 'HD1003',
      room: 'B5-103',
      month: '11/2026',
      roomFee: 800000,
      utilFee: 320000,
      status: 'Chờ xác nhận',
    },
  ];

  const notices = [
    {
      id: 'TB001',
      title: 'Kiểm tra định kỳ hệ thống PCCC và Bình nóng lạnh tòa B5',
      target: 'Toàn bộ KTX B5',
      content: 'Ban quản lý tòa B5 phối hợp bộ phận kỹ thuật kiểm tra thiết bị điện và PCCC lúc 08:30 Thứ Bảy.',
      date: '25/11/2026',
    },
  ];

  return {
    managerAccount: {
      username: managerUsername,
      password: managerPassword,
      email: managerEmail,
      name: 'Cô Quản lý Tòa nhà B5',
      role: 'manager',
    },
    rooms,
    students,
    repairs,
    feedbacks,
    bills,
    notices,
  };
}

module.exports = {
  createSeedData,
  generateRandomPassword,
};
