# Backend Documentation

## Overview

The backend is built with **FastAPI**, a modern Python web framework for building APIs with automatic OpenAPI documentation.

## Directory Structure

```
backend/
├── app/
│   ├── api/                    # API Layer
│   │   ├── routes/
│   │   │   ├── analysis.py     # Image analysis endpoints
│   │   │   └── health.py       # Health check endpoint
│   │   └── __init__.py         # Router configuration
│   │
│   ├── core/                   # Core Configuration
│   │   └── config.py           # Application settings
│   │
│   ├── models/                 # Data Models
│   │   └── schemas.py          # Pydantic request/response models
│   │
│   ├── services/               # Business Logic
│   │   └── analysis_service.py # ⭐ ML Model integration point
│   │
│   └── main.py                 # FastAPI application factory
│
├── uploads/                    # Temporary uploaded images
├── results/                    # Generated segmentation masks
├── requirements.txt            # Python dependencies
├── run.py                      # Development server script
└── .env.example               # Environment variables template
```

## Setup

### 1. Create Virtual Environment

```bash
cd backend
python -m venv venv

# Activate
# Windows:
.\venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

### 3. Run Development Server

```bash
python run.py
```

Server starts at: http://localhost:9000
API Docs: http://localhost:9000/docs

## Configuration

### `app/core/config.py`

All settings are managed via Pydantic Settings:

```python
class Settings(BaseSettings):
    # API Info
    API_TITLE: str = "Satellite Damage Assessment API"
    API_VERSION: str = "1.0.0"
    
    # CORS - Frontend URLs
    CORS_ORIGINS: list[str] = [
        "http://localhost:5173",
        "http://localhost:3000",
    ]
    
    # File Upload
    MAX_FILE_SIZE: int = 50 * 1024 * 1024  # 50MB
    ALLOWED_EXTENSIONS: set[str] = {"jpg", "jpeg", "png", "tiff", "tif"}
    
    # Directories
    UPLOAD_DIR: Path = BASE_DIR / "uploads"
    RESULTS_DIR: Path = BASE_DIR / "results"
    
    # Model Config
    MODEL_PATH: str = ""
    USE_GPU: bool = False
```

### Environment Variables

Create `backend/.env`:

```env
MODEL_PATH=models/your_model.pth
USE_GPU=true
```

## API Endpoints

### `POST /api/analyze`

Main analysis endpoint. Accepts two images via multipart form.

**File:** `app/api/routes/analysis.py`

```python
@router.post("/analyze")
async def analyze_images(
    before_image: UploadFile = File(...),
    after_image: UploadFile = File(...)
) -> AnalysisResponse:
    # 1. Validate files
    # 2. Save to uploads/
    # 3. Call analysis service
    # 4. Return results
```

### `GET /api/health`

Health check for monitoring.

**File:** `app/api/routes/health.py`

```python
@router.get("/health")
async def health_check() -> HealthResponse:
    return HealthResponse(
        status="healthy",
        version=settings.API_VERSION,
        model_loaded=service.model_loaded,
        uptime=get_uptime()
    )
```

### `GET /api/results/{id}/mask`

Download generated segmentation mask image.

## Data Models

### `app/models/schemas.py`

#### DamageClass Enum

```python
class DamageClass(str, Enum):
    NO_DAMAGE = "no_damage"    # 0-10%
    MINOR = "minor"            # 11-40%
    MAJOR = "major"            # 41-75%
    DESTROYED = "destroyed"    # 76-100%
```

#### AnalysisResponse

```python
class AnalysisResponse(BaseModel):
    id: str
    damage_percentage: float      # 0-100
    damage_class: DamageClass
    confidence: float             # 0-100
    mask_url: Optional[str]
    timestamp: datetime
    processing_time: float
    detailed_stats: DetailedStats
```

#### DetailedStats

```python
class DetailedStats(BaseModel):
    intact_area: float           # % intact
    minor_damage_area: float     # % minor damage
    major_damage_area: float     # % major damage
    destroyed_area: float        # % destroyed
```

## Services

### `app/services/analysis_service.py`

This is the core service where ML model inference happens.

#### Class Structure

```python
class DamageAnalysisService:
    def __init__(self):
        self.model = None
        self.model_loaded = False
        self._load_model()
    
    def _load_model(self):
        """Load ML model from disk"""
        # TODO: Your model loading code
        pass
    
    async def analyze_images(
        self,
        before_path: Path,
        after_path: Path
    ) -> AnalysisResponse:
        """Main entry point for analysis"""
        # 1. Load images
        # 2. Preprocess
        # 3. Run inference
        # 4. Generate mask
        # 5. Calculate stats
        # 6. Return response
    
    async def _run_model_inference(
        self,
        before_img: np.ndarray,
        after_img: np.ndarray,
        analysis_id: str
    ) -> AnalysisResponse:
        """Run ML model - IMPLEMENT THIS"""
        pass
    
    async def _mock_prediction(self, ...):
        """Mock predictions for development"""
        # Currently active when model not loaded
```

#### Image Processing

```python
def _load_image(self, image_path: Path) -> np.ndarray:
    """Load and preprocess image"""
    img = Image.open(image_path)
    
    # Convert to RGB
    if img.mode != 'RGB':
        img = img.convert('RGB')
    
    # Resize to model input size
    img = img.resize((512, 512))
    
    return np.array(img)
```

## Integrating Your ML Model

### Step 1: Add Model File

Place your trained model in `backend/models/`:

```
backend/
├── models/
│   └── damage_model.pth
```

### Step 2: Update Config

In `backend/.env`:

```env
MODEL_PATH=models/damage_model.pth
USE_GPU=true
```

### Step 3: Implement Loading

In `analysis_service.py`:

```python
def _load_model(self):
    import torch
    
    if not settings.MODEL_PATH:
        print("⚠️ No model path configured")
        return
    
    model_path = Path(settings.MODEL_PATH)
    if not model_path.exists():
        print(f"⚠️ Model not found: {model_path}")
        return
    
    # Load your model
    self.model = torch.load(model_path)
    self.model.eval()
    
    if settings.USE_GPU and torch.cuda.is_available():
        self.model = self.model.cuda()
    
    self.model_loaded = True
    print("✅ Model loaded:", model_path)
```

### Step 4: Implement Inference

```python
async def _run_model_inference(
    self,
    before_img: np.ndarray,
    after_img: np.ndarray,
    analysis_id: str
) -> AnalysisResponse:
    import torch
    
    # Preprocess to tensors
    before_tensor = self._to_tensor(before_img)
    after_tensor = self._to_tensor(after_img)
    
    # Run model
    with torch.no_grad():
        output = self.model(before_tensor, after_tensor)
    
    # Post-process
    mask = output.cpu().numpy()
    damage_pct = self._calculate_damage_percentage(mask)
    
    # Save mask image
    mask_path = await self._save_mask(mask, analysis_id)
    
    return AnalysisResponse(
        id=analysis_id,
        damage_percentage=damage_pct,
        damage_class=self._get_damage_class(damage_pct),
        confidence=95.0,
        mask_url=f"/api/results/{analysis_id}/mask",
        timestamp=datetime.utcnow(),
        processing_time=0,  # Set by caller
        detailed_stats=self._calculate_detailed_stats(mask)
    )

def _to_tensor(self, img: np.ndarray):
    """Convert numpy to model input tensor"""
    import torch
    
    # Normalize
    img = img.astype(np.float32) / 255.0
    
    # HWC -> CHW -> BCHW
    tensor = torch.from_numpy(img).permute(2, 0, 1).unsqueeze(0)
    
    if settings.USE_GPU:
        tensor = tensor.cuda()
    
    return tensor
```

## Error Handling

The API uses standard HTTP status codes:

| Code | Meaning |
|------|---------|
| 200 | Success |
| 400 | Bad Request (invalid file type, size) |
| 404 | Not Found (mask, result) |
| 500 | Internal Server Error |
| 501 | Not Implemented |

Errors return:

```json
{
  "detail": "Error message here"
}
```

## Testing

### Manual Testing

Use the Swagger UI at http://localhost:9000/docs

### Curl Examples

```bash
# Health check
curl http://localhost:9000/api/health

# Analyze images
curl -X POST http://localhost:9000/api/analyze \
  -F "before_image=@before.jpg" \
  -F "after_image=@after.jpg"
```

### Python Testing

```python
import requests

# Analyze
files = {
    'before_image': open('before.jpg', 'rb'),
    'after_image': open('after.jpg', 'rb')
}
response = requests.post(
    'http://localhost:9000/api/analyze',
    files=files
)
print(response.json())
```

## Production Deployment

### Using Gunicorn

```bash
pip install gunicorn

gunicorn app.main:app \
  --workers 4 \
  --worker-class uvicorn.workers.UvicornWorker \
  --bind 0.0.0.0:9000
```

### Docker

```dockerfile
FROM python:3.10-slim

WORKDIR /app

# Install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application
COPY . .

# Run
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "9000"]
```

## Adding New Endpoints

1. Create new route file in `app/api/routes/`
2. Define router and endpoints
3. Register in `app/api/__init__.py`

Example:

```python
# app/api/routes/reports.py
from fastapi import APIRouter

router = APIRouter(prefix="/api/reports", tags=["Reports"])

@router.get("/{report_id}")
async def get_report(report_id: str):
    return {"id": report_id}
```

```python
# app/api/__init__.py
from .routes import analysis, health, reports

api_router.include_router(reports.router)
```

## Troubleshooting

### CORS Errors

Add frontend URL to `CORS_ORIGINS` in `app/core/config.py`

### File Upload Fails

Check `MAX_FILE_SIZE` and `ALLOWED_EXTENSIONS` settings

### Model Not Loading

1. Check `MODEL_PATH` in `.env`
2. Verify file exists
3. Check Python dependencies (torch, etc.)
