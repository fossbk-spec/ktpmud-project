const mongoose = require('mongoose');
const Order = require('../../models/order.model');
const Menu = require('../../models/menu.model');
const Table = require('../../models/table.model');
const TableHistory = require('../../models/tablehistory.model');
const Auth = require('../../models/auth.model');
const { BadRequestError, NotFoundError } = require('../../core/error.response');
const K = require('../../common/k');

const validateObjectId = (id, fieldName = 'ID') => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new BadRequestError({
            message: `${fieldName} không đúng định dạng ObjectId.`,
            code: K.CODE_INVALID_FORMAT
        });
    }
};

/**
 * Tạo mã Order dạng ORDYYMMDD-XXXX
 */
const generateOrderCode = async () => {
    const now = new Date();
    const yy = String(now.getFullYear()).slice(-2);
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const prefix = `ORD${yy}${mm}${dd}`;

    const count = await Order.countDocuments({
        createdAt: {
            $gte: new Date(now.getFullYear(), now.getMonth(), now.getDate()),
            $lt: new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
        }
    });

    return `${prefix}-${String(count + 1).padStart(4, '0')}`;
};

/**
 * Gọi món hoặc Thêm món vào bàn (Nếu bàn đã có Order đang phục vụ thì cộng dồn)
 */
const createOrAppendOrder = async ({ tableId, branchId, items, note, user }) => {
    // 1. Phân quyền và xác định tableId, branchId
    if (user.role === 'guest') {
        const guestUser = await Auth.findById(user.idUser);
        if (!guestUser || !guestUser.tableId) {
            throw new BadRequestError({
                message: 'Tài khoản khách chưa được liên kết với bàn ăn nào.',
                code: K.CODE_UNAUTHORIZED_ACTION
            });
        }
        tableId = guestUser.tableId.toString();
        branchId = guestUser.branchId.toString();
    } else {
        if (!tableId) {
            throw new BadRequestError({
                message: 'Vui lòng cung cấp tableId.',
                code: K.CODE_MISSING_DATA
            });
        }
        validateObjectId(tableId, 'tableId');

        // Nếu là staff/manager thì lấy branchId của họ
        if (user.role === 'manager' || user.role === 'staff') {
            const staffUser = await Auth.findById(user.idUser);
            if (!staffUser || !staffUser.branchId) {
                throw new BadRequestError({
                    message: 'Nhân viên chưa được gán vào chi nhánh nào.',
                    code: K.CODE_UNAUTHORIZED_ACTION
                });
            }
            branchId = staffUser.branchId.toString();
        }
    }

    if (!Array.isArray(items) || items.length === 0) {
        throw new BadRequestError({
            message: 'Vui lòng chọn ít nhất một món ăn.',
            code: K.CODE_MISSING_DATA
        });
    }

    // 2. Kiểm tra bàn ăn
    const table = await Table.findById(tableId);
    if (!table) {
        throw new NotFoundError({
            message: 'Không tìm thấy thông tin bàn ăn.',
            code: K.CODE_DATA_NOT_FOUND
        });
    }

    if (table.status === 'inactive') {
        throw new BadRequestError({
            message: 'Bàn ăn này hiện đang tạm ngừng hoạt động.',
            code: K.CODE_UNAUTHORIZED_ACTION
        });
    }

    // Đảm bảo branchId nhất quán
    const finalBranchId = branchId || table.branchId.toString();

    // 3. Xác thực danh sách món ăn từ Menu
    const menuIds = items.map((item) => {
        validateObjectId(item.menuId, 'menuId');
        return item.menuId;
    });

    const menuList = await Menu.find({
        _id: { $in: menuIds },
        isDeleted: false
    });

    const menuMap = new Map();
    menuList.forEach((m) => menuMap.set(m._id.toString(), m));

    const processedItems = [];
    for (const item of items) {
        const menu = menuMap.get(item.menuId.toString());
        if (!menu) {
            throw new NotFoundError({
                message: `Món ăn với ID "${item.menuId}" không tồn tại hoặc đã bị xóa.`,
                code: K.CODE_DATA_NOT_FOUND
            });
        }

        if (!menu.isAvailable) {
            throw new BadRequestError({
                message: `Món "${menu.name}" hiện tại đã hết hoặc tạm ngưng phục vụ.`,
                code: K.CODE_INVALID_FORMAT
            });
        }

        const quantity = parseInt(item.quantity, 10);
        if (isNaN(quantity) || quantity < 1) {
            throw new BadRequestError({
                message: `Số lượng cho món "${menu.name}" phải từ 1 trở lên.`,
                code: K.CODE_INVALID_FORMAT
            });
        }

        // Giá niêm yết (chỉ áp dụng giá khuyến mãi khi > 0)
        const unitPrice =
            menu.discountPrice !== null &&
            menu.discountPrice !== undefined &&
            Number(menu.discountPrice) > 0
                ? Number(menu.discountPrice)
                : Number(menu.price || 0);

        processedItems.push({
            menuId: menu._id,
            name: menu.name,
            price: unitPrice,
            unit: menu.unit || 'phần',
            quantity,
            note: item.note ? item.note.trim() : '',
            status: 'pending',
            createdAt: new Date()
        });
    }

    // 4. Kích hoạt lượt dùng bàn nếu bàn chưa mở
    let activeHistory = await TableHistory.findOne({
        tableId,
        endTime: null
    });

    if (!activeHistory) {
        // Tự động mở lượt dùng bàn
        activeHistory = await TableHistory.create({
            tableId,
            customerId: user.idUser,
            startTime: new Date()
        });
    }

    if (table.status !== 'occupied') {
        table.status = 'occupied';
        await table.save();
    }

    // 5. Kiểm tra bàn đã có Order đang phục vụ chưa
    let activeOrder = await Order.findOne({
        tableId,
        status: 'serving'
    });

    if (activeOrder) {
        // CỘNG DỒN MÓN VÀO ORDER ĐANG CÓ
        activeOrder.items.push(...processedItems);

        // Tính lại tổng tiền
        activeOrder.totalAmount = activeOrder.items.reduce((sum, it) => {
            if (it.status !== 'cancelled') {
                return sum + it.price * it.quantity;
            }
            return sum;
        }, 0);

        activeOrder.finalAmount = Math.max(
            0,
            activeOrder.totalAmount - (activeOrder.discountAmount || 0)
        );

        if (note && note.trim()) {
            activeOrder.note = activeOrder.note
                ? `${activeOrder.note} | ${note.trim()}`
                : note.trim();
        }

        await activeOrder.save();
        return activeOrder;
    }

    // TẠO ORDER MỚI
    const orderCode = await generateOrderCode();
    const totalAmount = processedItems.reduce(
        (sum, it) => sum + it.price * it.quantity,
        0
    );

    const newOrder = await Order.create({
        orderCode,
        branchId: finalBranchId,
        tableId,
        tableHistoryId: activeHistory._id,
        customerCount: table.currentCustomer?.customerCount || table.capacity || 2,
        createdBy: user.idUser,
        items: processedItems,
        totalAmount,
        discountAmount: 0,
        finalAmount: totalAmount,
        status: 'serving',
        note: note ? note.trim() : ''
    });

    return newOrder;
};

/**
 * Lấy Order đang phục vụ của một bàn
 */
const getActiveOrderByTable = async (tableId, user) => {
    validateObjectId(tableId, 'tableId');

    const order = await Order.findOne({
        tableId,
        status: 'serving'
    })
        .populate('tableId', 'tableNumber capacity status')
        .populate('branchId', 'name branchCode address')
        .populate('createdBy', 'displayName role');

    return order;
};

/**
 * Lấy danh sách các món đang cần chế biến cho màn hình Bếp (Kitchen Display System - KDS)
 */
const getKitchenOrders = async (query = {}, user) => {
    let branchFilter = {};

    if (user.role === 'manager' || user.role === 'staff') {
        const staffUser = await Auth.findById(user.idUser);
        if (staffUser && staffUser.branchId) {
            branchFilter.branchId = staffUser.branchId;
        }
    } else if (query.branchId) {
        validateObjectId(query.branchId, 'branchId');
        branchFilter.branchId = query.branchId;
    }

    const orders = await Order.find({
        ...branchFilter,
        status: 'serving',
        'items.status': { $in: ['pending', 'cooking', 'ready'] }
    })
        .populate('tableId', 'tableNumber')
        .populate('branchId', 'name branchCode')
        .sort({ createdAt: 1 }); // FIFO: Đơn vào trước làm trước

    // Chỉ lọc ra các item đang trong quá trình chế biến để bếp xem gọn gàng
    const kitchenDisplay = orders.map((ord) => {
        const activeItems = ord.items.filter((it) =>
            ['pending', 'cooking', 'ready'].includes(it.status)
        );
        return {
            idOrder: ord._id,
            orderCode: ord.orderCode,
            tableNumber: ord.tableId ? ord.tableId.tableNumber : null,
            tableId: ord.tableId ? ord.tableId._id : null,
            branchName: ord.branchId ? ord.branchId.name : null,
            createdAt: ord.createdAt,
            note: ord.note,
            items: activeItems
        };
    });

    return kitchenDisplay;
};

/**
 * Cập nhật trạng thái món ăn trong order (Bếp / Phục vụ)
 * pending -> cooking -> ready -> served -> cancelled
 */
const updateOrderItemStatus = async ({ orderId, itemId, status, user }) => {
    validateObjectId(orderId, 'orderId');
    validateObjectId(itemId, 'itemId');

    const validStatuses = ['pending', 'cooking', 'ready', 'served', 'cancelled'];
    if (!validStatuses.includes(status)) {
        throw new BadRequestError({
            message: `Trạng thái không hợp lệ. Phải là một trong: ${validStatuses.join(', ')}`,
            code: K.CODE_INVALID_FORMAT
        });
    }

    const order = await Order.findOne({ _id: orderId, status: 'serving' });
    if (!order) {
        throw new NotFoundError({
            message: 'Không tìm thấy order đang phục vụ.',
            code: K.CODE_DATA_NOT_FOUND
        });
    }

    const item = order.items.id(itemId);
    if (!item) {
        throw new NotFoundError({
            message: 'Không tìm thấy món ăn này trong order.',
            code: K.CODE_DATA_NOT_FOUND
        });
    }

    const oldStatus = item.status;
    item.status = status;

    // Nếu món bị hủy (hết món đột xuất), tính lại tổng tiền
    if (status === 'cancelled' && oldStatus !== 'cancelled') {
        order.totalAmount = order.items.reduce((sum, it) => {
            if (it.status !== 'cancelled') {
                return sum + it.price * it.quantity;
            }
            return sum;
        }, 0);
        order.finalAmount = Math.max(
            0,
            order.totalAmount - (order.discountAmount || 0)
        );
    }

    await order.save();
    return order;
};

/**
 * Thu ngân thanh toán hóa đơn (Chốt tiền & tự động giải phóng bàn)
 */
const payOrder = async ({ orderId, paymentMethod, discountAmount = 0, note, user }) => {
    if (!['admin', 'manager', 'staff', 'guest'].includes(user.role)) {
        throw new BadRequestError({
            message: 'Bạn không có quyền thực hiện thanh toán hóa đơn.',
            code: K.CODE_UNAUTHORIZED_ACTION
        });
    }

    if (user.role === 'guest') {
        const guestUser = await Auth.findById(user.idUser);
        const orderCheck = await Order.findById(orderId);
        if (!guestUser || !guestUser.tableId || !orderCheck || guestUser.tableId.toString() !== orderCheck.tableId.toString()) {
            throw new BadRequestError({
                message: 'Tài khoản Tablet chỉ được thanh toán cho bàn của mình.',
                code: K.CODE_UNAUTHORIZED_ACTION
            });
        }
    }

    validateObjectId(orderId, 'orderId');

    const validPaymentMethods = ['cash', 'banking', 'card'];
    if (!validPaymentMethods.includes(paymentMethod)) {
        throw new BadRequestError({
            message: `Hình thức thanh toán không hợp lệ (${validPaymentMethods.join(', ')}).`,
            code: K.CODE_INVALID_FORMAT
        });
    }

    const order = await Order.findOne({ _id: orderId, status: 'serving' });
    if (!order) {
        throw new NotFoundError({
            message: 'Không tìm thấy đơn hàng đang phục vụ để thanh toán.',
            code: K.CODE_DATA_NOT_FOUND
        });
    }

    const discount = Number(discountAmount) || 0;
    if (discount < 0 || discount > order.totalAmount) {
        throw new BadRequestError({
            message: 'Số tiền giảm giá không hợp lệ.',
            code: K.CODE_INVALID_FORMAT
        });
    }

    order.discountAmount = discount;
    order.finalAmount = Math.max(0, order.totalAmount - discount);
    order.paymentMethod = paymentMethod;
    order.paidAt = new Date();
    order.cashierId = user.idUser;
    order.status = 'paid';
    if (note && note.trim()) {
        order.note = order.note ? `${order.note} | ${note.trim()}` : note.trim();
    }

    await order.save();

    // 1. Tự động đóng TableHistory
    await TableHistory.updateMany(
        { tableId: order.tableId, endTime: null },
        { $set: { endTime: new Date() } }
    );

    // 2. Chuyển bàn về trạng thái 'available' để đón khách mới
    await Table.findByIdAndUpdate(order.tableId, { status: 'available', currentCustomer: null, reservation: null });

    return order;
};

/**
 * Hủy toàn bộ Order
 */
const cancelOrder = async ({ orderId, reason, user }) => {
    if (!['admin', 'manager'].includes(user.role)) {
        throw new BadRequestError({
            message: 'Chỉ Admin hoặc Quản lý mới có quyền hủy đơn hàng.',
            code: K.CODE_UNAUTHORIZED_ACTION
        });
    }

    validateObjectId(orderId, 'orderId');

    const order = await Order.findOne({ _id: orderId, status: 'serving' });
    if (!order) {
        throw new NotFoundError({
            message: 'Không tìm thấy đơn hàng đang phục vụ để hủy.',
            code: K.CODE_DATA_NOT_FOUND
        });
    }

    order.status = 'cancelled';
    order.items.forEach((item) => {
        if (item.status !== 'served') {
            item.status = 'cancelled';
        }
    });

    if (reason && reason.trim()) {
        order.note = order.note ? `${order.note} | Lý do hủy: ${reason.trim()}` : `Lý do hủy: ${reason.trim()}`;
    }

    await order.save();

    // Giải phóng bàn nếu không còn order nào khác
    await Table.findByIdAndUpdate(order.tableId, { status: 'available', currentCustomer: null, reservation: null });
    await TableHistory.updateMany(
        { tableId: order.tableId, endTime: null },
        { $set: { endTime: new Date() } }
    );

    return order;
};

/**
 * Lấy danh sách Order (phân trang, lọc theo chi nhánh, bàn, trạng thái, ngày)
 */
const getOrders = async (query = {}, user) => {
    const filter = {};

    if (user.role === 'manager' || user.role === 'staff') {
        const staffUser = await Auth.findById(user.idUser);
        if (staffUser && staffUser.branchId) {
            filter.branchId = staffUser.branchId;
        }
    } else if (query.branchId) {
        validateObjectId(query.branchId, 'branchId');
        filter.branchId = query.branchId;
    }

    if (query.tableId) {
        validateObjectId(query.tableId, 'tableId');
        filter.tableId = query.tableId;
    }

    if (query.status) {
        filter.status = query.status;
    }

    if (query.startDate || query.endDate) {
        filter.createdAt = {};
        if (query.startDate) {
            filter.createdAt.$gte = new Date(query.startDate);
        }
        if (query.endDate) {
            filter.createdAt.$lte = new Date(query.endDate);
        }
    }

    const page = Math.max(1, parseInt(query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 20));

    const [items, total] = await Promise.all([
        Order.find(filter)
            .populate('tableId', 'tableNumber capacity')
            .populate('branchId', 'name branchCode')
            .populate('cashierId', 'displayName')
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit),
        Order.countDocuments(filter)
    ]);

    return {
        items,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit)
        }
    };
};

/**
 * Xem chi tiết 1 Order
 */
const getOrderById = async (id) => {
    validateObjectId(id, 'id');

    const order = await Order.findById(id)
        .populate('tableId', 'tableNumber capacity status')
        .populate('branchId', 'name branchCode address')
        .populate('createdBy', 'displayName role')
        .populate('cashierId', 'displayName role');

    if (!order) {
        throw new NotFoundError({
            message: 'Không tìm thấy đơn hàng.',
            code: K.CODE_DATA_NOT_FOUND
        });
    }

    return order;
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
