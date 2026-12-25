const express = require('express');
const LocationController = require('../controllers/LocationController');
const asyncHandler = require('../middleware/asyncHandler');
const { requireAdmin, requireAuth } = require('../middleware/auth');
const { validateId, validateLocation } = require('../middleware/validators');

const router = express.Router();

router.get('/', asyncHandler(LocationController.getAll));
router.get('/:id', validateId, asyncHandler(LocationController.getById));
router.post('/', requireAuth, requireAdmin, validateLocation, asyncHandler(LocationController.create));
router.put('/:id', requireAuth, requireAdmin, validateId, validateLocation, asyncHandler(LocationController.update));
router.delete('/:id', requireAuth, requireAdmin, validateId, asyncHandler(LocationController.delete));

module.exports = router;
