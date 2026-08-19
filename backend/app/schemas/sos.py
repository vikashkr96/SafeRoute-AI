from typing import List, Optional
from pydantic import BaseModel, Field, ConfigDict
from datetime import datetime


class ContactNotificationStatus(BaseModel):
    contact_id: int
    name: str
    phone: str
    relationship: str
    priority: int
    status: str  # QUEUED, SENT, DELIVERED, ACKNOWLEDGED
    channel: str  # SMS, VOICE, EMAIL


class TriggerSOSRequest(BaseModel):
    user_id: Optional[int] = 1
    journey_id: Optional[int] = None
    trigger_type: str = Field("MANUAL_BUTTON", description="MANUAL_BUTTON, AUTO_DEVIATION_TIMEOUT, VOICE_DISTRESS, INACTIVITY")
    latitude: float
    longitude: float
    safety_score: Optional[int] = 20
    audio_transcript: Optional[str] = None


class CancelSOSRequest(BaseModel):
    incident_id: int
    emergency_pin: Optional[str] = "1234"
    reason: Optional[str] = "False alarm, user verified safe"


class VoiceAnalysisRequest(BaseModel):
    transcript: str
    confidence: Optional[float] = 0.95


class VoiceAnalysisResponse(BaseModel):
    transcript: str
    classification: str  # NORMAL, WARNING, DISTRESS
    confidence: float
    detected_keywords: List[str]
    is_emergency: bool
    ai_rationale: str


class SOSIncidentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    journey_id: Optional[int] = None
    trigger_type: str
    status: str
    latitude: float
    longitude: float
    safety_score_at_trigger: int
    risk_level: str
    audio_transcript: Optional[str] = None
    escalation_level: int
    notifications_sent: List[ContactNotificationStatus]
    created_at: datetime
    updated_at: datetime
