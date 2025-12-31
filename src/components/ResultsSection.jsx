import { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  Eye, 
  EyeOff, 
  Layers, 
  AlertTriangle, 
  BarChart3,
  Download,
  RefreshCw,
  Info
} from 'lucide-react';
import { API_BASE_URL } from '../config/api.config';

// Real segmentation mask component that fetches the actual mask from backend
function SegmentationMask({ opacity, maskUrl }) {
  const [maskSrc, setMaskSrc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!maskUrl) {
      setLoading(false);
      setError(true);
      return;
    }

    // Construct full URL for the mask
    const fullMaskUrl = maskUrl.startsWith('http') 
      ? maskUrl 
      : `${API_BASE_URL}${maskUrl}`;
    
    console.log('🎭 Loading mask from:', fullMaskUrl);
    
    // Fetch the mask image
    fetch(fullMaskUrl)
      .then(response => {
        if (!response.ok) throw new Error('Failed to load mask');
        return response.blob();
      })
      .then(blob => {
        const url = URL.createObjectURL(blob);
        setMaskSrc(url);
        setLoading(false);
        console.log('✅ Mask loaded successfully');
      })
      .catch(err => {
        console.error('❌ Failed to load mask:', err);
        setError(true);
        setLoading(false);
      });

    // Cleanup
    return () => {
      if (maskSrc) {
        URL.revokeObjectURL(maskSrc);
      }
    };
  }, [maskUrl]);

  if (loading) {
    return (
      <div className="mask-overlay flex items-center justify-center bg-black/30">
        <div className="text-white text-sm">Loading mask...</div>
      </div>
    );
  }

  if (error || !maskSrc) {
    return null; // Don't show anything if mask failed to load
  }

  return (
    <img 
      src={maskSrc}
      alt="Segmentation Mask"
      className="mask-overlay"
      style={{ 
        opacity: opacity / 100,
        mixBlendMode: 'normal'
      }}
    />
  );
}

// Damage class badge component
function DamageClassBadge({ damageClass }) {
  const getBadgeClass = () => {
    switch (damageClass) {
      case 'No Damage':
        return 'badge-success';
      case 'Minor':
        return 'badge-warning';
      case 'Major':
        return 'badge-danger';
      case 'Destroyed':
        return 'badge-destroyed';
      default:
        return 'badge-success';
    }
  };
  
  const getIcon = () => {
    switch (damageClass) {
      case 'No Damage':
        return '✓';
      case 'Minor':
        return '!';
      case 'Major':
        return '!!';
      case 'Destroyed':
        return '✕';
      default:
        return '?';
    }
  };

  return (
    <span className={`badge ${getBadgeClass()}`}>
      <span className="mr-1">{getIcon()}</span>
      {damageClass}
    </span>
  );
}

// Legend component
function Legend() {
  const items = [
    { color: '#22c55e', label: 'Intact / No Damage' },
    { color: '#eab308', label: 'Minor Damage' },
    { color: '#f97316', label: 'Major Damage' },
    { color: '#dc2626', label: 'Destroyed' },
  ];

  return (
    <div className="glass-light rounded-xl p-4">
      <h4 className="text-sm font-semibold text-gray-300 mb-3 flex items-center gap-2">
        <Info className="w-4 h-4 text-indigo-400" />
        Segmentation Legend
      </h4>
      <div className="grid grid-cols-2 gap-2">
        {items.map((item, index) => (
          <div key={index} className="legend-item">
            <div className="legend-color" style={{ backgroundColor: item.color }}></div>
            <span>{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// Stats card component
function StatCard({ icon: Icon, label, value, subValue, color = 'indigo' }) {
  const colorClasses = {
    indigo: 'from-indigo-500/20 to-purple-500/20 border-indigo-500/30',
    green: 'from-green-500/20 to-emerald-500/20 border-green-500/30',
    red: 'from-red-500/20 to-orange-500/20 border-red-500/30',
    yellow: 'from-yellow-500/20 to-amber-500/20 border-yellow-500/30',
  };

  return (
    <div className={`stat-card rounded-xl p-5 bg-gradient-to-br ${colorClasses[color]}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-gray-400 text-sm font-medium mb-1">{label}</p>
          <p className="text-3xl font-bold text-white">{value}</p>
          {subValue && (
            <p className="text-gray-500 text-sm mt-1">{subValue}</p>
          )}
        </div>
        <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center">
          <Icon className="w-5 h-5 text-gray-400" />
        </div>
      </div>
    </div>
  );
}

export default function ResultsSection({ beforeImage, afterImage, analysisResult, onBack, onReanalyze, onDownloadReport }) {
  const [showMask, setShowMask] = useState(true);
  const [maskOpacity, setMaskOpacity] = useState(70);
  const [viewMode, setViewMode] = useState('comparison'); // 'comparison', 'before', 'after'

  const { damagePercentage, damageClass, confidence, segmentationMaskUrl, processingTime, detailedStats } = analysisResult;

  // Get progress bar color based on damage
  const getProgressColor = () => {
    if (damagePercentage <= 25) return 'bg-gradient-to-r from-green-400 to-green-500';
    if (damagePercentage <= 50) return 'bg-gradient-to-r from-yellow-400 to-yellow-500';
    if (damagePercentage <= 75) return 'bg-gradient-to-r from-orange-400 to-orange-500';
    return 'bg-gradient-to-r from-red-400 to-red-500';
  };

  return (
    <div className="animate-slide-up w-full max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="text-3xl font-bold gradient-text mb-2">
            Damage Assessment Results
          </h2>
          <p className="text-gray-400">
            Comparison analysis: {beforeImage.name} → {afterImage.name}
          </p>
        </div>
        
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="px-4 py-2 glass-light rounded-lg text-gray-300 font-medium
              hover:bg-white/10 transition-all duration-300 flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            New Analysis
          </button>
          <button
            onClick={onReanalyze}
            className="px-4 py-2 glass-light rounded-lg text-gray-300 font-medium
              hover:bg-white/10 transition-all duration-300 flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Re-analyze
          </button>
          <button
            onClick={onDownloadReport}
            className="btn-primary px-4 py-2 rounded-lg text-white font-medium
              flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            Export Report
          </button>
        </div>
      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column - Before/After Image Comparison */}
        <div className="lg:col-span-2">
          <div className="glass rounded-2xl p-5">
            {/* View mode tabs */}
            <div className="flex items-center gap-2 mb-4">
              <button
                onClick={() => setViewMode('comparison')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  viewMode === 'comparison' 
                    ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30' 
                    : 'glass-light text-gray-400 hover:text-white'
                }`}
              >
                Side by Side
              </button>
              <button
                onClick={() => setViewMode('before')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  viewMode === 'before' 
                    ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30' 
                    : 'glass-light text-gray-400 hover:text-white'
                }`}
              >
                Before Only
              </button>
              <button
                onClick={() => setViewMode('after')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  viewMode === 'after' 
                    ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30' 
                    : 'glass-light text-gray-400 hover:text-white'
                }`}
              >
                After + Segmentation
              </button>
            </div>

            {/* Image container */}
            {viewMode === 'comparison' ? (
              <div className="grid grid-cols-2 gap-4">
                {/* Before image */}
                <div className="relative">
                  <div className="absolute top-3 left-3 z-10 px-3 py-1 glass rounded-lg text-xs font-medium text-green-400">
                    BEFORE
                  </div>
                  <div className="image-container rounded-xl overflow-hidden bg-black/50">
                    <img
                      src={beforeImage.preview}
                      alt="Before"
                      className="w-full h-auto object-contain"
                    />
                  </div>
                </div>
                
                {/* After image with segmentation */}
                <div className="relative">
                  <div className="absolute top-3 left-3 z-10 px-3 py-1 glass rounded-lg text-xs font-medium text-red-400">
                    AFTER
                  </div>
                  <div className="image-container relative rounded-xl overflow-hidden bg-black/50">
                    <img
                      src={afterImage.preview}
                      alt="After"
                      className="w-full h-auto object-contain"
                    />
                    {showMask && segmentationMaskUrl && (
                      <SegmentationMask 
                        opacity={maskOpacity} 
                        maskUrl={segmentationMaskUrl}
                      />
                    )}
                  </div>
                </div>
              </div>
            ) : viewMode === 'before' ? (
              <div className="image-container relative rounded-xl overflow-hidden bg-black/50">
                <div className="absolute top-3 left-3 z-10 px-3 py-1 glass rounded-lg text-xs font-medium text-green-400">
                  BEFORE (Pre-Disaster)
                </div>
                <img
                  src={beforeImage.preview}
                  alt="Before"
                  className="w-full h-auto max-h-[500px] object-contain"
                />
              </div>
            ) : (
              <div className="image-container relative rounded-xl overflow-hidden bg-black/50">
                <div className="absolute top-3 left-3 z-10 px-3 py-1 glass rounded-lg text-xs font-medium text-red-400">
                  AFTER (Post-Disaster) + Segmentation
                </div>
                <img
                  src={afterImage.preview}
                  alt="After"
                  className="w-full h-auto max-h-[500px] object-contain"
                />
                {showMask && segmentationMaskUrl && (
                  <SegmentationMask 
                    opacity={maskOpacity} 
                    maskUrl={segmentationMaskUrl}
                  />
                )}
              </div>
            )}

            {/* Controls bar */}
            <div className="mt-4 p-4 glass-light rounded-xl">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                {/* Toggle mask */}
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-3">
                    <Layers className="w-5 h-5 text-indigo-400" />
                    <span className="text-sm text-gray-300">Show Mask</span>
                    <button
                      onClick={() => setShowMask(!showMask)}
                      className={`toggle-switch ${showMask ? 'active' : ''}`}
                    />
                  </div>
                  
                  <button className="p-2 glass rounded-lg hover:bg-white/10 transition-all">
                    {showMask ? (
                      <Eye className="w-5 h-5 text-indigo-400" />
                    ) : (
                      <EyeOff className="w-5 h-5 text-gray-500" />
                    )}
                  </button>
                </div>

                {/* Opacity slider */}
                {showMask && (
                  <div className="flex items-center gap-3 flex-1 max-w-xs">
                    <span className="text-sm text-gray-400 whitespace-nowrap">Opacity</span>
                    <input
                      type="range"
                      min="10"
                      max="100"
                      value={maskOpacity}
                      onChange={(e) => setMaskOpacity(Number(e.target.value))}
                      className="flex-1"
                    />
                    <span className="text-sm text-gray-300 w-12 text-right">{maskOpacity}%</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right column - Statistics */}
        <div className="space-y-4">
          {/* Damage Percentage Card */}
          <div className="glass rounded-2xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 className="w-5 h-5 text-indigo-400" />
              <h3 className="text-lg font-semibold text-white">Damage Overview</h3>
            </div>
            
            {/* Large percentage display */}
            <div className="text-center py-6">
              <div className="text-6xl font-bold gradient-text mb-2">
                {damagePercentage}%
              </div>
              <p className="text-gray-400 text-sm">Total Damage Detected</p>
            </div>
            
            {/* Progress bar */}
            <div className="progress-bar mb-4">
              <div 
                className={`progress-fill ${getProgressColor()}`}
                style={{ width: `${damagePercentage}%` }}
              />
            </div>
            
            {/* Damage class badge */}
            <div className="flex justify-center">
              <DamageClassBadge damageClass={damageClass} />
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 gap-4">
            <StatCard
              icon={AlertTriangle}
              label="Damage Classification"
              value={damageClass}
              subValue="Based on before/after comparison"
              color={
                damageClass === 'No Damage' ? 'green' :
                damageClass === 'Minor' ? 'yellow' :
                damageClass === 'Major' ? 'red' : 'red'
              }
            />
            
            <StatCard
              icon={BarChart3}
              label="Model Confidence"
              value={`${confidence}%`}
              subValue="Segmentation accuracy"
              color="indigo"
            />
          </div>

          {/* Legend */}
          <Legend />

          {/* Additional info */}
          <div className="glass-light rounded-xl p-4">
            <h4 className="text-sm font-semibold text-gray-300 mb-3">Analysis Details</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Model</span>
                <span className="text-gray-300">DeepLabV3+ ResNet50</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Method</span>
                <span className="text-gray-300">Change Detection</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Processing Time</span>
                <span className="text-gray-300">{processingTime?.toFixed(2) || '—'} seconds</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Resolution</span>
                <span className="text-gray-300">512 × 512 px</span>
              </div>
            </div>
          </div>

          {/* Detailed Stats */}
          {detailedStats && (
            <div className="glass-light rounded-xl p-4">
              <h4 className="text-sm font-semibold text-gray-300 mb-3">Area Breakdown</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between items-center">
                  <span className="text-gray-500 flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                    Intact
                  </span>
                  <span className="text-gray-300">{detailedStats.intactArea?.toFixed(1) || 0}%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500 flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                    Minor Damage
                  </span>
                  <span className="text-gray-300">{detailedStats.minorDamageArea?.toFixed(1) || 0}%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500 flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                    Major Damage
                  </span>
                  <span className="text-gray-300">{detailedStats.majorDamageArea?.toFixed(1) || 0}%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500 flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                    Destroyed
                  </span>
                  <span className="text-gray-300">{detailedStats.destroyedArea?.toFixed(1) || 0}%</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
