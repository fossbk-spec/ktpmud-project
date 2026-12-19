'use strict';

const crypto = require('crypto');

function generateRandomPassword(length = 12) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  const bytes = crypto.randomBytes(length);
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars[bytes[i] % chars.length];
  }
  return result;
}

/**
 * Khoi tao bo du lieu mau 100% synthetic (Zero PII/PHI) cho 18 phong B5-101..B5-306 va 100 sinh vien.
 * Khop chinh xac voi cau truc bien `db` trong src/frontend/index.html.
 * Khong luu mat khau cung trong ma nguon, khong log mat khau ra console.
 */
function createSeedData(env = process.env) {
  const rooms = [];
  for (const floor of [1, 2, 3]) {
    for (let idx = 1; idx <= 6; idx++) {
      const id = `B5-${floor}0${idx}`;
      const capacity = id === 'B5-102' ? 4 : (id === 'B5-201' ? 8 : 6);
      const type = `Phòng ${capacity} người`;
      const isMaint = id === 'B5-202';
      rooms.push({
        id,
        floor,
        type,
        capacity,
        status: isMaint ? 'Đang bảo trì' : 'Còn trống',
        assets: isMaint
          ? 'Đang bảo dưỡng hệ thống ống nước & vòi sen'
          : `1 Điều hòa, 1 Bình nóng lạnh, ${Math.ceil(capacity / 2)} Giường tầng, 1 Wifi, ${capacity} Tủ sắt`,
      });
    }
  }

  const classes = [
    'Điện tử 01-K69',
    'Điện tử 02-K69',
    'Kỹ thuật Điện 01-K69',
    'Cơ điện tử 01-K68',
    'Tự động hóa 01-K69',
  ];
  const openRooms = rooms.filter((r) => r.status !== 'Đang bảo trì');
  const roomCounts = Object.fromEntries(rooms.map((r) => [r.id, 0]));
  let rPtr = 0;

  const sharedDemoStudentPass = (env.DEMO_STUDENT_PASSWORD || '').trim();
  const students = [];
  for (let i = 1; i <= 100; i++) {
    const pad = String(i).padStart(3, '0');
    const mssv = `SV_DEMO_${pad}`;
    while (rPtr < openRooms.length - 1 && roomCounts[openRooms[rPtr].id] >= openRooms[rPtr].capacity) {
      rPtr++;
    }
    const assignedRoom = openRooms[rPtr].id;
    roomCounts[assignedRoom]++;

    students.push({
      mssv,
      name: `Sinh viên Mẫu ${pad}`,
      className: classes[(i - 1) % classes.length],
      room: assignedRoom,
      phone: `DEMO_PHONE_${pad}`,
      email: `sv${pad}@example.com`,
      username: mssv,
      password: sharedDemoStudentPass || generateRandomPassword(12),
      status: i === 2 ? 'Chờ duyệt trả phòng' : 'Đang ở',
    });
  }

  const managerUsername = (env.MANAGER_USERNAME || 'quanly_b5').trim();
  const managerPassword = (env.MANAGER_PASSWORD || '').trim() || generateRandomPassword(14);
  const managerEmail = (env.MANAGER_EMAIL || 'manager@example.com').trim();

  if (!env.MANAGER_PASSWORD && env.NODE_ENV !== 'test') {
    console.log('[SEED] Da tao mat khau quan ly ngau nhien.');
  }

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
    repairs: [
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
    ],
    feedbacks: [
      {
        id: 'PA001',
        student: 'Sinh viên Mẫu 001 (SV_DEMO_001)',
        title: 'Đề xuất bổ sung thêm máy giặt tầng 1',
        content: 'Cuối tuần máy giặt khu B5 thường xuyên quá tải, mong BQL bổ sung thêm.',
        date: '26/11/2026',
        status: 'Đã giải quyết',
        response: 'BQL đã ghi nhận và lên kế hoạch lắp thêm 2 máy giặt vào tháng tới.',
      },
    ],
    bills: [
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
    ],
    notices: [
      {
        id: 'TB001',
        title: 'Kiểm tra định kỳ hệ thống PCCC và Bình nóng lạnh tòa B5',
        target: 'Toàn bộ KTX B5',
        content: 'Ban quản lý tòa B5 phối hợp bộ phận kỹ thuật kiểm tra thiết bị điện và PCCC lúc 08:30 Thứ Bảy.',
        date: '25/11/2026',
      },
    ],
  };
}

module.exports = { createSeedData, generateRandomPassword };
