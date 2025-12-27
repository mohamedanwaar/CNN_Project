"""
Analysis API Routes
"""
import uuid
import aiofiles
from pathlib import Path
from fastapi import APIRouter, UploadFile, File, HTTPException, status
from fastapi.responses import FileResponse

from ...models.schemas import AnalysisResponse, ErrorResponse
from ...services.analysis_service import damage_analysis_service
from ...core.config import settings

router = APIRouter(prefix="/api", tags=["Analysis"])


def validate_file(file: UploadFile) -> None:
    """Validate uploaded file"""
    # Check file extension
    if file.filename:
        ext = file.filename.split('.')[-1].lower()
        if ext not in settings.ALLOWED_EXTENSIONS:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid file type. Allowed: {', '.join(settings.ALLOWED_EXTENSIONS)}"
            )
    
    # Check content type
    if file.content_type and not file.content_type.startswith('image/'):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File must be an image"
        )


async def save_upload_file(upload_file: UploadFile, prefix: str) -> Path:
    """Save uploaded file and return path"""
    ext = upload_file.filename.split('.')[-1] if upload_file.filename else 'jpg'
    filename = f"{prefix}_{uuid.uuid4()}.{ext}"
    file_path = settings.UPLOAD_DIR / filename
    
    async with aiofiles.open(file_path, 'wb') as f:
        content = await upload_file.read()
        
        # Check file size
        if len(content) > settings.MAX_FILE_SIZE:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"File too large. Maximum size: {settings.MAX_FILE_SIZE // (1024*1024)}MB"
            )
        
        await f.write(content)
    
    return file_path


@router.post(
    "/analyze",
    response_model=AnalysisResponse,
    responses={
        400: {"model": ErrorResponse, "description": "Invalid input"},
        500: {"model": ErrorResponse, "description": "Processing error"}
    },
    summary="Analyze satellite images for damage",
    description="""
    Upload before and after satellite images to detect and classify structural damage.
    
    The API will:
    1. Compare the two images using AI
    2. Generate a segmentation mask highlighting damaged areas
    3. Calculate damage percentage and classification
    4. Return detailed statistics
    """
)
async def analyze_images(
    before_image: UploadFile = File(..., description="Pre-disaster satellite image"),
    after_image: UploadFile = File(..., description="Post-disaster satellite image")
) -> AnalysisResponse:
    """
    Analyze before/after satellite images for damage detection.
    """
    # Validate files
    validate_file(before_image)
    validate_file(after_image)
    
    try:
        # Save uploaded files
        before_path = await save_upload_file(before_image, "before")
        after_path = await save_upload_file(after_image, "after")
        
        # Run analysis
        result = await damage_analysis_service.analyze_images(before_path, after_path)
        
        # Optionally clean up uploaded files after processing
        # before_path.unlink()
        # after_path.unlink()
        
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Analysis failed: {str(e)}"
        )


@router.get(
    "/results/{analysis_id}",
    response_model=AnalysisResponse,
    responses={
        404: {"model": ErrorResponse, "description": "Analysis not found"}
    },
    summary="Get analysis result by ID"
)
async def get_analysis_result(analysis_id: str):
    """
    Retrieve a previous analysis result by ID.
    Note: In this simple implementation, results are not persisted.
    For production, you'd want to store results in a database.
    """
    # TODO: Implement result storage and retrieval
    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail="Analysis result not found. Results are not persisted in this demo."
    )


@router.get(
    "/results/{analysis_id}/mask",
    response_class=FileResponse,
    responses={
        404: {"model": ErrorResponse, "description": "Mask not found"}
    },
    summary="Download segmentation mask"
)
async def download_mask(analysis_id: str):
    """
    Download the segmentation mask image for an analysis.
    """
    mask_path = await damage_analysis_service.get_mask(analysis_id)
    
    if mask_path is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Segmentation mask not found"
        )
    
    return FileResponse(
        path=mask_path,
        media_type="image/png",
        filename=f"segmentation_mask_{analysis_id}.png"
    )


@router.get(
    "/results/{analysis_id}/report",
    response_class=FileResponse,
    responses={
        404: {"model": ErrorResponse, "description": "Report not found"},
        501: {"model": ErrorResponse, "description": "Not implemented"}
    },
    summary="Download analysis report (PDF)"
)
async def download_report(analysis_id: str):
    """
    Download a PDF report of the analysis.
    TODO: Implement PDF generation
    """
    raise HTTPException(
        status_code=status.HTTP_501_NOT_IMPLEMENTED,
        detail="PDF report generation not yet implemented"
    )
