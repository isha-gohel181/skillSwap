const db = require('../config/database');

const createFeedback = async (req, res) => {
  try {
    const { swap_request_id, reviewee_id, rating, comment } = req.body;
    const reviewerId = req.user.id;

    // Validate rating
    if (rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    // Check if swap request exists and is completed
    const [swapRequests] = await db.execute(
      'SELECT requester_id, provider_id, status FROM swap_requests WHERE id = ?',
      [swap_request_id]
    );

    if (swapRequests.length === 0) {
      return res.status(404).json({ error: 'Swap request not found' });
    }

    const swapRequest = swapRequests[0];

    if (swapRequest.status !== 'completed') {
      return res.status(400).json({ error: 'Can only provide feedback for completed swaps' });
    }

    // Check if reviewer was part of the swap
    if (swapRequest.requester_id !== reviewerId && swapRequest.provider_id !== reviewerId) {
      return res.status(403).json({ error: 'You are not authorized to provide feedback for this swap' });
    }

    // Check if reviewee is the other party in the swap
    const otherPartyId = swapRequest.requester_id === reviewerId ? 
      swapRequest.provider_id : swapRequest.requester_id;

    if (reviewee_id !== otherPartyId) {
      return res.status(400).json({ error: 'Invalid reviewee for this swap' });
    }

    // Check if feedback already exists
    const [existingFeedback] = await db.execute(
      'SELECT id FROM feedback WHERE swap_request_id = ? AND reviewer_id = ?',
      [swap_request_id, reviewerId]
    );

    if (existingFeedback.length > 0) {
      return res.status(400).json({ error: 'You have already provided feedback for this swap' });
    }

    // Create feedback
    const [result] = await db.execute(
      'INSERT INTO feedback (swap_request_id, reviewer_id, reviewee_id, rating, comment) VALUES (?, ?, ?, ?, ?)',
      [swap_request_id, reviewerId, reviewee_id, rating, comment]
    );

    res.status(201).json({
      message: 'Feedback submitted successfully',
      feedback_id: result.insertId
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const getUserFeedback = async (req, res) => {
  try {
    const { userId } = req.params;
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    // Get feedback received by the user
    const [feedback] = await db.execute(`
      SELECT f.rating, f.comment, f.created_at,
             reviewer.name as reviewer_name, reviewer.profile_photo as reviewer_photo,
             sr.id as swap_request_id
      FROM feedback f
      JOIN users reviewer ON f.reviewer_id = reviewer.id
      JOIN swap_requests sr ON f.swap_request_id = sr.id
      WHERE f.reviewee_id = ?
      ORDER BY f.created_at DESC
      LIMIT ? OFFSET ?
    `, [userId, parseInt(limit), parseInt(offset)]);

    // Get average rating
    const [avgRating] = await db.execute(
      'SELECT AVG(rating) as average_rating, COUNT(*) as total_reviews FROM feedback WHERE reviewee_id = ?',
      [userId]
    );

    // Get rating distribution
    const [ratingDistribution] = await db.execute(`
      SELECT rating, COUNT(*) as count
      FROM feedback 
      WHERE reviewee_id = ?
      GROUP BY rating
      ORDER BY rating DESC
    `, [userId]);

    res.json({
      feedback,
      statistics: {
        average_rating: parseFloat(avgRating[0].average_rating) || 0,
        total_reviews: avgRating[0].total_reviews,
        rating_distribution: ratingDistribution
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const getMyFeedback = async (req, res) => {
  try {
    const userId = req.user.id;
    const { type = 'received' } = req.query; // 'received' or 'given'

    let query, queryParams;

    if (type === 'received') {
      query = `
        SELECT f.rating, f.comment, f.created_at,
               reviewer.name as reviewer_name, reviewer.profile_photo as reviewer_photo,
               sr.id as swap_request_id
        FROM feedback f
        JOIN users reviewer ON f.reviewer_id = reviewer.id
        JOIN swap_requests sr ON f.swap_request_id = sr.id
        WHERE f.reviewee_id = ?
        ORDER BY f.created_at DESC
      `;
      queryParams = [userId];
    } else {
      query = `
        SELECT f.rating, f.comment, f.created_at,
               reviewee.name as reviewee_name, reviewee.profile_photo as reviewee_photo,
               sr.id as swap_request_id
        FROM feedback f
        JOIN users reviewee ON f.reviewee_id = reviewee.id
        JOIN swap_requests sr ON f.swap_request_id = sr.id
        WHERE f.reviewer_id = ?
        ORDER BY f.created_at DESC
      `;
      queryParams = [userId];
    }

    const [feedback] = await db.execute(query, queryParams);

    res.json({ feedback });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const getPendingFeedback = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get completed swaps where user hasn't provided feedback yet
    const [pendingFeedback] = await db.execute(`
      SELECT sr.id as swap_request_id,
             CASE 
               WHEN sr.requester_id = ? THEN provider.name
               ELSE requester.name
             END as other_party_name,
             CASE 
               WHEN sr.requester_id = ? THEN sr.provider_id
               ELSE sr.requester_id
             END as other_party_id,
             sr.updated_at as completed_at
      FROM swap_requests sr
      JOIN users requester ON sr.requester_id = requester.id
      JOIN users provider ON sr.provider_id = provider.id
      WHERE sr.status = 'completed'
        AND (sr.requester_id = ? OR sr.provider_id = ?)
        AND NOT EXISTS (
          SELECT 1 FROM feedback f 
          WHERE f.swap_request_id = sr.id AND f.reviewer_id = ?
        )
      ORDER BY sr.updated_at DESC
    `, [userId, userId, userId, userId, userId]);

    res.json({ pending_feedback: pendingFeedback });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = {
  createFeedback,
  getUserFeedback,
  getMyFeedback,
  getPendingFeedback
};