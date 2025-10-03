const express = require('express');
const { body, param } = require('express-validator');
const { auth } = require('../middleware/auth');
const {
  createSwapRequest,
  getMySwapRequests,
  respondToSwapRequest,
  deleteSwapRequest,
  markSwapAsCompleted,
  getSwapRequestDetails
} = require('../controllers/swapController');

const router = express.Router();

// All routes require authentication
router.use(auth);

// Create a new swap request
router.post('/', [
  body('provider_id').isInt().withMessage('Provider ID must be an integer'),
  body('requester_skill_id').isInt().withMessage('Requester skill ID must be an integer'),
  body('provider_skill_id').isInt().withMessage('Provider skill ID must be an integer'),
  body('message').optional().trim().isLength({ max: 500 }).withMessage('Message must be less than 500 characters')
], createSwapRequest);

// Get my swap requests (sent and received)
router.get('/my-requests', getMySwapRequests);

// Get specific swap request details
router.get('/:id', [
  param('id').isInt().withMessage('Swap request ID must be an integer')
], getSwapRequestDetails);

// Respond to a swap request (accept/reject)
router.put('/:id/respond', [
  param('id').isInt().withMessage('Swap request ID must be an integer'),
  body('status').isIn(['accepted', 'rejected']).withMessage('Status must be "accepted" or "rejected"')
], respondToSwapRequest);

// Mark swap as completed
router.put('/:id/complete', [
  param('id').isInt().withMessage('Swap request ID must be an integer')
], markSwapAsCompleted);

// Delete a swap request (only by requester)
router.delete('/:id', [
  param('id').isInt().withMessage('Swap request ID must be an integer')
], deleteSwapRequest);

module.exports = router;