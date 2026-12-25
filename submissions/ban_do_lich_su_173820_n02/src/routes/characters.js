const express = require('express');
const CharacterController = require('../controllers/CharacterController');
const asyncHandler = require('../middleware/asyncHandler');
const { requireAdmin, requireAuth } = require('../middleware/auth');
const { validateCharacter, validateId } = require('../middleware/validators');

const router = express.Router();

router.get('/', asyncHandler(CharacterController.getAll));
router.get('/:id', validateId, asyncHandler(CharacterController.getById));
router.post('/', requireAuth, requireAdmin, validateCharacter, asyncHandler(CharacterController.create));
router.put('/:id', requireAuth, requireAdmin, validateId, validateCharacter, asyncHandler(CharacterController.update));
router.delete('/:id', requireAuth, requireAdmin, validateId, asyncHandler(CharacterController.delete));

module.exports = router;
