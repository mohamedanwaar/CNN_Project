/**
 * useAnalysis Hook
 * Custom React hook for damage analysis functionality
 */

import { useState, useCallback } from 'react';
import { damageAnalysisService } from '../services/api/damageAnalysis.service';

export function useAnalysis() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  /**
   * Analyze before/after images using the real ML model backend
   */
  const analyzeImages = useCallback(async (beforeImage, afterImage) => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Get the file objects from the image data
      const beforeFile = beforeImage.file;
      const afterFile = afterImage.file;
      
      console.log('🔬 Starting damage analysis...');
      console.log('📷 Before image:', beforeFile?.name);
      console.log('📷 After image:', afterFile?.name);
      
      const analysisResult = await damageAnalysisService.analyzeImages(beforeFile, afterFile);
      
      console.log('✅ Analysis complete:', analysisResult);
      setResult(analysisResult);
      return analysisResult;
    } catch (err) {
      console.error('❌ Analysis error:', err);
      const errorMessage = err.message || 'Analysis failed. Please try again.';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Reset the analysis state
   */
  const resetAnalysis = useCallback(() => {
    setResult(null);
    setError(null);
    setIsLoading(false);
  }, []);

  /**
   * Download the segmentation mask
   */
  const downloadMask = useCallback(async () => {
    if (!result?.id) {
      console.warn('No analysis result to download mask from');
      return null;
    }
    
    try {
      console.log('📥 Downloading mask for analysis:', result.id);
      const blob = await damageAnalysisService.downloadMask(result.id);
      
      if (blob) {
        // Create download link
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `segmentation-mask-${result.id}.png`;
        link.click();
        URL.revokeObjectURL(url);
        console.log('✅ Mask downloaded successfully');
      }
      return blob;
    } catch (err) {
      console.error('❌ Failed to download mask:', err);
      return null;
    }
  }, [result]);

  /**
   * Download the analysis report
   */
  const downloadReport = useCallback(async () => {
    if (!result?.id) {
      console.warn('No analysis result to download report from');
      return null;
    }
    
    try {
      console.log('📥 Downloading report for analysis:', result.id);
      const blob = await damageAnalysisService.downloadReport(result.id);
      
      if (blob) {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `damage-report-${result.id}.pdf`;
        link.click();
        URL.revokeObjectURL(url);
        console.log('✅ Report downloaded successfully');
      }
      return blob;
    } catch (err) {
      console.error('❌ Failed to download report:', err);
      return null;
    }
  }, [result]);

  /**
   * Check if the backend API is healthy
   */
  const checkHealth = useCallback(async () => {
    try {
      const health = await damageAnalysisService.checkHealth();
      console.log('🏥 API Health:', health);
      return health;
    } catch (err) {
      console.error('❌ Health check failed:', err);
      return null;
    }
  }, []);

  return {
    // State
    isLoading,
    error,
    result,
    
    // Actions
    analyzeImages,
    resetAnalysis,
    downloadMask,
    downloadReport,
    checkHealth,
  };
}

export default useAnalysis;
