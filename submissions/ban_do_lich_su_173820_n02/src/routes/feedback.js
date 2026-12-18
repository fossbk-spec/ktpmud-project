const express = require('express');
const FeedbackController = require('../controllers/FeedbackController');
const asyncHandler = require('../middleware/asyncHandler');
const { requireAdmin, requireAuth } = require('../middleware/auth');
const { validateFeedback, validateFeedbackStatus, validateId } = require('../middleware/validators');

const router = express.Router();

router.post('/', validateFeedback, asyncHandler(FeedbackController.create));
router.get('/', requireAuth, requireAdmin, asyncHandler(FeedbackController.getAll));
router.put('/:id/status', requireAuth, requireAdmin, validateId, validateFeedbackStatus, asyncHandler(FeedbackController.updateStatus));
router.delete('/:id', requireAuth, requireAdmin, validateId, asyncHandler(FeedbackController.delete));

module.exports = router;
