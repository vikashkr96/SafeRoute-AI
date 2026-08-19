from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, DateTime, Float, Text, Boolean
from app.database import Base


class SafetyZone(Base):
    __tablename__ = "safety_zones"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    zone_type = Column(String, nullable=False)  # POLICE_STATION, HOSPITAL, WELL_LIT_HUB, HIGH_RISK_ZONE, DANGER_CLUSTER
    description = Column(Text, nullable=True)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    radius_meters = Column(Float, default=200.0)
    safety_rating = Column(Integer, default=95)  # High for safe zones (90-100), low for risk zones (10-40)
    is_safe_haven = Column(Boolean, default=True)
    contact_phone = Column(String, nullable=True)
    open_hours = Column(String, default="24/7")
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
