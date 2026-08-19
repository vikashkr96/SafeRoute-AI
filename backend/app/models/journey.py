from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Float, Text
from sqlalchemy.orm import relationship
from app.database import Base


class Journey(Base):
    __tablename__ = "journeys"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    origin_name = Column(String, nullable=False)
    origin_lat = Column(Float, nullable=False)
    origin_lng = Column(Float, nullable=False)
    destination_name = Column(String, nullable=False)
    destination_lat = Column(Float, nullable=False)
    destination_lng = Column(Float, nullable=False)
    status = Column(String, default="IN_PROGRESS")  # PLANNED, IN_PROGRESS, COMPLETED, DEVIATED, EMERGENCY, CANCELLED
    chosen_route_id = Column(String, nullable=False)
    route_name = Column(String, nullable=False)
    distance_km = Column(Float, default=0.0)
    estimated_minutes = Column(Integer, default=0)
    current_safety_score = Column(Integer, default=90)
    risk_level = Column(String, default="LOW")
    planned_route_geojson = Column(Text, nullable=True)  # JSON string of coordinates array
    eta_timestamp = Column(DateTime, nullable=True)
    started_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    completed_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="journeys")
    locations = relationship("JourneyLocation", back_populates="journey", cascade="all, delete-orphan")
    incidents = relationship("SOSIncident", back_populates="journey")


class JourneyLocation(Base):
    __tablename__ = "journey_locations"

    id = Column(Integer, primary_key=True, index=True)
    journey_id = Column(Integer, ForeignKey("journeys.id"), nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    speed = Column(Float, default=0.0)
    heading = Column(Float, default=0.0)
    safety_score = Column(Integer, default=90)
    deviation_meters = Column(Float, default=0.0)
    is_deviated = Column(Integer, default=0)
    recorded_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    journey = relationship("Journey", back_populates="locations")
