const express = require('express');
const router = express.Router();
const tableController = require('./table.controller');
const { verifyToken } = require('../../middleware/auth.middleware');

router.get(
    '/',
    verifyToken,
    tableController.getTables
    // #swagger.tags = ['table']
);

router.post(
    '/',
    verifyToken,
    tableController.createTable
    // #swagger.tags = ['table']
);

router.put(
    '/:id',
    verifyToken,
    tableController.updateTable
    // #swagger.tags = ['table']
);

router.get(
    '/available',
    verifyToken,
    tableController.getAvailableTables
    // #swagger.tags = ['table']
);

router.post(
    '/:id/checkin',
    verifyToken,
    tableController.checkInTable
    // #swagger.tags = ['table']
);

router.post(
    '/:id/reserve',
    verifyToken,
    tableController.reserveTable
    // #swagger.tags = ['table']
);

router.post(
    '/:id/cancel-reservation',
    verifyToken,
    tableController.cancelReservation
    // #swagger.tags = ['table']
);

router.post(
    '/:id/checkout',
    verifyToken,
    tableController.checkOutTable
    // #swagger.tags = ['table']
);

router.get(
    '/my-table',
    verifyToken,
    tableController.getMyTable
    // #swagger.tags = ['table']
);

router.get(
    '/:id',
    verifyToken,
    tableController.getTableById
    // #swagger.tags = ['table']
);

router.put(
    '/:id/guest-account',
    verifyToken,
    tableController.updateTableGuestAccount
    // #swagger.tags = ['table']
);

router.delete(
    '/:id',
    verifyToken,
    tableController.deleteTable
    // #swagger.tags = ['table']
);

module.exports = router;
