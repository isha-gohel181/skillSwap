import React from 'react';

const ProfileCard = ({ user }) => {
  return (
    <div>
      <h2>{user.name}</h2>
      <p>{user.email}</p>
      <p>Skills: {user.skills.join(', ')}</p>
    </div>
  );
};

export default ProfileCard;