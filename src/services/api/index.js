/**
 * API Services Index
 * Central export point for all API services
 */

// Real API services
export { apiClient } from './client';
export { damageAnalysisService } from './damageAnalysis.service';

// Mock services (for development)
export { mockDamageAnalysisService } from './mockDamageAnalysis.service';

/**
 * Get the appropriate analysis service based on environment
 * Set VITE_USE_MOCK_API=true in .env to use mock service
 */
export function getAnalysisService() {
  const useMock = import.meta.env.VITE_USE_MOCK_API === 'true';
  
  if (useMock) {
    console.log('📦 Using Mock API Service');
    return import('./mockDamageAnalysis.service').then(m => m.mockDamageAnalysisService);
  }
  
  console.log('🌐 Using Real API Service');
  return import('./damageAnalysis.service').then(m => m.damageAnalysisService);
}
