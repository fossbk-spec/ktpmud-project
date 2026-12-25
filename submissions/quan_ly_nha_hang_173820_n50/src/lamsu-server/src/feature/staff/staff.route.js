const express = require('express');
const router = express.Router();
const staffController = require('./staff.controller');
const { verifyToken } = require('../../middleware/auth.middleware');

router.get('/', verifyToken,
    /* 
       #swagger.tags = ['Staff']
       #swagger.summary = 'Lấy danh sách nhân viên'
       #swagger.description = 'Admin xem tất cả hoặc lọc theo chi nhánh. Manager chỉ xem nhân viên chi nhánh mình. Hỗ trợ tìm kiếm gần đúng theo tên, số điện thoại, email và trả kèm số liệu thống kê nhân sự.'
       #swagger.security = [{ "bearerAuth": [] }]
       #swagger.parameters['branchId'] = { in: 'query', description: 'Lọc theo ID chi nhánh (dành cho Admin)', type: 'string' }
       #swagger.parameters['status'] = { in: 'query', description: 'Lọc theo trạng thái (active, inactive, resigned)', type: 'string' }
       #swagger.parameters['position'] = { in: 'query', description: 'Lọc theo vị trí (waiter, cashier, chef)', type: 'string' }
       #swagger.parameters['page'] = { in: 'query', description: 'Trang hiện tại (mặc định 1)', type: 'integer' }
       #swagger.parameters['limit'] = { in: 'query', description: 'Số lượng nhân viên trên mỗi trang (mặc định 20, nhập 0 hoặc all để lấy tất cả)', type: 'integer' }
       #swagger.parameters['search'] = { in: 'query', description: 'Tìm kiếm gần đúng theo họ tên, số điện thoại hoặc email (không phân biệt hoa thường, tách từ)', type: 'string' }
       #swagger.responses[200] = {
           description: 'Lấy thành công',
           schema: {
               status: 'success',
               message: 'Lấy danh sách nhân sự thành công',
               totalStaff: 51,
               activeStaff: 45,
               inactiveStaff: 6,
               statistic: {
                   total: 51,
                   active: 45,
                   inactive: 6
               },
               pagination: {
                   page: 1,
                   limit: 20,
                   total: 51,
                   totalPages: 3
               },
               data: [{
                   fullName: "Bùi Thanh Hải",
                   numberPhone: "0123456789",
                   email: null,
                   branchId: "6abc872cb51ff9270578c750",
                   position: "chef",
                   salary: 0,
                   cccd: null,
                   address: null,
                   dateOfBirth: null,
                   status: "active",
                   notes: null,
                   hireDate: "2026-09-30T09:00:36.559Z",
                   createdAt: "2026-09-30T09:00:36.560Z",
                   updatedAt: "2026-09-30T09:00:36.560Z",
                   idStaff: "6abccfb4843c64aa7e973260"
               }]
           }
       }
    */
    staffController.getStaffs
);

router.get('/positions', verifyToken,
    /* 
       #swagger.tags = ['Staff']
       #swagger.summary = 'Lấy danh sách các vị trí công việc'
       #swagger.description = 'Trả về danh sách 3 vị trí công việc cố định của nhân viên (Phục vụ, Thu ngân, Bếp)'
       #swagger.security = [{ "bearerAuth": [] }]
       #swagger.responses[200] = {
           description: 'Lấy thành công',
           schema: {
               status: 'success',
               message: 'Lấy danh sách vị trí nhân sự thành công',
               data: [
                   { id: 'waiter', name: 'Phục vụ' },
                   { id: 'cashier', name: 'Thu ngân' },
                   { id: 'chef', name: 'Bếp' }
               ]
           }
       }
    */
    staffController.getStaffPositions
);

router.get('/roles',
    /* 
       #swagger.tags = ['Staff']
       #swagger.summary = 'Lấy danh sách các vai trò (Roles)'
       #swagger.description = 'Trả về danh sách vai trò trong hệ thống (admin, manager, staff, guest). Thêm query ?raw=true nếu muốn lấy mảng chuỗi thuần.'
       #swagger.parameters['raw'] = { in: 'query', description: 'Trả về mảng chuỗi thuần (true/false)', type: 'boolean' }
       #swagger.responses[200] = {
           description: 'Lấy thành công',
           schema: {
               status: 'success',
               message: 'Lấy danh sách vai trò thành công',
               data: [
                   { id: 'admin', name: 'Quản trị viên' },
                   { id: 'manager', name: 'Quản lý' },
                   { id: 'staff', name: 'Nhân viên' },
                   { id: 'guest', name: 'Khách (Tablet bàn)' }
               ],
               roles: ['admin', 'manager', 'staff', 'guest']
           }
       }
    */
    staffController.getRoles
);

router.post('/', verifyToken,
    /* 
       #swagger.tags = ['Staff']
       #swagger.summary = 'Thêm mới nhân viên'
       #swagger.description = 'Admin tạo được mọi chi nhánh. Manager tạo tự động gán vào chi nhánh đang quản lý.'
       #swagger.security = [{ "bearerAuth": [] }]
       #swagger.parameters['body'] = {
           in: 'body',
           required: true,
           schema: {
               fullName: "Nguyễn Văn A",
               numberPhone: "0987654321",
               email: "a@gmail.com",
               branchId: "6ab...",
               position: "waiter",
               salary: 5000000,
               hireDate: "2024-01-01T00:00:00.000Z",
               cccd: "012345678910",
               address: "Hà Nội",
               dateOfBirth: "1999-01-01T00:00:00.000Z",
               status: "active",
               notes: "Nhân viên mới"
           }
       }
       #swagger.responses[200] = {
           description: 'Thêm thành công'
       }
    */
    staffController.createStaff
);

router.put('/:id', verifyToken,
    /* 
       #swagger.tags = ['Staff']
       #swagger.summary = 'Cập nhật thông tin nhân viên'
       #swagger.description = 'Admin sửa mọi nhân sự. Manager chỉ sửa được nhân sự ở chi nhánh mình.'
       #swagger.security = [{ "bearerAuth": [] }]
       #swagger.parameters['body'] = {
           in: 'body',
           required: true,
           schema: {
               fullName: "Nguyễn Văn A (Updated)",
               numberPhone: "0987654321",
               email: "a_update@gmail.com",
               branchId: "6ab...",
               position: "cashier",
               salary: 6000000,
               hireDate: "2024-01-01T00:00:00.000Z",
               cccd: "012345678910",
               address: "Hà Nội",
               dateOfBirth: "1999-01-01T00:00:00.000Z",
               status: "active",
               notes: "Đã thăng chức"
           }
       }
       #swagger.responses[200] = {
           description: 'Sửa thành công'
       }
    */
    staffController.updateStaff
);

router.put('/:id/status', verifyToken,
    /* 
       #swagger.tags = ['Staff']
       #swagger.summary = 'Đổi trạng thái làm việc (active, inactive, resigned)'
       #swagger.description = 'Admin đổi mọi trạng thái. Manager chỉ đổi của nhân viên chi nhánh mình.'
       #swagger.security = [{ "bearerAuth": [] }]
       #swagger.parameters['body'] = {
           in: 'body',
           required: true,
           schema: {
               status: 'inactive'
           }
       }
       #swagger.responses[200] = {
           description: 'Thành công'
       }
    */
    staffController.updateStaffStatus
);

module.exports = router;
