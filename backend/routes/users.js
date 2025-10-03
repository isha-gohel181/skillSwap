const express = require('express');
const { body } = require('express-validator');
const { auth } = require('../middleware/auth');
const upload = require('../middleware/upload');
const {
  getProfile,
  updateProfile,
  searchUsers
} = require('../controllers/userController');

const router = express.Router();

// All routes require authentication
router.use(auth);

// Get current user's profile
router.get('/profile', getProfile);

// Update current user's profile
router.put('/profile', upload.single('profile_photo'), [
  body('name').optional().trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('location').optional().trim().isLength({ max: 100 }).withMessage('Location must be less than 100 characters'),
  body('availability').optional().trim().isLength({ max: 500 }).withMessage('Availability must be less than 500 characters'),
  body('is_public').optional().isBoolean().withMessage('is_public must be a boolean')
], updateProfile);

// Search users by skill or location
router.get('/search', searchUsers);

module.exports = router;