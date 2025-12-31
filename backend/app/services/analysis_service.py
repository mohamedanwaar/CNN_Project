"""
Damage Analysis Service with Real ML Model Integration
"""
import uuid
import time
from datetime import datetime
from pathlib import Path
from PIL import Image
import numpy as np
from typing import Optional

from ..models.schemas import AnalysisResponse, DamageClass, DetailedStats
from ..core.config import settings

# Import PyTorch and model - required for operation
import torch
from torchvision import transforms
from ..models.deeplab import DeepLabV3Plus, load_model


class DamageAnalysisService:
    """
    Service for analyzing satellite images for damage.
    Uses DeepLabV3+ model for semantic segmentation.
    
    Model outputs 5 classes:
        0: Background (no building)
        1: No Damage
        2: Minor Damage
        3: Major Damage
        4: Destroyed
    """
    
    # ImageNet normalization
    MEAN = [0.485, 0.456, 0.406]
    STD = [0.229, 0.224, 0.225]
    
    # Damage class colors (RGBA) - 5 classes
    DAMAGE_COLORS = {
        0: [128, 128, 128, 100],  # Gray - Background (semi-transparent)
        1: [34, 197, 94, 180],    # Green - No Damage
        2: [234, 179, 8, 180],    # Yellow - Minor
        3: [249, 115, 22, 180],   # Orange - Major
        4: [220, 38, 38, 180],    # Red - Destroyed
    }
    
    # Weights for damage percentage calculation (excluding background)
    DAMAGE_WEIGHTS = {
        0: 0.0,   # Background - not counted
        1: 0.0,   # No Damage
        2: 0.33,  # Minor
        3: 0.67,  # Major
        4: 1.0,   # Destroyed
    }
    
    def __init__(self):
        self.model = None
        self.model_loaded = False
        self.device = 'cpu'
        self.transform = None
        self._load_model()
    
    def _load_model(self):
        """Load the DeepLabV3+ model from checkpoint."""
        # Model path - check multiple locations
        model_paths = [
            settings.BASE_DIR / "models" / "best.pth",
            settings.BASE_DIR.parent / "best.pth",
            Path("models/best.pth"),
        ]
        
        model_path = None
        for path in model_paths:
            if path.exists():
                model_path = path
                break
        
        if model_path is None:
            searched_paths = [str(p) for p in model_paths]
            raise FileNotFoundError(
                f"Model file 'best.pth' not found. Searched locations: {searched_paths}"
            )
        
        # Setup device
        self.device = 'cuda' if torch.cuda.is_available() else 'cpu'
        print(f"🖥️ Using device: {self.device}")
        
        # Load model
        print(f"📦 Loading model from: {model_path}")
        self.model = load_model(str(model_path), self.device)
        self.model = self.model.to(self.device)
        self.model.eval()
        
        # Setup transform
        self.transform = transforms.Compose([
            transforms.ToTensor(),
            transforms.Normalize(mean=self.MEAN, std=self.STD)
        ])
        
        self.model_loaded = True
        print("✅ Model loaded successfully!")
    
    async def analyze_images(
        self,
        before_image_path: Path,
        after_image_path: Path
    ) -> AnalysisResponse:
        """Analyze before/after satellite images for damage."""
        if not self.model_loaded or self.model is None:
            raise RuntimeError("Model is not loaded. Cannot perform analysis.")
        
        start_time = time.time()
        analysis_id = str(uuid.uuid4())
        
        # Load and preprocess images
        before_img = self._load_image(before_image_path)
        after_img = self._load_image(after_image_path)
        
        # Run model inference
        result = await self._run_model_inference(before_img, after_img, analysis_id)
        print("Actual model prediction:")
        print(result)
        
        processing_time = time.time() - start_time
        result.processing_time = round(processing_time, 2)
        print(f"✅ Analysis completed in {processing_time:.2f} seconds")
        print(result)
        return result
    
    def _load_image(self, image_path: Path) -> np.ndarray:
        """Load and preprocess image for model input."""
        img = Image.open(image_path)
        
        if img.mode != 'RGB':
            img = img.convert('RGB')
        
        img = img.resize((512, 512))
        return np.array(img)
    
    async def _run_model_inference(
        self,
        before_img: np.ndarray,
        after_img: np.ndarray,
        analysis_id: str
    ) -> AnalysisResponse:
        """Run actual ML model inference."""
        
        # Prepare tensors
        before_tensor = self.transform(before_img)
        after_tensor = self.transform(after_img)
        
        # Concatenate pre + post -> 6 channels
        input_tensor = torch.cat([before_tensor, after_tensor], dim=0)
        input_tensor = input_tensor.unsqueeze(0).to(self.device)  # Add batch dim
        
        # Run inference
        with torch.no_grad():
            output = self.model(input_tensor)
            pred = output.argmax(dim=1).squeeze().cpu().numpy()
        
        # Calculate damage metrics from prediction
        damage_percentage = self._calculate_damage_percentage(pred)
        damage_class = self._get_damage_class(damage_percentage)
        confidence = self._calculate_confidence(output)
        detailed_stats = self._calculate_detailed_stats_from_mask(pred)
        
        # Save segmentation mask
        mask_path = await self._save_prediction_mask(pred, analysis_id)
        print(f"Mask saved to: {mask_path}")
        
        return AnalysisResponse(
            id=analysis_id,
            damage_percentage=damage_percentage,
            damage_class=damage_class,
            confidence=confidence,
            mask_url=f"/api/results/{analysis_id}/mask" if mask_path else None,
            timestamp=datetime.utcnow(),
            processing_time=0,
            detailed_stats=detailed_stats
        )
    
    def _calculate_damage_percentage(self, pred: np.ndarray) -> float:
        """
        Calculate overall damage percentage from prediction mask.
        
        Classes:
            0: Background (excluded from calculation)
            1: No Damage
            2: Minor Damage
            3: Major Damage
            4: Destroyed
        """
        # Only count building pixels (classes 1-4, excluding background)
        building_mask = pred > 0
        building_pixels = np.sum(building_mask)
        
        if building_pixels == 0:
            return 0.0
        
        # Weighted damage calculation over building pixels only
        weighted_sum = sum(
            self.DAMAGE_WEIGHTS[c] * np.sum(pred == c) 
            for c in range(1, 5)  # Classes 1-4
        )
        
        damage_pct = (weighted_sum / building_pixels) * 100
        return round(damage_pct, 1)
    
    def _get_damage_class(self, percentage: float) -> DamageClass:
        """Classify overall damage based on percentage."""
        if percentage <= 10:
            return DamageClass.NO_DAMAGE
        elif percentage <= 40:
            return DamageClass.MINOR
        elif percentage <= 75:
            return DamageClass.MAJOR
        else:
            return DamageClass.DESTROYED
    
    def _calculate_confidence(self, output: 'torch.Tensor') -> float:
        """Calculate model confidence score."""
        import torch.nn.functional as F
        probs = F.softmax(output, dim=1)
        confidence = probs.max().item() * 100
        return round(min(confidence, 99.9), 1)
    
    def _calculate_detailed_stats_from_mask(self, pred: np.ndarray) -> DetailedStats:
        """
        Calculate per-class damage statistics from prediction mask.
        
        Returns percentages relative to building area (not total image).
        """
        # Only count building pixels (classes 1-4)
        building_mask = pred > 0
        building_pixels = np.sum(building_mask)
        
        if building_pixels == 0:
            return DetailedStats(
                intact_area=0.0,
                minor_damage_area=0.0,
                major_damage_area=0.0,
                destroyed_area=0.0
            )
        
        # Calculate percentages relative to building area
        intact = np.sum(pred == 1) / building_pixels * 100
        minor = np.sum(pred == 2) / building_pixels * 100
        major = np.sum(pred == 3) / building_pixels * 100
        destroyed = np.sum(pred == 4) / building_pixels * 100
        
        return DetailedStats(
            intact_area=round(intact, 1),
            minor_damage_area=round(minor, 1),
            major_damage_area=round(major, 1),
            destroyed_area=round(destroyed, 1)
        )
    
    async def _save_prediction_mask(
        self,
        pred: np.ndarray,
        analysis_id: str
    ) -> Optional[Path]:
        """Save prediction mask as colored PNG."""
        try:
            height, width = pred.shape
            mask_rgba = np.zeros((height, width, 4), dtype=np.uint8)
            
            for class_id, color in self.DAMAGE_COLORS.items():
                mask_rgba[pred == class_id] = color
            
            mask_path = settings.RESULTS_DIR / f"{analysis_id}_mask.png"
            mask_img = Image.fromarray(mask_rgba, 'RGBA')
            mask_img.save(mask_path)
            
            return mask_path
            
        except Exception as e:
            print(f"Failed to save mask: {e}")
            return None
    
    async def get_mask(self, analysis_id: str) -> Optional[Path]:
        """Get the path to a saved segmentation mask."""
        mask_path = settings.RESULTS_DIR / f"{analysis_id}_mask.png"
        if mask_path.exists():
            return mask_path
        return None


# Singleton instance
damage_analysis_service = DamageAnalysisService()
