/**
 * API Services Index
 * Central export point for all API services
 */

// Export API client and services
export { apiClient } from './client';
export { damageAnalysisService } from './damageAnalysis.service';

// Re-export the main analysis service as default
export { damageAnalysisService as default } from './damageAnalysis.service';
