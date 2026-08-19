import json
from datetime import datetime, timezone
from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session
from app.models.journey import Journey, JourneyLocation
from app.models.user import User
from app.schemas.journey import RouteOption, StartJourneyRequest
from app.ai.deviation import calculate_route_deviation, haversine_meters
from app.ai.model import get_risk_model


def get_demo_routes(
    origin_lat: float = 28.6139,
    origin_lng: float = 77.2090,
    dest_lat: float = 28.6320,
    dest_lng: float = 28.6320
) -> List[RouteOption]:
    """
    Returns 3 realistic routes with coordinate waypoints demonstrating the core differentiator:
    Shortest Route != Safest Route.
    """
    # Route A (Safest & Recommended): Goes via Well-lit Metro Boulevard and Police Station 4
    route_a_coords = [
        [28.6139, 77.2090],  # Home (Origin)
        [28.6155, 77.2105],
        [28.6180, 77.2125],  # Near Police Precinct 4
        [28.6205, 77.2148],  # Near Metro Central Hub
        [28.6240, 77.2170],  # Commercial District (high lighting)
        [28.6275, 77.2195],  # Wide University Ave
        [28.6300, 77.2215],
        [28.6320, 77.2230],  # University Campus (Destination)
    ]

    # Route B (Fastest / Shortest Cut): Cuts through unmonitored market alleys
    route_b_coords = [
        [28.6139, 77.2090],  # Origin
        [28.6165, 77.2085],
        [28.6190, 77.2065],  # Old Market back alley
        [28.6225, 77.2090],  # Narrow residential lane
        [28.6265, 77.2135],
        [28.6295, 77.2180],
        [28.6320, 77.2230],  # Destination
    ]

    # Route C (High Risk / Dangerous): Traverses Sector 4 unlit industrial underpass
    route_c_coords = [
        [28.6139, 77.2090],  # Origin
        [28.6170, 77.2140],
        [28.6220, 77.2185],
        [28.6278, 77.2188],  # High Risk Zone (Underpass with poor lighting)
        [28.6305, 77.2205],
        [28.6320, 77.2230],  # Destination
    ]

    return [
        RouteOption(
            id="route-a-safest",
            name="Route A: Grand Boulevard & Metro Corridor",
            distance_km=4.2,
            estimated_minutes=18,
            safety_score=91,
            risk_level="LOW",
            incident_count=0,
            lighting_score=0.92,
            crowd_score=0.78,
            high_risk_zones_count=0,
            is_recommended=True,
            ai_recommendation_reason="AI Recommended: 3 min longer than Route B, but 34% safer with continuous smart street lighting and proximity to 2 safe havens (Police Precinct & Metro Plaza).",
            path_coordinates=route_a_coords
        ),
        RouteOption(
            id="route-b-fastest",
            name="Route B: Old Market Alley Shortcut",
            distance_km=3.6,
            estimated_minutes=15,
            safety_score=61,
            risk_level="MODERATE",
            incident_count=2,
            lighting_score=0.48,
            crowd_score=0.35,
            high_risk_zones_count=1,
            is_recommended=False,
            ai_recommendation_reason="Fastest route (-3 min), but involves narrow unmonitored market alleys with sporadic lighting and 2 recent isolated reports.",
            path_coordinates=route_b_coords
        ),
        RouteOption(
            id="route-c-highrisk",
            name="Route C: Industrial Underpass By-lane",
            distance_km=3.9,
            estimated_minutes=17,
            safety_score=38,
            risk_level="HIGH",
            incident_count=5,
            lighting_score=0.22,
            crowd_score=0.15,
            high_risk_zones_count=2,
            is_recommended=False,
            ai_recommendation_reason="CAUTION: Crosses Sector 4 Industrial Underpass with active incident surge (+62%), broken streetlights, and zero safe havens within 800m.",
            path_coordinates=route_c_coords
        ),
    ]


def start_new_journey(db: Session, req: StartJourneyRequest) -> Journey:
    # Cancel or complete any existing active journeys for this user
    active_journeys = db.query(Journey).filter(
        Journey.user_id == req.user_id,
        Journey.status.in_(["IN_PROGRESS", "PLANNED", "DEVIATED"])
    ).all()
    for j in active_journeys:
        j.status = "CANCELLED"
        j.completed_at = datetime.now(timezone.utc)

    new_journey = Journey(
        user_id=req.user_id or 1,
        origin_name=req.origin_name,
        origin_lat=req.origin_lat,
        origin_lng=req.origin_lng,
        destination_name=req.destination_name,
        destination_lat=req.destination_lat,
        destination_lng=req.destination_lng,
        status="IN_PROGRESS",
        chosen_route_id=req.chosen_route_id,
        route_name=req.route_name,
        distance_km=req.distance_km,
        estimated_minutes=req.estimated_minutes,
        current_safety_score=req.safety_score,
        risk_level=req.risk_level,
        planned_route_geojson=json.dumps(req.path_coordinates),
        started_at=datetime.now(timezone.utc)
    )
    db.add(new_journey)
    db.commit()
    db.refresh(new_journey)

    # Add initial location
    loc = JourneyLocation(
        journey_id=new_journey.id,
        latitude=req.origin_lat,
        longitude=req.origin_lng,
        speed=0.0,
        heading=0.0,
        safety_score=req.safety_score,
        deviation_meters=0.0,
        is_deviated=0
    )
    db.add(loc)
    db.commit()

    return new_journey


def check_and_update_journey_location(
    db: Session,
    journey_id: int,
    latitude: float,
    longitude: float,
    speed: float = 4.5,
    heading: float = 0.0
) -> Dict[str, Any]:
    journey = db.query(Journey).filter(Journey.id == journey_id).first()
    if not journey:
        return {"error": "Journey not found"}

    route_coords = []
    if journey.planned_route_geojson:
        try:
            route_coords = json.loads(journey.planned_route_geojson)
        except Exception:
            route_coords = []

    deviation_res = calculate_route_deviation(
        current_lat=latitude,
        current_lng=longitude,
        route_coordinates=route_coords,
        threshold_meters=150.0,
        original_safety_score=91
    )

    # Update journey score and status
    journey.current_safety_score = deviation_res["current_safety_score"]
    if deviation_res["is_deviated"]:
        journey.status = "DEVIATED"
        journey.risk_level = "HIGH" if deviation_res["severity"] == "CRITICAL" else "MODERATE"
    else:
        journey.status = "IN_PROGRESS"
        journey.risk_level = "LOW"

    # Record location breadcrumb
    loc = JourneyLocation(
        journey_id=journey.id,
        latitude=latitude,
        longitude=longitude,
        speed=speed,
        heading=heading,
        safety_score=journey.current_safety_score,
        deviation_meters=deviation_res["deviation_meters"],
        is_deviated=1 if deviation_res["is_deviated"] else 0,
        recorded_at=datetime.now(timezone.utc)
    )
    db.add(loc)
    db.commit()

    return {
        "journey_id": journey.id,
        "status": journey.status,
        "current_safety_score": journey.current_safety_score,
        "risk_level": journey.risk_level,
        "deviation": deviation_res
    }
