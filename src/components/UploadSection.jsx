import { Upload, ImagePlus, Image } from 'lucide-react';
import { useState, useRef } from 'react';

function SingleUpload({ label, description, onImageSelect, imageData, onRemove }) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      processFile(file);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      onImageSelect({
        file,
        preview: e.target.result,
        name: file.name,
      });
    };
    reader.readAsDataURL(file);
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  // If image is already selected, show preview
  if (imageData) {
    return (
      <div className="glass-light rounded-xl p-4 h-full flex flex-col">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-indigo-400">{label}</span>
          <button
            onClick={onRemove}
            className="text-xs text-gray-500 hover:text-red-400 transition-colors"
          >
            Remove
          </button>
        </div>
        <div className="relative flex-1 rounded-lg overflow-hidden bg-black/30">
          <img
            src={imageData.preview}
            alt={label}
            className="w-full h-full object-cover"
          />
        </div>
        <p className="text-xs text-gray-500 mt-2 truncate">{imageData.name}</p>
      </div>
    );
  }

  return (
    <div
      onClick={handleClick}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`upload-zone glass-light rounded-xl p-6 cursor-pointer h-full
        flex flex-col items-center justify-center min-h-[250px]
        ${isDragging ? 'dragging' : ''} transition-all duration-300`}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
      />

      <div className={`w-14 h-14 rounded-full glass flex items-center justify-center mb-4
        ${isDragging ? 'animate-pulse-glow' : ''} transition-all duration-300`}>
        {isDragging ? (
          <ImagePlus className="w-7 h-7 text-indigo-400" />
        ) : (
          <Upload className="w-7 h-7 text-indigo-400" />
        )}
      </div>

      <p className="text-sm font-medium text-indigo-400 mb-1">{label}</p>
      <p className="text-xs text-gray-500 text-center">{description}</p>
      <p className="text-xs text-gray-600 mt-2">
        {isDragging ? 'Drop here' : 'Drag & drop or click'}
      </p>
    </div>
  );
}

export default function UploadSection({ onImagesReady, beforeImage, afterImage, setBeforeImage, setAfterImage }) {
  const canAnalyze = beforeImage && afterImage;

  return (
    <div className="animate-fade-in w-full max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold mb-3 gradient-text">
          Upload Satellite Images
        </h2>
        <p className="text-gray-400 text-lg">
          Upload <strong>before</strong> and <strong>after</strong> satellite images to detect structural damage
        </p>
      </div>

      <div className="glass rounded-2xl p-6 md:p-8">
        {/* Two upload areas side by side */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <SingleUpload
            label="BEFORE Image"
            description="Pre-disaster satellite image"
            imageData={beforeImage}
            onImageSelect={setBeforeImage}
            onRemove={() => setBeforeImage(null)}
          />
          <SingleUpload
            label="AFTER Image"
            description="Post-disaster satellite image"
            imageData={afterImage}
            onImageSelect={setAfterImage}
            onRemove={() => setAfterImage(null)}
          />
        </div>

        {/* Info message */}
        <div className="flex items-center justify-center gap-2 text-sm text-gray-500 mb-6">
          <Image className="w-4 h-4" />
          <span>Both images should be of the same geographical area</span>
        </div>

        {/* Analyze button */}
        <div className="flex justify-center">
          <button
            onClick={onImagesReady}
            disabled={!canAnalyze}
            className={`btn-primary px-8 py-3 rounded-xl text-white font-semibold
              flex items-center gap-2 ${!canAnalyze ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <Image className="w-5 h-5" />
            {canAnalyze ? 'Analyze Damage' : 'Upload Both Images'}
          </button>
        </div>

        {/* File type hints */}
        <div className="flex items-center justify-center gap-3 text-xs text-gray-600 mt-4">
          <span className="px-3 py-1 glass rounded-full">JPG</span>
          <span className="px-3 py-1 glass rounded-full">PNG</span>
          <span className="px-3 py-1 glass rounded-full">TIFF</span>
          <span className="px-3 py-1 glass rounded-full">GeoTIFF</span>
        </div>
      </div>
    </div>
  );
}
