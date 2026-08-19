import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.database import Base, engine, SessionLocal
from app.services.seed_data import seed_database
from app.ai.deviation import calculate_route_deviation, haversine_meters
from app.ai.model import get_risk_model


@pytest.fixture(scope="session", autouse=True)
def setup_database():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()


def test_health_check():
    with TestClient(app) as client:
        response = client.get("/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "HEALTHY"
        assert data["ai_engine"] == "ACTIVE"


def test_ai_risk_score_api():
    with TestClient(app) as client:
        payload = {
            "latitude": 28.6,
            "longitude": 77.2,
            "hour": 22,
            "incident_count": 4,
            "lighting_score": 0.3,
            "crowd_score": 0.2
        }
        response = client.post("/api/ai/risk-score", json=payload)
        assert response.status_code == 200
        data = response.json()
        assert "risk_score" in data
        assert "safety_score" in data
        assert "risk_level" in data
        assert "confidence" in data
        assert "factors" in data
        assert len(data["factors"]) > 0
        assert data["safety_score"] == 100 - data["risk_score"]


def test_journey_planning_api():
    with TestClient(app) as client:
        payload = {
            "origin_name": "Home",
            "origin_lat": 28.6139,
            "origin_lng": 77.2090,
            "destination_name": "University Campus",
            "destination_lat": 28.6320,
            "destination_lng": 77.2230,
            "travel_mode": "WALKING"
        }
        response = client.post("/api/journey/plan", json=payload)
        assert response.status_code == 200
        routes = response.json()
        assert len(routes) == 3
        safest_route = next(r for r in routes if r["is_recommended"])
        assert safest_route["id"] == "route-a-safest"
        assert safest_route["safety_score"] > 80


def test_route_deviation_math():
    route_coords = [
        [28.6139, 77.2090],
        [28.6180, 77.2125],
        [28.6240, 77.2170],
        [28.6320, 77.2230],
    ]
    # Point directly on the route line
    on_route = calculate_route_deviation(
        current_lat=28.6139,
        current_lng=77.2090,
        route_coordinates=route_coords,
        threshold_meters=150.0,
        original_safety_score=91
    )
    assert not on_route["is_deviated"]
    assert on_route["deviation_meters"] < 10.0

    # Point heavily deviated (approx 500m off)
    deviated = calculate_route_deviation(
        current_lat=28.6139,
        current_lng=77.2180,
        route_coordinates=route_coords,
        threshold_meters=150.0,
        original_safety_score=91
    )
    assert deviated["is_deviated"]
    assert deviated["deviation_meters"] > 150.0
    assert deviated["current_safety_score"] < 91


def test_voice_distress_analysis():
    with TestClient(app) as client:
        payload = {"transcript": "Help me, someone is following me!"}
        response = client.post("/api/sos/voice-analysis", json=payload)
        assert response.status_code == 200
        data = response.json()
        assert data["classification"] == "DISTRESS"
        assert data["is_emergency"] is True


def test_dashboard_overview():
    with TestClient(app) as client:
        response = client.get("/api/dashboard")
        assert response.status_code == 200
        data = response.json()
        assert "user_name" in data
        assert "current_safety_score" in data
        assert "trusted_contacts" in data
        assert len(data["trusted_contacts"]) >= 3
