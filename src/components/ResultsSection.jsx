import { useState } from 'react';
import { 
  ArrowLeft, 
  Eye, 
  EyeOff, 
  Layers, 
  AlertTriangle, 
  BarChart3,
  Download,
  RefreshCw,
  Info,
  ArrowRight
} from 'lucide-react';

// Mock segmentation mask component
function SegmentationMask({ opacity, damagePercentage }) {
  // Generate random damage regions based on damagePercentage
  const regions = generateDamageRegions(damagePercentage);
  
  return (
    <svg 
      className="mask-overlay"
      style={{ opacity: opacity / 100 }}
      viewBox="0 0 100 100" 
      preserveAspectRatio="none"
    >
      <defs>
        {/* Define gradients for smoother look */}
        <filter id="blur" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="0.5" />
        </filter>
      </defs>
      
      {/* Intact areas (green) */}
      {regions.intact.map((region, i) => (
        <ellipse
          key={`intact-${i}`}
          cx={region.x}
          cy={region.y}
          rx={region.rx}
          ry={region.ry}
          fill="rgba(34, 197, 94, 0.5)"
          filter="url(#blur)"
        />
      ))}
      
      {/* Minor damage areas (yellow) */}
      {regions.minor.map((region, i) => (
        <ellipse
          key={`minor-${i}`}
          cx={region.x}
          cy={region.y}
          rx={region.rx}
          ry={region.ry}
          fill="rgba(234, 179, 8, 0.5)"
          filter="url(#blur)"
        />
      ))}
      
      {/* Major damage areas (orange) */}
      {regions.major.map((region, i) => (
        <ellipse
          key={`major-${i}`}
          cx={region.x}
          cy={region.y}
          rx={region.rx}
          ry={region.ry}
          fill="rgba(249, 115, 22, 0.6)"
          filter="url(#blur)"
        />
      ))}
      
      {/* Destroyed areas (red) */}
      {regions.destroyed.map((region, i) => (
        <ellipse
          key={`destroyed-${i}`}
          cx={region.x}
          cy={region.y}
          rx={region.rx}
          ry={region.ry}
          fill="rgba(220, 38, 38, 0.7)"
          filter="url(#blur)"
        />
      ))}
    </svg>
  );
}

// Generate random damage regions based on percentage
function generateDamageRegions(percentage) {
  const seed = percentage; // Use percentage as seed for consistency
  const regions = { intact: [], minor: [], major: [], destroyed: [] };
  
  // Total number of regions based on damage
  const totalRegions = 15 + Math.floor(percentage / 5);
  
  for (let i = 0; i < totalRegions; i++) {
    const region = {
      x: 10 + ((seed * (i + 1) * 7) % 80),
      y: 10 + ((seed * (i + 2) * 11) % 80),
      rx: 5 + ((seed * (i + 3)) % 10),
      ry: 4 + ((seed * (i + 4)) % 8),
    };
    
    // Distribute regions based on damage percentage
    const rand = (seed * (i + 5) * 13) % 100;
    
    if (percentage > 75) {
      if (rand < 40) regions.destroyed.push(region);
      else if (rand < 65) regions.major.push(region);
      else if (rand < 85) regions.minor.push(region);
      else regions.intact.push(region);
    } else if (percentage > 50) {
      if (rand < 25) regions.destroyed.push(region);
      else if (rand < 50) regions.major.push(region);
      else if (rand < 75) regions.minor.push(region);
      else regions.intact.push(region);
    } else if (percentage > 25) {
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

  const { damagePercentage, damageClass, confidence } = analysisResult;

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
                
                {/* Arrow indicator */}
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 hidden lg:block">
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
                    {showMask && (
                      <SegmentationMask 
                        opacity={maskOpacity} 
                        damagePercentage={damagePercentage}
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
                {showMask && (
                  <SegmentationMask 
                    opacity={maskOpacity} 
                    damagePercentage={damagePercentage}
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
                <span className="text-gray-300">Siamese CNN + U-Net</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Method</span>
                <span className="text-gray-300">Change Detection</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Processing Time</span>
                <span className="text-gray-300">2.1 seconds</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Resolution</span>
                <span className="text-gray-300">512 × 512 px</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
