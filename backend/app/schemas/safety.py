from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field


class RiskFactor(BaseModel):
    name: str
    impact: str  # POSITIVE, NEGATIVE, NEUTRAL
    weight: float
    description: str


class RiskScoreRequest(BaseModel):
    latitude: float = Field(..., description="Current latitude")
    longitude: float = Field(..., description="Current longitude")
    hour: Optional[int] = Field(22, ge=0, le=23, description="Hour of the day (0-23)")
    incident_count: Optional[int] = Field(2, ge=0, description="Nearby reported incidents in past 30 days")
    lighting_score: Optional[float] = Field(0.5, ge=0.0, le=1.0, description="Street lighting score 0 (dark) to 1 (bright)")
    crowd_score: Optional[float] = Field(0.5, ge=0.0, le=1.0, description="Foot traffic / crowd density score 0 to 1")
    distance_from_safe_zone: Optional[float] = Field(500.0, ge=0.0, description="Distance to nearest police/hospital in meters")
    route_deviation_meters: Optional[float] = Field(0.0, ge=0.0, description="Distance deviated from planned corridor in meters")


class RiskScoreResponse(BaseModel):
    risk_score: int = Field(..., description="Calculated Risk Score 0 (Safest) to 100 (Most Dangerous)")
    safety_score: int = Field(..., description="Calculated Safety Score (100 - risk_score)")
    risk_level: str = Field(..., description="LOW, MODERATE, HIGH, CRITICAL")
    confidence: float = Field(..., description="Model prediction confidence 0.0-1.0")
    factors: List[RiskFactor] = Field(..., description="Explainable contributing risk factors")
    recommendation: str = Field(..., description="AI safety recommendation")


class EmergingZone(BaseModel):
    id: str
    name: str
    latitude: float
    longitude: float
    radius_meters: float
    report_count: int
    recent_increase_pct: int
    dominant_category: str
    risk_level: str
    recommendation: str
    ai_insight: str


class HeatmapPoint(BaseModel):
    latitude: float
    longitude: float
    intensity: float
    category: str
    severity: str
