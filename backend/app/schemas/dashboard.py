from typing import List, Optional
from pydantic import BaseModel
from app.schemas.journey import JourneyResponse
from app.schemas.contact import TrustedContactResponse
from app.schemas.report import SafetyReportResponse, SafetyZoneResponse
from app.schemas.safety import EmergingZone


class QuickStats(BaseModel):
    overall_safety_score: int
    active_journeys_count: int
    trusted_contacts_count: int
    nearby_reports_count: int
    safe_havens_count: int
    emerging_risk_zones_count: int


class RecentAlert(BaseModel):
    id: str
    type: str  # DEVIATION, EMERGING_RISK, INCIDENT_SURGE, SOS_TRIGGERED
    title: str
    message: str
    severity: str  # INFO, WARNING, CRITICAL
    timestamp: str
    location_name: Optional[str] = None


class DashboardOverviewResponse(BaseModel):
    user_name: str
    current_safety_score: int
    safety_status: str  # SAFE, ELEVATED_RISK, CRITICAL
    stats: QuickStats
    active_journey: Optional[JourneyResponse] = None
    trusted_contacts: List[TrustedContactResponse] = []
    recent_alerts: List[RecentAlert] = []
    emerging_zones: List[EmergingZone] = []
    nearby_safe_zones: List[SafetyZoneResponse] = []
