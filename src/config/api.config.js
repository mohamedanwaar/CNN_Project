/**
 * API Configuration
 * Update these values based on your FastAPI backend
 */

// Base URL for your FastAPI backend
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:9000';

// API Endpoints
export const API_ENDPOINTS = {
  // Main analysis endpoint - sends before/after images
  ANALYZE: '/api/analyze',
  
  // Health check endpoint
  HEALTH: '/api/health',
  
  // Get analysis result by ID (if async processing)
  GET_RESULT: (id) => `/api/results/${id}`,
  
  // Download segmentation mask
  GET_MASK: (id) => `/api/results/${id}/mask`,
  
  // Download full report
  GET_REPORT: (id) => `/api/results/${id}/report`,
};

// Request timeout in milliseconds
export const REQUEST_TIMEOUT = 60000; // 60 seconds for image processing

// Retry configuration
export const RETRY_CONFIG = {
  maxRetries: 3,
  retryDelay: 1000, // 1 second
};
