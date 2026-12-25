const express = require('express');
const router = express.Router();
const authController = require('./auth.controller');
const { verifyToken } = require('../../middleware/auth.middleware.js');

router.post('/register',
    /* 
       #swagger.tags = ['Auth']
       #swagger.summary = 'Đăng ký tài khoản (Phân quyền & Cấu trúc Body theo Role)'
       #swagger.description = '
            ### 1. Phân quyền người thực hiện tạo tài khoản:
            - **Không có Token (Chưa đăng nhập)**: Tạo tài khoản **Admin root**. Không yêu cầu truyền `branchId` và `role`.
            - **Có Token (Đã đăng nhập)**:
                - Bắt buộc phải có `branchId` trong body.
                - **Admin**: Có quyền tạo tài khoản `manager`, `staff`, `guest`. (Không được tạo thêm Admin).
                - **Manager**: Có quyền tạo tài khoản `staff`, `guest` trong chi nhánh của mình. (Không được tạo Admin hoặc Manager khác).
                - Các role khác không có quyền tạo tài khoản.
            - Nếu tạo tài khoản `manager`, hệ thống sẽ tự động gán `managerId` ngược lại cho bảng Branch.

            ---

            ### 2. So sánh Body Request giữa quyền GUEST và các quyền khác (STAFF / MANAGER / ADMIN):

            | Trường dữ liệu | Role GUEST (Máy tính bảng tại bàn) | Role STAFF / MANAGER | Role ADMIN (Chưa đăng nhập) |
            | :--- | :--- | :--- | :--- |
            | `role` | **Bắt buộc** (`"guest"`) | **Bắt buộc** (`"staff"` hoặc `"manager"`) | Mặc định tự gán `"admin"` |
            | `username` | **Bắt buộc** (Duy nhất, dùng đăng nhập tablet) | Không bắt buộc | Không bắt buộc |
            | `tableId` | **Bắt buộc** (ID bàn ăn của chi nhánh) | Không có | Không có |
            | `branchId` | **Bắt buộc** (ID chi nhánh) | **Bắt buộc** (ID chi nhánh) | Không cần |
            | `displayName` | **Bắt buộc** (Ví dụ: "Tablet Bàn 01") | **Bắt buộc** (Tên nhân viên) | **Bắt buộc** (Tên Admin) |
            | `password` | **Bắt buộc** | **Bắt buộc** | **Bắt buộc** |
            | `email` | *Không bắt buộc* (tuỳ chọn) | **Bắt buộc** (Duy nhất, dùng đăng nhập) | **Bắt buộc** (Duy nhất) |
            | `numberPhone`| Tùy chọn | Tùy chọn | Tùy chọn |

            ---

            ### 3. Ví dụ Body Request:
            
            #### Trường hợp 1: Tạo tài khoản GUEST (Máy tính bảng tại bàn):
            ```json
            {
                "role": "guest",
                "username": "table_01",
                "tableId": "6acc42af622bfa2810884cb0",
                "branchId": "6abc872cb51ff9270578c750",
                "displayName": "Máy tính bảng Bàn 01",
                "password": "password123",
                "email": "table01@restaurant.com",
                "numberPhone": "0987654321"
            }
            ```

            #### Trường hợp 2: Tạo tài khoản STAFF hoặc MANAGER:
            ```json
            {
                "role": "staff",
                "email": "staff01@restaurant.com",
                "displayName": "Nguyễn Văn A",
                "password": "password123",
                "branchId": "6abc872cb51ff9270578c750",
                "numberPhone": "0987654321"
            }
            ```
       '
       #swagger.security = [{ "bearerAuth": [] }]
       #swagger.parameters['body'] = {
           in: 'body',
           description: 'Dữ liệu đăng ký (Xem mô tả chi tiết ở trên cho từng Role)',
           required: true,
           schema: {
               role: 'guest',
               username: 'table_01',
               tableId: '6acc42af622bfa2810884cb0',
               branchId: '6abc872cb51ff9270578c750',
               displayName: 'Máy tính bảng Bàn 01',
               password: 'password123',
               email: 'table01@restaurant.com',
               numberPhone: '0987654321'
           }
       }
       #swagger.responses[200] = {
           description: 'Đăng ký thành công',
           schema: { $ref: '#/definitions/RegisterResponse' }
       }
    */
    authController.register
);

router.post('/login',
    /* 
       #swagger.tags = ['Auth']
       #swagger.summary = 'Đăng nhập (Hỗ trợ cả Email và Username/Table)'
       #swagger.description = '
            Hệ thống hỗ trợ đăng nhập linh hoạt theo 2 hình thức:
            - **Người dùng quản trị / nhân viên (Admin, Manager, Staff)**: Đăng nhập bằng `email` + `password`.
            - **Máy tính bảng tại bàn (Guest)**: Đăng nhập bằng `username` + `password`.
            
            *Ghi chú: Client có thể gửi `username`, `email` hoặc `account` kèm `password` trong body.*
       '
       #swagger.parameters['body'] = {
           in: 'body',
           description: 'Thông tin đăng nhập',
           required: true,
           schema: {
               username: 'table_01',
               email: 'user@example.com',
               password: 'password123'
           }
       }
       #swagger.responses[200] = {
           description: 'Đăng nhập thành công',
           schema: { $ref: '#/definitions/LoginResponse' }
       }
    */
    authController.login
);


router.post('/reset-password',
    /*
       #swagger.tags = ['Auth']
       #swagger.summary = 'Đặt lại mật khẩu'
       #swagger.responses[200] = {
           description: 'Đặt lại mật khẩu thành công'
       }
    */
    authController.resetPassword
);

router.get('/me',
    verifyToken,
    /*
       #swagger.tags = ['Auth']
       #swagger.summary = 'Lấy thông tin tài khoản đăng nhập'
       #swagger.responses[200] = {
           description: 'Lấy thông tin thành công',
           schema: { $ref: '#/definitions/InformationResponse' }
       }
    */
    authController.getInformation
);

router.put('/me',
    verifyToken,
    /* 
       #swagger.tags = ['Auth']
       #swagger.summary = 'Cập nhật thông tin tài khoản'
       #swagger.responses[200] = {
           description: 'Cập nhật thông tin thành công',
           schema: { $ref: '#/definitions/UpdateInformationResponse' }
       }
    */
    authController.updateInformation
);

router.put('/me/change-password',
    verifyToken,
    /*
       #swagger.tags = ['Auth']
       #swagger.summary = 'Đổi mật khẩu'
       #swagger.responses[200] = {
           description: 'Đổi mật khẩu thành công'
       }
    */
    authController.changePassword
);

router.post('/refresh-token',
    /*
       #swagger.tags = ['Auth']
    */
    authController.refreshToken
);

router.get('/roles',
    /* 
       #swagger.tags = ['Auth']
       #swagger.summary = 'Lấy danh sách các vai trò (Roles)'
       #swagger.description = 'Trả về danh sách vai trò tài khoản trong hệ thống (admin, manager, staff, guest). Thêm query ?raw=true nếu muốn lấy mảng chuỗi thuần.'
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
    authController.getRoles
);

module.exports = router;

