# ML Model Integration Guide

This guide explains how to integrate your trained machine learning model into the Satellite Damage Assessment backend.

## Overview

The system is designed for **change detection** - comparing before and after satellite images to identify damaged areas.

**Typical Model Architectures:**
- Siamese Networks (for change detection)
- U-Net (for semantic segmentation)
- FC-Siam-conc / FC-Siam-diff
- Attention-based change detection models

## Integration Steps

### Step 1: Prepare Your Model

Ensure your model is saved in a format that can be loaded:

**PyTorch:**
```python
# During training
torch.save(model.state_dict(), 'models/damage_model.pth')

# Or save entire model
torch.save(model, 'models/damage_model.pth')
```

**TensorFlow/Keras:**
```python
model.save('models/damage_model.h5')
# or
model.save('models/damage_model')  # SavedModel format
```

### Step 2: Place Model File

Create a `models` directory in the backend:

```
backend/
├── models/
│   └── damage_model.pth  # Your trained model
├── app/
└── ...
```

### Step 3: Configure Environment

Create or update `backend/.env`:

```env
MODEL_PATH=models/damage_model.pth
USE_GPU=true
```

### Step 4: Update Requirements

Add your ML framework to `backend/requirements.txt`:

```
# For PyTorch
torch>=2.0.0
torchvision>=0.15.0

# For TensorFlow
tensorflow>=2.10.0

# Common dependencies
opencv-python>=4.8.0
scipy>=1.10.0
```

Install:
```bash
pip install -r requirements.txt
```

### Step 5: Implement Model Loading

Edit `backend/app/services/analysis_service.py`:

```python
def _load_model(self):
    """Load your trained model"""
    import torch
    from pathlib import Path
    
    model_path = Path(settings.MODEL_PATH)
    
    if not model_path.exists():
        print(f"⚠️ Model not found at {model_path}")
        print("Using mock predictions")
        return
    
    try:
        # Option 1: Load state dict (recommended)
        from your_model_module import YourModelClass
        self.model = YourModelClass()
        self.model.load_state_dict(torch.load(model_path))
        
        # Option 2: Load entire model
        # self.model = torch.load(model_path)
        
        self.model.eval()
        
        # Move to GPU if available
        if settings.USE_GPU and torch.cuda.is_available():
            self.model = self.model.cuda()
            print("✅ Model loaded on GPU")
        else:
            print("✅ Model loaded on CPU")
        
        self.model_loaded = True
        
    except Exception as e:
        print(f"❌ Failed to load model: {e}")
        self.model_loaded = False
```

### Step 6: Implement Preprocessing

```python
def _preprocess_image(self, img: np.ndarray) -> torch.Tensor:
    """
    Preprocess image for model input.
    Adjust normalization based on your training.
    """
    import torch
    from torchvision import transforms
    
    # Define transforms (match your training)
    transform = transforms.Compose([
        transforms.ToPILImage(),
        transforms.Resize((512, 512)),
        transforms.ToTensor(),
        transforms.Normalize(
            mean=[0.485, 0.456, 0.406],  # ImageNet stats
            std=[0.229, 0.224, 0.225]
        )
    ])
    
    tensor = transform(img)
    tensor = tensor.unsqueeze(0)  # Add batch dimension
    
    if settings.USE_GPU and torch.cuda.is_available():
        tensor = tensor.cuda()
    
    return tensor
```

### Step 7: Implement Inference

```python
async def _run_model_inference(
    self,
    before_img: np.ndarray,
    after_img: np.ndarray,
    analysis_id: str
) -> AnalysisResponse:
    """Run model inference on image pair"""
    import torch
    
    # Preprocess images
    before_tensor = self._preprocess_image(before_img)
    after_tensor = self._preprocess_image(after_img)
    
    # Run model
    with torch.no_grad():
        # Your model's forward pass
        # Adjust based on your model architecture
        
        # Example 1: Concatenated input
        # combined = torch.cat([before_tensor, after_tensor], dim=1)
        # output = self.model(combined)
        
        # Example 2: Siamese network
        output = self.model(before_tensor, after_tensor)
        
        # Example 3: Separate encoders
        # feat_before = self.model.encoder(before_tensor)
        # feat_after = self.model.encoder(after_tensor)
        # output = self.model.decoder(feat_before, feat_after)
    
    # Post-process output
    mask = self._postprocess_output(output)
    
    # Calculate damage metrics
    damage_percentage = self._calculate_damage_percentage(mask)
    damage_class = self._get_damage_class(damage_percentage)
    detailed_stats = self._calculate_detailed_stats(mask)
    
    # Save mask image
    mask_path = await self._save_segmentation_mask(mask, analysis_id)
    
    return AnalysisResponse(
        id=analysis_id,
        damage_percentage=damage_percentage,
        damage_class=damage_class,
        confidence=self._calculate_confidence(output),
        mask_url=f"/api/results/{analysis_id}/mask" if mask_path else None,
        timestamp=datetime.utcnow(),
        processing_time=0,
        detailed_stats=detailed_stats
    )
```

### Step 8: Implement Post-processing

```python
def _postprocess_output(self, output: torch.Tensor) -> np.ndarray:
    """Convert model output to segmentation mask"""
    import torch.nn.functional as F
    
    # Apply softmax for multi-class
    probs = F.softmax(output, dim=1)
    
    # Get class predictions
    _, predictions = torch.max(probs, dim=1)
    
    # Convert to numpy
    mask = predictions.cpu().numpy().squeeze()
    
    return mask


def _calculate_damage_percentage(self, mask: np.ndarray) -> float:
    """Calculate overall damage percentage from mask"""
    # Assuming class labels:
    # 0 = No damage
    # 1 = Minor damage
    # 2 = Major damage
    # 3 = Destroyed
    
    total_pixels = mask.size
    damaged_pixels = np.sum(mask > 0)
    
    damage_pct = (damaged_pixels / total_pixels) * 100
    return round(damage_pct, 1)


def _calculate_detailed_stats(self, mask: np.ndarray) -> DetailedStats:
    """Calculate per-class damage statistics"""
    total = mask.size
    
    intact = np.sum(mask == 0) / total * 100
    minor = np.sum(mask == 1) / total * 100
    major = np.sum(mask == 2) / total * 100
    destroyed = np.sum(mask == 3) / total * 100
    
    return DetailedStats(
        intact_area=round(intact, 1),
        minor_damage_area=round(minor, 1),
        major_damage_area=round(major, 1),
        destroyed_area=round(destroyed, 1)
    )


def _calculate_confidence(self, output: torch.Tensor) -> float:
    """Calculate model confidence score"""
    import torch.nn.functional as F
    
    probs = F.softmax(output, dim=1)
    confidence = probs.max().item() * 100
    
    return round(confidence, 1)
```

### Step 9: Save Segmentation Mask

```python
async def _save_segmentation_mask(
    self,
    mask: np.ndarray,
    analysis_id: str
) -> Optional[Path]:
    """Save mask as colored image"""
    from PIL import Image
    
    # Color mapping (RGBA)
    color_map = {
        0: [34, 197, 94, 180],    # Green - intact
        1: [234, 179, 8, 180],    # Yellow - minor
        2: [249, 115, 22, 180],   # Orange - major
        3: [220, 38, 38, 180],    # Red - destroyed
    }
    
    # Create RGBA image
    height, width = mask.shape
    colored_mask = np.zeros((height, width, 4), dtype=np.uint8)
    
    for class_id, color in color_map.items():
        colored_mask[mask == class_id] = color
    
    # Save
    mask_path = settings.RESULTS_DIR / f"{analysis_id}_mask.png"
    img = Image.fromarray(colored_mask, 'RGBA')
    img.save(mask_path)
    
    return mask_path
```

## Full Example

Here's a complete `analysis_service.py` with model integration:

```python
"""
Damage Analysis Service with ML Model
"""
import uuid
import time
from datetime import datetime
from pathlib import Path
from typing import Optional
import numpy as np
from PIL import Image

from ..models.schemas import AnalysisResponse, DamageClass, DetailedStats
from ..core.config import settings

# ML imports
try:
    import torch
    import torch.nn.functional as F
    from torchvision import transforms
    TORCH_AVAILABLE = True
except ImportError:
    TORCH_AVAILABLE = False
    print("⚠️ PyTorch not installed. Using mock predictions.")


class DamageAnalysisService:
    def __init__(self):
        self.model = None
        self.model_loaded = False
        self.transform = None
        self._load_model()
    
    def _load_model(self):
        """Load the damage detection model"""
        if not TORCH_AVAILABLE:
            return
        
        model_path = Path(settings.MODEL_PATH)
        if not model_path.exists():
            print(f"⚠️ Model not found: {model_path}")
            return
        
        try:
            # Load model
            self.model = torch.load(model_path, map_location='cpu')
            self.model.eval()
            
            # GPU setup
            if settings.USE_GPU and torch.cuda.is_available():
                self.model = self.model.cuda()
                print("✅ Model loaded on GPU")
            else:
                print("✅ Model loaded on CPU")
            
            # Setup transforms
            self.transform = transforms.Compose([
                transforms.ToPILImage(),
                transforms.Resize((512, 512)),
                transforms.ToTensor(),
                transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])
            ])
            
            self.model_loaded = True
            
        except Exception as e:
            print(f"❌ Model load failed: {e}")
    
    async def analyze_images(
        self,
        before_path: Path,
        after_path: Path
    ) -> AnalysisResponse:
        """Main analysis entry point"""
        start = time.time()
        analysis_id = str(uuid.uuid4())
        
        # Load images
        before = self._load_image(before_path)
        after = self._load_image(after_path)
        
        # Run analysis
        if self.model_loaded:
            result = await self._run_model_inference(before, after, analysis_id)
        else:
            result = await self._mock_prediction(before, after, analysis_id)
        
        result.processing_time = round(time.time() - start, 2)
        return result
    
    def _load_image(self, path: Path) -> np.ndarray:
        """Load image as numpy array"""
        img = Image.open(path).convert('RGB')
        img = img.resize((512, 512))
        return np.array(img)
    
    async def _run_model_inference(
        self,
        before: np.ndarray,
        after: np.ndarray,
        analysis_id: str
    ) -> AnalysisResponse:
        """Run ML model"""
        # Preprocess
        before_t = self.transform(before).unsqueeze(0)
        after_t = self.transform(after).unsqueeze(0)
        
        if settings.USE_GPU and torch.cuda.is_available():
            before_t = before_t.cuda()
            after_t = after_t.cuda()
        
        # Inference
        with torch.no_grad():
            output = self.model(before_t, after_t)
        
        # Postprocess
        probs = F.softmax(output, dim=1)
        mask = probs.argmax(dim=1).cpu().numpy().squeeze()
        confidence = probs.max().item() * 100
        
        # Calculate metrics
        damage_pct = self._calc_damage_pct(mask)
        damage_class = self._get_damage_class(damage_pct)
        stats = self._calc_stats(mask)
        
        # Save mask
        mask_path = await self._save_mask(mask, analysis_id)
        
        return AnalysisResponse(
            id=analysis_id,
            damage_percentage=damage_pct,
            damage_class=damage_class,
            confidence=round(confidence, 1),
            mask_url=f"/api/results/{analysis_id}/mask",
            timestamp=datetime.utcnow(),
            processing_time=0,
            detailed_stats=stats
        )
    
    # ... rest of methods ...


damage_analysis_service = DamageAnalysisService()
```

## Model Output Requirements

Your model should output a tensor with shape:
- `(batch, num_classes, height, width)` for segmentation
- Or `(batch, height, width)` for binary change detection

**Expected Classes:**
- Class 0: No damage / Unchanged
- Class 1: Minor damage
- Class 2: Major damage
- Class 3: Destroyed

## Testing Your Integration

1. Start the backend with your model
2. Check health endpoint for `model_loaded: true`
3. Test with sample images
4. Verify mask output matches expected format

## Troubleshooting

### Model Not Loading

```python
# Add debug output
print(f"Looking for model at: {model_path}")
print(f"File exists: {model_path.exists()}")
print(f"TORCH_AVAILABLE: {TORCH_AVAILABLE}")
```

### CUDA Out of Memory

Reduce batch size or image resolution:
```python
img = img.resize((256, 256))  # Smaller input
```

### Wrong Output Shape

Print and verify:
```python
print(f"Output shape: {output.shape}")
print(f"Expected: (1, num_classes, H, W)")
```

## Performance Optimization

### GPU Optimization

```python
# Use half precision
self.model = self.model.half()
tensor = tensor.half()

# Use inference mode
with torch.inference_mode():
    output = self.model(input)
```

### Batching

For multiple image pairs:
```python
async def analyze_batch(self, image_pairs):
    tensors = [self._preprocess(pair) for pair in image_pairs]
    batch = torch.stack(tensors)
    with torch.no_grad():
        outputs = self.model(batch)
    return outputs
```

### Caching

Cache model in memory (already done via singleton pattern).
