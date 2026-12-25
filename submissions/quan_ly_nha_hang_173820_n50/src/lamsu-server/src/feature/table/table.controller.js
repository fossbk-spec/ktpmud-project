const tableService = require('./table.service.js');

const {
    SuccessResponse
} = require('../../core/success.response');

const {
    BadRequestError
} = require('../../core/error.response');

const K = require('../../common/k');

const getTables = async (req, res, next) => {
    try {
        const requester = req.user;
        const { branchId } = req.query;

        const tables = await tableService.getTables({
            requester,
            branchId
        });

        new SuccessResponse({
            message: 'Lấy danh sách bàn thành công',
            data: tables
        }).send(res);
    } catch (error) {
        next(error);
    }
};

const createTable = async (req, res, next) => {
    try {
        const requester = req.user;
        const {
            tableNumber,
            capacity,
            status,
            branchId
        } = req.body;

        if (tableNumber === undefined) {
            throw new BadRequestError({
                message: 'Vui lòng cung cấp tableNumber',
                code: K.CODE_MISSING_DATA
            });
        }

        if (tableNumber <= 0) {
            throw new BadRequestError({
                message: 'Số bàn phải lớn hơn 0.',
                code: K.CODE_INVALID_FORMAT
            });
        }

        if (capacity <= 0) {
            throw new BadRequestError({
                message: 'Số lượng người của bàn phải lớn hơn 0.',
                code: K.CODE_INVALID_FORMAT
            });
        }

        const table = await tableService.createTable({
            tableNumber,
            capacity,
            status,
            branchId,
            requester
        });

        new SuccessResponse({
            message: 'Thêm bàn thành công',
            data: table
        }).send(res);
    } catch (error) {
        next(error);
    }
};

const getAvailableTables = async (req, res, next) => {
    try {
        const requester = req.user;
        const { branchId } = req.query;

        const tables = await tableService.getAvailableTables({
            requester,
            branchId
        });

        new SuccessResponse({
            message: 'Lấy danh sách bàn còn trống thành công',
            data: tables
        }).send(res);
    } catch (error) {
        next(error);
    }
};

const updateTable = async (req, res, next) => {
    try {
        const requester = req.user;
        const { id } = req.params;
        const {
            tableNumber,
            capacity,
            status,
            branchId,
            currentCustomer,
            reservation
        } = req.body;

        const table = await tableService.updateTable({
            id,
            tableNumber,
            capacity,
            status,
            branchId,
            currentCustomer,
            reservation,
            requester
        });

        new SuccessResponse({
            message: 'Cập nhật bàn thành công',
            data: table
        }).send(res);
    } catch (error) {
        next(error);
    }
};

/**
 * Đón khách / Xếp bàn phục vụ ngay (Check-in khách)
 */
const checkInTable = async (req, res, next) => {
    try {
        const requester = req.user;
        const { id } = req.params;
        const { customerName, phone, customerCount, note } = req.body;

        if (!customerName || !customerName.trim()) {
            throw new BadRequestError({
                message: 'Vui lòng nhập tên khách hàng.',
                code: K.CODE_MISSING_DATA
            });
        }

        const table = await tableService.checkInTable({
            id,
            customerName: customerName.trim(),
            phone: phone ? phone.trim() : '',
            customerCount: customerCount ? parseInt(customerCount, 10) : 2,
            note: note ? note.trim() : '',
            requester
        });

        new SuccessResponse({
            message: 'Đón khách vào bàn thành công',
            data: table
        }).send(res);
    } catch (error) {
        next(error);
    }
};

/**
 * Đặt bàn trước cho khách (Reservation)
 */
const reserveTable = async (req, res, next) => {
    try {
        const requester = req.user;
        const { id } = req.params;
        const { customerName, phone, customerCount, reservationTime, note } = req.body;

        const table = await tableService.reserveTable({
            id,
            customerName: customerName ? customerName.trim() : 'Khách đặt trước',
            phone: phone ? phone.trim() : '',
            customerCount: customerCount ? parseInt(customerCount, 10) : 2,
            reservationTime,
            note: note ? note.trim() : '',
            requester
        });

        new SuccessResponse({
            message: 'Đặt bàn trước thành công',
            data: table
        }).send(res);
    } catch (error) {
        next(error);
    }
};

/**
 * Hủy đặt trước bàn
 */
const cancelReservation = async (req, res, next) => {
    try {
        const requester = req.user;
        const { id } = req.params;

        const table = await tableService.cancelReservation({
            id,
            requester
        });

        new SuccessResponse({
            message: 'Hủy đặt bàn thành công',
            data: table
        }).send(res);
    } catch (error) {
        next(error);
    }
};

/**
 * Giải phóng bàn / Trả bàn (Check-out)
 */
const checkOutTable = async (req, res, next) => {
    try {
        const requester = req.user;
        const { id } = req.params;

        const table = await tableService.checkOutTable({
            id,
            requester
        });

        new SuccessResponse({
            message: 'Giải phóng bàn thành công',
            data: table
        }).send(res);
    } catch (error) {
        next(error);
    }
};

const getTableById = async (req, res, next) => {
    try {
        const table = await tableService.getTableById({
            id: req.params.id,
            requester: req.user
        });

        new SuccessResponse({
            message: 'Lấy thông tin bàn thành công',
            data: table
        }).send(res);
    } catch (error) {
        next(error);
    }
};

const deleteTable = async (req, res, next) => {
    try {
        const requester = req.user;
        const { id } = req.params;

        const result = await tableService.deleteTable({
            id,
            requester
        });

        new SuccessResponse({
            message: 'Xóa bàn thành công',
            data: result
        }).send(res);
    } catch (error) {
        next(error);
    }
};

const getMyTable = async (req, res, next) => {
    try {
        const Auth = require('../../models/auth.model');
        const user = await Auth.findById(req.user.idUser);
        if (!user || !user.tableId) {
            throw new BadRequestError({
                message: 'Tài khoản chưa được liên kết với bàn ăn nào.',
                code: K.CODE_UNAUTHORIZED_ACTION
            });
        }
        const table = await tableService.getTableById({
            id: user.tableId.toString(),
            requester: req.user
        });
        new SuccessResponse({
            message: 'Lấy thông tin bàn thành công',
            data: table
        }).send(res);
    } catch (error) {
        next(error);
    }
};

const updateTableGuestAccount = async (req, res, next) => {
    try {
        const requester = req.user;
        const { id } = req.params;
        const { username, password, displayName } = req.body;

        const hasUsername = username !== undefined && String(username).trim().length > 0;
        const hasPassword = password !== undefined && String(password).length > 0;
        const hasDisplayName = displayName !== undefined && String(displayName).trim().length > 0;

        if (!hasUsername && !hasPassword && !hasDisplayName) {
            throw new BadRequestError({
                message: 'Vui lòng cung cấp tên đăng nhập, tên hiển thị hoặc mật khẩu cần cập nhật.',
                code: K.CODE_MISSING_DATA
            });
        }

        if (hasPassword && String(password).length < 6) {
            throw new BadRequestError({
                message: 'Mật khẩu mới phải có ít nhất 6 ký tự.',
                code: K.CODE_INVALID_FORMAT
            });
        }

        const result = await tableService.updateTableGuestAccount({
            id,
            username,
            password,
            displayName,
            requester
        });

        new SuccessResponse({
            message: 'Cập nhật tài khoản máy bàn thành công',
            data: result
        }).send(res);
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getTables,
    createTable,
    getAvailableTables,
    updateTable,
    checkInTable,
    reserveTable,
    cancelReservation,
    checkOutTable,
    getTableById,
    getMyTable,
    deleteTable,
    updateTableGuestAccount
};
