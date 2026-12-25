const express = require('express');
const router = express.Router();
const dashboardController = require('./dashboard.controller');
const { verifyToken } = require('../../middleware/auth.middleware');

router.get(
    '/overview',
    verifyToken,
    dashboardController.getOverview
    // #swagger.tags = ['dashboard']
    // #swagger.description = 'Lấy dữ liệu tổng quan kinh doanh trong ngày (Doanh thu, đơn hàng, khách phục vụ, tỷ lệ bàn, v.v.)'
);

router.get(
    '/peak-hours',
    verifyToken,
    dashboardController.getPeakHours
    // #swagger.tags = ['dashboard']
    // #swagger.description = 'Lấy phân bổ lưu lượng đơn hàng & doanh thu theo các khung giờ trong ngày'
);

router.get(
    '/best-sellers',
    verifyToken,
    dashboardController.getBestSellers
    // #swagger.tags = ['dashboard']
    // #swagger.description = 'Lấy danh sách các món ăn bán chạy nhất hôm nay'
);

router.get(
    '/alerts',
    verifyToken,
    dashboardController.getOperationalAlerts
    // #swagger.tags = ['dashboard']
    // #swagger.description = 'Lấy danh sách các cảnh báo vận hành cần quản lý xử lý ngay (món chờ lâu, khách sắp đến, v.v.)'
);

router.get(
    '/revenue-report',
    verifyToken,
    dashboardController.getRevenueReport
    // #swagger.tags = ['dashboard']
    // #swagger.description = 'Lấy báo cáo doanh số chi tiết theo kỳ (today, 7days, month, year), hỗ trợ lọc theo year & month kèm chi tiết từng ngày/từng tháng, cơ cấu thanh toán và top món'
);

module.exports = router;
