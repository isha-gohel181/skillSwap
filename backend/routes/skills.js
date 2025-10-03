const express = require('express');
const { body, param } = require('express-validator');
const { auth } = require('../middleware/auth');
const {
  getAllSkills,
  addSkillOffered,
  addSkillWanted,
  getUserSkills
} = require('../controllers/skillController');

const router = express.Router();

// Get all available skills (public route)
router.get('/', getAllSkills);

// All routes below require authentication
router.use(auth);

// Add a skill to user's offered skills
router.post('/offered', [
  body('skill_id').isInt().withMessage('Skill ID must be an integer'),
  body('proficiency_level').isIn(['beginner', 'intermediate', 'advanced']).withMessage('Invalid proficiency level'),
  body('description').optional().trim().isLength({ max: 500 }).withMessage('Description must be less than 500 characters')
], addSkillOffered);

// Add a skill to user's wanted skills
router.post('/wanted', [
  body('skill_id').isInt().withMessage('Skill ID must be an integer'),
  body('urgency').isIn(['low', 'medium', 'high']).withMessage('Invalid urgency level'),
  body('description').optional().trim().isLength({ max: 500 }).withMessage('Description must be less than 500 characters')
], addSkillWanted);

// Get skills for a specific user (or current user if no userId provided)
router.get('/user/:userId?', [
  param('userId').optional().isInt().withMessage('User ID must be an integer')
], getUserSkills);

module.exports = router;