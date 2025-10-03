const express = require('express');
const { body, param, query } = require('express-validator');
const { adminAuth } = require('../middleware/auth');
const {
  getDashboardStats,
  getPendingSkills,
  approveSkill,
  banUser,
  getUsers,
  createAnnouncement,
  getAnnouncements,
  toggleAnnouncement,
  getReports
} = require('../controllers/adminController');

const router = express.Router();

// All routes require admin authentication
router.use(adminAuth);

// Dashboard statistics
router.get('/dashboard', getDashboardStats);

// User management
router.get('/users', getUsers);
router.put('/users/:userId/ban', [
  param('userId').isInt().withMessage('User ID must be an integer'),
  body('banned').isBoolean().withMessage('Banned must be a boolean'),
  body('reason').optional().trim().isLength({ max: 500 }).withMessage('Reason must be less than 500 characters')
], banUser);

// Skill moderation
router.get('/skills/pending', getPendingSkills);
router.put('/skills/:id/approve', [
  param('id').isInt().withMessage('Skill ID must be an integer'),
  body('approved').isBoolean().withMessage('Approved must be a boolean')
], approveSkill);

// Announcements
router.post('/announcements', [
  body('title').trim().isLength({ min: 5, max: 200 }).withMessage('Title must be between 5 and 200 characters'),
  body('message').trim().isLength({ min: 10 }).withMessage('Message must be at least 10 characters'),
  body('message_type').isIn(['announcement', 'maintenance', 'update']).withMessage('Invalid message type')
], createAnnouncement);

router.get('/announcements', getAnnouncements);

router.put('/announcements/:id/toggle', [
  param('id').isInt().withMessage('Announcement ID must be an integer'),
  body('is_active').isBoolean().withMessage('is_active must be a boolean')
], toggleAnnouncement);

// Reports
router.get('/reports', [
  query('report_type').isIn(['user_activity', 'swap_stats', 'feedback_logs']).withMessage('Invalid report type'),
  query('start_date').optional().isISO8601().withMessage('Invalid start date format'),
  query('end_date').optional().isISO8601().withMessage('Invalid end date format')
], getReports);

module.exports = router;