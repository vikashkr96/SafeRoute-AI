from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Float, Text, Boolean
from sqlalchemy.orm import relationship
from app.database import Base


class SOSIncident(Base):
    __tablename__ = "sos_incidents"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    journey_id = Column(Integer, ForeignKey("journeys.id"), nullable=True)
    trigger_type = Column(String, nullable=False)  # MANUAL_BUTTON, AUTO_DEVIATION_TIMEOUT, VOICE_DISTRESS, INACTIVITY
    status = Column(String, default="ACTIVE")  # ACTIVE, RESOLVED, CANCELLED, ESCALATED
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    safety_score_at_trigger = Column(Integer, default=0)
    risk_level = Column(String, default="CRITICAL")
    audio_transcript = Column(Text, nullable=True)
    escalation_level = Column(Integer, default=1)  # 1 = Contacts Notified, 2 = Live Link Shared, 3 = Emergency Services Logged
    notification_log = Column(Text, nullable=True)  # JSON string of contact notifications sent
    resolved_at = Column(DateTime, nullable=True)
    resolution_notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    journey = relationship("Journey", back_populates="incidents")
