
const express = require('express');
const router = express.Router();

const tableHistoryController = require('./tablehistory.controller');
const { verifyToken } = require('../../middleware/auth.middleware');

// Xem danh sách lịch sử
router.get(
    '/',
    verifyToken,
    tableHistoryController.getTableHistories
     // #swagger.tags = ['tablehistory']
);

// Bắt đầu sử dụng bàn
router.post(
    '/:tableId/start',
    verifyToken,
    tableHistoryController.startTableHistory
    // #swagger.tags = ['tablehistory']
);

// Kết thúc sử dụng bàn
router.patch(
    '/:id/end',
    verifyToken,
    tableHistoryController.endTableHistory
    // #swagger.tags = ['tablehistory']
);

// Xem chi tiết lịch sử
router.get(
    '/:id',
    verifyToken,
    tableHistoryController.getTableHistoryById
    // #swagger.tags = ['tablehistory']
);

module.exports = router;