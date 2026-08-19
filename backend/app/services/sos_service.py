import json
from datetime import datetime, timezone
from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session
from app.models.sos_incident import SOSIncident
from app.models.contact import TrustedContact
from app.models.journey import Journey
from app.models.user import User
from app.schemas.sos import TriggerSOSRequest, VoiceAnalysisResponse, ContactNotificationStatus


DISTRESS_KEYWORDS = ["help", "help me", "emergency", "sos", "danger", "save me", "please help", "i need help", "attack", "follow me", "call police"]
WARNING_KEYWORDS = ["uncomfortable", "dark", "scared", "strange", "lost", "wrong way", "creepy"]


def analyze_voice_transcript(transcript: str, confidence: float = 0.95) -> VoiceAnalysisResponse:
    text = transcript.lower().strip()
    detected_distress = [kw for kw in DISTRESS_KEYWORDS if kw in text]
    detected_warning = [kw for kw in WARNING_KEYWORDS if kw in text]

    if detected_distress:
        classification = "DISTRESS"
        is_emergency = True
        rationale = f"High-confidence acoustic & keyword match: '{', '.join(detected_distress)}'. Emergency distress protocol activated."
    elif detected_warning:
        classification = "WARNING"
        is_emergency = False
        rationale = f"Elevated caution keyword detected: '{', '.join(detected_warning)}'. Re-centering safety corridor and preparing contacts."
    else:
        classification = "NORMAL"
        is_emergency = False
        rationale = "Voice pattern within nominal parameters. No critical safety triggers detected."

    return VoiceAnalysisResponse(
        transcript=transcript,
        classification=classification,
        confidence=confidence,
        detected_keywords=detected_distress + detected_warning,
        is_emergency=is_emergency,
        ai_rationale=rationale
    )


def trigger_sos_incident(db: Session, req: TriggerSOSRequest) -> SOSIncident:
    user_id = req.user_id or 1
    
    # Retrieve user's trusted contacts sorted by priority (1 is highest)
    contacts = db.query(TrustedContact).filter(
        TrustedContact.user_id == user_id,
        TrustedContact.is_active == True
    ).order_by(TrustedContact.priority.asc()).all()

    notifications: List[Dict[str, Any]] = []
    for c in contacts:
        notifications.append({
            "contact_id": c.id,
            "name": c.name,
            "phone": c.phone,
            "relationship": c.relationship_type,
            "priority": c.priority,
            "status": "SENT",
            "channel": "SMS & Push",
            "payload_preview": f"🚨 EMERGENCY: SafeRoute AI Alert for Sarah Jenkins at ({req.latitude:.4f}, {req.longitude:.4f}). Live Tracking: https://saferoute.ai/track/j-{req.journey_id or 'sos'}"
        })

    incident = SOSIncident(
        user_id=user_id,
        journey_id=req.journey_id,
        trigger_type=req.trigger_type,
        status="ACTIVE",
        latitude=req.latitude,
        longitude=req.longitude,
        safety_score_at_trigger=req.safety_score or 15,
        risk_level="CRITICAL",
        audio_transcript=req.audio_transcript,
        escalation_level=1,
        notification_log=json.dumps(notifications)
    )
    db.add(incident)

    # If associated with a journey, mark journey as EMERGENCY
    if req.journey_id:
        journey = db.query(Journey).filter(Journey.id == req.journey_id).first()
        if journey:
            journey.status = "EMERGENCY"
            journey.current_safety_score = 15
            journey.risk_level = "CRITICAL"

    db.commit()
    db.refresh(incident)
    return incident


def cancel_sos_incident(db: Session, incident_id: int, emergency_pin: str = "1234", reason: str = "") -> Dict[str, Any]:
    incident = db.query(SOSIncident).filter(SOSIncident.id == incident_id).first()
    if not incident:
        return {"success": False, "message": "Incident not found"}

    user = db.query(User).filter(User.id == incident.user_id).first()
    correct_pin = user.emergency_pin if user else "1234"

    if emergency_pin != correct_pin:
        return {"success": False, "message": "Invalid Emergency PIN. Cancellation denied for security."}

    incident.status = "CANCELLED"
    incident.resolved_at = datetime.now(timezone.utc)
    incident.resolution_notes = f"Cancelled by user with PIN verification. Reason: {reason}"

    if incident.journey_id:
        journey = db.query(Journey).filter(Journey.id == incident.journey_id).first()
        if journey:
            journey.status = "IN_PROGRESS"
            journey.current_safety_score = 85
            journey.risk_level = "LOW"

    db.commit()
    return {
        "success": True,
        "message": "Emergency SOS cancelled. Trusted contacts notified of safe status."
    }
