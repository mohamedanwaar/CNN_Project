import { useState } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import UploadSection from './components/UploadSection';
import ResultsSection from './components/ResultsSection';
import { useAnalysis } from './hooks/useAnalysis';
import { Loader2, AlertCircle } from 'lucide-react';

// App states enum
const AppState = {
  UPLOAD: 'upload',
  LOADING: 'loading',
  RESULTS: 'results',
};

export default function App() {
  const [appState, setAppState] = useState(AppState.UPLOAD);
  const [beforeImage, setBeforeImage] = useState(null);
  const [afterImage, setAfterImage] = useState(null);

  // Use the analysis hook for API calls
  const { 
    isLoading, 
    error, 
    result, 
    analyzeImages, 
    resetAnalysis,
    downloadReport 
  } = useAnalysis();

  // Handle analysis request
  const handleAnalyze = async () => {
    if (!beforeImage || !afterImage) return;
    
    setAppState(AppState.LOADING);
    try {
      await analyzeImages(beforeImage, afterImage);
      setAppState(AppState.RESULTS);
    } catch (err) {
      console.error('Analysis failed:', err);
      setAppState(AppState.UPLOAD);
    }
  };

  // Handle re-analysis
  const handleReanalyze = async () => {
    setAppState(AppState.LOADING);
    try {
      await analyzeImages(beforeImage, afterImage);
      setAppState(AppState.RESULTS);
    } catch (err) {
      console.error('Re-analysis failed:', err);
    }
  };

  // Handle going back to upload
  const handleBack = () => {
    setBeforeImage(null);
    setAfterImage(null);
    resetAnalysis();
    setAppState(AppState.UPLOAD);
  };

  // Handle report download
  const handleDownloadReport = async () => {
    await downloadReport();
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      {/* Main content area */}
      <main className="flex-1 container mx-auto px-4 py-8 md:py-12">
        {/* Error Banner */}
        {error && appState === AppState.UPLOAD && (
          <div className="max-w-2xl mx-auto mb-6 p-4 glass rounded-xl border border-red-500/30 
            flex items-center gap-3 animate-fade-in">
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
            <div>
              <p className="text-red-400 font-medium">Analysis Failed</p>
              <p className="text-gray-400 text-sm">{error}</p>
            </div>
          </div>
        )}

        {/* Upload State */}
        {appState === AppState.UPLOAD && (
          <div className="flex items-center justify-center min-h-[60vh]">
            <UploadSection 
              beforeImage={beforeImage}
              afterImage={afterImage}
              setBeforeImage={setBeforeImage}
              setAfterImage={setAfterImage}
              onImagesReady={handleAnalyze}
            />
          </div>
        )}

        {/* Loading State */}
        {appState === AppState.LOADING && (
          <div className="flex flex-col items-center justify-center min-h-[60vh] animate-fade-in">
            <div className="glass rounded-2xl p-12 text-center max-w-md">
              <div className="relative mb-6">
                <div className="w-20 h-20 mx-auto border-4 border-indigo-500/30 rounded-full"></div>
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-20 h-20 border-4 border-transparent 
                  border-t-indigo-500 rounded-full animate-spin"></div>
              </div>
              
              <h3 className="text-xl font-bold text-white mb-2">Analyzing Images...</h3>
              <p className="text-gray-400 mb-4">
                Comparing before and after satellite images to detect structural damage
              </p>
              
              <div className="space-y-2 text-sm text-gray-500">
                <p className="flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Sending images to AI model
                </p>
                <p>Running change detection</p>
                <p>Generating segmentation mask</p>
                <p>Classifying damage levels</p>
              </div>
            </div>
          </div>
        )}

        {/* Results State */}
        {appState === AppState.RESULTS && beforeImage && afterImage && result && (
          <ResultsSection
            beforeImage={beforeImage}
            afterImage={afterImage}
            analysisResult={result}
            onBack={handleBack}
            onReanalyze={handleReanalyze}
            onDownloadReport={handleDownloadReport}
          />
        )}
      </main>

      <Footer />
    </div>
  );
}
