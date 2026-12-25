const express = require('express');
const QuizController = require('../controllers/QuizController');
const asyncHandler = require('../middleware/asyncHandler');
const { optionalAuth, requireAdmin, requireAuth } = require('../middleware/auth');
const { validateQuiz, validateId } = require('../middleware/validators');

const router = express.Router();

router.get('/sets', requireAuth, asyncHandler(QuizController.getSets));
router.get('/history', requireAuth, asyncHandler(QuizController.getHistory));
router.get('/event/:sk_id', requireAuth, asyncHandler(QuizController.getByEvent));
router.post('/event/:sk_id/submit', requireAuth, asyncHandler(QuizController.submitByEvent));
router.get('/set/:de_so', requireAuth, asyncHandler(QuizController.getBySet));
router.post('/submit', requireAuth, asyncHandler(QuizController.submit));

router.get('/', optionalAuth, asyncHandler(QuizController.getAll));
router.get('/:id', optionalAuth, validateId, asyncHandler(QuizController.getById));
router.post('/', requireAuth, requireAdmin, validateQuiz, asyncHandler(QuizController.create));
router.put('/:id', requireAuth, requireAdmin, validateId, validateQuiz, asyncHandler(QuizController.update));
router.delete('/:id', requireAuth, requireAdmin, validateId, asyncHandler(QuizController.delete));

module.exports = router;
