const express = require('express');
const SubEventController = require('../controllers/SubEventController');
const asyncHandler = require('../middleware/asyncHandler');
const { requireAdmin, requireAuth } = require('../middleware/auth');
const { validateId, validateSubEvent } = require('../middleware/validators');

const router = express.Router();

router.get('/', asyncHandler(SubEventController.getAll));
router.get('/:id', validateId, asyncHandler(SubEventController.getById));
router.post('/', requireAuth, requireAdmin, validateSubEvent, asyncHandler(SubEventController.create));
router.put('/:id', requireAuth, requireAdmin, validateId, validateSubEvent, asyncHandler(SubEventController.update));
router.delete('/:id', requireAuth, requireAdmin, validateId, asyncHandler(SubEventController.delete));

module.exports = router;
