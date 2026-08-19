from typing import List, Optional, Any, Dict
from pydantic import BaseModel, Field, ConfigDict
from datetime import datetime


class Waypoint(BaseModel):
    lat: float
    lng: float
    name: Optional[str] = None


class RouteOption(BaseModel):
    id: str
    name: str
    distance_km: float
    estimated_minutes: int
    safety_score: int
    risk_level: str  # LOW, MODERATE, HIGH, CRITICAL
    incident_count: int
    lighting_score: float
    crowd_score: float
    high_risk_zones_count: int
    is_recommended: bool
    ai_recommendation_reason: str
    path_coordinates: List[List[float]]  # [[lat, lng], ...]


class PlanJourneyRequest(BaseModel):
    origin_name: str
    origin_lat: float
    origin_lng: float
    destination_name: str
    destination_lat: float
    destination_lng: float
    travel_mode: Optional[str] = "WALKING"  # WALKING, TRANSIT, DRIVING


class StartJourneyRequest(BaseModel):
    user_id: Optional[int] = 1
    origin_name: str
    origin_lat: float
    origin_lng: float
    destination_name: str
    destination_lat: float
    destination_lng: float
    chosen_route_id: str
    route_name: str
    distance_km: float
    estimated_minutes: int
    safety_score: int
    risk_level: str
    path_coordinates: List[List[float]]
    notify_contact_ids: Optional[List[int]] = []


class UpdateLocationRequest(BaseModel):
    latitude: float
    longitude: float
    speed: Optional[float] = 4.5
    heading: Optional[float] = 0.0
    recorded_at: Optional[datetime] = None


class DeviationCheckResponse(BaseModel):
    is_deviated: bool
    deviation_meters: float
    threshold_meters: float = 150.0
    current_safety_score: int
    original_safety_score: int
    warning_message: Optional[str] = None
    severity: str  # NONE, WARNING, CRITICAL
    suggested_action: str


class JourneyResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    origin_name: str
    origin_lat: float
    origin_lng: float
    destination_name: str
    destination_lat: float
    destination_lng: float
    status: str
    chosen_route_id: str
    route_name: str
    distance_km: float
    estimated_minutes: int
    current_safety_score: int
    risk_level: str
    planned_route_geojson: Optional[str] = None
    started_at: datetime
    completed_at: Optional[datetime] = None
    created_at: datetime
