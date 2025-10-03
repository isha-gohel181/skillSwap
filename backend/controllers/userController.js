const db = require('../config/database');
const fs = require('fs').promises;
const path = require('path');

const getProfile = async (req, res) => {
  try {
    const [users] = await db.execute(`
      SELECT id, name, email, location, profile_photo, availability, is_public, created_at
      FROM users WHERE id = ?
    `, [req.user.id]);

    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user: users[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { name, location, availability, is_public } = req.body;
    const userId = req.user.id;

    let profilePhoto = null;
    if (req.file) {
      profilePhoto = req.file.filename;
      
      // Delete old profile photo if exists
      const [users] = await db.execute(
        'SELECT profile_photo FROM users WHERE id = ?',
        [userId]
      );
      
      if (users[0].profile_photo) {
        try {
          await fs.unlink(path.join('uploads/profiles/', users[0].profile_photo));
        } catch (err) {
          console.log('Error deleting old profile photo:', err);
        }
      }
    }

    const updateFields = [];
    const updateValues = [];

    if (name) {
      updateFields.push('name = ?');
      updateValues.push(name);
    }
    if (location !== undefined) {
      updateFields.push('location = ?');
      updateValues.push(location);
    }
    if (availability !== undefined) {
      updateFields.push('availability = ?');
      updateValues.push(availability);
    }
    if (is_public !== undefined) {
      updateFields.push('is_public = ?');
      updateValues.push(is_public);
    }
    if (profilePhoto) {
      updateFields.push('profile_photo = ?');
      updateValues.push(profilePhoto);
    }

    if (updateFields.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    updateValues.push(userId);

    await db.execute(
      `UPDATE users SET ${updateFields.join(', ')} WHERE id = ?`,
      updateValues
    );

    res.json({ message: 'Profile updated successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const searchUsers = async (req, res) => {
  try {
    const { skill, location, page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT DISTINCT u.id, u.name, u.location, u.profile_photo, u.availability,
             GROUP_CONCAT(DISTINCT s.name) as skills_offered
      FROM users u
      LEFT JOIN user_skills_offered uso ON u.id = uso.user_id
      LEFT JOIN skills s ON uso.skill_id = s.id
      WHERE u.is_public = true AND u.is_banned = false AND u.id != ?
    `;
    
    const queryParams = [req.user.id];

    if (skill) {
      query += ` AND s.name LIKE ?`;
      queryParams.push(`%${skill}%`);
    }

    if (location) {
      query += ` AND u.location LIKE ?`;
      queryParams.push(`%${location}%`);
    }

    query += ` GROUP BY u.id LIMIT ? OFFSET ?`;
    queryParams.push(parseInt(limit), parseInt(offset));

    const [users] = await db.execute(query, queryParams);

    res.json({
      users: users.map(user => ({
        ...user,
        skills_offered: user.skills_offered ? user.skills_offered.split(',') : []
      }))
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { getProfile, updateProfile, searchUsers };