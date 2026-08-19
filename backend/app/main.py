from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import engine, Base, SessionLocal
from app.services.seed_data import seed_database
from app.ai.model import get_risk_model
from app.api import (
    safety_router,
    journey_router,
    sos_router,
    reports_router,
    contacts_router,
    dashboard_router,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize DB Schema
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_database(db)
    finally:
        db.close()

    # Pre-warm & load ML Risk Engine
    get_risk_model()
    print("[SafeRoute AI Backend] Core AI Engines and Database initialized successfully.")
    yield


app = FastAPI(
    title="SafeRoute AI API",
    description="Intelligent AI-powered personal and community safety companion platform",
    version="1.0.0",
    lifespan=lifespan
)

# Enable CORS for frontend development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register All Sub-Routers
app.include_router(safety_router)
app.include_router(journey_router)
app.include_router(sos_router)
app.include_router(reports_router)
app.include_router(contacts_router)
app.include_router(dashboard_router)


@app.get("/")
def root():
    return {
        "name": "SafeRoute AI API",
        "version": "1.0.0",
        "tagline": "Your AI safety guardian before, during, and after the journey.",
        "status": "ONLINE"
    }


@app.get("/health")
def health_check():
    return {"status": "HEALTHY", "ai_engine": "ACTIVE", "database": "CONNECTED"}
