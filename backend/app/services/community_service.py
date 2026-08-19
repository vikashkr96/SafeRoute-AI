from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session
from app.models.safety_report import SafetyReport
from app.models.safety_zone import SafetyZone
from app.schemas.report import CreateSafetyReportRequest
from app.schemas.safety import HeatmapPoint, EmergingZone
from app.ai.clustering import detect_emerging_risk_zones


def create_report(db: Session, req: CreateSafetyReportRequest) -> SafetyReport:
    # Estimate severity score from severity label
    severity_map = {"LOW": 3, "MEDIUM": 6, "HIGH": 8, "CRITICAL": 10}
    sev_score = severity_map.get(req.severity.upper(), 5)

    report = SafetyReport(
        user_id=req.user_id or 1,
        category=req.category,
        title=req.title,
        description=req.description,
        latitude=req.latitude,
        longitude=req.longitude,
        severity=req.severity.upper(),
        severity_score=sev_score,
        is_verified=False,
        upvotes=1,
        status="ACTIVE"
    )
    db.add(report)
    db.commit()
    db.refresh(report)
    return report


def get_heatmap_points(db: Session, days_filter: int = 30, category_filter: Optional[str] = None) -> List[HeatmapPoint]:
    query = db.query(SafetyReport).filter(SafetyReport.status == "ACTIVE")
    
    if category_filter and category_filter.lower() != "all":
        query = query.filter(SafetyReport.category.ilike(f"%{category_filter}%"))

    reports = query.all()
    points = []
    for r in reports:
        intensity = min(1.0, r.severity_score / 10.0 * 0.9)
        points.append(HeatmapPoint(
            latitude=r.latitude,
            longitude=r.longitude,
            intensity=intensity,
            category=r.category,
            severity=r.severity
        ))
    return points


def get_emerging_zones_service(db: Session) -> List[EmergingZone]:
    reports = db.query(SafetyReport).filter(SafetyReport.status == "ACTIVE").all()
    raw_reports = [
        {
            "id": r.id,
            "category": r.category,
            "latitude": r.latitude,
            "longitude": r.longitude,
            "severity_score": r.severity_score,
            "created_at": str(r.created_at)
        }
        for r in reports
    ]
    clusters = detect_emerging_risk_zones(raw_reports)
    return [EmergingZone(**c) for c in clusters]
