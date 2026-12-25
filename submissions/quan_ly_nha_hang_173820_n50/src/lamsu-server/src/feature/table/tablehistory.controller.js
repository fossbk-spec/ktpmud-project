
const tableHistoryService = require('./tablehistory.service');

const startTableHistory = async (req, res) => {
    try {
        const history = await tableHistoryService.startTableHistory({
            customerId: req.body.customerId,
            tableId: req.params.tableId,
            user: req.user
        });

        return res.status(201).json({
            message: 'Bắt đầu sử dụng bàn thành công',
            data: history
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            message: error.message
        });
    }
};

const endTableHistory = async (req, res) => {
    try {
        const history = await tableHistoryService.endTableHistory({
            id: req.params.id,
            user: req.user
        });

        return res.status(200).json({
            message: 'Kết thúc sử dụng bàn thành công',
            data: history
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            message: error.message
        });
    }
};

const getTableHistories = async (req, res) => {
    try {
        const histories = await tableHistoryService.getTableHistories(
            req.user
        );

        return res.status(200).json({
            message: 'Lấy lịch sử sử dụng bàn thành công',
            data: histories
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            message: error.message
        });
    }
};

const getTableHistoryById = async (req, res) => {
    try {
        const history = await tableHistoryService.getTableHistoryById({
            id: req.params.id,
            user: req.user
        });

        return res.status(200).json({
            message: 'Lấy chi tiết lịch sử thành công',
            data: history
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            message: error.message
        });
    }
};

module.exports = {
    startTableHistory,
    endTableHistory,
    getTableHistories,
    getTableHistoryById
};