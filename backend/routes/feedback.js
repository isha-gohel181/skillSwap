const express = require('express');
const { body, param } = require('express-validator');
const { auth } = require('../middleware/auth');
const {
  createFeedback,
  getUserFeedback,
  getMyFeedback,
  getPendingFeedback
} = require('../controllers/feedbackController');

const router = express.Router();

// All routes require authentication
router.use(auth);

// Create feedback for a completed swap
router.post('/', [
  body('swap_request_id').isInt().withMessage('Swap request ID must be an integer'),
  body('reviewee_id').isInt().withMessage('Reviewee ID must be an integer'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment').optional().trim().isLength({ max: 1000 }).withMessage('Comment must be less than 1000 characters')
], createFeedback);

// Get my feedback (received or given)
router.get('/my-feedback', getMyFeedback);

// Get pending feedback (swaps that need feedback)
router.get('/pending', getPendingFeedback);

// Get feedback for a specific user
router.get('/user/:userId', [
  param('userId').isInt().withMessage('User ID must be an integer')
], getUserFeedback);

module.exports = router;