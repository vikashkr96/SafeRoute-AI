from typing import Optional
from pydantic import BaseModel, Field, ConfigDict
from datetime import datetime


class CreateSafetyReportRequest(BaseModel):
    user_id: Optional[int] = 1
    category: str = Field(..., description="Harassment, Poor Lighting, Unsafe Road, Suspicious Activity, Accident, Isolated Area")
    title: str = Field(..., description="Short summary of incident")
    description: Optional[str] = None
    latitude: float
    longitude: float
    severity: str = Field("MEDIUM", description="LOW, MEDIUM, HIGH, CRITICAL")


class SafetyReportResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: Optional[int]
    category: str
    title: str
    description: Optional[str]
    latitude: float
    longitude: float
    severity: str
    severity_score: int
    is_verified: bool
    upvotes: int
    status: str
    created_at: datetime


class SafetyZoneResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    zone_type: str
    description: Optional[str]
    latitude: float
    longitude: float
    radius_meters: float
    safety_rating: int
    is_safe_haven: bool
    contact_phone: Optional[str]
    open_hours: str
