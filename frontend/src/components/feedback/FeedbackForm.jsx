import React, { useState } from 'react';
import { feedbackAPI } from '../../services/api';
import { Button } from '../ui/button';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Star, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

const FeedbackForm = ({ swapRequestId, revieweeId, revieweeName, onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    rating: 0,
    comment: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.rating === 0) {
      toast.error('Please select a rating');
      return;
    }

    setLoading(true);

    try {
      await feedbackAPI.createFeedback({
        swap_request_id: swapRequestId,
        reviewee_id: revieweeId,
        rating: formData.rating,
        comment: formData.comment
      });

      onSuccess();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to submit feedback');
    } finally {
      setLoading(false);
    }
  };

  const handleRatingClick = (rating) => {
    setFormData(prev => ({ ...prev, rating }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Rating */}
      <div className="space-y-3">
        <Label>Rating for {revieweeName}</Label>
        <div className="flex items-center space-x-1">
          {Array.from({ length: 5 }, (_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => handleRatingClick(i + 1)}
              className="focus:outline-none focus:ring-2 focus:ring-blue-500 rounded"
            >
              <Star
                className={`w-8 h-8 transition-colors ${
                  i < formData.rating
                    ? 'text-yellow-400 fill-current'
                    : 'text-gray-300 hover:text-yellow-200'
                }`}
              />
            </button>
          ))}
        </div>
        {formData.rating > 0 && (
          <p className="text-sm text-gray-600">
            {formData.rating === 1 && 'Poor'}
            {formData.rating === 2 && 'Fair'}
            {formData.rating === 3 && 'Good'}
            {formData.rating === 4 && 'Very Good'}
            {formData.rating === 5 && 'Excellent'}
          </p>
        )}
      </div>

      {/* Comment */}
      <div className="space-y-2">
        <Label htmlFor="comment">Comment (Optional)</Label>
        <Textarea
          id="comment"
          value={formData.comment}
          onChange={(e) => setFormData(prev => ({ ...prev, comment: e.target.value }))}
          placeholder="Share your experience with this skill swap..."
          rows={4}
          maxLength={1000}
        />
        <p className="text-xs text-gray-500">
          {formData.comment.length}/1000 characters
        </p>
      </div>

      {/* Actions */}
      <div className="flex space-x-3">
        <Button
          type="submit"
          disabled={loading || formData.rating === 0}
          className="flex-1"
        >
          {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Submit Feedback
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={loading}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
};

export default FeedbackForm;