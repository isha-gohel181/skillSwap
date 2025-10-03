const db = require('../config/database');

const getDashboardStats = async (req, res) => {
  try {
    // Get total users
    const [totalUsers] = await db.execute('SELECT COUNT(*) as count FROM users WHERE role = "user"');
    
    // Get total swap requests by status
    const [swapStats] = await db.execute(`
      SELECT status, COUNT(*) as count 
      FROM swap_requests 
      GROUP BY status
    `);

    // Get total skills
    const [totalSkills] = await db.execute('SELECT COUNT(*) as count FROM skills');

    // Get recent activity (last 30 days)
    const [recentActivity] = await db.execute(`
      SELECT 
        DATE(created_at) as date,
        COUNT(*) as swaps_created
      FROM swap_requests 
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
      GROUP BY DATE(created_at)
      ORDER BY date DESC
    `);

    // Get top skills
    const [topSkills] = await db.execute(`
      SELECT s.name, COUNT(uso.id) as offer_count
      FROM skills s
      LEFT JOIN user_skills_offered uso ON s.id = uso.skill_id
      WHERE uso.is_approved = true
      GROUP BY s.id, s.name
      ORDER BY offer_count DESC
      LIMIT 10
    `);

    res.json({
      total_users: totalUsers[0].count,
      swap_statistics: swapStats,
      total_skills: totalSkills[0].count,
      recent_activity: recentActivity,
      top_skills: topSkills
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const getPendingSkills = async (req, res) => {
  try {
    const [pendingSkills] = await db.execute(`
      SELECT uso.id, uso.description, uso.created_at,
             u.name as user_name, u.email as user_email,
             s.name as skill_name, s.category
      FROM user_skills_offered uso
      JOIN users u ON uso.user_id = u.id
      JOIN skills s ON uso.skill_id = s.id
      WHERE uso.is_approved = false
      ORDER BY uso.created_at ASC
    `);

    res.json({ pending_skills: pendingSkills });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const approveSkill = async (req, res) => {
  try {
    const { id } = req.params;
    const { approved } = req.body;

    if (approved) {
      await db.execute(
        'UPDATE user_skills_offered SET is_approved = true WHERE id = ?',
        [id]
      );
      res.json({ message: 'Skill approved successfully' });
    } else {
      await db.execute('DELETE FROM user_skills_offered WHERE id = ?', [id]);
      res.json({ message: 'Skill rejected and removed successfully' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const banUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { banned, reason } = req.body;

    // Cannot ban admin users
    const [user] = await db.execute('SELECT role FROM users WHERE id = ?', [userId]);
    if (user.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (user[0].role === 'admin') {
      return res.status(400).json({ error: 'Cannot ban admin users' });
    }

    await db.execute(
      'UPDATE users SET is_banned = ? WHERE id = ?',
      [banned, userId]
    );

    // Log the ban action (you could create a separate table for this)
    if (banned) {
      console.log(`User ${userId} was banned by admin ${req.user.id}. Reason: ${reason}`);
    } else {
      console.log(`User ${userId} was unbanned by admin ${req.user.id}`);
    }

    res.json({ 
      message: banned ? 'User banned successfully' : 'User unbanned successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const getUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, search = '', status = 'all' } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT id, name, email, location, is_public, is_banned, created_at,
             (SELECT COUNT(*) FROM swap_requests WHERE requester_id = users.id OR provider_id = users.id) as total_swaps,
             (SELECT AVG(rating) FROM feedback WHERE reviewee_id = users.id) as avg_rating
      FROM users 
      WHERE role = 'user'
    `;
    
    const queryParams = [];

    if (search) {
      query += ` AND (name LIKE ? OR email LIKE ?)`;
      queryParams.push(`%${search}%`, `%${search}%`);
    }

    if (status !== 'all') {
      if (status === 'banned') {
        query += ` AND is_banned = true`;
      } else if (status === 'active') {
        query += ` AND is_banned = false`;
      }
    }

    query += ` ORDER BY created_at DESC LIMIT ? OFFSET ?`;
    queryParams.push(parseInt(limit), parseInt(offset));

    const [users] = await db.execute(query, queryParams);

    res.json({ users });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const createAnnouncement = async (req, res) => {
  try {
    const { title, message, message_type } = req.body;
    const adminId = req.user.id;

    const [result] = await db.execute(
      'INSERT INTO admin_messages (admin_id, title, message, message_type) VALUES (?, ?, ?, ?)',
      [adminId, title, message, message_type]
    );

    res.status(201).json({
      message: 'Announcement created successfully',
      announcement_id: result.insertId
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const getAnnouncements = async (req, res) => {
  try {
    const { active_only = 'true' } = req.query;

    let query = `
      SELECT am.*, u.name as admin_name
      FROM admin_messages am
      JOIN users u ON am.admin_id = u.id
    `;

    if (active_only === 'true') {
      query += ` WHERE am.is_active = true`;
    }

    query += ` ORDER BY am.created_at DESC`;

    const [announcements] = await db.execute(query);

    res.json({ announcements });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const toggleAnnouncement = async (req, res) => {
  try {
    const { id } = req.params;
    const { is_active } = req.body;

    await db.execute(
      'UPDATE admin_messages SET is_active = ? WHERE id = ?',
      [is_active, id]
    );

    res.json({ message: 'Announcement updated successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const getReports = async (req, res) => {
  try {
    const { report_type, start_date, end_date } = req.query;

    let query, queryParams = [];

    switch (report_type) {
      case 'user_activity':
        query = `
          SELECT 
            u.id, u.name, u.email, u.created_at,
            COUNT(DISTINCT sr.id) as total_swaps,
            COUNT(DISTINCT f.id) as feedback_given,
            AVG(f_received.rating) as avg_rating_received
          FROM users u
          LEFT JOIN swap_requests sr ON (u.id = sr.requester_id OR u.id = sr.provider_id)
          LEFT JOIN feedback f ON u.id = f.reviewer_id
          LEFT JOIN feedback f_received ON u.id = f_received.reviewee_id
          WHERE u.role = 'user'
        `;
        
        if (start_date && end_date) {
          query += ` AND u.created_at BETWEEN ? AND ?`;
          queryParams.push(start_date, end_date);
        }
        
        query += ` GROUP BY u.id ORDER BY total_swaps DESC`;
        break;

      case 'swap_stats':
        query = `
          SELECT 
            DATE(created_at) as date,
            COUNT(*) as total_requests,
            SUM(CASE WHEN status = 'accepted' THEN 1 ELSE 0 END) as accepted,
            SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) as rejected,
            SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed
          FROM swap_requests
        `;
        
        if (start_date && end_date) {
          query += ` WHERE created_at BETWEEN ? AND ?`;
          queryParams.push(start_date, end_date);
        }
        
        query += ` GROUP BY DATE(created_at) ORDER BY date DESC`;
        break;

      case 'feedback_logs':
        query = `
          SELECT 
            f.rating, f.comment, f.created_at,
            reviewer.name as reviewer_name,
            reviewee.name as reviewee_name
          FROM feedback f
          JOIN users reviewer ON f.reviewer_id = reviewer.id
          JOIN users reviewee ON f.reviewee_id = reviewee.id
        `;
        
        if (start_date && end_date) {
          query += ` WHERE f.created_at BETWEEN ? AND ?`;
          queryParams.push(start_date, end_date);
        }
        
        query += ` ORDER BY f.created_at DESC`;
        break;

      default:
        return res.status(400).json({ error: 'Invalid report type' });
    }

    const [reportData] = await db.execute(query, queryParams);

    res.json({
      report_type,
      data: reportData,
      generated_at: new Date().toISOString()
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = {
  getDashboardStats,
  getPendingSkills,
  approveSkill,
  banUser,
  getUsers,
  createAnnouncement,
  getAnnouncements,
  toggleAnnouncement,
  getReports
};