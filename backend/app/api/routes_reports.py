from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.safety_report import SafetyReport
from app.models.safety_zone import SafetyZone
from app.schemas.report import CreateSafetyReportRequest, SafetyReportResponse, SafetyZoneResponse
from app.services.community_service import create_report

router = APIRouter(prefix="", tags=["Community & Reports"])


@router.post("/api/reports", response_model=SafetyReportResponse)
def submit_safety_report(payload: CreateSafetyReportRequest, db: Session = Depends(get_db)):
    """
    Submits a community safety report with category and geolocation.
    """
    report = create_report(db, payload)
    return report


@router.get("/api/reports", response_model=List[SafetyReportResponse])
def list_safety_reports(
    category: Optional[str] = None,
    limit: int = 50,
    db: Session = Depends(get_db)
):
    query = db.query(SafetyReport).filter(SafetyReport.status == "ACTIVE")
    if category and category.lower() != "all":
        query = query.filter(SafetyReport.category.ilike(f"%{category}%"))
    reports = query.order_by(SafetyReport.created_at.desc()).limit(limit).all()
    return reports


@router.post("/api/reports/{report_id}/upvote")
def upvote_safety_report(report_id: int, db: Session = Depends(get_db)):
    report = db.query(SafetyReport).filter(SafetyReport.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    report.upvotes += 1
    if report.upvotes >= 10:
        report.is_verified = True
    db.commit()
    return {"id": report.id, "upvotes": report.upvotes, "is_verified": report.is_verified}


@router.get("/api/safety-zones", response_model=List[SafetyZoneResponse])
def get_safety_zones(db: Session = Depends(get_db)):
    """
    Lists designated safe havens (police stations, hospitals) and known high-risk zones.
    """
    zones = db.query(SafetyZone).all()
    return zones
