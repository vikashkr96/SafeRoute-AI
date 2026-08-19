import json
from datetime import datetime, timezone
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.journey import Journey
from app.schemas.journey import (
    PlanJourneyRequest,
    RouteOption,
    StartJourneyRequest,
    UpdateLocationRequest,
    DeviationCheckResponse,
    JourneyResponse
)
from app.services.journey_service import (
    get_demo_routes,
    start_new_journey,
    check_and_update_journey_location
)
from app.ai.deviation import calculate_route_deviation

router = APIRouter(prefix="/api/journey", tags=["Journey"])


@router.post("/plan", response_model=List[RouteOption])
def plan_journey_routes(payload: PlanJourneyRequest):
    """
    Computes alternative routes comparing distance, time, and AI Safety Score.
    Demonstrates that the shortest route is not always the safest route.
    """
    return get_demo_routes(
        origin_lat=payload.origin_lat,
        origin_lng=payload.origin_lng,
        dest_lat=payload.destination_lat,
        dest_lng=payload.destination_lng
    )


@router.post("/start", response_model=JourneyResponse)
def start_journey(payload: StartJourneyRequest, db: Session = Depends(get_db)):
    """
    Starts an active journey with safety monitoring and contact tracking.
    """
    journey = start_new_journey(db, payload)
    return journey


@router.get("/active", response_model=Optional[JourneyResponse])
def get_active_journey(db: Session = Depends(get_db)):
    """
    Gets the current in-progress or deviated journey.
    """
    journey = db.query(Journey).filter(
        Journey.status.in_(["IN_PROGRESS", "DEVIATED", "EMERGENCY"])
    ).order_by(Journey.id.desc()).first()
    return journey


@router.get("/{journey_id}", response_model=JourneyResponse)
def get_journey_by_id(journey_id: int, db: Session = Depends(get_db)):
    journey = db.query(Journey).filter(Journey.id == journey_id).first()
    if not journey:
        raise HTTPException(status_code=404, detail="Journey not found")
    return journey


@router.post("/{journey_id}/location")
def update_location(
    journey_id: int,
    payload: UpdateLocationRequest,
    db: Session = Depends(get_db)
):
    """
    Updates live GPS coordinate during journey and evaluates corridor deviation in real-time.
    """
    result = check_and_update_journey_location(
        db=db,
        journey_id=journey_id,
        latitude=payload.latitude,
        longitude=payload.longitude,
        speed=payload.speed or 4.5,
        heading=payload.heading or 0.0
    )
    if "error" in result:
        raise HTTPException(status_code=404, detail=result["error"])
    return result


@router.post("/{journey_id}/deviation", response_model=DeviationCheckResponse)
def check_route_deviation(
    journey_id: int,
    payload: UpdateLocationRequest,
    db: Session = Depends(get_db)
):
    """
    Checks if a given coordinate deviates from the planned journey corridor.
    """
    journey = db.query(Journey).filter(Journey.id == journey_id).first()
    if not journey:
        raise HTTPException(status_code=404, detail="Journey not found")

    coords = []
    if journey.planned_route_geojson:
        coords = json.loads(journey.planned_route_geojson)

    res = calculate_route_deviation(
        current_lat=payload.latitude,
        current_lng=payload.longitude,
        route_coordinates=coords,
        threshold_meters=150.0,
        original_safety_score=91
    )
    return res


@router.post("/{journey_id}/complete")
def complete_journey(journey_id: int, db: Session = Depends(get_db)):
    journey = db.query(Journey).filter(Journey.id == journey_id).first()
    if not journey:
        raise HTTPException(status_code=404, detail="Journey not found")

    journey.status = "COMPLETED"
    journey.completed_at = datetime.now(timezone.utc)
    db.commit()
    return {"status": "COMPLETED", "message": "Journey completed safely."}
