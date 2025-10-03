import React from 'react';
import { Loader2 } from 'lucide-react';

const Loading = ({ size = 'default', text = 'Loading...' }) => {
  const sizeClasses = {
    sm: 'h-4 w-4',
    default: 'h-8 w-8',
    lg: 'h-12 w-12'
  };

  return (
    <div className="flex flex-col items-center justify-center py-8">
      <Loader2 className={`animate-spin ${sizeClasses[size]} text-blue-600 mb-2`} />
      <p className="text-sm text-gray-500">{text}</p>
    </div>
  );
};

export default Loading;