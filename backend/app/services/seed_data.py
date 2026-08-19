from sqlalchemy.orm import Session
from app.models.user import User
from app.models.contact import TrustedContact
from app.models.safety_zone import SafetyZone
from app.models.safety_report import SafetyReport


def seed_database(db: Session):
    # Check if already seeded
    existing_user = db.query(User).first()
    if existing_user:
        return

    print("[DB Seeder] Seeding initial SafeRoute AI demo data...")

    # 1. Create Default User
    demo_user = User(
        name="Sarah Jenkins",
        email="sarah.jenkins@university.edu",
        phone="+1 (555) 234-5678",
        emergency_pin="1234",
        auto_escalation_enabled=True,
        escalation_timeout_seconds=15,
        home_lat=28.6139,
        home_lng=77.2090
    )
    db.add(demo_user)
    db.flush()

    # 2. Create Trusted Contacts (Priority 1, 2, 3)
    contacts = [
        TrustedContact(
            user_id=demo_user.id,
            name="Elena Jenkins (Mother)",
            relationship_type="Mother",
            phone="+1 (555) 987-6543",
            email="elena.jenkins@example.com",
            priority=1,
            is_active=True
        ),
        TrustedContact(
            user_id=demo_user.id,
            name="Marcus Jenkins (Brother)",
            relationship_type="Brother",
            phone="+1 (555) 876-5432",
            email="marcus.j@example.com",
            priority=2,
            is_active=True
        ),
        TrustedContact(
            user_id=demo_user.id,
            name="Maya Lin (Roommate)",
            relationship_type="Friend",
            phone="+1 (555) 765-4321",
            email="maya.lin@university.edu",
            priority=3,
            is_active=True
        ),
    ]
    db.add_all(contacts)

    # 3. Create Safe Havens and Designated Zones
    zones = [
        SafetyZone(
            name="Central City Police Precinct 4",
            zone_type="POLICE_STATION",
            description="24/7 active police desk, CCTV surveillance, emergency call point",
            latitude=28.6185,
            longitude=77.2130,
            radius_meters=250.0,
            safety_rating=98,
            is_safe_haven=True,
            contact_phone="911 / 112",
            open_hours="24/7"
        ),
        SafetyZone(
            name="St. Jude Memorial Hospital 24/7 ER",
            zone_type="HOSPITAL",
            description="24/7 illuminated triage entrance with security guards",
            latitude=28.6250,
            longitude=77.2175,
            radius_meters=300.0,
            safety_rating=96,
            is_safe_haven=True,
            contact_phone="+1 (555) 432-1000",
            open_hours="24/7"
        ),
        SafetyZone(
            name="Metro Central Hub & Transit Plaza",
            zone_type="WELL_LIT_HUB",
            description="Smart illuminated corridor, active transit security, busy commercial plaza",
            latitude=28.6205,
            longitude=77.2150,
            radius_meters=200.0,
            safety_rating=92,
            is_safe_haven=True,
            contact_phone="+1 (555) 345-6789",
            open_hours="05:00 - 01:00"
        ),
        SafetyZone(
            name="Sector 4 Unlit Industrial Underpass",
            zone_type="HIGH_RISK_ZONE",
            description="Multiple reports of broken streetlights and low foot traffic after 9 PM",
            latitude=28.6280,
            longitude=77.2190,
            radius_meters=350.0,
            safety_rating=25,
            is_safe_haven=False,
            contact_phone=None,
            open_hours="Open Access (Caution)"
        ),
        SafetyZone(
            name="Old Canal Pathway Lane",
            zone_type="HIGH_RISK_ZONE",
            description="Isolated pedestrian trail with blind corners and zero street lighting",
            latitude=28.6210,
            longitude=77.2030,
            radius_meters=220.0,
            safety_rating=32,
            is_safe_haven=False,
            contact_phone=None,
            open_hours="Open Access (High Risk)"
        )
    ]
    db.add_all(zones)

    # 4. Create Community Safety Reports
    reports = [
        SafetyReport(
            user_id=demo_user.id,
            category="Poor Lighting",
            title="Broken streetlights along Sector 4 Underpass",
            description="5 consecutive street lamps completely dark between 8th & 9th street. Pitch black walkway.",
            latitude=28.6282,
            longitude=77.2185,
            severity="HIGH",
            severity_score=8,
            is_verified=True,
            upvotes=18,
            status="ACTIVE"
        ),
        SafetyReport(
            user_id=demo_user.id,
            category="Suspicious Activity",
            title="Loitering group near unlit construction site",
            description="Group blocking the footpath and making aggressive remarks towards solo pedestrians.",
            latitude=28.6278,
            longitude=77.2178,
            severity="HIGH",
            severity_score=7,
            is_verified=True,
            upvotes=12,
            status="ACTIVE"
        ),
        SafetyReport(
            user_id=demo_user.id,
            category="Harassment",
            title="Verbal harassment incident reported",
            description="Occurred near the bus shelter around 9:30 PM. User reported to local transit police.",
            latitude=28.6285,
            longitude=77.2195,
            severity="CRITICAL",
            severity_score=9,
            is_verified=True,
            upvotes=24,
            status="ACTIVE"
        ),
        SafetyReport(
            user_id=demo_user.id,
            category="Isolated Area",
            title="Dead-end alleyway with no cellular reception",
            description="Very narrow passageway, blind turns, poor cell connectivity for 150m.",
            latitude=28.6200,
            longitude=77.2025,
            severity="MEDIUM",
            severity_score=6,
            is_verified=False,
            upvotes=7,
            status="ACTIVE"
        ),
        SafetyReport(
            user_id=demo_user.id,
            category="Unsafe Road",
            title="Damaged sidewalk with open utility ditch",
            description="Hazardous for walking at night; no barricade or warning lights.",
            latitude=28.6160,
            longitude=77.2110,
            severity="LOW",
            severity_score=4,
            is_verified=True,
            upvotes=5,
            status="ACTIVE"
        )
    ]
    db.add_all(reports)
    db.commit()
    print("[DB Seeder] Seeded user, contacts, safety zones, and community reports.")
