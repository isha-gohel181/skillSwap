const db = require('../config/database');
const bcrypt = require('bcryptjs');

class User {
  static async create(userData) {
    const { name, email, password, location, availability } = userData;
    const hashedPassword = await bcrypt.hash(password, 12);
    
    const [result] = await db.execute(
      'INSERT INTO users (name, email, password, location, availability) VALUES (?, ?, ?, ?, ?)',
      [name, email, hashedPassword, location, availability]
    );
    
    return result.insertId;
  }

  static async findByEmail(email) {
    const [users] = await db.execute(
      'SELECT * FROM users WHERE email = ?',
      [email]
    );
    return users[0];
  }

  static async findById(id) {
    const [users] = await db.execute(
      'SELECT id, name, email, location, profile_photo, availability, is_public, role, created_at FROM users WHERE id = ? AND is_banned = false',
      [id]
    );
    return users[0];
  }

  static async updateProfile(userId, updateData) {
    const fields = [];
    const values = [];
    
    Object.keys(updateData).forEach(key => {
      if (updateData[key] !== undefined) {
        fields.push(`${key} = ?`);
        values.push(updateData[key]);
      }
    });
    
    values.push(userId);
    
    await db.execute(
      `UPDATE users SET ${fields.join(', ')} WHERE id = ?`,
      values
    );
  }

  static async searchUsers(searchTerm, limit = 10, offset = 0) {
    const [users] = await db.execute(`
      SELECT DISTINCT u.id, u.name, u.location, u.profile_photo, u.availability
      FROM users u
      LEFT JOIN skills_offered so ON u.id = so.user_id
      LEFT JOIN skills_wanted sw ON u.id = sw.user_id
      WHERE u.is_public = true 
        AND u.is_banned = false
        AND (u.name LIKE ? OR so.skill_name LIKE ? OR sw.skill_name LIKE ?)
      LIMIT ? OFFSET ?
    `, [`%${searchTerm}%`, `%${searchTerm}%`, `%${searchTerm}%`, limit, offset]);
    
    return users;
  }

  static async comparePassword(candidatePassword, hashedPassword) {
    return await bcrypt.compare(candidatePassword, hashedPassword);
  }
}

module.exports = User;