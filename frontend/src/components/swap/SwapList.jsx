import React from 'react';
import SwapCard from './SwapCard';

const SwapList = ({ swaps }) => {
  return (
    <div>
      {swaps.map((swap) => (
        <SwapCard key={swap.id} swap={swap} />
      ))}
    </div>
  );
};

export default SwapList;