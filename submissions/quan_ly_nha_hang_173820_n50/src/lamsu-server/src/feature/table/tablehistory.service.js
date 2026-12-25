
const mongoose = require('mongoose');
const TableHistory = require('../../models/tablehistory.model');
const Table = require('../../models/table.model');
const Auth = require('../../models/auth.model');

const checkTablePermission = async (user, table) => {
    if (user.role === 'admin') return true;

    if (user.role !== 'manager') {
        const error = new Error('Bạn không có quyền thực hiện thao tác này');
        error.statusCode = 403;
        throw error;
    }

    // Lấy thông tin manager từ database để xác định chi nhánh
    const manager = await Auth.findById(user.idUser);

    if (!manager || !manager.branchId ||
        manager.branchId.toString() !== table.branchId.toString()) {
        const error = new Error('Bạn không có quyền truy cập chi nhánh này');
        error.statusCode = 403;
        throw error;
    }

    return true;
};

// Bắt đầu sử dụng bàn
const startTableHistory = async ({ customerId, tableId, user }) => {
    if (
        !mongoose.Types.ObjectId.isValid(customerId) ||
        !mongoose.Types.ObjectId.isValid(tableId)
    ) {
        const error = new Error('customerId hoặc tableId không hợp lệ');
        error.statusCode = 400;
        throw error;
    }

    const table = await Table.findById(tableId);

    if (!table) {
        const error = new Error('Không tìm thấy bàn');
        error.statusCode = 404;
        throw error;
    }

    await checkTablePermission(user, table);

    if (table.status !== 'available' && table.status !== 'reserved') {
        const error = new Error('Bàn không thể sử dụng lúc này');
        error.statusCode = 400;
        throw error;
    }

    const activeHistory = await TableHistory.findOne({
        tableId,
        endTime: null
    });

    if (activeHistory) {
        const error = new Error('Bàn đang có lượt sử dụng chưa kết thúc');
        error.statusCode = 400;
        throw error;
    }

    const history = await TableHistory.create({
        customerId,
        tableId,
        startTime: new Date()
    });

    table.status = 'occupied';
    await table.save();

    return history;
};

// Kết thúc sử dụng bàn
const endTableHistory = async ({ id, user }) => {
    const history = await TableHistory.findById(id);

    if (!history) {
        const error = new Error('Không tìm thấy lịch sử sử dụng bàn');
        error.statusCode = 404;
        throw error;
    }

    if (history.endTime) {
        const error = new Error('Lượt sử dụng bàn đã kết thúc');
        error.statusCode = 400;
        throw error;
    }

    const table = await Table.findById(history.tableId);

    if (!table) {
        const error = new Error('Không tìm thấy bàn');
        error.statusCode = 404;
        throw error;
    }

    await checkTablePermission(user, table);

    history.endTime = new Date();
    await history.save();

    table.status = 'available';
    await table.save();

    return history;
};

// Xem danh sách lịch sử
const getTableHistories = async (user) => {
    let tableIds;

    if (user.role === 'admin') {
        return TableHistory.find()
            .populate('customerId')
            .populate('tableId')
            .sort({ startTime: -1 });
    }

    if (user.role !== 'manager') {
        const error = new Error('Bạn không có quyền xem lịch sử');
        error.statusCode = 403;
        throw error;
    }

    const manager = await Auth.findById(user.idUser);

    if (!manager || !manager.branchId) {
        const error = new Error('Manager chưa được gán chi nhánh');
        error.statusCode = 403;
        throw error;
    }

    const tables = await Table.find({
        branchId: manager.branchId
    }).select('_id');

    tableIds = tables.map(table => table._id);

    return TableHistory.find({
        tableId: { $in: tableIds }
    })
        .populate('customerId')
        .populate('tableId')
        .sort({ startTime: -1 });
};

// Xem chi tiết lịch sử
const getTableHistoryById = async ({ id, user }) => {
    const history = await TableHistory.findById(id)
        .populate('customerId')
        .populate('tableId');

    if (!history) {
        const error = new Error('Không tìm thấy lịch sử');
        error.statusCode = 404;
        throw error;
    }

    const table = await Table.findById(history.tableId._id);

    if (!table) {
        const error = new Error('Không tìm thấy bàn');
        error.statusCode = 404;
        throw error;
    }

    await checkTablePermission(user, table);

    return history;
};

module.exports = {
    startTableHistory,
    endTableHistory,
    getTableHistories,
    getTableHistoryById
};