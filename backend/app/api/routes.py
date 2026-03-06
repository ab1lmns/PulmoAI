"""
routes.py — FastAPI роуты с сохранением в БД и историей.
"""

import logging
from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime

from app.core.config import settings
from app.core.database import get_db, Scan, User
from app.core.auth import get_current_user
from app.services.inference import ml_service
from app.services.image_utils import load_image_from_bytes

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api", tags=["diagnosis"])


# ─── Схемы ───────────────────────────────────────────────────────────────────

class DiagnosisResponse(BaseModel):
    id: int
    label: str
    confidence: float
    pneumonia_prob: float
    original_b64: str
    heatmap_b64: str
    overlay_b64: str
    mock_mode: bool
    created_at: datetime

class ScanHistoryItem(BaseModel):
    id: int
    label: str
    confidence: float
    pneumonia_prob: float
    original_b64: str
    heatmap_b64: str
    overlay_b64: str
    created_at: datetime

class StatsResponse(BaseModel):
    total: int
    normal: int
    pneumonia: int
    avg_confidence: float

class HealthResponse(BaseModel):
    status: str
    version: str
    mock_mode: bool


# ─── Эндпоинты ───────────────────────────────────────────────────────────────

@router.get("/health", response_model=HealthResponse)
async def health_check():
    return HealthResponse(
        status="ok",
        version=settings.APP_VERSION,
        mock_mode=settings.MOCK_MODE,
    )


@router.post("/diagnose", response_model=DiagnosisResponse)
async def diagnose(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if file.content_type not in ("image/jpeg", "image/png", "image/jpg"):
        raise HTTPException(status_code=415, detail="Поддерживаются только JPEG и PNG")

    image_bytes = await file.read()
    if len(image_bytes) / (1024 * 1024) > settings.MAX_IMAGE_SIZE_MB:
        raise HTTPException(status_code=413, detail="Файл слишком большой")

    try:
        img = load_image_from_bytes(image_bytes)
    except Exception:
        raise HTTPException(status_code=400, detail="Не удалось прочитать изображение")

    try:
        result = ml_service.predict(img)
    except Exception as e:
        logger.error("Ошибка инференса: %s", e, exc_info=True)
        raise HTTPException(status_code=500, detail=f"Внутренняя ошибка модели: {str(e)}")

    scan = Scan(
        user_id=current_user.id,
        label=result.label,
        confidence=result.confidence,
        pneumonia_prob=result.pneumonia_prob,
        original_b64=result.original_b64,
        heatmap_b64=result.heatmap_b64,
        overlay_b64=result.overlay_b64,
    )
    db.add(scan)
    db.commit()
    db.refresh(scan)

    return DiagnosisResponse(
        id=scan.id,
        label=result.label,
        confidence=result.confidence,
        pneumonia_prob=result.pneumonia_prob,
        original_b64=result.original_b64,
        heatmap_b64=result.heatmap_b64,
        overlay_b64=result.overlay_b64,
        mock_mode=settings.MOCK_MODE,
        created_at=scan.created_at,
    )


@router.get("/scans", response_model=List[ScanHistoryItem])
def get_scans(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    scans = (
        db.query(Scan)
        .filter(Scan.user_id == current_user.id)
        .order_by(Scan.created_at.desc())
        .limit(50)
        .all()
    )
    return scans


@router.get("/scans/{scan_id}", response_model=ScanHistoryItem)
def get_scan(
    scan_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    scan = db.query(Scan).filter(
        Scan.id == scan_id,
        Scan.user_id == current_user.id
    ).first()
    if not scan:
        raise HTTPException(status_code=404, detail="Снимок не найден")
    return scan


@router.delete("/scans/{scan_id}")
def delete_scan(
    scan_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    scan = db.query(Scan).filter(
        Scan.id == scan_id,
        Scan.user_id == current_user.id
    ).first()
    if not scan:
        raise HTTPException(status_code=404, detail="Снимок не найден")
    db.delete(scan)
    db.commit()
    return {"ok": True}


@router.get("/stats", response_model=StatsResponse)
def get_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    scans = db.query(Scan).filter(Scan.user_id == current_user.id).all()
    total = len(scans)
    normal = sum(1 for s in scans if s.label == "NORMAL")
    pneumonia = sum(1 for s in scans if s.label == "PNEUMONIA")
    avg_conf = sum(s.confidence for s in scans) / total if total > 0 else 0

    return StatsResponse(
        total=total,
        normal=normal,
        pneumonia=pneumonia,
        avg_confidence=round(avg_conf, 4),
    )