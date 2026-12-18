const express = require('express');
const UploadController = require('../controllers/UploadController');
const asyncHandler = require('../middleware/asyncHandler');
const { requireAdmin, requireAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.post('/', requireAuth, requireAdmin, upload.single('image'), asyncHandler(UploadController.uploadImage));

module.exports = router;
