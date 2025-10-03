const db = require('../config/database');

const createSwapRequest = async (req, res) => {
  try {
    const { provider_id, requester_skill_id, provider_skill_id, message } = req.body;
    const requesterId = req.user.id;

    // Validate that requester is not the same as provider
    if (requesterId === provider_id) {
      return res.status(400).json({ error: 'Cannot create swap request with yourself' });
    }

    // Check if requester owns the skill they want to offer
    const [requesterSkill] = await db.execute(
      'SELECT id FROM user_skills_offered WHERE user_id = ? AND skill_id = ? AND is_approved = true',
      [requesterId, requester_skill_id]
    );

    if (requesterSkill.length === 0) {
      return res.status(400).json({ error: 'You do not offer this skill or it is not approved' });
    }

    // Check if provider owns the skill being requested
    const [providerSkill] = await db.execute(
      'SELECT id FROM user_skills_offered WHERE user_id = ? AND skill_id = ? AND is_approved = true',
      [provider_id, provider_skill_id]
    );

    if (providerSkill.length === 0) {
      return res.status(400).json({ error: 'Provider does not offer this skill' });
    }

    // Check if there's already a pending request
    const [existingRequest] = await db.execute(
      'SELECT id FROM swap_requests WHERE requester_id = ? AND provider_id = ? AND status = "pending"',
      [requesterId, provider_id]
    );

    if (existingRequest.length > 0) {
      return res.status(400).json({ error: 'You already have a pending request with this user' });
    }

    // Create swap request
    const [result] = await db.execute(
      'INSERT INTO swap_requests (requester_id, provider_id, requester_skill_id, provider_skill_id, message) VALUES (?, ?, ?, ?, ?)',
      [requesterId, provider_id, requester_skill_id, provider_skill_id, message]
    );

    res.status(201).json({
      message: 'Swap request created successfully',
      swap_request_id: result.insertId
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const getMySwapRequests = async (req, res) => {
  try {
    const userId = req.user.id;
    const { type = 'all', status = 'all' } = req.query;

    let query = `
      SELECT sr.id, sr.status, sr.message, sr.created_at, sr.updated_at,
             requester.name as requester_name, requester.email as requester_email,
             provider.name as provider_name, provider.email as provider_email,
             rs.name as requester_skill, ps.name as provider_skill,
             CASE 
               WHEN sr.requester_id = ? THEN 'sent'
               ELSE 'received'
             END as request_type
      FROM swap_requests sr
      JOIN users requester ON sr.requester_id = requester.id
      JOIN users provider ON sr.provider_id = provider.id
      JOIN skills rs ON sr.requester_skill_id = rs.id
      JOIN skills ps ON sr.provider_skill_id = ps.id
      WHERE (sr.requester_id = ? OR sr.provider_id = ?)
    `;

    const queryParams = [userId, userId, userId];

    if (type !== 'all') {
      if (type === 'sent') {
        query += ' AND sr.requester_id = ?';
        queryParams.push(userId);
      } else if (type === 'received') {
        query += ' AND sr.provider_id = ?';
        queryParams.push(userId);
      }
    }

    if (status !== 'all') {
      query += ' AND sr.status = ?';
      queryParams.push(status);
    }

    query += ' ORDER BY sr.created_at DESC';

    const [swapRequests] = await db.execute(query, queryParams);

    res.json({ swap_requests: swapRequests });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const respondToSwapRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // 'accepted' or 'rejected'
    const userId = req.user.id;

    if (!['accepted', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status. Must be "accepted" or "rejected"' });
    }

    // Check if the swap request exists and user is the provider
    const [swapRequests] = await db.execute(
      'SELECT provider_id, status FROM swap_requests WHERE id = ?',
      [id]
    );

    if (swapRequests.length === 0) {
      return res.status(404).json({ error: 'Swap request not found' });
    }

    if (swapRequests[0].provider_id !== userId) {
      return res.status(403).json({ error: 'You are not authorized to respond to this request' });
    }

    if (swapRequests[0].status !== 'pending') {
      return res.status(400).json({ error: 'This swap request has already been responded to' });
    }

    // Update the status
    await db.execute(
      'UPDATE swap_requests SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [status, id]
    );

    res.json({ message: `Swap request ${status} successfully` });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const deleteSwapRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Check if the swap request exists and user is the requester
    const [swapRequests] = await db.execute(
      'SELECT requester_id, status FROM swap_requests WHERE id = ?',
      [id]
    );

    if (swapRequests.length === 0) {
      return res.status(404).json({ error: 'Swap request not found' });
    }

    if (swapRequests[0].requester_id !== userId) {
      return res.status(403).json({ error: 'You are not authorized to delete this request' });
    }

    if (swapRequests[0].status === 'accepted') {
      return res.status(400).json({ error: 'Cannot delete an accepted swap request' });
    }

    // Delete the swap request
    await db.execute('DELETE FROM swap_requests WHERE id = ?', [id]);

    res.json({ message: 'Swap request deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const markSwapAsCompleted = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Check if the swap request exists and user is involved
    const [swapRequests] = await db.execute(
      'SELECT requester_id, provider_id, status FROM swap_requests WHERE id = ?',
      [id]
    );

    if (swapRequests.length === 0) {
      return res.status(404).json({ error: 'Swap request not found' });
    }

    const swapRequest = swapRequests[0];
    
    if (swapRequest.requester_id !== userId && swapRequest.provider_id !== userId) {
      return res.status(403).json({ error: 'You are not authorized to mark this swap as completed' });
    }

    if (swapRequest.status !== 'accepted') {
      return res.status(400).json({ error: 'Only accepted swap requests can be marked as completed' });
    }

    // Update the status to completed
    await db.execute(
      'UPDATE swap_requests SET status = "completed", updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [id]
    );

    res.json({ message: 'Swap marked as completed successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const getSwapRequestDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const [swapRequests] = await db.execute(`
      SELECT sr.*, 
             requester.name as requester_name, requester.email as requester_email, requester.profile_photo as requester_photo,
             provider.name as provider_name, provider.email as provider_email, provider.profile_photo as provider_photo,
             rs.name as requester_skill, rs.category as requester_skill_category,
             ps.name as provider_skill, ps.category as provider_skill_category
      FROM swap_requests sr
      JOIN users requester ON sr.requester_id = requester.id
      JOIN users provider ON sr.provider_id = provider.id
      JOIN skills rs ON sr.requester_skill_id = rs.id
      JOIN skills ps ON sr.provider_skill_id = ps.id
      WHERE sr.id = ? AND (sr.requester_id = ? OR sr.provider_id = ?)
    `, [id, userId, userId]);

    if (swapRequests.length === 0) {
      return res.status(404).json({ error: 'Swap request not found or you are not authorized to view it' });
    }

    res.json({ swap_request: swapRequests[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = {
  createSwapRequest,
  getMySwapRequests,
  respondToSwapRequest,
  deleteSwapRequest,
  markSwapAsCompleted,
  getSwapRequestDetails
};