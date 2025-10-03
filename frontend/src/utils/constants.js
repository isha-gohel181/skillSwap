export const API_BASE_URL = 'http://localhost:3000/api';

export const SKILL_CATEGORIES = [
  'Programming',
  'Design',
  'Music',
  'Language',
  'Art',
  'Business',
  'Fitness',
  'Cooking',
  'Photography',
  'Writing',
  'Marketing',
  'Office'
];

export const PROFICIENCY_LEVELS = [
  { value: 'beginner', label: 'Beginner', color: 'green' },
  { value: 'intermediate', label: 'Intermediate', color: 'yellow' },
  { value: 'advanced', label: 'Advanced', color: 'red' }
];

export const URGENCY_LEVELS = [
  { value: 'low', label: 'Low', color: 'blue' },
  { value: 'medium', label: 'Medium', color: 'yellow' },
  { value: 'high', label: 'High', color: 'red' }
];

export const SWAP_STATUSES = [
  { value: 'pending', label: 'Pending', color: 'yellow', icon: 'Clock' },
  { value: 'accepted', label: 'Accepted', color: 'green', icon: 'CheckCircle' },
  { value: 'rejected', label: 'Rejected', color: 'red', icon: 'XCircle' },
  { value: 'completed', label: 'Completed', color: 'blue', icon: 'Star' },
  { value: 'cancelled', label: 'Cancelled', color: 'gray', icon: 'X' }
];

export const MESSAGE_TYPES = [
  { value: 'announcement', label: 'Announcement', color: 'blue', icon: 'Megaphone' },
  { value: 'maintenance', label: 'Maintenance', color: 'orange', icon: 'Settings' },
  { value: 'update', label: 'Update', color: 'green', icon: 'CheckCircle' }
];

export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];