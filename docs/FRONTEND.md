# Frontend Documentation

## Overview

The frontend is a React single-page application built with Vite and styled with Tailwind CSS. It provides a modern, responsive UI for satellite image damage assessment.

## Tech Stack

| Technology | Purpose |
|------------|---------|
| React 18 | UI framework |
| Vite | Build tool & dev server |
| Tailwind CSS | Utility-first styling |
| Lucide React | Icon library |

## Directory Structure

```
src/
├── components/              # React UI Components
│   ├── Header.jsx          # Navigation header with logo
│   ├── Footer.jsx          # Footer with links
│   ├── UploadSection.jsx   # Before/After image upload UI
│   └── ResultsSection.jsx  # Analysis results display
│
├── config/                  # Configuration
│   └── api.config.js       # API endpoints & settings
│
├── hooks/                   # Custom React Hooks
│   ├── index.js            # Hook exports
│   └── useAnalysis.js      # Analysis state management
│
├── services/                # API Communication
│   └── api/
│       ├── index.js                    # Service exports
│       ├── client.js                   # HTTP client
│       ├── damageAnalysis.service.js   # Real API calls
│       └── mockDamageAnalysis.service.js # Mock for dev
│
├── App.jsx                  # Main application component
├── index.css                # Tailwind + custom CSS
└── main.jsx                 # React entry point
```

## Setup

### Install Dependencies

```bash
npm install
```

### Run Development Server

```bash
npm run dev
```

Opens at: http://localhost:5173

### Build for Production

```bash
npm run build
```

Output in `dist/` folder.

## Configuration

### Environment Variables

Create `.env` in project root:

```env
# Backend API URL
VITE_API_URL=http://localhost:9000

# Use mock API (no backend needed)
VITE_USE_MOCK_API=false
```

### API Config

`src/config/api.config.js`:

```javascript
// Base URL from environment
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:9000';

// API Endpoints
export const API_ENDPOINTS = {
  ANALYZE: '/api/analyze',
  HEALTH: '/api/health',
  GET_RESULT: (id) => `/api/results/${id}`,
  GET_MASK: (id) => `/api/results/${id}/mask`,
  GET_REPORT: (id) => `/api/results/${id}/report`,
};

// Request settings
export const REQUEST_TIMEOUT = 60000;  // 60 seconds
export const RETRY_CONFIG = {
  maxRetries: 3,
  retryDelay: 1000,
};
```

## Components

### `App.jsx`

Main application component managing global state and routing.

**States:**
- `UPLOAD` - Initial state, showing upload UI
- `LOADING` - Processing images
- `RESULTS` - Showing analysis results

**Key Functions:**
```javascript
handleAnalyze()     // Start image analysis
handleReanalyze()   // Re-run analysis
handleBack()        // Go back to upload
```

### `UploadSection.jsx`

Dual upload area for before/after images.

**Props:**
```typescript
{
  beforeImage: ImageData | null;      // Before image state
  afterImage: ImageData | null;       // After image state
  setBeforeImage: (data) => void;     // Before setter
  setAfterImage: (data) => void;      // After setter
  onImagesReady: () => void;          // Analyze callback
}
```

**ImageData Structure:**
```typescript
{
  file: File;           // Original file object
  preview: string;      // Base64 data URL
  name: string;         // Filename
}
```

**Features:**
- Drag & drop support
- Click to browse
- Image preview
- File validation (type, size)

### `ResultsSection.jsx`

Displays analysis results with interactive controls.

**Props:**
```typescript
{
  beforeImage: ImageData;
  afterImage: ImageData;
  analysisResult: AnalysisResponse;
  onBack: () => void;
  onReanalyze: () => void;
  onDownloadReport: () => void;
}
```

**Features:**
- Side-by-side image comparison
- Segmentation mask overlay
- Opacity slider control
- Toggle mask visibility
- View mode tabs (Comparison/Before/After)
- Damage statistics cards
- Color-coded damage classification

**Sub-components:**
```javascript
SegmentationMask    // SVG overlay for damage regions
DamageClassBadge    // Colored severity badge
Legend              // Color legend
StatCard            // Statistics display card
```

### `Header.jsx`

Top navigation bar with branding.

### `Footer.jsx`

Bottom footer with links.

## Custom Hooks

### `useAnalysis`

Manages analysis state and API communication.

**Usage:**
```javascript
import { useAnalysis } from './hooks';

function MyComponent() {
  const {
    isLoading,        // boolean
    error,            // string | null
    result,           // AnalysisResponse | null
    analyzeImages,    // async function
    resetAnalysis,    // function
    downloadMask,     // async function
    downloadReport,   // async function
  } = useAnalysis();
  
  const handleAnalyze = async () => {
    try {
      await analyzeImages(beforeImage, afterImage);
    } catch (err) {
      console.error(err);
    }
  };
}
```

**Return Type:**
```typescript
{
  isLoading: boolean;
  error: string | null;
  result: AnalysisResponse | null;
  analyzeImages: (before: ImageData, after: ImageData) => Promise<AnalysisResponse>;
  resetAnalysis: () => void;
  downloadMask: () => Promise<void>;
  downloadReport: () => Promise<void>;
}
```

## API Services

### `client.js`

Base HTTP client with retry logic and timeout.

```javascript
class ApiClient {
  // GET request
  async get(endpoint, options = {})
  
  // POST with JSON
  async post(endpoint, data, options = {})
  
  // POST with FormData (file upload)
  async postFormData(endpoint, formData, options = {})
  
  // Download file as blob
  async downloadFile(endpoint, options = {})
}

export const apiClient = new ApiClient();
```

### `damageAnalysis.service.js`

Real API service for FastAPI backend.

```javascript
class DamageAnalysisService {
  // Analyze images
  async analyzeImages(beforeImage: File, afterImage: File): Promise<AnalysisResponse>
  
  // Get result by ID
  async getAnalysisResult(analysisId: string): Promise<AnalysisResponse>
  
  // Download mask image
  async downloadMask(analysisId: string): Promise<Blob>
  
  // Download PDF report
  async downloadReport(analysisId: string): Promise<Blob>
  
  // Health check
  async checkHealth(): Promise<HealthResponse>
  
  // Transform API response to frontend format
  transformResponse(apiResponse): AnalysisResponse
}

export const damageAnalysisService = new DamageAnalysisService();
```

### `mockDamageAnalysis.service.js`

Mock service for development without backend.

```javascript
class MockDamageAnalysisService {
  // Same interface as real service
  // Returns simulated responses after delay
}

export const mockDamageAnalysisService = new MockDamageAnalysisService();
```

### Switching Services

The hook automatically selects based on environment:

```javascript
// In useAnalysis.js
const USE_MOCK_API = import.meta.env.VITE_USE_MOCK_API === 'true';

const analysisService = USE_MOCK_API 
  ? mockDamageAnalysisService 
  : damageAnalysisService;
```

## Styling

### Tailwind CSS

The project uses Tailwind CSS v4 with the Vite plugin.

**Configuration:** `vite.config.js`
```javascript
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})
```

### Custom Utilities

Defined in `src/index.css`:

#### Glass Morphism
```css
.glass {
  background: rgba(26, 26, 36, 0.8);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}
```

#### Primary Button
```css
.btn-primary {
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  /* Hover effects, animations */
}
```

#### Upload Zone
```css
.upload-zone {
  border: 2px dashed rgba(99, 102, 241, 0.4);
  /* Hover and drag states */
}
```

#### Statistics Card
```css
.stat-card {
  background: linear-gradient(...);
  /* Hover transform */
}
```

#### Gradient Text
```css
.gradient-text {
  background: linear-gradient(135deg, #6366f1, #a855f7, #ec4899);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
```

### Animation Classes

```css
.animate-fade-in     /* Fade in with Y translate */
.animate-slide-up    /* Slide up animation */
.animate-spin        /* Rotation animation */
.animate-pulse-glow  /* Pulsing glow effect */
```

### Color Palette

| Variable | Color | Usage |
|----------|-------|-------|
| `--bg-primary` | #0f0f14 | Main background |
| `--bg-secondary` | #1a1a24 | Card backgrounds |
| `--accent` | #6366f1 | Primary accent (indigo) |
| `--success` | #22c55e | No damage (green) |
| `--warning` | #eab308 | Minor damage (yellow) |
| `--danger` | #ef4444 | Major damage (orange-red) |
| `--destroyed` | #dc2626 | Destroyed (red) |

## Data Types

### AnalysisResponse

```typescript
interface AnalysisResponse {
  id: string;
  damagePercentage: number;      // 0-100
  damageClass: 'No Damage' | 'Minor' | 'Major' | 'Destroyed';
  confidence: number;            // 0-100
  segmentationMaskUrl?: string;
  timestamp: string;             // ISO date
  processingTime: number;        // seconds
  detailedStats: {
    intactArea: number;
    minorDamageArea: number;
    majorDamageArea: number;
    destroyedArea: number;
  };
}
```

### ImageData

```typescript
interface ImageData {
  file: File;
  preview: string;    // Base64 data URL
  name: string;
}
```

## Adding New Features

### New Component

1. Create file in `src/components/NewComponent.jsx`
2. Import and use in parent component
3. Add styles to `src/index.css` if needed

### New API Endpoint

1. Add endpoint to `src/config/api.config.js`:
```javascript
export const API_ENDPOINTS = {
  // ...existing
  NEW_ENDPOINT: '/api/new',
};
```

2. Add service method in `damageAnalysis.service.js`:
```javascript
async newMethod(params) {
  return apiClient.post(API_ENDPOINTS.NEW_ENDPOINT, params);
}
```

3. Add mock in `mockDamageAnalysis.service.js`

4. Use in hook or component

### New Hook

1. Create in `src/hooks/useNewHook.js`
2. Export from `src/hooks/index.js`
3. Import where needed

## Error Handling

### API Errors

Errors are caught in `useAnalysis` and exposed via `error` state:

```javascript
const { error } = useAnalysis();

if (error) {
  return <ErrorMessage>{error}</ErrorMessage>;
}
```

### User Feedback

`App.jsx` displays an error banner when analysis fails:

```jsx
{error && (
  <div className="error-banner">
    <AlertCircle />
    <p>{error}</p>
  </div>
)}
```

## Testing

### Run Linter

```bash
npm run lint
```

### Manual Testing Steps

1. Start backend: `cd backend && python run.py`
2. Start frontend: `npm run dev`
3. Open http://localhost:5173
4. Test upload flow
5. Test analysis
6. Test controls (mask toggle, opacity)
7. Test error states (invalid files)

## Performance Optimization

### Image Handling

- Images are converted to base64 for preview
- Original `File` object is sent to API
- Large images may need compression

### Code Splitting

Components are already modular. For larger apps, use:

```javascript
const ResultsSection = lazy(() => import('./components/ResultsSection'));
```

### Memoization

For expensive computations:

```javascript
const memoizedValue = useMemo(() => {
  return computeExpensive(data);
}, [data]);
```

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

Required features:
- ES2020+
- Fetch API
- FileReader API
- Drag and Drop API
