/**
 * Damage Analysis API Service
 * Handles all API calls to the FastAPI backend for satellite image damage analysis
 */

import { apiClient } from './client';
import { API_ENDPOINTS } from '../../config/api.config';

/**
 * Analysis result structure from FastAPI backend:
 * {
 *   id: string,                    // Unique analysis ID (UUID)
 *   damage_percentage: number,     // 0-100
 *   damage_class: string,          // 'no_damage', 'minor', 'major', 'destroyed'
 *   confidence: number,            // 0-100
 *   mask_url: string|null,         // URL to download mask image
 *   timestamp: string,             // ISO timestamp
 *   processing_time: number,       // Processing time in seconds
 *   detailed_stats: {
 *     intact_area: number,         // Percentage
 *     minor_damage_area: number,
 *     major_damage_area: number,
 *     destroyed_area: number,
 *   }
 * }
 */

class DamageAnalysisService {
  /**
   * Analyze satellite images for damage
   * @param {File} beforeImage - Pre-disaster satellite image file
   * @param {File} afterImage - Post-disaster satellite image file
   * @returns {Promise<Object>} Analysis results
   */
  async analyzeImages(beforeImage, afterImage) {
    const formData = new FormData();
    formData.append('before_image', beforeImage);
    formData.append('after_image', afterImage);

    console.log('🚀 Sending analysis request to backend...');
    const result = await apiClient.postFormData(API_ENDPOINTS.ANALYZE, formData);
    console.log('📊 Received response from backend:', result);
    
    return this.transformResponse(result);
  }

  /**
   * Get analysis result by ID (for async processing)
   * @param {string} analysisId - Analysis ID
   * @returns {Promise<Object>} Analysis results
   */
  async getAnalysisResult(analysisId) {
    const result = await apiClient.get(API_ENDPOINTS.GET_RESULT(analysisId));
    return this.transformResponse(result);
  }

  /**
   * Download segmentation mask image
   * @param {string} analysisId - Analysis ID
   * @returns {Promise<Blob>} Mask image blob
   */
  async downloadMask(analysisId) {
    return apiClient.downloadFile(API_ENDPOINTS.GET_MASK(analysisId));
  }

  /**
   * Download analysis report (PDF)
   * @param {string} analysisId - Analysis ID
   * @returns {Promise<Blob>} Report PDF blob
   */
  async downloadReport(analysisId) {
    return apiClient.downloadFile(API_ENDPOINTS.GET_REPORT(analysisId));
  }

  /**
   * Check API health status
   * @returns {Promise<Object>} Health status
   */
  async checkHealth() {
    return apiClient.get(API_ENDPOINTS.HEALTH);
  }

  /**
   * Transform API response from snake_case to camelCase for frontend
   * @param {Object} apiResponse - Raw response from FastAPI
   * @returns {Object} Transformed response for frontend
   */
  transformResponse(apiResponse) {
    // Map snake_case FastAPI response to camelCase frontend format
    const detailedStats = apiResponse.detailed_stats || {};
    
    return {
      id: apiResponse.id,
      damagePercentage: apiResponse.damage_percentage,
      damageClass: this.mapDamageClass(apiResponse.damage_class),
      confidence: apiResponse.confidence,
      segmentationMaskUrl: apiResponse.mask_url,
      timestamp: apiResponse.timestamp,
      processingTime: apiResponse.processing_time,
      detailedStats: {
        intactArea: detailedStats.intact_area ?? 0,
        minorDamageArea: detailedStats.minor_damage_area ?? 0,
        majorDamageArea: detailedStats.major_damage_area ?? 0,
        destroyedArea: detailedStats.destroyed_area ?? 0,
      },
    };
  }

  /**
   * Map damage class from API snake_case to display format
   * @param {string} damageClass - Damage class from API
   * @returns {string} Display-friendly damage class
   */
  mapDamageClass(damageClass) {
    const classMap = {
      'no_damage': 'No Damage',
      'minor': 'Minor',
      'major': 'Major',
      'destroyed': 'Destroyed',
    };
    return classMap[damageClass?.toLowerCase()] || damageClass || 'Unknown';
  }
}

// Export singleton instance
export const damageAnalysisService = new DamageAnalysisService();

export default DamageAnalysisService;
