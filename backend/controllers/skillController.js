const db = require('../config/database');

const getAllSkills = async (req, res) => {
  try {
    const [skills] = await db.execute('SELECT * FROM skills ORDER BY name');
    res.json({ skills });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const addSkillOffered = async (req, res) => {
  try {
    const { skill_id, proficiency_level, description } = req.body;
    const userId = req.user.id;

    // Check if skill exists
    const [skills] = await db.execute('SELECT id FROM skills WHERE id = ?', [skill_id]);
    if (skills.length === 0) {
      return res.status(404).json({ error: 'Skill not found' });
    }

    // Check if user already offers this skill
    const [existing] = await db.execute(
      'SELECT id FROM user_skills_offered WHERE user_id = ? AND skill_id = ?',
      [userId, skill_id]
    );

    if (existing.length > 0) {
      return res.status(400).json({ error: 'You already offer this skill' });
    }

    await db.execute(
      'INSERT INTO user_skills_offered (user_id, skill_id, proficiency_level, description) VALUES (?, ?, ?, ?)',
      [userId, skill_id, proficiency_level, description]
    );

    res.status(201).json({ message: 'Skill added to your offerings' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const addSkillWanted = async (req, res) => {
  try {
    const { skill_id, urgency, description } = req.body;
    const userId = req.user.id;

    // Check if skill exists
    const [skills] = await db.execute('SELECT id FROM skills WHERE id = ?', [skill_id]);
    if (skills.length === 0) {
      return res.status(404).json({ error: 'Skill not found' });
    }

    // Check if user already wants this skill
    const [existing] = await db.execute(
      'SELECT id FROM user_skills_wanted WHERE user_id = ? AND skill_id = ?',
      [userId, skill_id]
    );

    if (existing.length > 0) {
      return res.status(400).json({ error: 'You already want this skill' });
    }

    await db.execute(
      'INSERT INTO user_skills_wanted (user_id, skill_id, urgency, description) VALUES (?, ?, ?, ?)',
      [userId, skill_id, urgency, description]
    );

    res.status(201).json({ message: 'Skill added to your wanted list' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const getUserSkills = async (req, res) => {
  try {
    const userId = req.params.userId || req.user.id;

    // Get skills offered
    const [skillsOffered] = await db.execute(`
      SELECT uso.id, uso.proficiency_level, uso.description, s.name as skill_name, s.category
      FROM user_skills_offered uso
      JOIN skills s ON uso.skill_id = s.id
      WHERE uso.user_id = ? AND uso.is_approved = true
    `, [userId]);

    // Get skills wanted
    const [skillsWanted] = await db.execute(`
      SELECT usw.id, usw.urgency, usw.description, s.name as skill_name, s.category
      FROM user_skills_wanted usw
      JOIN skills s ON usw.skill_id = s.id
      WHERE usw.user_id = ?
    `, [userId]);

    res.json({
      skills_offered: skillsOffered,
      skills_wanted: skillsWanted
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { getAllSkills, addSkillOffered, addSkillWanted, getUserSkills };