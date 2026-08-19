from typing import List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.database import get_db
from app.schemas.safety import RiskScoreRequest, RiskScoreResponse, EmergingZone, HeatmapPoint
from app.ai.model import get_risk_model
from app.services.community_service import get_heatmap_points, get_emerging_zones_service

router = APIRouter(prefix="", tags=["AI & Safety"])


@router.post("/api/ai/risk-score", response_model=RiskScoreResponse)
def compute_ai_risk_score(payload: RiskScoreRequest):
    """
    Real-time ML Risk Scoring Engine (Random Forest).
    Computes risk score (0-100), risk level, confidence, and explainable contributing factors.
    """
    model = get_risk_model()
    result = model.predict_risk(
        hour=payload.hour or 22,
        incident_count=payload.incident_count or 2,
        lighting_score=payload.lighting_score if payload.lighting_score is not None else 0.5,
        crowd_score=payload.crowd_score if payload.crowd_score is not None else 0.5,
        distance_from_safe_zone=payload.distance_from_safe_zone or 500.0,
        route_deviation_meters=payload.route_deviation_meters or 0.0
    )
    return result


@router.get("/api/safety/emerging-zones", response_model=List[EmergingZone])
def get_emerging_risk_zones(db: Session = Depends(get_db)):
    """
    Discovers emerging risk clusters from recent community report surges.
    """
    return get_emerging_zones_service(db)


@router.get("/api/safety/heatmap", response_model=List[HeatmapPoint])
def get_safety_heatmap(
    days: int = Query(30, description="Filter incidents in past N days"),
    category: Optional[str] = Query("all", description="Filter by report category"),
    db: Session = Depends(get_db)
):
    """
    Returns spatial density and intensity points for the Safety Heatmap explorer.
    """
    return get_heatmap_points(db, days_filter=days, category_filter=category)
