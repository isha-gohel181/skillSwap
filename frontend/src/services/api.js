import axios from 'axios';

const API_BASE_URL = 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
};

export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (formData) => api.put('/users/profile', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  searchUsers: (params) => api.get('/users/search', { params }),
};

export const skillAPI = {
  getAllSkills: () => api.get('/skills'),
  addSkillOffered: (skill) => api.post('/skills/offered', skill),
  addSkillWanted: (skill) => api.post('/skills/wanted', skill),
  getUserSkills: (userId) => api.get(`/skills/user/${userId || ''}`),
};

export const swapAPI = {
  createSwapRequest: (request) => api.post('/swaps', request),
  getMySwapRequests: (params) => api.get('/swaps/my-requests', { params }),
  respondToSwap: (id, status) => api.put(`/swaps/${id}/respond`, { status }),
  deleteSwapRequest: (id) => api.delete(`/swaps/${id}`),
  markSwapCompleted: (id) => api.put(`/swaps/${id}/complete`),
  getSwapDetails: (id) => api.get(`/swaps/${id}`),
};

export const feedbackAPI = {
  createFeedback: (feedback) => api.post('/feedback', feedback),
  getUserFeedback: (userId, params) => api.get(`/feedback/user/${userId}`, { params }),
  getMyFeedback: (params) => api.get('/feedback/my-feedback', { params }),
  getPendingFeedback: () => api.get('/feedback/pending'),
};

export const adminAPI = {
  getDashboardStats: () => api.get('/admin/dashboard'),
  getUsers: (params) => api.get('/admin/users', { params }),
  banUser: (userId, data) => api.put(`/admin/users/${userId}/ban`, data),
  getPendingSkills: () => api.get('/admin/skills/pending'),
  approveSkill: (id, approved) => api.put(`/admin/skills/${id}/approve`, { approved }),
  createAnnouncement: (announcement) => api.post('/admin/announcements', announcement),
  getReports: (params) => api.get('/admin/reports', { params }),
};

export default api;