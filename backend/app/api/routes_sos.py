import json
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.sos_incident import SOSIncident
from app.schemas.sos import (
    TriggerSOSRequest,
    CancelSOSRequest,
    VoiceAnalysisRequest,
    VoiceAnalysisResponse,
    SOSIncidentResponse,
    ContactNotificationStatus
)
from app.services.sos_service import (
    trigger_sos_incident,
    cancel_sos_incident,
    analyze_voice_transcript
)

router = APIRouter(prefix="/api/sos", tags=["SOS & Emergency"])


@router.post("", response_model=SOSIncidentResponse)
def trigger_sos(payload: TriggerSOSRequest, db: Session = Depends(get_db)):
    """
    Triggers emergency SOS: captures live location, notifies trusted contacts in priority order,
    and initiates auto-escalation timeline.
    """
    incident = trigger_sos_incident(db, payload)
    
    # Parse notification log
    notifications = []
    if incident.notification_log:
        try:
            notifications = json.loads(incident.notification_log)
        except Exception:
            notifications = []

    return SOSIncidentResponse(
        id=incident.id,
        user_id=incident.user_id,
        journey_id=incident.journey_id,
        trigger_type=incident.trigger_type,
        status=incident.status,
        latitude=incident.latitude,
        longitude=incident.longitude,
        safety_score_at_trigger=incident.safety_score_at_trigger,
        risk_level=incident.risk_level,
        audio_transcript=incident.audio_transcript,
        escalation_level=incident.escalation_level,
        notifications_sent=notifications,
        created_at=incident.created_at,
        updated_at=incident.updated_at
    )


@router.post("/cancel")
def cancel_sos(payload: CancelSOSRequest, db: Session = Depends(get_db)):
    """
    Cancels an active SOS with safety PIN verification.
    """
    result = cancel_sos_incident(
        db=db,
        incident_id=payload.incident_id,
        emergency_pin=payload.emergency_pin or "1234",
        reason=payload.reason or "False alarm"
    )
    if not result.get("success"):
        raise HTTPException(status_code=400, detail=result.get("message"))
    return result


@router.post("/voice-analysis", response_model=VoiceAnalysisResponse)
def analyze_voice_input(payload: VoiceAnalysisRequest):
    """
    Analyzes spoken text / audio transcript for distress keywords and acoustic anomaly signs.
    """
    return analyze_voice_transcript(payload.transcript, payload.confidence or 0.95)


@router.get("/active", response_model=Optional[SOSIncidentResponse])
def get_active_sos(db: Session = Depends(get_db)):
    incident = db.query(SOSIncident).filter(
        SOSIncident.status == "ACTIVE"
    ).order_by(SOSIncident.id.desc()).first()

    if not incident:
        return None

    notifications = []
    if incident.notification_log:
        try:
            notifications = json.loads(incident.notification_log)
        except Exception:
            notifications = []

    return SOSIncidentResponse(
        id=incident.id,
        user_id=incident.user_id,
        journey_id=incident.journey_id,
        trigger_type=incident.trigger_type,
        status=incident.status,
        latitude=incident.latitude,
        longitude=incident.longitude,
        safety_score_at_trigger=incident.safety_score_at_trigger,
        risk_level=incident.risk_level,
        audio_transcript=incident.audio_transcript,
        escalation_level=incident.escalation_level,
        notifications_sent=notifications,
        created_at=incident.created_at,
        updated_at=incident.updated_at
    )
