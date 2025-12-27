/**
 * Mock API Service
 * Simulates FastAPI responses for development/testing
 * Replace with real API calls when backend is ready
 */

/**
 * Simulate network delay
 */
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Generate random damage regions for mock segmentation
 */
function generateMockSegmentationData(damagePercentage) {
  const seed = damagePercentage;
  const regions = { intact: [], minor: [], major: [], destroyed: [] };
  const totalRegions = 15 + Math.floor(damagePercentage / 5);
  
  for (let i = 0; i < totalRegions; i++) {
    const region = {
      x: 10 + ((seed * (i + 1) * 7) % 80),
      y: 10 + ((seed * (i + 2) * 11) % 80),
      rx: 5 + ((seed * (i + 3)) % 10),
      ry: 4 + ((seed * (i + 4)) % 8),
    };
    
    const rand = (seed * (i + 5) * 13) % 100;
    
    if (damagePercentage > 75) {
      if (rand < 40) regions.destroyed.push(region);
      else if (rand < 65) regions.major.push(region);
      else if (rand < 85) regions.minor.push(region);
      else regions.intact.push(region);
    } else if (damagePercentage > 50) {
      if (rand < 25) regions.destroyed.push(region);
      else if (rand < 50) regions.major.push(region);
      else if (rand < 75) regions.minor.push(region);
      else regions.intact.push(region);
    } else if (damagePercentage > 25) {
      if (rand < 10) regions.destroyed.push(region);
      else if (rand < 30) regions.major.push(region);
      else if (rand < 60) regions.minor.push(region);
      else regions.intact.push(region);
    } else {
      if (rand < 5) regions.destroyed.push(region);
      else if (rand < 15) regions.major.push(region);
      else if (rand < 35) regions.minor.push(region);
      else regions.intact.push(region);
    }
  }
  
  return regions;
}

/**
 * Determine damage class based on percentage
 */
function getDamageClass(percentage) {
  if (percentage <= 10) return 'No Damage';
  if (percentage <= 40) return 'Minor';
  if (percentage <= 75) return 'Major';
  return 'Destroyed';
}

class MockDamageAnalysisService {
  /**
   * Mock analyze images - simulates FastAPI response
   * @param {File} beforeImage - Pre-disaster image
   * @param {File} afterImage - Post-disaster image
   * @param {number} delayMs - Simulated processing delay
   * @returns {Promise<Object>} Mock analysis results
   */
  async analyzeImages(beforeImage, afterImage, delayMs = 2000) {
    // Simulate processing time
    await delay(delayMs);
    
    // Generate random damage percentage
    const damagePercentage = Math.floor(Math.random() * 101);
    const damageClass = getDamageClass(damagePercentage);
    const confidence = 85 + Math.floor(Math.random() * 15);
    
    // Calculate detailed stats based on damage percentage
    const destroyedArea = damageClass === 'Destroyed' ? damagePercentage * 0.6 : damagePercentage * 0.2;
    const majorDamageArea = damageClass === 'Major' ? damagePercentage * 0.4 : damagePercentage * 0.15;
    const minorDamageArea = damagePercentage - destroyedArea - majorDamageArea;
    const intactArea = 100 - damagePercentage;

    return {
      id: `mock-${Date.now()}`,
      damagePercentage,
      damageClass,
      confidence,
      segmentationMaskUrl: null, // Mock doesn't have actual mask URL
      segmentationData: generateMockSegmentationData(damagePercentage),
      timestamp: new Date().toISOString(),
      processingTime: delayMs / 1000,
      detailedStats: {
        intactArea: Math.round(intactArea * 10) / 10,
        minorDamageArea: Math.round(minorDamageArea * 10) / 10,
        majorDamageArea: Math.round(majorDamageArea * 10) / 10,
        destroyedArea: Math.round(destroyedArea * 10) / 10,
      },
    };
  }

  /**
   * Mock health check
   */
  async checkHealth() {
    await delay(100);
    return {
      status: 'healthy',
      version: '1.0.0-mock',
      uptime: Date.now(),
    };
  }

  /**
   * Mock download mask (returns null for mock)
   */
  async downloadMask(analysisId) {
    await delay(100);
    console.log('Mock: downloadMask called with ID:', analysisId);
    return null;
  }

  /**
   * Mock download report (returns null for mock)
   */
  async downloadReport(analysisId) {
    await delay(100);
    console.log('Mock: downloadReport called with ID:', analysisId);
    return null;
  }
}

// Export singleton instance
export const mockDamageAnalysisService = new MockDamageAnalysisService();

export default MockDamageAnalysisService;
