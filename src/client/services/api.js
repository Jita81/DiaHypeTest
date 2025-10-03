import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for error handling
api.interceptors.request.use(
  (config) => config,
  (error) => {
    console.error('Request error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      // Server responded with error status
      console.error('API Error:', error.response.status, error.response.data);
    } else if (error.request) {
      // Request made but no response
      console.error('Network Error:', error.message);
    } else {
      // Something else happened
      console.error('Error:', error.message);
    }
    return Promise.reject(error);
  }
);

/**
 * Submit a new lifestyle assessment
 * @param {Object} assessmentData - The assessment data
 * @returns {Promise} Response with assessment results
 */
export const submitAssessment = async (assessmentData) => {
  const response = await api.post('/lifestyle/assessment', assessmentData);
  return response.data;
};

/**
 * Get a specific assessment by ID
 * @param {string} id - Assessment ID
 * @returns {Promise} Assessment data
 */
export const getAssessment = async (id) => {
  const response = await api.get(`/lifestyle/assessment/${id}`);
  return response.data;
};

/**
 * Get all assessments with optional filters
 * @param {Object} filters - Optional filters (userId, startDate, endDate, limit)
 * @returns {Promise} List of assessments
 */
export const getAssessments = async (filters = {}) => {
  const response = await api.get('/lifestyle/assessments', { params: filters });
  return response.data;
};

/**
 * Delete an assessment
 * @param {string} id - Assessment ID
 * @returns {Promise} Deletion confirmation
 */
export const deleteAssessment = async (id) => {
  const response = await api.delete(`/lifestyle/assessment/${id}`);
  return response.data;
};

/**
 * Get lifestyle trends over time
 * @param {number} days - Number of days to include
 * @returns {Promise} Trends data
 */
export const getTrends = async (days = 30) => {
  const response = await api.get('/lifestyle/trends', { params: { days } });
  return response.data;
};

export default api;
