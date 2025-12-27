/**
 * Base API Client
 * Handles HTTP requests with error handling, timeouts, and retries
 */

import { API_BASE_URL, REQUEST_TIMEOUT, RETRY_CONFIG } from '../../config/api.config';

class ApiClient {
  constructor(baseURL = API_BASE_URL) {
    this.baseURL = baseURL;
  }

  /**
   * Make a fetch request with timeout
   */
  async fetchWithTimeout(url, options = {}, timeout = REQUEST_TIMEOUT) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      return response;
    } catch (error) {
      clearTimeout(timeoutId);
      if (error.name === 'AbortError') {
        throw new Error('Request timed out');
      }
      throw error;
    }
  }

  /**
   * Make a request with retry logic
   */
  async requestWithRetry(url, options = {}, retries = RETRY_CONFIG.maxRetries) {
    let lastError;
    
    for (let i = 0; i <= retries; i++) {
      try {
        const response = await this.fetchWithTimeout(url, options);
        
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
        }
        
        return response;
      } catch (error) {
        lastError = error;
        
        // Don't retry on client errors (4xx)
        if (error.message.includes('4')) {
          throw error;
        }
        
        // Wait before retrying
        if (i < retries) {
          await new Promise(resolve => 
            setTimeout(resolve, RETRY_CONFIG.retryDelay * (i + 1))
          );
        }
      }
    }
    
    throw lastError;
  }

  /**
   * GET request
   */
  async get(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const response = await this.requestWithRetry(url, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        ...options.headers,
      },
      ...options,
    });
    return response.json();
  }

  /**
   * POST request with JSON body
   */
  async post(endpoint, data, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const response = await this.requestWithRetry(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...options.headers,
      },
      body: JSON.stringify(data),
      ...options,
    });
    return response.json();
  }

  /**
   * POST request with FormData (for file uploads)
   */
  async postFormData(endpoint, formData, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const response = await this.requestWithRetry(url, {
      method: 'POST',
      // Don't set Content-Type header - browser will set it with boundary
      headers: {
        'Accept': 'application/json',
        ...options.headers,
      },
      body: formData,
      ...options,
    });
    return response.json();
  }

  /**
   * Download file as blob
   */
  async downloadFile(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const response = await this.requestWithRetry(url, {
      method: 'GET',
      ...options,
    });
    return response.blob();
  }
}

// Export singleton instance
export const apiClient = new ApiClient();

// Export class for custom instances
export default ApiClient;
