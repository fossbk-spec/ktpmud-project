const orderService = require('./order.service');
const { SuccessResponse } = require('../../core/success.response');

const createOrAppendOrder = async (req, res, next) => {
    try {
        const { tableId, branchId, items, note } = req.body;
        const order = await orderService.createOrAppendOrder({
            tableId,
            branchId,
            items,
            note,
            user: req.user
        });
        new SuccessResponse({
            message: 'Gọi món thành công',
            data: order
        }).send(res);
    } catch (error) {
        next(error);
    }
};

const getActiveOrderByTable = async (req, res, next) => {
    try {
        const { tableId } = req.params;
        const order = await orderService.getActiveOrderByTable(tableId, req.user);
        new SuccessResponse({
            message: order ? 'Lấy thông tin order của bàn thành công' : 'Bàn chưa có đơn gọi món',
            data: order
        }).send(res);
    } catch (error) {
        next(error);
    }
};

const getKitchenOrders = async (req, res, next) => {
    try {
        const kitchenDisplay = await orderService.getKitchenOrders(req.query, req.user);
        new SuccessResponse({
            message: 'Lấy danh sách món cho bếp thành công',
            data: kitchenDisplay
        }).send(res);
    } catch (error) {
        next(error);
    }
};

const updateOrderItemStatus = async (req, res, next) => {
    try {
        const { id, itemId } = req.params;
        const { status } = req.body;
        const order = await orderService.updateOrderItemStatus({
            orderId: id,
            itemId,
            status,
            user: req.user
        });
        new SuccessResponse({
            message: 'Cập nhật trạng thái món thành công',
            data: order
        }).send(res);
    } catch (error) {
        next(error);
    }
};

const payOrder = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { paymentMethod, discountAmount, note } = req.body;
        const order = await orderService.payOrder({
            orderId: id,
            paymentMethod,
            discountAmount,
            note,
            user: req.user
        });
        new SuccessResponse({
            message: 'Thanh toán hóa đơn thành công và giải phóng bàn',
            data: order
        }).send(res);
    } catch (error) {
        next(error);
    }
};

const cancelOrder = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { reason } = req.body;
        const order = await orderService.cancelOrder({
            orderId: id,
            reason,
            user: req.user
        });
        new SuccessResponse({
            message: 'Hủy đơn hàng thành công',
            data: order
        }).send(res);
    } catch (error) {
        next(error);
    }
};

const getOrders = async (req, res, next) => {
    try {
        const result = await orderService.getOrders(req.query, req.user);
        new SuccessResponse({
            message: 'Lấy danh sách đơn hàng thành công',
            data: result
        }).send(res);
    } catch (error) {
        next(error);
    }
};

const getOrderById = async (req, res, next) => {
    try {
        const order = await orderService.getOrderById(req.params.id);
        new SuccessResponse({
            message: 'Lấy thông tin đơn hàng thành công',
            data: order
        }).send(res);
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createOrAppendOrder,
    getActiveOrderByTable,
    getKitchenOrders,
    updateOrderItemStatus,
    payOrder,
    cancelOrder,
    getOrders,
    getOrderById
};
