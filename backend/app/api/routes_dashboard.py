from datetime import datetime, timezone
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.models.journey import Journey
from app.models.contact import TrustedContact
from app.models.safety_report import SafetyReport
from app.models.safety_zone import SafetyZone
from app.schemas.dashboard import DashboardOverviewResponse, QuickStats, RecentAlert
from app.schemas.journey import JourneyResponse
from app.schemas.contact import TrustedContactResponse
from app.schemas.report import SafetyZoneResponse
from app.services.community_service import get_emerging_zones_service

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])


@router.get("", response_model=DashboardOverviewResponse)
def get_dashboard(db: Session = Depends(get_db)):
    user = db.query(User).first()
    user_name = user.name if user else "Sarah Jenkins"

    active_journey = db.query(Journey).filter(
        Journey.status.in_(["IN_PROGRESS", "DEVIATED", "EMERGENCY"])
    ).order_by(Journey.id.desc()).first()

    contacts = db.query(TrustedContact).order_by(TrustedContact.priority.asc()).all()
    reports_count = db.query(SafetyReport).filter(SafetyReport.status == "ACTIVE").count()
    safe_zones = db.query(SafetyZone).filter(SafetyZone.is_safe_haven == True).all()
    all_zones = db.query(SafetyZone).all()
    emerging_zones = get_emerging_zones_service(db)

    safety_score = active_journey.current_safety_score if active_journey else 88
    if safety_score >= 80:
        safety_status = "SAFE"
    elif safety_score >= 60:
        safety_status = "ELEVATED_RISK"
    else:
        safety_status = "CRITICAL"

    recent_alerts = [
        RecentAlert(
            id="alert-1",
            type="EMERGING_RISK",
            title="Emerging Risk Detected in Sector 4",
            message="14 reports (+62% surge) of poor lighting and harassment. AI recommends avoidance after 9 PM.",
            severity="WARNING",
            timestamp="12 mins ago",
            location_name="Sector 4 Industrial Underpass"
        ),
        RecentAlert(
            id="alert-2",
            type="SAFE_HAVEN",
            title="Safe Haven Nearby",
            message="Central City Police Precinct 4 is 350m ahead on Grand Boulevard.",
            severity="INFO",
            timestamp="25 mins ago",
            location_name="Precinct 4"
        )
    ]

    stats = QuickStats(
        overall_safety_score=safety_score,
        active_journeys_count=1 if active_journey else 0,
        trusted_contacts_count=len(contacts),
        nearby_reports_count=reports_count,
        safe_havens_count=len(safe_zones),
        emerging_risk_zones_count=len(emerging_zones)
    )

    return DashboardOverviewResponse(
        user_name=user_name,
        current_safety_score=safety_score,
        safety_status=safety_status,
        stats=stats,
        active_journey=JourneyResponse.model_validate(active_journey) if active_journey else None,
        trusted_contacts=[TrustedContactResponse.model_validate(c) for c in contacts],
        recent_alerts=recent_alerts,
        emerging_zones=emerging_zones,
        nearby_safe_zones=[SafetyZoneResponse.model_validate(z) for z in all_zones]
    )
