const Order = require("../../models/order.model");
const Table = require("../../models/table.model");
const TableHistory = require("../../models/tablehistory.model");
const Branch = require("../../models/branch.model");
const Auth = require("../../models/auth.model");
const Menu = require("../../models/menu.model");

const {
    NotFoundError,
    BadRequestError
} = require("../../core/error.response");

const K = require("../../common/k");

/**
 * Helper: Xác định target branchId theo requester
 */
const _getTargetBranchId = async (requester, queryBranchId) => {
    if (requester.role === "admin") {
        if (queryBranchId && queryBranchId !== "all") {
            return queryBranchId;
        }
        return "all";
    }

    const user = await Auth.findById(requester.idUser);
    if (!user || !user.branchId) {
        throw new BadRequestError({
            message: "Tài khoản chưa được gán vào chi nhánh nào.",
            code: K.CODE_UNAUTHORIZED_ACTION
        });
    }
    return user.branchId;
};

/**
 * Helper: Tính toán phương thức thanh toán từ danh sách đơn đã trả
 */
const _computePaymentBreakdown = (orders) => {
    let bankingAmount = 0;
    let bankingCount = 0;
    let cashAmount = 0;
    let cashCount = 0;
    let cardAmount = 0;
    let cardCount = 0;

    orders.forEach(o => {
        const amount = o.finalAmount || o.totalAmount || 0;
        if (o.paymentMethod === "cash") {
            cashAmount += amount;
            cashCount += 1;
        } else if (o.paymentMethod === "card") {
            cardAmount += amount;
            cardCount += 1;
        } else {
            // Mặc định là chuyển khoản / VietQR (hình thức chính khi khách thanh toán qua tablet / quét QR)
            bankingAmount += amount;
            bankingCount += 1;
        }
    });

    return {
        bankingAmount,
        bankingCount,
        cashAmount,
        cashCount,
        cardAmount,
        cardCount
    };
};

/**
 * 1. KPI TỔNG QUAN HÔM NAY (Daily Business KPIs)
 */
const getOverview = async ({ requester, branchId }) => {
    const targetBranchId = await _getTargetBranchId(requester, branchId);

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    const startOfYesterday = new Date(startOfToday.getTime() - 24 * 60 * 60 * 1000);
    const endOfYesterday = new Date(endOfToday.getTime() - 24 * 60 * 60 * 1000);

    // =========================================================================
    // CASE A: ADMIN XEM TOÀN HỆ THỐNG ("all")
    // =========================================================================
    if (targetBranchId === "all") {
        const allBranches = await Branch.find().lean();
        const branchesList = allBranches.map(b => ({
            branchId: b._id,
            name: b.name,
            branchCode: b.branchCode,
            status: b.status || "active",
            address: b.address
        }));

        const totalBranches = allBranches.length;
        const activeBranches = allBranches.filter(b => b.status === "active").length;
        const totalStaff = await Auth.countDocuments({ role: { $in: ["manager", "staff"] } });
        const totalMenuItems = await Menu.countDocuments({ isDeleted: { $ne: true } });

        // Đơn đã thanh toán hôm nay trên toàn hệ thống
        const todayPaidOrders = await Order.find({
            status: "paid",
            $or: [
                { paidAt: { $gte: startOfToday, $lte: endOfToday } },
                { createdAt: { $gte: startOfToday, $lte: endOfToday } }
            ]
    }).populate("tableId", "capacity").lean();

    // Đơn đã thanh toán hôm qua (để tính % tăng trưởng)
    const yesterdayPaidOrders = await Order.find({
        status: "paid",
        $or: [
            { paidAt: { $gte: startOfYesterday, $lte: endOfYesterday } },
            { createdAt: { $gte: startOfYesterday, $lte: endOfYesterday } }
        ]
    }).lean();

    let todayRevenue = 0;
    todayPaidOrders.forEach(o => {
        todayRevenue += (o.finalAmount || o.totalAmount || 0);
    });

    let yesterdayRevenue = 0;
    yesterdayPaidOrders.forEach(o => {
        yesterdayRevenue += (o.finalAmount || o.totalAmount || 0);
    });

    const completedOrders = todayPaidOrders.length;
    const averageOrderValue = completedOrders > 0 ? Math.round(todayRevenue / completedOrders) : 0;
    const growthRate = yesterdayRevenue > 0
        ? Number((((todayRevenue - yesterdayRevenue) / yesterdayRevenue) * 100).toFixed(1))
        : (todayRevenue > 0 ? 100.0 : 0.0);

    // Bàn ăn toàn chuỗi
    const allTables = await Table.find().lean();
    const totalTables = allTables.length;
    const occupiedTables = allTables.filter(t => t.status === "occupied").length;
    const availableTables = allTables.filter(t => t.status === "available").length;
    const reservedTables = allTables.filter(t => t.status === "reserved").length;
    const occupancyRate = totalTables > 0 ? Math.round((occupiedTables / totalTables) * 100) : 0;

    // Đơn đang phục vụ tại chỗ
    const servingOrders = await Order.find({ status: "serving" }).lean();
    let servingRevenue = 0;
    let pendingItemsCount = 0;
    let cookingItemsCount = 0;
    let readyItemsCount = 0;
    let servedItemsCount = 0;

    servingOrders.forEach(o => {
        servingRevenue += (o.finalAmount || o.totalAmount || 0);
        if (Array.isArray(o.items)) {
            o.items.forEach(it => {
                if (it.status === "pending") pendingItemsCount += (it.quantity || 1);
                else if (it.status === "cooking") cookingItemsCount += (it.quantity || 1);
                else if (it.status === "ready") readyItemsCount += (it.quantity || 1);
                else if (it.status === "served") servedItemsCount += (it.quantity || 1);
            });
        }
    });

    // Thực khách thực tế (tổng khách bàn đang ăn + khách từ các đơn đã thanh toán)
    let servedCustomers = 0;
    allTables.forEach(t => {
        if (t.status === "occupied" && t.currentCustomer) {
            servedCustomers += (t.currentCustomer.customerCount || t.capacity || 2);
        }
    });
    todayPaidOrders.forEach(o => {
        servedCustomers += (o.customerCount || o.tableId?.capacity || 2);
    });

    // Phương thức thanh toán thực tế
    const paymentBreakdown = _computePaymentBreakdown(todayPaidOrders);

    // Hiệu quả từng chi nhánh (Branch Performance Comparison)
    const branchPerformance = [];
    for (const branch of allBranches) {
        const bOrders = todayPaidOrders.filter(o => o.branchId && o.branchId.toString() === branch._id.toString());
        const bRevenue = bOrders.reduce((sum, o) => sum + (o.finalAmount || o.totalAmount || 0), 0);
        const bServingOrders = servingOrders.filter(o => o.branchId && o.branchId.toString() === branch._id.toString());
        const bServingRevenue = bServingOrders.reduce((sum, o) => sum + (o.finalAmount || o.totalAmount || 0), 0);
        const bTables = allTables.filter(t => t.branchId && t.branchId.toString() === branch._id.toString());
        const bOccupied = bTables.filter(t => t.status === "occupied").length;
        const bOccupancy = bTables.length > 0 ? Math.round((bOccupied / bTables.length) * 100) : 0;
        const bStaff = await Auth.countDocuments({ branchId: branch._id });

        branchPerformance.push({
            branchId: branch._id,
            name: branch.name,
            branchCode: branch.branchCode,
            status: branch.status || "active",
            address: branch.address,
            todayRevenue: bRevenue,
            servingRevenue: bServingRevenue,
            completedOrders: bOrders.length,
            activeOrdersCount: bServingOrders.length,
            totalTables: bTables.length,
            occupiedTables: bOccupied,
            occupancyRate: bOccupancy,
            staffCount: bStaff
        });
    }

    return {
        isChainWide: true,
        branch: {
            branchId: "all",
            name: "Toàn hệ thống (Tất cả chi nhánh)",
            branchCode: "ALL",
            status: "active"
        },
        branchesList,
        branchPerformance,
        paymentBreakdown,
        kpi: {
            todayRevenue,
            servingRevenue,
            yesterdayRevenue,
            growthRate,
            completedOrders,
            averageOrderValue,
            servedCustomers,
            activeOrdersCount: servingOrders.length,
            pendingItemsCount,
            cookingItemsCount,
            readyItemsCount,
            servedItemsCount,
            totalBranches,
            activeBranches,
            totalStaff,
            totalMenuItems,
            totalTables,
            occupiedTables,
            availableTables,
            reservedTables,
            occupancyRate,
            rating: 5.0
        }
    };
}

// =========================================================================
// CASE B: CHI NHÁNH CỤ THỂ (Manager hoặc Admin chọn 1 chi nhánh)
// =========================================================================
const branch = await Branch.findById(targetBranchId).select("branchCode name address phone status");
if (!branch) {
    throw new NotFoundError({
        message: "Không tìm thấy thông tin chi nhánh.",
        code: K.CODE_DATA_NOT_FOUND
    });
}

const todayPaidOrders = await Order.find({
    branchId: targetBranchId,
    status: "paid",
    $or: [
        { paidAt: { $gte: startOfToday, $lte: endOfToday } },
        { createdAt: { $gte: startOfToday, $lte: endOfToday } }
    ]
    }).populate("tableId", "capacity").lean();

const yesterdayPaidOrders = await Order.find({
    branchId: targetBranchId,
    status: "paid",
    $or: [
        { paidAt: { $gte: startOfYesterday, $lte: endOfYesterday } },
        { createdAt: { $gte: startOfYesterday, $lte: endOfYesterday } }
    ]
}).lean();

let todayRevenue = 0;
todayPaidOrders.forEach(o => {
    todayRevenue += (o.finalAmount || o.totalAmount || 0);
});

let yesterdayRevenue = 0;
yesterdayPaidOrders.forEach(o => {
    yesterdayRevenue += (o.finalAmount || o.totalAmount || 0);
});

const completedOrders = todayPaidOrders.length;
const averageOrderValue = completedOrders > 0 ? Math.round(todayRevenue / completedOrders) : 0;
const growthRate = yesterdayRevenue > 0
    ? Number((((todayRevenue - yesterdayRevenue) / yesterdayRevenue) * 100).toFixed(1))
    : (todayRevenue > 0 ? 100.0 : 0.0);

const tables = await Table.find({ branchId: targetBranchId }).lean();
const totalTables = tables.length;
const occupiedTables = tables.filter(t => t.status === "occupied").length;
const availableTables = tables.filter(t => t.status === "available").length;
const reservedTables = tables.filter(t => t.status === "reserved").length;
const occupancyRate = totalTables > 0 ? Math.round((occupiedTables / totalTables) * 100) : 0;

const servingOrders = await Order.find({
    branchId: targetBranchId,
    status: "serving"
}).lean();

let servingRevenue = 0;
let pendingItemsCount = 0;
let cookingItemsCount = 0;
let readyItemsCount = 0;
let servedItemsCount = 0;

servingOrders.forEach(o => {
    servingRevenue += (o.finalAmount || o.totalAmount || 0);
    if (Array.isArray(o.items)) {
        o.items.forEach(it => {
            if (it.status === "pending") pendingItemsCount += (it.quantity || 1);
            else if (it.status === "cooking") cookingItemsCount += (it.quantity || 1);
            else if (it.status === "ready") readyItemsCount += (it.quantity || 1);
            else if (it.status === "served") servedItemsCount += (it.quantity || 1);
        });
    }
});

// Thực khách thực tế (tổng khách bàn đang ăn + khách từ các đơn đã thanh toán)
let servedCustomers = 0;
tables.forEach(t => {
    if (t.status === "occupied" && t.currentCustomer) {
        servedCustomers += (t.currentCustomer.customerCount || t.capacity || 2);
    }
});
todayPaidOrders.forEach(o => {
    servedCustomers += (o.customerCount || o.tableId?.capacity || 2);
});

const paymentBreakdown = _computePaymentBreakdown(todayPaidOrders);

let branchesList = null;
if (requester.role === "admin") {
    const allBranches = await Branch.find().select("branchCode name status address").lean();
    branchesList = allBranches.map(b => ({
        branchId: b._id,
        name: b.name,
        branchCode: b.branchCode,
        status: b.status || "active",
        address: b.address
    }));
}

return {
    isChainWide: false,
    branch: {
        branchId: branch ? branch._id : targetBranchId,
        name: branch ? branch.name : "Chi nhánh chính",
        branchCode: branch ? branch.branchCode : "",
        status: branch ? branch.status : "active",
        address: branch ? branch.address : ""
    },
    branchesList,
    paymentBreakdown,
    kpi: {
        todayRevenue,
        servingRevenue,
        yesterdayRevenue,
        growthRate,
        completedOrders,
        averageOrderValue,
        servedCustomers,
        activeOrdersCount: servingOrders.length,
        pendingItemsCount,
        cookingItemsCount,
        readyItemsCount,
        servedItemsCount,
        totalTables,
        occupiedTables,
        availableTables,
        reservedTables,
        occupancyRate,
        rating: 5.0
    }
};
};

/**
 * 2. LƯU LƯỢNG THEO KHUNG GIỜ (Hourly Peak Hours Trend)
 */
const getPeakHours = async ({ requester, branchId }) => {
    const targetBranchId = await _getTargetBranchId(requester, branchId);

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

    const orderFilter = {
        createdAt: { $gte: startOfToday, $lte: endOfToday }
    };
    if (targetBranchId !== "all") {
        orderFilter.branchId = targetBranchId;
    }

    const allTodayOrders = await Order.find(orderFilter).lean();

    const slots = [
        { timeSlot: "10:00 - 12:00", label: "Trưa sớm", startH: 10, endH: 12, orderCount: 0, revenue: 0 },
        { timeSlot: "12:00 - 14:00", label: "Trưa cao điểm", startH: 12, endH: 14, orderCount: 0, revenue: 0 },
        { timeSlot: "14:00 - 17:00", label: "Chiều thư thả", startH: 14, endH: 17, orderCount: 0, revenue: 0 },
        { timeSlot: "17:00 - 19:00", label: "Tối sớm", startH: 17, endH: 19, orderCount: 0, revenue: 0 },
        { timeSlot: "19:00 - 21:00", label: "Tối cao điểm", startH: 19, endH: 21, orderCount: 0, revenue: 0 },
        { timeSlot: "Sau 21:00", label: "Đêm muộn", startH: 21, endH: 24, orderCount: 0, revenue: 0 },
    ];

    allTodayOrders.forEach(o => {
        const hour = new Date(o.createdAt).getHours();
        const slot = slots.find(s => hour >= s.startH && hour < s.endH);
        if (slot) {
            slot.orderCount += 1;
            slot.revenue += (o.finalAmount || o.totalAmount || 0);
        }
    });

    let maxOrders = 0;
    slots.forEach(s => {
        if (s.orderCount > maxOrders) maxOrders = s.orderCount;
    });

    return slots.map(s => ({
        timeSlot: s.timeSlot,
        label: s.label,
        orderCount: s.orderCount,
        revenue: s.revenue,
        isPeak: maxOrders > 0 && s.orderCount === maxOrders
    }));
};

/**
 * 3. MÓN BÁN CHẠY HÔM NAY (Top Best Sellers)
 */
const getBestSellers = async ({ requester, branchId, limit = 5 }) => {
    const targetBranchId = await _getTargetBranchId(requester, branchId);

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

    const orderFilter = {
        createdAt: { $gte: startOfToday, $lte: endOfToday }
    };
    if (targetBranchId !== "all") {
        orderFilter.branchId = targetBranchId;
    }

    let targetOrders = await Order.find(orderFilter).lean();

    // Nếu hôm nay quán chưa có đơn, truy xuất các đơn lịch sử gần nhất để hiển thị món ăn bán chạy thực tế của quán
    if (targetOrders.length === 0) {
        const historicalFilter = {};
        if (targetBranchId !== "all") {
            historicalFilter.branchId = targetBranchId;
        }
        targetOrders = await Order.find(historicalFilter).sort({ createdAt: -1 }).limit(50).lean();
    }

    const itemMap = new Map();

    targetOrders.forEach(order => {
        if (Array.isArray(order.items)) {
            order.items.forEach(it => {
                const key = it.name || it.menuId?.toString();
                const current = itemMap.get(key) || {
                    menuId: it.menuId,
                    name: it.name,
                    price: it.price,
                    unit: it.unit || "phần",
                    quantitySold: 0,
                    totalRevenue: 0
                };
                current.quantitySold += (it.quantity || 1);
                current.totalRevenue += ((it.price || 0) * (it.quantity || 1));
                itemMap.set(key, current);
            });
        }
    });

    let list = Array.from(itemMap.values());
    list.sort((a, b) => b.quantitySold - a.quantitySold);

    return list.slice(0, limit);
};

/**
 * 4. CẢNH BÁO VẬN HÀNH (Operational Alerts)
 */
const getOperationalAlerts = async ({ requester, branchId }) => {
    const targetBranchId = await _getTargetBranchId(requester, branchId);
    const alerts = [];

    const now = new Date();
    const in45Mins = new Date(now.getTime() + 45 * 60 * 1000);

    // 1. Khách đặt bàn sắp đến trong vòng 45 phút
    const tableFilter = {
        status: "reserved",
        "reservation.reservationTime": { $gte: now, $lte: in45Mins }
    };
    if (targetBranchId !== "all") {
        tableFilter.branchId = targetBranchId;
    }

    const reservedTables = await Table.find(tableFilter).populate("branchId", "name").lean();

    reservedTables.forEach(t => {
        const resTime = t.reservation?.reservationTime ? new Date(t.reservation.reservationTime) : null;
        const timeDiffMins = resTime ? Math.max(0, Math.round((resTime.getTime() - now.getTime()) / (60 * 1000))) : 0;
        const branchPrefix = targetBranchId === "all" && t.branchId && t.branchId.name ? `[${t.branchId.name}] ` : "";

        alerts.push({
            id: `res_${t._id}`,
            type: "upcoming_reservation",
            severity: "info",
            tableNumber: t.tableNumber,
            tableId: t._id,
            branchName: t.branchId ? t.branchId.name : null,
            title: `${branchPrefix}Bàn ${t.tableNumber}: Khách đặt sắp tới`,
            message: `Khách ${t.reservation?.customerName || "đặt bàn"} (${t.reservation?.customerCount || 2} khách) hẹn lúc ${resTime ? resTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : ""} (còn ${timeDiffMins} phút).`,
            createdAt: now
        });
    });

    // 2. Món chờ nấu lâu (> 12 phút)
    const orderFilter = { status: "serving" };
    if (targetBranchId !== "all") {
        orderFilter.branchId = targetBranchId;
    }

    const servingOrders = await Order.find(orderFilter)
        .populate("tableId", "tableNumber")
        .populate("branchId", "name")
        .lean();

    servingOrders.forEach(o => {
        const tableNum = o.tableId?.tableNumber || "?";
        const branchPrefix = targetBranchId === "all" && o.branchId && o.branchId.name ? `[${o.branchId.name}] ` : "";

        if (Array.isArray(o.items)) {
            o.items.forEach(it => {
                if (it.status === "pending" || it.status === "cooking") {
                    const itemTime = it.createdAt ? new Date(it.createdAt) : new Date(o.createdAt);
                    const elapsedMins = Math.round((now.getTime() - itemTime.getTime()) / (60 * 1000));
                    if (elapsedMins >= 12) {
                        alerts.push({
                            id: `delay_${it._id}`,
                            type: "cooking_delayed",
                            severity: "warning",
                            tableNumber: tableNum,
                            orderId: o._id,
                            branchName: o.branchId ? o.branchId.name : null,
                            title: `${branchPrefix}Bàn ${tableNum}: Món chờ lâu (${elapsedMins} phút)`,
                            message: `Món "${it.name}" (x${it.quantity}) đang chờ phục vụ hơn ${elapsedMins} phút.`,
                            createdAt: itemTime
                        });
                    }
                }
            });
        }
    });

    // 3. Bàn ăn có khách ngồi dùng bữa lâu (> 90 phút)
    const tablesFilter = { status: "occupied" };
    if (targetBranchId !== "all") {
        tablesFilter.branchId = targetBranchId;
    }
    const occupiedTables = await Table.find(tablesFilter).populate("branchId", "name").lean();
    occupiedTables.forEach(t => {
        if (t.currentCustomer && t.currentCustomer.checkInTime) {
            const checkIn = new Date(t.currentCustomer.checkInTime);
            const durationMins = Math.round((now.getTime() - checkIn.getTime()) / (60 * 1000));
            if (durationMins >= 90) {
                const branchPrefix = targetBranchId === "all" && t.branchId && t.branchId.name ? `[${t.branchId.name}] ` : "";
                alerts.push({
                    id: `long_stay_${t._id}`,
                    type: "table_overstay",
                    severity: "info",
                    tableNumber: t.tableNumber,
                    tableId: t._id,
                    branchName: t.branchId ? t.branchId.name : null,
                    title: `${branchPrefix}Bàn ${t.tableNumber}: Khách dùng bữa lâu (${durationMins} phút)`,
                    message: `Khách ${t.currentCustomer.customerName || "vào bàn"} từ ${checkIn.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}. Hãy kiểm tra để hỗ trợ khách kịp thời.`,
                    createdAt: checkIn
                });
            }
        }
    });

    return alerts;
};

/**
 * 5. BÁO CÁO DOANH SỐ CHI TIẾT (Theo ngày, 7 ngày, 1 tháng cụ thể hoặc từng tháng trong 1 năm)
 */
const getRevenueReport = async ({
    requester,
    branchId,
    period = "month",
    year,
    month
}) => {
    const targetBranchId = await _getTargetBranchId(requester, branchId);

    const now = new Date();
    const targetYear = Number.isInteger(year) && year >= 2000 && year <= 2100 ? year : now.getFullYear();
    const targetMonth = Number.isInteger(month) && month >= 1 && month <= 12 ? month : (now.getMonth() + 1);

    let startDate;
    let endDate;
    let prevStartDate;
    let prevEndDate;

    if (period === "year") {
        startDate = new Date(targetYear, 0, 1, 0, 0, 0, 0);
        endDate = new Date(targetYear, 11, 31, 23, 59, 59, 999);
        prevStartDate = new Date(targetYear - 1, 0, 1, 0, 0, 0, 0);
        prevEndDate = new Date(targetYear - 1, 11, 31, 23, 59, 59, 999);
    } else if (period === "month") {
        startDate = new Date(targetYear, targetMonth - 1, 1, 0, 0, 0, 0);
        endDate = new Date(targetYear, targetMonth, 0, 23, 59, 59, 999);
        prevStartDate = new Date(targetYear, targetMonth - 2, 1, 0, 0, 0, 0);
        prevEndDate = new Date(targetYear, targetMonth - 1, 0, 23, 59, 59, 999);
    } else if (period === "week" || period === "7days") {
        endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
        startDate = new Date(endDate.getTime() - 6 * 24 * 60 * 60 * 1000);
        startDate.setHours(0, 0, 0, 0);
        prevEndDate = new Date(startDate.getTime() - 1);
        prevStartDate = new Date(prevEndDate.getTime() - 6 * 24 * 60 * 60 * 1000);
        prevStartDate.setHours(0, 0, 0, 0);
    } else {
        // Mặc định hôm nay
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
        endDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
        prevStartDate = new Date(startDate.getTime() - 24 * 60 * 60 * 1000);
        prevEndDate = new Date(endDate.getTime() - 24 * 60 * 60 * 1000);
    }

    const buildPaidFilter = (from, to) => {
        const filter = {
            status: "paid",
            $or: [
                { paidAt: { $gte: from, $lte: to } },
                { paidAt: null, createdAt: { $gte: from, $lte: to } }
            ]
        };
        if (targetBranchId !== "all") {
            filter.branchId = targetBranchId;
        }
        return filter;
    };

    const [paidOrders, prevPaidOrders] = await Promise.all([
        Order.find(buildPaidFilter(startDate, endDate)).lean(),
        Order.find(buildPaidFilter(prevStartDate, prevEndDate)).select("finalAmount totalAmount").lean()
    ]);

    let totalRevenue = 0;
    paidOrders.forEach(o => {
        totalRevenue += (o.finalAmount || o.totalAmount || 0);
    });

    let previousRevenue = 0;
    prevPaidOrders.forEach(o => {
        previousRevenue += (o.finalAmount || o.totalAmount || 0);
    });

    const completedOrders = paidOrders.length;
    const averageOrderValue = completedOrders > 0 ? Math.round(totalRevenue / completedOrders) : 0;
    const growthRate = previousRevenue > 0
        ? Number((((totalRevenue - previousRevenue) / previousRevenue) * 100).toFixed(1))
        : (totalRevenue > 0 ? 100.0 : 0.0);

    const paymentBreakdown = _computePaymentBreakdown(paidOrders);

    // Top món mang lại doanh thu cao nhất trong kỳ
    const itemMap = new Map();
    paidOrders.forEach(order => {
        if (Array.isArray(order.items)) {
            order.items.forEach(it => {
                if (it.status === "cancelled") return;
                const key = it.name || it.menuId?.toString();
                const current = itemMap.get(key) || {
                    menuId: it.menuId,
                    name: it.name || "Món ăn",
                    quantitySold: 0,
                    totalRevenue: 0
                };
                const qty = it.quantity || 1;
                current.quantitySold += qty;
                current.totalRevenue += (it.price || 0) * qty;
                itemMap.set(key, current);
            });
        }
    });
    const topItems = Array.from(itemMap.values())
        .sort((a, b) => b.totalRevenue - a.totalRevenue)
        .slice(0, 5);

    // Chi tiết từng tháng trong năm (khi period === 'year')
    let monthlyBreakdown = [];
    let peakMonth = null;
    if (period === "year") {
        const months = Array.from({ length: 12 }, (_, idx) => ({
            month: idx + 1,
            label: `T${idx + 1}`,
            fullLabel: `Tháng ${idx + 1}`,
            revenue: 0,
            orderCount: 0,
            averageOrderValue: 0,
            sharePercent: 0
        }));

        paidOrders.forEach(o => {
            const dt = o.paidAt ? new Date(o.paidAt) : new Date(o.createdAt);
            const mIdx = dt.getMonth();
            if (mIdx >= 0 && mIdx < 12) {
                months[mIdx].revenue += (o.finalAmount || o.totalAmount || 0);
                months[mIdx].orderCount += 1;
            }
        });

        months.forEach(m => {
            m.averageOrderValue = m.orderCount > 0 ? Math.round(m.revenue / m.orderCount) : 0;
            m.sharePercent = totalRevenue > 0
                ? Number(((m.revenue / totalRevenue) * 100).toFixed(1))
                : 0;
            if (m.revenue > 0 && (!peakMonth || m.revenue > peakMonth.revenue)) {
                peakMonth = { month: m.month, label: m.fullLabel, revenue: m.revenue, orderCount: m.orderCount };
            }
        });

        monthlyBreakdown = months;
    }

    // Chi tiết từng ngày trong tháng (khi period === 'month') hoặc 7 ngày
    let dailyBreakdown = [];
    let peakDay = null;
    if (period === "month") {
        const daysInMonth = new Date(targetYear, targetMonth, 0).getDate();
        const days = Array.from({ length: daysInMonth }, (_, idx) => {
            const day = idx + 1;
            const dd = String(day).padStart(2, "0");
            const mm = String(targetMonth).padStart(2, "0");
            return {
                day,
                label: `${dd}/${mm}`,
                revenue: 0,
                orderCount: 0
            };
        });

        paidOrders.forEach(o => {
            const dt = o.paidAt ? new Date(o.paidAt) : new Date(o.createdAt);
            const dIdx = dt.getDate() - 1;
            if (dIdx >= 0 && dIdx < daysInMonth) {
                days[dIdx].revenue += (o.finalAmount || o.totalAmount || 0);
                days[dIdx].orderCount += 1;
            }
        });

        days.forEach(d => {
            if (d.revenue > 0 && (!peakDay || d.revenue > peakDay.revenue)) {
                peakDay = { day: d.day, label: d.label, revenue: d.revenue, orderCount: d.orderCount };
            }
        });

        dailyBreakdown = days;
    }

    // Đơn đang phục vụ hiện tại (chỉ hiển thị nếu đang xem kỳ hiện tại)
    const isCurrentPeriod =
        period === "today" ||
        period === "week" ||
        period === "7days" ||
        (period === "month" && targetYear === now.getFullYear() && targetMonth === now.getMonth() + 1) ||
        (period === "year" && targetYear === now.getFullYear());

    let servingRevenue = 0;
    let activeOrdersCount = 0;
    if (isCurrentPeriod) {
        const servingFilter = { status: "serving" };
        if (targetBranchId !== "all") {
            servingFilter.branchId = targetBranchId;
        }
        const servingOrders = await Order.find(servingFilter).select("finalAmount totalAmount").lean();
        activeOrdersCount = servingOrders.length;
        servingOrders.forEach(o => {
            servingRevenue += (o.finalAmount || o.totalAmount || 0);
        });
    }

    // So sánh doanh thu từng chi nhánh trong cùng kỳ (dành cho Admin)
    let branchComparison = [];
    if (requester.role === "admin") {
        const allBranches = await Branch.find().select("branchCode name status").lean();
        const chainOrders = targetBranchId === "all"
            ? paidOrders
            : await Order.find({
                status: "paid",
                $or: [
                    { paidAt: { $gte: startDate, $lte: endDate } },
                    { paidAt: null, createdAt: { $gte: startDate, $lte: endDate } }
                ]
            }).select("branchId finalAmount totalAmount").lean();

        const branchMap = new Map();
        allBranches.forEach(b => {
            branchMap.set(b._id.toString(), {
                branchId: b._id,
                branchCode: b.branchCode || "",
                name: b.name || "Chi nhánh",
                revenue: 0,
                orderCount: 0,
                averageOrderValue: 0,
                sharePercent: 0
            });
        });

        let chainTotalRevenue = 0;
        chainOrders.forEach(o => {
            const amount = o.finalAmount || o.totalAmount || 0;
            chainTotalRevenue += amount;
            const key = o.branchId ? o.branchId.toString() : null;
            if (key && branchMap.has(key)) {
                const entry = branchMap.get(key);
                entry.revenue += amount;
                entry.orderCount += 1;
            }
        });

        branchComparison = Array.from(branchMap.values()).map(item => ({
            ...item,
            averageOrderValue: item.orderCount > 0 ? Math.round(item.revenue / item.orderCount) : 0,
            sharePercent: chainTotalRevenue > 0
                ? Number(((item.revenue / chainTotalRevenue) * 100).toFixed(1))
                : 0
        })).sort((a, b) => b.revenue - a.revenue);
    }

    return {
        period,
        year: targetYear,
        month: targetMonth,
        startDate,
        endDate,
        totalRevenue,
        previousRevenue,
        growthRate,
        servingRevenue,
        completedOrders,
        activeOrdersCount,
        averageOrderValue,
        paymentBreakdown,
        monthlyBreakdown,
        dailyBreakdown,
        peakMonth,
        peakDay,
        topItems,
        branchComparison
    };
};

module.exports = {
    getOverview,
    getPeakHours,
    getBestSellers,
    getOperationalAlerts,
    getRevenueReport
};
