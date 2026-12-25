const dashboardService = require('./dashboard.service');

const {
    SuccessResponse
} = require('../../core/success.response');

const getOverview = async (req, res, next) => {
    try {
        const requester = req.user;
        const { branchId } = req.query;

        const data = await dashboardService.getOverview({
            requester,
            branchId
        });

        new SuccessResponse({
            message: 'Lấy dữ liệu tổng quan hôm nay thành công',
            data
        }).send(res);
    } catch (error) {
        next(error);
    }
};

const getPeakHours = async (req, res, next) => {
    try {
        const requester = req.user;
        const { branchId } = req.query;

        const data = await dashboardService.getPeakHours({
            requester,
            branchId
        });

        new SuccessResponse({
            message: 'Lấy dữ liệu lưu lượng theo khung giờ thành công',
            data
        }).send(res);
    } catch (error) {
        next(error);
    }
};

const getBestSellers = async (req, res, next) => {
    try {
        const requester = req.user;
        const { branchId, limit } = req.query;

        const data = await dashboardService.getBestSellers({
            requester,
            branchId,
            limit: limit ? parseInt(limit, 10) : 5
        });

        new SuccessResponse({
            message: 'Lấy danh sách món bán chạy thành công',
            data
        }).send(res);
    } catch (error) {
        next(error);
    }
};

const getOperationalAlerts = async (req, res, next) => {
    try {
        const requester = req.user;
        const { branchId } = req.query;

        const data = await dashboardService.getOperationalAlerts({
            requester,
            branchId
        });

        new SuccessResponse({
            message: 'Lấy danh sách cảnh báo vận hành thành công',
            data
        }).send(res);
    } catch (error) {
        next(error);
    }
};

const getRevenueReport = async (req, res, next) => {
    try {
        const requester = req.user;
        const { branchId, period, year, month } = req.query;

        const data = await dashboardService.getRevenueReport({
            requester,
            branchId,
            period,
            year: year ? parseInt(year, 10) : undefined,
            month: month ? parseInt(month, 10) : undefined
        });

        new SuccessResponse({
            message: 'Lấy báo cáo doanh số chi tiết thành công',
            data
        }).send(res);
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getOverview,
    getPeakHours,
    getBestSellers,
    getOperationalAlerts,
    getRevenueReport
};
