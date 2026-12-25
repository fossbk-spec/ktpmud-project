const Table = require('../../models/table.model');
const Branch = require('../../models/branch.model');
const Auth = require('../../models/auth.model');
const Order = require('../../models/order.model');
const TableHistory = require('../../models/tablehistory.model');
const bcrypt = require('bcrypt');

const {
    ConflictError,
    NotFoundError,
    BadRequestError
} = require('../../core/error.response');

const K = require('../../common/k');

/**
 * Lấy danh sách bàn
 * - Admin: xem tất cả hoặc lọc theo branchId
 * - Manager & Staff: xem danh sách bàn của chi nhánh mình
 * - Tự động đính kèm thông tin activeOrder (nếu bàn đang phục vụ)
 */
const getTables = async ({ requester, branchId }) => {
    let query = {};

    // ADMIN
    if (requester.role === 'admin') {
        if (branchId) {
            query.branchId = branchId;
        }
    }
    // MANAGER & STAFF
    else if (requester.role === 'manager' || requester.role === 'staff') {
        const user = await Auth.findById(requester.idUser);
        if (!user) {
            throw new NotFoundError({
                message: 'Không tìm thấy tài khoản.',
                code: K.CODE_DATA_NOT_FOUND
            });
        }
        if (!user.branchId) {
            throw new BadRequestError({
                message: 'Nhân sự chưa được gán vào chi nhánh.',
                code: K.CODE_UNAUTHORIZED_ACTION
            });
        }
        query.branchId = user.branchId;
    } else {
        throw new BadRequestError({
            message: 'Bạn không có quyền xem danh sách bàn.',
            code: K.CODE_UNAUTHORIZED_ACTION
        });
    }

    const tables = await Table.find(query)
        .populate('branchId', 'branchCode name')
        .sort({ tableNumber: 1 });

    // Đính kèm thông tin Order đang phục vụ (nếu có)
    const tableIds = tables.map(t => t._id);
    const activeOrders = await Order.find({
        tableId: { $in: tableIds },
        status: 'serving'
    }).select('orderCode tableId totalAmount finalAmount items createdAt');

    const orderMap = {};
    activeOrders.forEach(ord => {
        const activeCount = Array.isArray(ord.items)
            ? ord.items
                  .filter(it => it.status !== 'cancelled')
                  .reduce((sum, it) => sum + (it.quantity || 1), 0)
            : 0;
        orderMap[ord.tableId.toString()] = {
            idOrder: ord._id,
            orderCode: ord.orderCode,
            totalAmount: ord.totalAmount,
            finalAmount: ord.finalAmount,
            itemCount: activeCount,
            createdAt: ord.createdAt
        };
    });

    // Đính kèm thông tin tài khoản máy bàn (guest) cho Admin / Manager
    const guestMap = {};
    if (requester.role === 'admin' || requester.role === 'manager') {
        const guestAccounts = await Auth.find({
            tableId: { $in: tableIds },
            role: 'guest'
        }).select('username displayName tableId tabletPassword status').lean();

        guestAccounts.forEach(acc => {
            if (acc.tableId) {
                guestMap[acc.tableId.toString()] = {
                    idUser: acc._id,
                    username: acc.username,
                    displayName: acc.displayName,
                    password: acc.tabletPassword || null,
                    status: acc.status || 'active'
                };
            }
        });
    }

    return tables.map(t => {
        const plain = t.toJSON ? t.toJSON() : t.toObject();
        const idKey = t._id ? t._id.toString() : plain.tableId?.toString();
        plain.activeOrder = orderMap[idKey] || null;
        if (requester.role === 'admin' || requester.role === 'manager') {
            plain.guestAccount = guestMap[idKey] || null;
        }
        return plain;
    });
};

/**
 * Thêm bàn mới
 * - Admin: cần cung cấp branchId
 * - Manager: tự động gán vào branchId của mình
 */
const createTable = async ({
    tableNumber,
    capacity,
    status,
    branchId,
    requester
}) => {
    let targetBranchId;

    if (requester.role === 'admin') {
        if (!branchId) {
            throw new BadRequestError({
                message: 'Vui lòng cung cấp branchId.',
                code: K.CODE_MISSING_DATA
            });
        }
        targetBranchId = branchId;
    } else if (requester.role === 'manager') {
        const user = await Auth.findById(requester.idUser);
        if (!user) {
            throw new NotFoundError({
                message: 'Không tìm thấy tài khoản.',
                code: K.CODE_DATA_NOT_FOUND
            });
        }
        if (!user.branchId) {
            throw new BadRequestError({
                message: 'Quản lý chưa được gán vào chi nhánh.',
                code: K.CODE_UNAUTHORIZED_ACTION
            });
        }
        targetBranchId = user.branchId;
    } else {
        throw new BadRequestError({
            message: 'Bạn không có quyền thêm bàn.',
            code: K.CODE_UNAUTHORIZED_ACTION
        });
    }

    const branch = await Branch.findById(targetBranchId);
    if (!branch) {
        throw new NotFoundError({
            message: 'Chi nhánh không tồn tại.',
            code: K.CODE_DATA_NOT_FOUND
        });
    }

    const existingTable = await Table.findOne({
        tableNumber,
        branchId: targetBranchId
    });
    if (existingTable) {
        throw new ConflictError({
            message: 'Số bàn này đã tồn tại trong chi nhánh.',
            code: K.CODE_DATA_EXISTS
        });
    }

    const newTable = await Table.create({
        tableNumber,
        capacity: capacity || 4,
        status: status || 'available',
        branchId: targetBranchId
    });

    return await Table.findById(newTable._id)
        .populate('branchId', 'branchCode name');
};

/**
 * Helper: Kiểm tra quyền thao tác trên bàn
 */
const _verifyTablePermission = async (table, requester) => {
    if (requester.role === 'admin') return;

    if (requester.role === 'manager' || requester.role === 'staff') {
        const user = await Auth.findById(requester.idUser);
        if (!user) {
            throw new NotFoundError({
                message: 'Không tìm thấy tài khoản.',
                code: K.CODE_DATA_NOT_FOUND
            });
        }
        if (!user.branchId) {
            throw new BadRequestError({
                message: 'Nhân sự chưa được gán vào chi nhánh.',
                code: K.CODE_UNAUTHORIZED_ACTION
            });
        }
        if (table.branchId.toString() !== user.branchId.toString()) {
            throw new BadRequestError({
                message: 'Bạn chỉ có quyền thao tác trên bàn của chi nhánh mình.',
                code: K.CODE_UNAUTHORIZED_ACTION
            });
        }
        return;
    }

    throw new BadRequestError({
        message: 'Bạn không có quyền thao tác trên bàn.',
        code: K.CODE_UNAUTHORIZED_ACTION
    });
};

/**
 * Cập nhật bàn
 */
const updateTable = async ({
    id,
    tableNumber,
    capacity,
    status,
    branchId,
    currentCustomer,
    reservation,
    requester
}) => {
    const table = await Table.findById(id);
    if (!table) {
        throw new NotFoundError({
            message: 'Không tìm thấy bàn.',
            code: K.CODE_DATA_NOT_FOUND
        });
    }

    await _verifyTablePermission(table, requester);

    if (requester.role === 'staff') {
        if (tableNumber !== undefined || capacity !== undefined || branchId !== undefined) {
            throw new BadRequestError({
                message: 'Nhân viên chỉ có quyền cập nhật trạng thái phục vụ của bàn.',
                code: K.CODE_UNAUTHORIZED_ACTION
            });
        }
    }

    if (tableNumber !== undefined) {
        const existingTable = await Table.findOne({
            tableNumber,
            branchId: table.branchId,
            _id: { $ne: id }
        });
        if (existingTable) {
            throw new ConflictError({
                message: 'Số bàn này đã tồn tại trong chi nhánh.',
                code: K.CODE_DATA_EXISTS
            });
        }
        table.tableNumber = tableNumber;
    }

    if (capacity !== undefined) {
        table.capacity = capacity;
    }

    if (status !== undefined) {
        table.status = status;

        if (status === 'available') {
            table.currentCustomer = null;
            table.reservation = null;
            await TableHistory.updateMany(
                { tableId: table._id, endTime: null },
                { $set: { endTime: new Date() } }
            );
        }
    }

    if (currentCustomer !== undefined) {
        table.currentCustomer = currentCustomer;
    }

    if (reservation !== undefined) {
        table.reservation = reservation;
    }

    if (requester.role === 'admin' && branchId !== undefined) {
        const branch = await Branch.findById(branchId);
        if (!branch) {
            throw new NotFoundError({
                message: 'Chi nhánh không tồn tại.',
                code: K.CODE_DATA_NOT_FOUND
            });
        }
        table.branchId = branchId;
    }

    await table.save();

    return await Table.findById(table._id)
        .populate('branchId', 'branchCode name');
};

/**
 * Lấy danh sách bàn còn trống
 */
const getAvailableTables = async ({ requester, branchId }) => {
    let query = {
        status: 'available'
    };

    if (requester.role === 'admin') {
        if (branchId) {
            query.branchId = branchId;
        }
    } else if (requester.role === 'manager' || requester.role === 'staff') {
        const user = await Auth.findById(requester.idUser);
        if (!user) {
            throw new NotFoundError({
                message: 'Không tìm thấy tài khoản.',
                code: K.CODE_DATA_NOT_FOUND
            });
        }
        if (!user.branchId) {
            throw new BadRequestError({
                message: 'Nhân sự chưa được gán vào chi nhánh.',
                code: K.CODE_UNAUTHORIZED_ACTION
            });
        }
        query.branchId = user.branchId;
    } else {
        throw new BadRequestError({
            message: 'Bạn không có quyền xem danh sách bàn trống.',
            code: K.CODE_UNAUTHORIZED_ACTION
        });
    }

    return await Table.find(query)
        .populate('branchId', 'branchCode name')
        .sort({ tableNumber: 1 });
};

/**
 * Đón khách / Xếp bàn phục vụ ngay (Check-in khách vào bàn)
 * - Quản lý hỏi tên khách & số người -> Xếp khách vào bàn
 * - Tablet tại bàn này (quyền guest) sẽ đọc currentCustomer.customerName để hiển thị chào mừng
 */
const checkInTable = async ({
    id,
    customerName,
    phone,
    customerCount,
    note,
    requester
}) => {
    const table = await Table.findById(id);
    if (!table) {
        throw new NotFoundError({
            message: 'Không tìm thấy bàn.',
            code: K.CODE_DATA_NOT_FOUND
        });
    }

    await _verifyTablePermission(table, requester);

    if (table.status === 'inactive') {
        throw new BadRequestError({
            message: 'Bàn ăn này hiện đang tạm ngưng hoạt động.',
            code: K.CODE_UNAUTHORIZED_ACTION
        });
    }

    table.status = 'occupied';
    table.currentCustomer = {
        customerName: customerName || 'Khách dùng bữa',
        phone: phone || '',
        customerCount: customerCount || table.capacity || 2,
        checkInTime: new Date(),
        note: note || ''
    };
    table.reservation = null;

    // Tự động mở lượt dùng bàn mới nếu chưa có
    let activeHistory = await TableHistory.findOne({
        tableId: table._id,
        endTime: null
    });
    if (!activeHistory) {
        await TableHistory.create({
            tableId: table._id,
            customerId: requester.idUser,
            startTime: new Date()
        });
    }

    await table.save();

    return await Table.findById(table._id)
        .populate('branchId', 'branchCode name');
};

/**
 * Đặt trước bàn (Reserve table)
 * - Khách gọi điện hoặc đến quầy đặt bàn cho giờ tới
 */
const reserveTable = async ({
    id,
    customerName,
    phone,
    customerCount,
    reservationTime,
    note,
    requester
}) => {
    const table = await Table.findById(id);
    if (!table) {
        throw new NotFoundError({
            message: 'Không tìm thấy bàn.',
            code: K.CODE_DATA_NOT_FOUND
        });
    }

    await _verifyTablePermission(table, requester);

    if (table.status === 'occupied') {
        throw new ConflictError({
            message: 'Bàn hiện đang có khách ngồi ăn, không thể đặt trước.',
            code: K.CODE_DATA_EXISTS
        });
    }

    if (table.status === 'inactive') {
        throw new BadRequestError({
            message: 'Bàn ăn này hiện đang tạm ngưng hoạt động.',
            code: K.CODE_UNAUTHORIZED_ACTION
        });
    }

    table.status = 'reserved';
    table.reservation = {
        customerName: customerName || 'Khách đặt trước',
        phone: phone || '',
        customerCount: customerCount || table.capacity || 2,
        reservationTime: reservationTime ? new Date(reservationTime) : null,
        note: note || ''
    };

    await table.save();

    return await Table.findById(table._id)
        .populate('branchId', 'branchCode name');
};

/**
 * Hủy đặt bàn (Cancel reservation)
 */
const cancelReservation = async ({ id, requester }) => {
    const table = await Table.findById(id);
    if (!table) {
        throw new NotFoundError({
            message: 'Không tìm thấy bàn.',
            code: K.CODE_DATA_NOT_FOUND
        });
    }

    await _verifyTablePermission(table, requester);

    table.status = 'available';
    table.reservation = null;

    await table.save();

    return await Table.findById(table._id)
        .populate('branchId', 'branchCode name');
};

/**
 * Giải phóng bàn / Trả bàn (Check-out)
 */
const checkOutTable = async ({ id, requester }) => {
    const table = await Table.findById(id);
    if (!table) {
        throw new NotFoundError({
            message: 'Không tìm thấy bàn.',
            code: K.CODE_DATA_NOT_FOUND
        });
    }

    await _verifyTablePermission(table, requester);

    table.status = 'available';
    table.currentCustomer = null;
    table.reservation = null;

    // Nếu bàn vẫn còn đơn hàng đang phục vụ (khách trả tiền mặt trực tiếp tại quầy), tự động chốt thanh toán để ghi nhận doanh thu
    const servingOrders = await Order.find({ tableId: table._id, status: 'serving' });
    const now = new Date();
    for (const order of servingOrders) {
        const hasValidItems = Array.isArray(order.items) && order.items.some(it => it.status !== 'cancelled');
        if (hasValidItems && (order.finalAmount > 0 || order.totalAmount > 0)) {
            order.status = 'paid';
            order.paymentMethod = order.paymentMethod || 'cash';
            order.paidAt = now;
            order.cashierId = requester.idUser;
            order.finalAmount = Math.max(0, (order.totalAmount || 0) - (order.discountAmount || 0));
        } else {
            order.status = 'cancelled';
        }
        await order.save();
    }

    // Đóng lượt dùng bàn
    await TableHistory.updateMany(
        { tableId: table._id, endTime: null },
        { $set: { endTime: now } }
    );

    await table.save();

    return await Table.findById(table._id)
        .populate('branchId', 'branchCode name');
};

/**
 * Lấy chi tiết bàn theo ID
 * - Admin & Manager & Staff: xem chi tiết bàn trong chi nhánh
 * - Guest (Tablet bàn): được xem thông tin chính bàn của mình (để hiển thị tên khách currentCustomer chào mừng)
 */
const getTableById = async ({ id, requester }) => {
    const table = await Table.findById(id);
    if (!table) {
        throw new NotFoundError({
            message: 'Không tìm thấy bàn.',
            code: K.CODE_DATA_NOT_FOUND
        });
    }

    if (requester.role === 'guest') {
        const user = await Auth.findById(requester.idUser);
        if (!user || !user.tableId || user.tableId.toString() !== id.toString()) {
            throw new BadRequestError({
                message: 'Tài khoản Tablet chỉ được xem thông tin bàn của mình.',
                code: K.CODE_UNAUTHORIZED_ACTION
            });
        }
    } else if (requester.role === 'manager' || requester.role === 'staff') {
        const user = await Auth.findById(requester.idUser);
        if (!user || !user.branchId || table.branchId.toString() !== user.branchId.toString()) {
            throw new BadRequestError({
                message: 'Bạn chỉ có quyền xem bàn của chi nhánh mình.',
                code: K.CODE_UNAUTHORIZED_ACTION
            });
        }
    } else if (requester.role !== 'admin') {
        throw new BadRequestError({
            message: 'Bạn không có quyền xem thông tin bàn.',
            code: K.CODE_UNAUTHORIZED_ACTION
        });
    }

    const populated = await Table.findById(id).populate('branchId', 'branchCode name');
    const plain = populated.toJSON ? populated.toJSON() : populated.toObject();

    // Tìm active order nếu có
    const activeOrder = await Order.findOne({
        tableId: id,
        status: 'serving'
    }).select('orderCode tableId totalAmount finalAmount items createdAt');

    const activeCount = activeOrder && Array.isArray(activeOrder.items)
        ? activeOrder.items
              .filter(it => it.status !== 'cancelled')
              .reduce((sum, it) => sum + (it.quantity || 1), 0)
        : 0;

    plain.activeOrder = activeOrder ? {
        idOrder: activeOrder._id,
        orderCode: activeOrder.orderCode,
        totalAmount: activeOrder.totalAmount,
        finalAmount: activeOrder.finalAmount,
        itemCount: activeCount,
        createdAt: activeOrder.createdAt
    } : null;

    if (requester.role === 'admin' || requester.role === 'manager') {
        const guest = await Auth.findOne({ tableId: id, role: 'guest' })
            .select('username displayName tabletPassword status')
            .lean();
        plain.guestAccount = guest ? {
            idUser: guest._id,
            username: guest.username,
            displayName: guest.displayName,
            password: guest.tabletPassword || null,
            status: guest.status || 'active'
        } : null;
    }

    return plain;
};

/**
 * Xóa bàn
 * - Chỉ Admin hoặc Manager của chi nhánh
 * - Kiểm tra không có đơn hàng đang phục vụ
 */
const deleteTable = async ({ id, requester }) => {
    const table = await Table.findById(id);
    if (!table) {
        throw new NotFoundError({
            message: 'Không tìm thấy bàn.',
            code: K.CODE_DATA_NOT_FOUND
        });
    }

    if (requester.role === 'manager') {
        const user = await Auth.findById(requester.idUser);
        if (!user || !user.branchId || table.branchId.toString() !== user.branchId.toString()) {
            throw new BadRequestError({
                message: 'Bạn chỉ có quyền xóa bàn thuộc chi nhánh của mình.',
                code: K.CODE_UNAUTHORIZED_ACTION
            });
        }
    } else if (requester.role !== 'admin') {
        throw new BadRequestError({
            message: 'Bạn không có quyền xóa bàn.',
            code: K.CODE_UNAUTHORIZED_ACTION
        });
    }

    const activeOrder = await Order.findOne({
        tableId: id,
        status: 'serving'
    });
    if (activeOrder) {
        throw new BadRequestError({
            message: 'Bàn đang có đơn hàng đang phục vụ, không thể xóa lúc này.',
            code: K.CODE_UNAUTHORIZED_ACTION
        });
    }

    await Table.findByIdAndDelete(id);

    return { message: 'Xóa bàn thành công' };
};

/**
 * Cập nhật tên đăng nhập, tên hiển thị hoặc mật khẩu cho tài khoản máy bàn (Guest) của một bàn
 * - Chỉ Admin hoặc Manager của chi nhánh
 */
const updateTableGuestAccount = async ({ id, username, password, displayName, requester }) => {
    if (requester.role !== 'admin' && requester.role !== 'manager') {
        throw new BadRequestError({
            message: 'Chỉ Admin hoặc Quản lý mới có quyền cập nhật tài khoản máy bàn.',
            code: K.CODE_UNAUTHORIZED_ACTION
        });
    }

    const table = await Table.findById(id);
    if (!table) {
        throw new NotFoundError({
            message: 'Không tìm thấy bàn.',
            code: K.CODE_DATA_NOT_FOUND
        });
    }

    await _verifyTablePermission(table, requester);

    const guest = await Auth.findOne({ tableId: id, role: 'guest' });
    if (!guest) {
        throw new NotFoundError({
            message: 'Bàn này chưa có tài khoản máy bàn (guest).',
            code: K.CODE_DATA_NOT_FOUND
        });
    }

    if (username !== undefined && username !== null) {
        const cleanUsername = String(username).trim();
        if (!cleanUsername) {
            throw new BadRequestError({
                message: 'Tên đăng nhập không được để trống.',
                code: K.CODE_MISSING_DATA
            });
        }
        if (/\s/.test(cleanUsername)) {
            throw new BadRequestError({
                message: 'Tên đăng nhập không được chứa khoảng trắng.',
                code: K.CODE_INVALID_FORMAT
            });
        }
        if (cleanUsername !== guest.username) {
            const existing = await Auth.findOne({
                username: cleanUsername,
                _id: { $ne: guest._id }
            });
            if (existing) {
                throw new ConflictError({
                    message: 'Tên đăng nhập (username) này đã được sử dụng.',
                    code: K.CODE_DATA_EXISTS
                });
            }
            guest.username = cleanUsername;
        }
    }

    if (password !== undefined && password !== null && String(password).length > 0) {
        if (String(password).length < 6) {
            throw new BadRequestError({
                message: 'Mật khẩu mới phải có ít nhất 6 ký tự.',
                code: K.CODE_INVALID_FORMAT
            });
        }
        guest.password = await bcrypt.hash(String(password), 10);
        guest.tabletPassword = String(password);
    }

    if (displayName !== undefined && displayName !== null && String(displayName).trim()) {
        guest.displayName = String(displayName).trim();
    }

    await guest.save();

    return {
        idUser: guest._id,
        username: guest.username,
        displayName: guest.displayName,
        password: guest.tabletPassword || null,
        status: guest.status
    };
};

module.exports = {
    getTables,
    createTable,
    updateTable,
    getAvailableTables,
    checkInTable,
    reserveTable,
    cancelReservation,
    checkOutTable,
    getTableById,
    deleteTable,
    updateTableGuestAccount
};
