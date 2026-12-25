const express = require('express');
const router = express.Router();
const orderController = require('./order.controller');
const { verifyToken } = require('../../middleware/auth.middleware');

router.post(
    '/',
    verifyToken,
    /* 
       #swagger.tags = ['Order']
       #swagger.summary = 'Gọi món tại bàn (hoặc gọi thêm món)'
       #swagger.description = 'Khách tại bàn (guest tablet) hoặc nhân viên phục vụ/quản lý gửi danh sách món ăn cho bàn. Nếu bàn chưa mở sẽ tự động chuyển bàn sang occupied và mở lượt dùng bàn. Nếu bàn đã có order đang phục vụ sẽ tự động cộng dồn món mới.'
       #swagger.security = [{ "bearerAuth": [] }]
       #swagger.parameters['body'] = {
           in: 'body',
           required: true,
           schema: {
               tableId: '65f1a23b9c8d1e2f3a4b5c6d',
               branchId: '65f1a23b9c8d1e2f3a4b5c6e',
               items: [
                   {
                       menuId: '65f1a23b9c8d1e2f3a4b5c6f',
                       quantity: 2,
                       note: 'Không cay'
                   },
                   {
                       menuId: '65f1a23b9c8d1e2f3a4b5c70',
                       quantity: 1,
                       note: 'Ít đường, nhiều đá'
                   }
               ],
               note: 'Ưu tiên làm trước món nước'
           }
       }
       #swagger.responses[200] = {
           description: 'Gọi món thành công'
       }
    */
    orderController.createOrAppendOrder
);

router.get(
    '/',
    verifyToken,
    /* 
       #swagger.tags = ['Order']
       #swagger.summary = 'Lấy danh sách các đơn hàng'
       #swagger.description = 'Quản trị viên, Quản lý hoặc Thu ngân xem danh sách các đơn hàng theo chi nhánh, bàn, trạng thái (serving, paid, cancelled) và khoảng thời gian.'
       #swagger.security = [{ "bearerAuth": [] }]
       #swagger.parameters['page'] = { in: 'query', description: 'Trang (mặc định 1)', type: 'integer' }
       #swagger.parameters['limit'] = { in: 'query', description: 'Số đơn mỗi trang (mặc định 20)', type: 'integer' }
       #swagger.parameters['branchId'] = { in: 'query', description: 'Lọc theo ID chi nhánh (Admin)', type: 'string' }
       #swagger.parameters['tableId'] = { in: 'query', description: 'Lọc theo ID bàn', type: 'string' }
       #swagger.parameters['status'] = { in: 'query', description: 'Trạng thái: serving, paid, cancelled', type: 'string' }
       #swagger.parameters['startDate'] = { in: 'query', description: 'Từ ngày (ISO date string)', type: 'string' }
       #swagger.parameters['endDate'] = { in: 'query', description: 'Đến ngày (ISO date string)', type: 'string' }
       #swagger.responses[200] = {
           description: 'Lấy danh sách đơn hàng thành công'
       }
    */
    orderController.getOrders
);

router.get(
    '/kitchen',
    verifyToken,
    /* 
       #swagger.tags = ['Order']
       #swagger.summary = 'Màn hình điều phối Bếp (Kitchen Display System)'
       #swagger.description = 'Dành cho Bếp (chef) và Phục vụ xem danh sách các món đang cần chế biến (pending, cooking, ready) theo thứ tự gọi trước nấu trước (FIFO).'
       #swagger.security = [{ "bearerAuth": [] }]
       #swagger.parameters['branchId'] = { in: 'query', description: 'ID chi nhánh (nếu là Admin)', type: 'string' }
       #swagger.responses[200] = {
           description: 'Lấy danh sách món cho bếp thành công'
       }
    */
    orderController.getKitchenOrders
);

router.get(
    '/table/:tableId',
    verifyToken,
    /* 
       #swagger.tags = ['Order']
       #swagger.summary = 'Lấy Order đang phục vụ của một bàn'
       #swagger.description = 'Lấy toàn bộ thông tin món đã gọi và số tiền hiện tại của một bàn đang ngồi ăn.'
       #swagger.security = [{ "bearerAuth": [] }]
       #swagger.parameters['tableId'] = { in: 'path', required: true, description: 'ID của bàn ăn', type: 'string' }
       #swagger.responses[200] = {
           description: 'Lấy thông tin order của bàn thành công'
       }
    */
    orderController.getActiveOrderByTable
);

router.get(
    '/:id',
    verifyToken,
    /* 
       #swagger.tags = ['Order']
       #swagger.summary = 'Lấy thông tin chi tiết một đơn hàng'
       #swagger.description = 'Lấy toàn bộ thông tin chi tiết của đơn hàng bằng ID.'
       #swagger.security = [{ "bearerAuth": [] }]
       #swagger.parameters['id'] = { in: 'path', required: true, description: 'ID của đơn hàng', type: 'string' }
       #swagger.responses[200] = {
           description: 'Lấy thông tin đơn hàng thành công'
       }
    */
    orderController.getOrderById
);

router.patch(
    '/:id/items/:itemId/status',
    verifyToken,
    /* 
       #swagger.tags = ['Order']
       #swagger.summary = 'Cập nhật trạng thái từng món trong đơn (Bếp / Phục vụ)'
       #swagger.description = 'Bếp đổi trạng thái: pending -> cooking -> ready -> served hoặc cancelled (nếu hết món).'
       #swagger.security = [{ "bearerAuth": [] }]
       #swagger.parameters['id'] = { in: 'path', required: true, description: 'ID của đơn hàng', type: 'string' }
       #swagger.parameters['itemId'] = { in: 'path', required: true, description: 'ID của món ăn trong đơn (item _id)', type: 'string' }
       #swagger.parameters['body'] = {
           in: 'body',
           required: true,
           schema: {
               status: 'cooking'
           }
       }
       #swagger.responses[200] = {
           description: 'Cập nhật trạng thái món thành công'
       }
    */
    orderController.updateOrderItemStatus
);

router.post(
    '/:id/pay',
    verifyToken,
    /* 
       #swagger.tags = ['Order']
       #swagger.summary = 'Thu ngân thanh toán hóa đơn (Chốt tiền & Tự động mở bàn)'
       #swagger.description = 'Thu ngân xác nhận thanh toán (tiền mặt, chuyển khoản, thẻ). Hệ thống tự động ghi nhận doanh thu, đóng lượt bàn (endTableHistory) và đổi trạng thái bàn sang available để đón khách tiếp theo.'
       #swagger.security = [{ "bearerAuth": [] }]
       #swagger.parameters['id'] = { in: 'path', required: true, description: 'ID của đơn hàng', type: 'string' }
       #swagger.parameters['body'] = {
           in: 'body',
           required: true,
           schema: {
               paymentMethod: 'cash',
               discountAmount: 10000,
               note: 'Giảm giá khách quen'
           }
       }
       #swagger.responses[200] = {
           description: 'Thanh toán thành công'
       }
    */
    orderController.payOrder
);

router.patch(
    '/:id/cancel',
    verifyToken,
    /* 
       #swagger.tags = ['Order']
       #swagger.summary = 'Hủy đơn hàng'
       #swagger.description = 'Chỉ Admin hoặc Quản lý mới có quyền hủy đơn hàng. Tự động giải phóng bàn nếu bàn không còn đơn khác.'
       #swagger.security = [{ "bearerAuth": [] }]
       #swagger.parameters['id'] = { in: 'path', required: true, description: 'ID của đơn hàng', type: 'string' }
       #swagger.parameters['body'] = {
           in: 'body',
           schema: {
               reason: 'Khách đổi ý đi về'
           }
       }
       #swagger.responses[200] = {
           description: 'Hủy đơn hàng thành công'
       }
    */
    orderController.cancelOrder
);

module.exports = router;
