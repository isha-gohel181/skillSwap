import React from 'react';

const FeedbackList = ({ feedbacks }) => {
  return (
    <div>
      {feedbacks.map((feedback) => (
        <div key={feedback.id}>
          <p>Rating: {feedback.rating}</p>
          <p>{feedback.comment}</p>
        </div>
      ))}
    </div>
  );
};

export default FeedbackList;