# 🛰️ Satellite Image Damage Assessment

An AI-powered web application for analyzing satellite imagery to detect and classify structural damage by comparing before and after disaster images.

![Tech Stack](https://img.shields.io/badge/React-18-blue?logo=react)
![FastAPI](https://img.shields.io/badge/FastAPI-0.109-green?logo=fastapi)
![Python](https://img.shields.io/badge/Python-3.10+-yellow?logo=python)
![TailwindCSS](https://img.shields.io/badge/Tailwind-CSS-cyan?logo=tailwindcss)

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Project Structure](#project-structure)
- [Quick Start](#quick-start)
- [Frontend Documentation](#frontend-documentation)
- [Backend Documentation](#backend-documentation)
- [API Reference](#api-reference)
- [ML Model Integration](#ml-model-integration)
- [Environment Variables](#environment-variables)
- [Development Guide](#development-guide)
- [Deployment](#deployment)

---

## 🎯 Overview

This application enables users to:
1. Upload **before** (pre-disaster) and **after** (post-disaster) satellite images
2. Run AI-powered damage analysis comparing the two images
3. View segmentation overlay showing damaged areas
4. Get damage classification (No Damage, Minor, Major, Destroyed)
5. Export analysis reports

### Architecture

```
┌─────────────────┐     HTTP/REST      ┌─────────────────┐
│                 │   ◄──────────────► │                 │
│  React Frontend │                    │  FastAPI Backend│
│  (Port 5173)    │   POST /api/analyze│  (Port 9000)    │
│                 │   ──────────────►  │                 │
└─────────────────┘                    └────────┬────────┘
                                                │
                                                ▼
                                       ┌─────────────────┐
                                       │   ML Model      │
                                       │ (Segmentation + │
                                       │  Classification)│
                                       └─────────────────┘
```

---

## ✨ Features

### Frontend
- ✅ Drag & drop image upload
- ✅ Before/After image preview
- ✅ Real-time loading states
- ✅ Interactive segmentation overlay
- ✅ Opacity toggle for damage mask
- ✅ Side-by-side image comparison
- ✅ Damage statistics dashboard
- ✅ Responsive dark theme UI
- ✅ Error handling with user feedback

### Backend
- ✅ RESTful API with FastAPI
- ✅ File upload handling
- ✅ Image preprocessing
- ✅ Mock predictions (ready for ML model)
- ✅ Segmentation mask generation
- ✅ CORS configured for frontend
- ✅ Auto-reload development mode
- ✅ Swagger API documentation

---

## 📁 Project Structure

```
CNN_Project/
│
├── 📂 src/                          # React Frontend Source
│   ├── 📂 components/               # UI Components
│   │   ├── Header.jsx               # Navigation header
│   │   ├── Footer.jsx               # Page footer
│   │   ├── UploadSection.jsx        # Before/After upload UI
│   │   └── ResultsSection.jsx       # Analysis results display
│   │
│   ├── 📂 config/                   # Configuration
│   │   └── api.config.js            # API endpoints & settings
│   │
│   ├── 📂 hooks/                    # Custom React Hooks
│   │   ├── index.js                 # Hook exports
│   │   └── useAnalysis.js           # Analysis state management
│   │
│   ├── 📂 services/                 # API Services
│   │   └── 📂 api/
│   │       ├── index.js             # Service exports
│   │       ├── client.js            # HTTP client with retry
│   │       ├── damageAnalysis.service.js    # Real API calls
│   │       └── mockDamageAnalysis.service.js # Mock for dev
│   │
│   ├── App.jsx                      # Main application component
│   ├── index.css                    # Global styles (Tailwind)
│   └── main.jsx                     # React entry point
│
├── 📂 backend/                      # FastAPI Backend
│   ├── 📂 app/
│   │   ├── 📂 api/                  # API Layer
│   │   │   ├── 📂 routes/
│   │   │   │   ├── analysis.py      # /api/analyze endpoint
│   │   │   │   └── health.py        # /api/health endpoint
│   │   │   └── __init__.py          # Router aggregation
│   │   │
│   │   ├── 📂 core/                 # Core Configuration
│   │   │   └── config.py            # Settings management
│   │   │
│   │   ├── 📂 models/               # Data Models
│   │   │   └── schemas.py           # Pydantic schemas
│   │   │
│   │   ├── 📂 services/             # Business Logic
│   │   │   └── analysis_service.py  # ⭐ ML Model Integration
│   │   │
│   │   └── main.py                  # FastAPI app factory
│   │
│   ├── 📂 uploads/                  # Uploaded images (gitignored)
│   ├── 📂 results/                  # Generated masks (gitignored)
│   ├── requirements.txt             # Python dependencies
│   ├── run.py                       # Server startup script
│   └── .env.example                 # Environment template
│
├── 📄 .env                          # Frontend environment (gitignored)
├── 📄 .env.example                  # Frontend env template
├── 📄 .gitignore                    # Git ignore rules
├── 📄 package.json                  # NPM dependencies
├── 📄 vite.config.js                # Vite configuration
└── 📄 README.md                     # This file
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+ and npm
- **Python** 3.10+
- **Git**

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd CNN_Project

# Install frontend dependencies
npm install

# Setup backend
cd backend
python -m venv venv

# Activate virtual environment
# Windows:
.\venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Install Python dependencies
pip install -r requirements.txt

cd ..
```

### Running the Application

**Terminal 1 - Backend (FastAPI):**
```bash
cd backend
.\venv\Scripts\activate  # Windows
python run.py
```
Backend runs at: http://localhost:9000

**Terminal 2 - Frontend (React):**
```bash
npm run dev
```
Frontend runs at: http://localhost:5173

### Test the Application

1. Open http://localhost:5173
2. Upload a "Before" image
3. Upload an "After" image  
4. Click "Analyze Damage"
5. View the results with segmentation overlay

---

## 🎨 Frontend Documentation

### Tech Stack
- **React 18** - UI framework
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **Lucide React** - Icons

### Key Components

#### `UploadSection.jsx`
Handles before/after image upload with drag-and-drop support.

```jsx
// Props
{
  beforeImage,      // Before image data object
  afterImage,       // After image data object
  setBeforeImage,   // State setter for before
  setAfterImage,    // State setter for after
  onImagesReady,    // Callback when ready to analyze
}
```

#### `ResultsSection.jsx`
Displays analysis results with interactive controls.

```jsx
// Props
{
  beforeImage,      // Before image data
  afterImage,       // After image data
  analysisResult,   // API response object
  onBack,           // Go back to upload
  onReanalyze,      // Re-run analysis
  onDownloadReport, // Export report
}
```

### Custom Hooks

#### `useAnalysis()`
Manages analysis state and API communication.

```javascript
const {
  isLoading,      // boolean - Loading state
  error,          // string | null - Error message
  result,         // object | null - Analysis result
  analyzeImages,  // (before, after) => Promise
  resetAnalysis,  // () => void
  downloadMask,   // () => Promise
  downloadReport, // () => Promise
} = useAnalysis();
```

### API Services

#### Switching between Mock and Real API

In `.env`:
```env
VITE_USE_MOCK_API=true   # Use mock service (no backend needed)
VITE_USE_MOCK_API=false  # Use real FastAPI backend
```

### Styling

The app uses Tailwind CSS with custom utilities defined in `src/index.css`:

- `.glass` - Glassmorphism effect
- `.btn-primary` - Primary button with gradient
- `.upload-zone` - Drag-drop upload area
- `.stat-card` - Statistics card with hover effects
- `.gradient-text` - Gradient text effect

---

## 🐍 Backend Documentation

### Tech Stack
- **FastAPI** - Web framework
- **Pydantic** - Data validation
- **Pillow** - Image processing
- **NumPy** - Numerical operations
- **Uvicorn** - ASGI server

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/` | Welcome message |
| `GET` | `/api/health` | Health check |
| `POST` | `/api/analyze` | Analyze images |
| `GET` | `/api/results/{id}/mask` | Download mask |
| `GET` | `/docs` | Swagger UI |

### Project Modules

#### `app/core/config.py`
Application settings loaded from environment.

```python
class Settings:
    API_TITLE: str
    API_VERSION: str
    CORS_ORIGINS: list[str]
    MAX_FILE_SIZE: int
    ALLOWED_EXTENSIONS: set[str]
    UPLOAD_DIR: Path
    RESULTS_DIR: Path
    MODEL_PATH: str
    USE_GPU: bool
```

#### `app/models/schemas.py`
Pydantic models for request/response validation.

```python
class AnalysisResponse:
    id: str
    damage_percentage: float      # 0-100
    damage_class: DamageClass     # Enum
    confidence: float             # 0-100
    mask_url: str | None
    timestamp: datetime
    processing_time: float
    detailed_stats: DetailedStats
```

#### `app/services/analysis_service.py`
Core analysis logic - **integrate your ML model here**.

```python
class DamageAnalysisService:
    def __init__(self):
        self._load_model()
    
    async def analyze_images(self, before_path, after_path):
        # Main analysis entry point
        pass
    
    def _load_model(self):
        # TODO: Load your ML model here
        pass
    
    async def _run_model_inference(self, before_img, after_img):
        # TODO: Replace with actual inference
        pass
```

---

## 📡 API Reference

### POST `/api/analyze`

Analyze before/after satellite images for damage.

**Request:**
```
Content-Type: multipart/form-data

before_image: File (required) - Pre-disaster image
after_image: File (required) - Post-disaster image
```

**Response:**
```json
{
  "id": "uuid-string",
  "damage_percentage": 45.5,
  "damage_class": "major",
  "confidence": 92.3,
  "mask_url": "/api/results/uuid/mask",
  "timestamp": "2024-01-15T10:30:00Z",
  "processing_time": 2.1,
  "detailed_stats": {
    "intact_area": 54.5,
    "minor_damage_area": 15.2,
    "major_damage_area": 20.3,
    "destroyed_area": 10.0
  }
}
```

**Damage Classes:**
| Class | Percentage Range | Color |
|-------|-----------------|-------|
| `no_damage` | 0-10% | Green |
| `minor` | 11-40% | Yellow |
| `major` | 41-75% | Orange |
| `destroyed` | 76-100% | Red |

### GET `/api/health`

Check API health status.

**Response:**
```json
{
  "status": "healthy",
  "version": "1.0.0",
  "model_loaded": false,
  "uptime": 3600.5
}
```

---

## 🤖 ML Model Integration

### Where to Add Your Model

Edit `backend/app/services/analysis_service.py`:

### Step 1: Load Model

```python
def _load_model(self):
    """Load your trained model"""
    import torch
    
    self.model = torch.load(settings.MODEL_PATH)
    self.model.eval()
    
    if settings.USE_GPU and torch.cuda.is_available():
        self.model = self.model.cuda()
    
    self.model_loaded = True
    print("✅ Model loaded successfully")
```

### Step 2: Preprocess Images

```python
def _preprocess(self, img_array: np.ndarray) -> torch.Tensor:
    """Convert numpy array to model input"""
    # Normalize
    img = img_array.astype(np.float32) / 255.0
    
    # Convert to tensor (B, C, H, W)
    tensor = torch.from_numpy(img).permute(2, 0, 1).unsqueeze(0)
    
    if settings.USE_GPU:
        tensor = tensor.cuda()
    
    return tensor
```

### Step 3: Run Inference

```python
async def _run_model_inference(self, before_img, after_img, analysis_id):
    """Run your model"""
    import torch
    
    # Preprocess
    before_tensor = self._preprocess(before_img)
    after_tensor = self._preprocess(after_img)
    
    # Inference
    with torch.no_grad():
        # Example: Siamese network output
        segmentation_mask = self.model(before_tensor, after_tensor)
    
    # Post-process
    mask_np = segmentation_mask.cpu().numpy()
    damage_percentage = self._calculate_damage(mask_np)
    damage_class = self._get_damage_class(damage_percentage)
    
    # Save mask
    mask_path = self._save_mask(mask_np, analysis_id)
    
    return AnalysisResponse(
        id=analysis_id,
        damage_percentage=damage_percentage,
        damage_class=damage_class,
        confidence=95.0,
        mask_url=f"/api/results/{analysis_id}/mask",
        # ... other fields
    )
```

### Example Model Architectures

The service is designed to work with:
- **Siamese Networks** - For change detection
- **U-Net** - For semantic segmentation
- **ResNet + U-Net** - For feature extraction + segmentation
- **Fully Convolutional Networks (FCN)**

---

## ⚙️ Environment Variables

### Frontend (`.env`)

```env
# API URL - must match backend port
VITE_API_URL=http://localhost:9000

# Toggle mock API for development
VITE_USE_MOCK_API=false
```

### Backend (`backend/.env`)

```env
# Model configuration
MODEL_PATH=models/damage_model.pth
USE_GPU=false
```

---

## 🛠️ Development Guide

### Adding New API Endpoints

1. Create route in `backend/app/api/routes/`:
```python
@router.post("/api/new-endpoint")
async def new_endpoint():
    return {"message": "Hello"}
```

2. Register in `backend/app/api/__init__.py`:
```python
api_router.include_router(new_module.router)
```

3. Add to frontend `src/config/api.config.js`:
```javascript
export const API_ENDPOINTS = {
  NEW_ENDPOINT: '/api/new-endpoint',
};
```

4. Add service method in `damageAnalysis.service.js`

### Adding New Components

1. Create component in `src/components/`
2. Import in parent component
3. Add styles to `src/index.css` if needed

### Testing

```bash
# Frontend
npm run lint

# Backend
cd backend
pytest tests/
```

---

## 🚢 Deployment

### Production Build

**Frontend:**
```bash
npm run build
# Output in dist/
```

**Backend:**
```bash
# Use production server
uvicorn app.main:app --host 0.0.0.0 --port 9000 --workers 4
```

### Docker (Optional)

```dockerfile
# Backend Dockerfile example
FROM python:3.10-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "9000"]
```

---

## 📝 License

MIT License

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

---

## 📧 Contact

For questions or support, please open an issue in the repository.
