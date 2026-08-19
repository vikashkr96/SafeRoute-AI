from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, DateTime, Boolean, Float
from sqlalchemy.orm import relationship
from app.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    phone = Column(String, nullable=True)
    emergency_pin = Column(String, default="1234")
    auto_escalation_enabled = Column(Boolean, default=True)
    escalation_timeout_seconds = Column(Integer, default=15)
    home_lat = Column(Float, default=28.6139)
    home_lng = Column(Float, default=77.2090)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    contacts = relationship("TrustedContact", back_populates="user", cascade="all, delete-orphan")
    journeys = relationship("Journey", back_populates="user", cascade="all, delete-orphan")
    reports = relationship("SafetyReport", back_populates="user")
