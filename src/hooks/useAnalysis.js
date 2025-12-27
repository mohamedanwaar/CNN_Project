/**
 * useAnalysis Hook
 * Custom React hook for damage analysis functionality
 */

import { useState, useCallback } from 'react';
import { mockDamageAnalysisService } from '../services/api/mockDamageAnalysis.service';
import { damageAnalysisService } from '../services/api/damageAnalysis.service';

// Toggle this to switch between mock and real API
// Set to false to use the FastAPI backend
const USE_MOCK_API = import.meta.env.VITE_USE_MOCK_API === 'true';

export function useAnalysis() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  // Get the appropriate service based on env
  const analysisService = USE_MOCK_API 
    ? mockDamageAnalysisService 
    : damageAnalysisService;

  /**
   * Analyze before/after images
   */
  const analyzeImages = useCallback(async (beforeImage, afterImage) => {
    setIsLoading(true);
    setError(null);
    
    try {
      // Use the file objects from the image data
      const beforeFile = beforeImage.file;
      const afterFile = afterImage.file;
      
      const analysisResult = await analysisService.analyzeImages(beforeFile, afterFile);
      setResult(analysisResult);
      return analysisResult;
    } catch (err) {
      const errorMessage = err.message || 'Analysis failed. Please try again.';
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [analysisService]);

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
    if (!result?.id) return null;
    
    try {
      const blob = await analysisService.downloadMask(result.id);
      if (blob) {
        // Create download link
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `segmentation-mask-${result.id}.png`;
        link.click();
        URL.revokeObjectURL(url);
      }
      return blob;
    } catch (err) {
      console.error('Failed to download mask:', err);
      return null;
    }
  }, [result, analysisService]);

  /**
   * Download the analysis report
   */
  const downloadReport = useCallback(async () => {
    if (!result?.id) return null;
    
    try {
      const blob = await analysisService.downloadReport(result.id);
      if (blob) {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `damage-report-${result.id}.pdf`;
        link.click();
        URL.revokeObjectURL(url);
      }
      return blob;
    } catch (err) {
      console.error('Failed to download report:', err);
      return null;
    }
  }, [result, analysisService]);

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
  };
}

export default useAnalysis;
