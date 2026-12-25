const express = require('express');
const router = express.Router();
const menuController = require('./menu.controller');
const { verifyToken } = require('../../middleware/auth.middleware');

router.get(
    '/',
    verifyToken,
    /* 
       #swagger.tags = ['Menu']
       #swagger.summary = 'Lấy danh sách thực đơn'
       #swagger.description = 'Lấy danh sách món ăn có hỗ trợ phân trang, tìm kiếm theo tên/mô tả, lọc theo danh mục, khoảng giá, món nổi bật. Khách chỉ xem món đang sẵn có (isAvailable=true).'
       #swagger.security = [{ "bearerAuth": [] }]
       #swagger.parameters['page'] = { in: 'query', description: 'Trang hiện tại (mặc định 1)', type: 'integer' }
       #swagger.parameters['limit'] = { in: 'query', description: 'Số lượng mục trên mỗi trang (mặc định 20)', type: 'integer' }
       #swagger.parameters['category'] = { in: 'query', description: 'Lọc theo danh mục món ăn (vd: Khai vị, Món chính)', type: 'string' }
       #swagger.parameters['search'] = { in: 'query', description: 'Tìm kiếm theo tên hoặc mô tả món ăn', type: 'string' }
       #swagger.parameters['isAvailable'] = { in: 'query', description: 'Lọc theo trạng thái còn món (true/false, dành cho nhân viên/quản lý)', type: 'boolean' }
       #swagger.parameters['isFeatured'] = { in: 'query', description: 'Lọc món nổi bật/bán chạy (true/false)', type: 'boolean' }
       #swagger.parameters['minPrice'] = { in: 'query', description: 'Giá thấp nhất', type: 'number' }
       #swagger.parameters['maxPrice'] = { in: 'query', description: 'Giá cao nhất', type: 'number' }
       #swagger.parameters['sortBy'] = { in: 'query', description: 'Sắp xếp: price_asc, price_desc, name_asc, name_desc, newest', type: 'string' }
       #swagger.responses[200] = {
           description: 'Lấy danh sách món ăn thành công',
           schema: {
               status: 'success',
               message: 'Lấy danh sách món ăn thành công',
               data: {
                   items: [{
                       idMenu: '65f1a2...',
                       name: 'Phở bò tái lăn',
                       description: 'Phở bò tái lăn thơm ngon chuẩn vị Hà Nội',
                       price: 65000,
                       discountPrice: 55000,
                       unit: 'bát',
                       category: 'Món chính',
                       imageUrl: 'https://example.com/pho.jpg',
                       isAvailable: true,
                       isFeatured: true
                   }],
                   pagination: {
                       page: 1,
                       limit: 20,
                       total: 1,
                       totalPages: 1
                   }
               }
           }
       }
    */
    menuController.getMenus
);

router.get(
    '/categories',
    verifyToken,
    /* 
       #swagger.tags = ['Menu']
       #swagger.summary = 'Lấy danh sách các danh mục món ăn'
       #swagger.description = 'Trả về mảng danh sách các danh mục duy nhất của các món ăn hiện có trong thực đơn để hiển thị bộ lọc/tab trên giao diện.'
       #swagger.security = [{ "bearerAuth": [] }]
       #swagger.responses[200] = {
           description: 'Lấy danh sách danh mục thành công',
           schema: {
               status: 'success',
               message: 'Lấy danh sách danh mục món ăn thành công',
               data: ['Khai vị', 'Món chính', 'Tráng miệng', 'Đồ uống']
           }
       }
    */
    menuController.getCategories
);

router.patch(
    '/bulk-status',
    verifyToken,
    /* 
       #swagger.tags = ['Menu']
       #swagger.summary = 'Đổi trạng thái còn/hết cho nhiều món cùng lúc'
       #swagger.description = 'Dành cho Bếp, Thu ngân, Quản lý đổi trạng thái phục vụ cho một loạt món ăn cùng lúc khi hết nguyên liệu.'
       #swagger.security = [{ "bearerAuth": [] }]
       #swagger.parameters['body'] = {
           in: 'body',
           required: true,
           schema: {
               ids: ['65f1a2...', '65f1a3...'],
               isAvailable: false
           }
       }
       #swagger.responses[200] = {
           description: 'Cập nhật thành công',
           schema: {
               status: 'success',
               message: 'Cập nhật trạng thái hàng loạt món ăn thành công',
               data: {
                   matchedCount: 2,
                   modifiedCount: 2
               }
           }
       }
    */
    menuController.updateBulkStatus
);

router.get(
    '/:id',
    verifyToken,
    /* 
       #swagger.tags = ['Menu']
       #swagger.summary = 'Lấy chi tiết một món ăn'
       #swagger.description = 'Lấy thông tin chi tiết của món ăn bằng ID.'
       #swagger.security = [{ "bearerAuth": [] }]
       #swagger.parameters['id'] = { in: 'path', required: true, description: 'ID của món ăn', type: 'string' }
       #swagger.responses[200] = {
           description: 'Lấy thông tin món ăn thành công',
           schema: {
               status: 'success',
               message: 'Lấy thông tin món ăn thành công',
               data: {
                   idMenu: '65f1a2...',
                   name: 'Phở bò tái lăn',
                   description: 'Phở bò thơm ngon',
                   price: 65000,
                   discountPrice: null,
                   unit: 'bát',
                   category: 'Món chính',
                   imageUrl: 'https://example.com/pho.jpg',
                   isAvailable: true,
                   isFeatured: true
               }
           }
       }
    */
    menuController.getMenuById
);

router.post(
    '/',
    verifyToken,
    /* 
       #swagger.tags = ['Menu']
       #swagger.summary = 'Thêm món ăn mới'
       #swagger.description = 'Chỉ Admin hoặc Quản lý (Manager) mới có quyền tạo món ăn mới.'
       #swagger.security = [{ "bearerAuth": [] }]
       #swagger.parameters['body'] = {
           in: 'body',
           required: true,
           schema: {
               name: 'Phở bò tái lăn',
               description: 'Phở bò tái lăn thơm ngon chuẩn vị',
               price: 65000,
               discountPrice: 60000,
               unit: 'bát',
               category: 'Món chính',
               imageUrl: 'https://example.com/pho.jpg',
               isFeatured: true,
               isAvailable: true
           }
       }
       #swagger.responses[200] = {
           description: 'Tạo món ăn thành công'
       }
    */
    menuController.createMenu
);

router.put(
    '/:id',
    verifyToken,
    /* 
       #swagger.tags = ['Menu']
       #swagger.summary = 'Cập nhật thông tin món ăn'
       #swagger.description = 'Chỉ Admin hoặc Quản lý mới có quyền chỉnh sửa thông tin món ăn.'
       #swagger.security = [{ "bearerAuth": [] }]
       #swagger.parameters['id'] = { in: 'path', required: true, description: 'ID của món ăn', type: 'string' }
       #swagger.parameters['body'] = {
           in: 'body',
           required: true,
           schema: {
               name: 'Phở bò đặc biệt',
               description: 'Phở nhiều thịt bò, thêm trứng chần',
               price: 75000,
               discountPrice: null,
               unit: 'bát',
               category: 'Món chính',
               imageUrl: 'https://example.com/pho-special.jpg',
               isFeatured: true,
               isAvailable: true
           }
       }
       #swagger.responses[200] = {
           description: 'Cập nhật món ăn thành công'
       }
    */
    menuController.updateMenu
);

router.patch(
    '/:id/status',
    verifyToken,
    /* 
       #swagger.tags = ['Menu']
       #swagger.summary = 'Cập nhật trạng thái còn/hết của món ăn'
       #swagger.description = 'Bếp, Thu ngân, Quản lý, Admin đều có thể cập nhật trạng thái món ăn (isAvailable: true/false).'
       #swagger.security = [{ "bearerAuth": [] }]
       #swagger.parameters['id'] = { in: 'path', required: true, description: 'ID của món ăn', type: 'string' }
       #swagger.parameters['body'] = {
           in: 'body',
           required: true,
           schema: {
               isAvailable: false
           }
       }
       #swagger.responses[200] = {
           description: 'Cập nhật trạng thái thành công'
       }
    */
    menuController.updateMenuStatus
);

router.patch(
    '/:id/restore',
    verifyToken,
    /* 
       #swagger.tags = ['Menu']
       #swagger.summary = 'Khôi phục món ăn đã xóa'
       #swagger.description = 'Chỉ Admin hoặc Quản lý mới có thể khôi phục món ăn đã bị xóa mềm.'
       #swagger.security = [{ "bearerAuth": [] }]
       #swagger.parameters['id'] = { in: 'path', required: true, description: 'ID của món ăn', type: 'string' }
       #swagger.responses[200] = {
           description: 'Khôi phục món ăn thành công'
       }
    */
    menuController.restoreMenu
);

router.delete(
    '/:id',
    verifyToken,
    /* 
       #swagger.tags = ['Menu']
       #swagger.summary = 'Xóa mềm món ăn'
       #swagger.description = 'Chỉ Admin hoặc Quản lý mới có quyền xóa món ăn (đưa vào trạng thái isDeleted=true).'
       #swagger.security = [{ "bearerAuth": [] }]
       #swagger.parameters['id'] = { in: 'path', required: true, description: 'ID của món ăn', type: 'string' }
       #swagger.responses[200] = {
           description: 'Xóa món ăn thành công'
       }
    */
    menuController.deleteMenu
);

module.exports = router;
