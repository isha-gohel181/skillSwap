import { useState, useEffect } from 'react';

export const useAuth = () => {
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Check if user is logged in
  }, []);

  return { user, setUser };
};