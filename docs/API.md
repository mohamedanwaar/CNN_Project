# API Documentation

## Base URL

```
Development: http://localhost:9000
Production: https://your-domain.com
```

## Authentication

Currently, the API does not require authentication. For production, consider adding:
- API Key authentication
- JWT tokens
- OAuth2

## Endpoints

---

### Health Check

Check if the API is running and model is loaded.

**Endpoint:** `GET /api/health`

**Response:**

```json
{
  "status": "healthy",
  "version": "1.0.0",
  "model_loaded": true,
  "uptime": 3600.5
}
```

| Field | Type | Description |
|-------|------|-------------|
| `status` | string | API status ("healthy") |
| `version` | string | API version |
| `model_loaded` | boolean | ML model loaded status |
| `uptime` | float | Seconds since start |

---

### Analyze Images

Upload before and after images for damage analysis.

**Endpoint:** `POST /api/analyze`

**Content-Type:** `multipart/form-data`

**Request Body:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `before_image` | File | Yes | Pre-disaster satellite image |
| `after_image` | File | Yes | Post-disaster satellite image |

**Allowed File Types:** `jpg`, `jpeg`, `png`, `tiff`, `tif`

**Max File Size:** 50MB per file

**Example (cURL):**

```bash
curl -X POST http://localhost:9000/api/analyze \
  -F "before_image=@/path/to/before.jpg" \
  -F "after_image=@/path/to/after.jpg"
```

**Example (JavaScript):**

```javascript
const formData = new FormData();
formData.append('before_image', beforeFile);
formData.append('after_image', afterFile);

const response = await fetch('http://localhost:9000/api/analyze', {
  method: 'POST',
  body: formData
});

const result = await response.json();
```

**Example (Python):**

```python
import requests

files = {
    'before_image': ('before.jpg', open('before.jpg', 'rb'), 'image/jpeg'),
    'after_image': ('after.jpg', open('after.jpg', 'rb'), 'image/jpeg'),
}

response = requests.post(
    'http://localhost:9000/api/analyze',
    files=files
)

result = response.json()
print(result)
```

**Response (200 OK):**

```json
{
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "damage_percentage": 45.5,
  "damage_class": "major",
  "confidence": 92.3,
  "mask_url": "/api/results/a1b2c3d4-e5f6-7890-abcd-ef1234567890/mask",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "processing_time": 2.1,
  "detailed_stats": {
    "intact_area": 54.5,
    "minor_damage_area": 15.2,
    "major_damage_area": 20.3,
    "destroyed_area": 10.0
  }
}
```

**Response Fields:**

| Field | Type | Description |
|-------|------|-------------|
| `id` | string | Unique analysis ID (UUID) |
| `damage_percentage` | float | Overall damage % (0-100) |
| `damage_class` | string | Classification category |
| `confidence` | float | Model confidence % (0-100) |
| `mask_url` | string | URL to download mask |
| `timestamp` | string | ISO 8601 timestamp |
| `processing_time` | float | Processing seconds |
| `detailed_stats` | object | Damage breakdown |

**Damage Classes:**

| Class | Percentage Range | Description |
|-------|-----------------|-------------|
| `no_damage` | 0-10% | No significant damage |
| `minor` | 11-40% | Minor structural damage |
| `major` | 41-75% | Major structural damage |
| `destroyed` | 76-100% | Severe destruction |

**Error Responses:**

```json
// 400 Bad Request - Invalid file type
{
  "detail": "Invalid file type. Allowed: jpg, jpeg, png, tiff, tif"
}

// 400 Bad Request - File too large
{
  "detail": "File too large. Maximum size: 50MB"
}

// 500 Internal Server Error
{
  "detail": "Analysis failed: <error message>"
}
```

---

### Get Analysis Result

Retrieve a previous analysis result by ID.

**Endpoint:** `GET /api/results/{analysis_id}`

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `analysis_id` | string | UUID from analysis response |

**Response (200 OK):**

Same as `/api/analyze` response.

**Error (404 Not Found):**

```json
{
  "detail": "Analysis result not found"
}
```

> **Note:** In current implementation, results are not persisted. This endpoint is a placeholder for database integration.

---

### Download Segmentation Mask

Download the generated segmentation mask image.

**Endpoint:** `GET /api/results/{analysis_id}/mask`

**Path Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `analysis_id` | string | UUID from analysis response |

**Response (200 OK):**

Binary PNG image file.

**Headers:**
```
Content-Type: image/png
Content-Disposition: attachment; filename="segmentation_mask_<id>.png"
```

**Error (404 Not Found):**

```json
{
  "detail": "Segmentation mask not found"
}
```

---

### Download Report

Download a PDF analysis report.

**Endpoint:** `GET /api/results/{analysis_id}/report`

**Response (501 Not Implemented):**

```json
{
  "detail": "PDF report generation not yet implemented"
}
```

> **Note:** This is a placeholder for future implementation.

---

## Error Codes

| HTTP Code | Meaning |
|-----------|---------|
| 200 | Success |
| 400 | Bad Request - Invalid input |
| 404 | Not Found - Resource doesn't exist |
| 500 | Internal Server Error |
| 501 | Not Implemented |

## Rate Limiting

Currently no rate limiting. For production, consider:
- Request rate limiting per IP
- File size limits
- Concurrent request limits

## CORS

The API allows requests from:
- `http://localhost:5173`
- `http://localhost:3000`
- `http://127.0.0.1:5173`

For production, update `CORS_ORIGINS` in backend config.

## Swagger Documentation

Interactive API documentation available at:

```
http://localhost:9000/docs
```

Alternative ReDoc format:

```
http://localhost:9000/redoc
```

## Versioning

Current version: `1.0.0`

API versioning is not implemented yet. Consider:
- URL versioning: `/api/v1/analyze`
- Header versioning: `Accept: application/vnd.api.v1+json`

## Webhook Support

Not implemented. For async processing, consider:

1. Return analysis ID immediately
2. Process in background
3. Send webhook when complete

```json
// POST to your webhook URL
{
  "event": "analysis.complete",
  "analysis_id": "uuid",
  "status": "success",
  "result_url": "/api/results/uuid"
}
```
