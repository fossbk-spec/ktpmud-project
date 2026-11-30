'use strict';

/**
 * Khoi tao bo du lieu mau 100% synthetic (Zero PII/PHI) cho 18 phong B5-101..B5-306 va 100 sinh vien.
 * Khop chinh xac voi cau truc bien `db` trong frontend/index.html.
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

  const students = [];
  for (let i = 1; i <= 100; i++) {
    const pad = String(i).padStart(3, '0');
    const mssv = `202490${pad}`;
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
      phone: `090000${String(i).padStart(4, '0')}`,
      email: `sv${pad}.demo@sis.hust.edu.vn`,
      username: mssv,
      password: 'demo_sv_2026',
      status: i === 2 ? 'Chờ duyệt trả phòng' : 'Đang ở',
    });
  }

  return {
    managerAccount: {
      username: env.MANAGER_USERNAME || 'quanly_b5',
      password: env.MANAGER_PASSWORD || 'demo_manager_2026',
      email: 'quanly.b5.demo@sis.hust.edu.vn',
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
        reporter: 'Sinh viên Mẫu 001 (202490001)',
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
        reporter: 'Sinh viên Mẫu 007 (202490007)',
        date: '29/11/2026',
        status: 'Đang xử lý',
        reply: 'Đã tiếp nhận, dự kiến kiểm tra trong ngày',
      },
    ],
    feedbacks: [
      {
        id: 'PA001',
        student: 'Sinh viên Mẫu 001 (202490001)',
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

module.exports = { createSeedData };