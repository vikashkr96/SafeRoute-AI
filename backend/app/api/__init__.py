from app.api.routes_safety import router as safety_router
from app.api.routes_journey import router as journey_router
from app.api.routes_sos import router as sos_router
from app.api.routes_reports import router as reports_router
from app.api.routes_contacts import router as contacts_router
from app.api.routes_dashboard import router as dashboard_router

__all__ = [
    "safety_router",
    "journey_router",
    "sos_router",
    "reports_router",
    "contacts_router",
    "dashboard_router",
]
