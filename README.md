# SafeRoute AI

> **"Your AI safety guardian before, during, and after the journey."**

SafeRoute AI is an intelligent, proactive personal and community safety platform built for students, solo travelers, night-shift workers, women, the elderly, and anyone navigating unfamiliar urban environments.

Traditional personal safety applications are purely reactive — they sit idle and wait until a user is already in acute distress and physically presses an SOS button. **SafeRoute AI changes the paradigm: detect risk early, continuously monitor journey corridors, dynamically adapt safety recommendations, and automatically escalate when anomalies occur.**

---

## 🏆 Key Differentiation: The Winning Safety Loop

SafeRoute AI operates on a complete closed-loop architecture:

```
PREVENT  ──▶  MONITOR  ──▶  DETECT  ──▶  RESPOND  ──▶  LEARN
(Route AI)     (Live GPS)   (Deviation)   (Auto-SOS)   (Community)
```

1. **Shortest Route $\neq$ Safest Route**: Instead of minimizing travel time through dark, isolated alleyways to save 2-3 minutes, the AI evaluates streetlight luminance, active foot traffic, safe havens, and recent incident clusters to recommend routes that are significantly safer.
2. **Proactive Corridor Anomaly Detection**: If the user diverges $>150\text{m}$ off their safe route corridor or ceases movement, the AI detects the deviation and drops the safety score in real-time.
3. **Automated Escalation Countdown**: The system checks in with a 15-second *"Are you safe?"* challenge. If unacknowledged, it initiates **Emergency SOS** and broadcasts live GPS telemetry to trusted guardians in priority order.
4. **Community Intelligence & Emerging Risk Detection**: Clustering algorithms identify incident surges ($+62\%$ complaints in Sector 4) and dynamically flag new danger zones before they appear on municipal registers.

---

## 🎬 2-Minute Hackathon Demo Script (One-Click Scenarios)

The application includes a built-in **Deterministic 2-Minute Demo Engine** accessible at the bottom of the screen:

| Scene | Action | What Judges See |
| :--- | :--- | :--- |
| **Scene 1** | **Shortest $\neq$ Safest** | Route Planner compares 3 paths: Route A (+3 min longer, 91 Score, AI Recommended) vs Route B (-3 min faster, 61 Score, unlit alleyway). |
| **Scene 2** | **Safe Transit Simulation** | User starts Route A. Real-time GPS movement progresses along the illuminated corridor with a dynamic 91/100 circular gauge. |
| **Scene 3** | **Route Deviation Anomaly** | User diverges off-route into an unmapped dark alleyway. Score drops ($91 \rightarrow 54$), visual warning badge appears. |
| **Scene 4** | **15s Safety Check** | System triggers a 15-second countdown with sound/visual alert: *"Are you safe?"*. |
| **Scene 5** | **Automated Escalation** | Timer expires without response $\rightarrow$ **🚨 Emergency Mode** activates $\rightarrow$ Priority 1 (Mother), Priority 2 (Brother), Priority 3 (Friend) receive simulated emergency SMS with live GPS tracking. |
| **Scene 6** | **Community Pattern AI** | Opens Safety Heatmap highlighting an *"Emerging Risk Zone (+62% surge)"* in Sector 4 with AI recommendation to avoid after 9 PM. |

---

## 🧠 AI & Machine Learning Architecture

### 1. Urban Safety ML Risk Model (`RandomForestRegressor`)
- **Features Analyzed**:
  - `hour`: Time of day (cyclical night vulnerability penalty)
  - `incident_count`: Geospatial incident density in past 30 days
  - `lighting_score`: Municipal smart streetlight luminance proxy ($0.0 - 1.0$)
  - `crowd_score`: Foot traffic and commercial storefront activity proxy ($0.0 - 1.0$)
  - `distance_from_safe_zone`: Proximity to 24/7 Police Precincts & Hospitals (meters)
  - `route_deviation_meters`: Distance off verified safe corridor (meters)
- **Outputs**:
  - `safety_score` ($0 - 100$)
  - `risk_level` (`LOW`, `MODERATE`, `HIGH`, `CRITICAL`)
  - `confidence` ($0.75 - 0.98$)
  - `factors`: Explainable decomposition explaining why the score was given.

### 2. Corridor Deviation Anomaly Algorithm
- Calculates perpendicular cross-track and Haversine distance from the planned polyline corridor:
  $$d_{\text{corridor}} = \min_{i} \text{dist}(\mathbf{p}_{\text{user}}, \overline{\mathbf{w}_i \mathbf{w}_{i+1}})$$
- If $d_{\text{corridor}} > 150\text{m}$, anomaly triggers and safety penalty is applied.

### 3. Spatial-Temporal Cluster Detection
- Density-based clustering identifies spatial hotspots within 450m radii experiencing high complaint velocity.

### 4. Voice Distress Anomaly Detector
- Interfaces with the browser Web Speech API to match acute distress triggers (*"Help me"*, *"Emergency"*, *"SOS"*, *"I need help"*) and classify acoustic signal urgency.

---

## 🛠️ System Tech Stack

- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS, Lucide Icons, Leaflet, CartoDB Dark Matter / Voyager Map Tiles, Recharts, Canvas Confetti
- **Backend**: FastAPI, Python 3.13, SQLAlchemy, SQLite (production ready for PostgreSQL)
- **AI / ML**: Scikit-Learn (`RandomForestRegressor`), NumPy, Pandas, Joblib
- **Testing**: Pytest, FastAPI TestClient

---

## 🚀 Quickstart & Local Setup

### Prerequisites
- **Python 3.10+** (Tested on Python 3.13)
- **Node.js 18+** & **npm**

### Step 1: Start Backend API Server
```bash
cd backend
python -m pip install -r requirements.txt   # Or: pip install fastapi uvicorn sqlalchemy pydantic scikit-learn numpy pandas pytest httpx
python -m uvicorn app.main:app --reload --port 8000
```
*Backend runs on `http://127.0.0.1:8000` (Interactive Swagger Docs: `http://127.0.0.1:8000/docs`)*

### Step 2: Start Frontend Application
In a separate terminal:
```bash
cd frontend
npm install
npm run dev
```
*Frontend runs on `http://localhost:5173`*

### Step 3: Run Backend Tests
```bash
cd backend
python -m pytest tests
```

---

## 🛡️ Responsible & Ethical AI Notice
- SafeRoute AI provides statistical risk estimation based on urban telemetry and historical community signals.
- It does not replace physical situational awareness or local emergency dispatch services (911 / 112).
- Geolocation telemetry is encrypted and only dispatched to user-authorized guardians upon active escalation.

---

## 👥 License & Hackathon Submission
Built for **SafetyNet Hackathon 2026**.
All rights reserved. SafeRoute AI team.
