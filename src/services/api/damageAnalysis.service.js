/**
 * Damage Analysis API Service
 * Handles all API calls related to satellite image damage analysis
 */

import { apiClient } from './client';
import { API_ENDPOINTS } from '../../config/api.config';

/**
 * Analysis result structure from FastAPI:
 * {
 *   id: string,                    // Unique analysis ID
 *   damagePercentage: number,      // 0-100
 *   damageClass: string,           // 'No Damage', 'Minor', 'Major', 'Destroyed'
 *   confidence: number,            // 0-100
 *   segmentationMaskUrl: string,   // URL to download mask image
 *   timestamp: string,             // ISO timestamp
 *   processingTime: number,        // Processing time in seconds
 *   detailedStats: {
 *     intactArea: number,          // Percentage
 *     minorDamageArea: number,
 *     majorDamageArea: number,
 *     destroyedArea: number,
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

    const result = await apiClient.postFormData(API_ENDPOINTS.ANALYZE, formData);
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
   * Transform API response to frontend format
   * Adjust this based on your FastAPI response structure
   */
  transformResponse(apiResponse) {
    // Map FastAPI response to frontend format
    // Adjust field names based on your actual API response
    return {
      id: apiResponse.id || apiResponse.analysis_id,
      damagePercentage: apiResponse.damage_percentage || apiResponse.damagePercentage,
      damageClass: this.mapDamageClass(apiResponse.damage_class || apiResponse.damageClass),
      confidence: apiResponse.confidence || apiResponse.confidence_score,
      segmentationMaskUrl: apiResponse.mask_url || apiResponse.segmentationMaskUrl,
      timestamp: apiResponse.timestamp || apiResponse.created_at,
      processingTime: apiResponse.processing_time || apiResponse.processingTime,
      detailedStats: apiResponse.detailed_stats || apiResponse.detailedStats || {
        intactArea: 100 - (apiResponse.damage_percentage || apiResponse.damagePercentage || 0),
        minorDamageArea: 0,
        majorDamageArea: 0,
        destroyedArea: 0,
      },
    };
  }

  /**
   * Map damage class from API to display format
   */
  mapDamageClass(damageClass) {
    const classMap = {
      'no_damage': 'No Damage',
      'minor': 'Minor',
      'major': 'Major',
      'destroyed': 'Destroyed',
      // Add more mappings as needed
    };
    return classMap[damageClass?.toLowerCase()] || damageClass;
  }
}

// Export singleton instance
export const damageAnalysisService = new DamageAnalysisService();

export default DamageAnalysisService;
