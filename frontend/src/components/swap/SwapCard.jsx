import React from 'react';

const SwapCard = ({ swap }) => {
  return (
    <div>
      <h3>{swap.title}</h3>
      <p>{swap.description}</p>
      <p>Offered by: {swap.user}</p>
    </div>
  );
};

export default SwapCard;