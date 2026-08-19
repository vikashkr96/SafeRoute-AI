from typing import List, Tuple, Dict, Any


def generate_risk_explanation(
    hour: int,
    incident_count: int,
    lighting_score: float,
    crowd_score: float,
    distance_from_safe_zone: float,
    route_deviation_meters: float,
    risk_score: int
) -> Tuple[List[Dict[str, Any]], str]:
    factors = []

    # 1. Time Factor
    if 22 <= hour or hour <= 5:
        factors.append({
            "name": "Late Night Vulnerability Window",
            "impact": "NEGATIVE",
            "weight": 0.28,
            "description": f"Traveling at {hour:02d}:00 incurs elevated risk due to reduced urban visibility and lower emergency response density."
        })
    elif 6 <= hour <= 19:
        factors.append({
            "name": "Daylight Safety Bonus",
            "impact": "POSITIVE",
            "weight": 0.15,
            "description": "Daylight hours significantly lower risk exposure."
        })
    else:
        factors.append({
            "name": "Evening Twilight Period",
            "impact": "NEUTRAL",
            "weight": 0.10,
            "description": "Standard transit conditions with moderate foot traffic."
        })

    # 2. Lighting Score
    if lighting_score < 0.4:
        factors.append({
            "name": "Inadequate Street Lighting",
            "impact": "NEGATIVE",
            "weight": 0.25,
            "description": f"Area lighting index is low ({int(lighting_score * 100)}%). Limited visibility on pathway."
        })
    elif lighting_score > 0.7:
        factors.append({
            "name": "High-Luminance Corridor",
            "impact": "POSITIVE",
            "weight": 0.20,
            "description": f"Pathway is well-lit with active municipal smart lighting ({int(lighting_score * 100)}%)."
        })

    # 3. Incident Density
    if incident_count >= 3:
        factors.append({
            "name": "Recent Incident Cluster",
            "impact": "NEGATIVE",
            "weight": 0.35,
            "description": f"{incident_count} safety incidents or community alerts reported within 500m in the last 30 days."
        })
    elif incident_count == 0:
        factors.append({
            "name": "Zero Incident History",
            "impact": "POSITIVE",
            "weight": 0.20,
            "description": "No safety incidents reported along this segment."
        })
    else:
        factors.append({
            "name": "Isolated Historical Reports",
            "impact": "NEUTRAL",
            "weight": 0.10,
            "description": f"{incident_count} minor report on record."
        })

    # 4. Crowd / Foot Traffic
    if crowd_score < 0.3:
        factors.append({
            "name": "Isolated Sector / Low Foot Traffic",
            "impact": "NEGATIVE",
            "weight": 0.20,
            "description": "Low pedestrian activity increases vulnerability index."
        })
    elif crowd_score > 0.6:
        factors.append({
            "name": "Active Pedestrian Density",
            "impact": "POSITIVE",
            "weight": 0.18,
            "description": "Active bystanders and open storefronts provide natural surveillance."
        })

    # 5. Route Deviation
    if route_deviation_meters > 150:
        factors.append({
            "name": "Off-Corridor Path Deviation",
            "impact": "NEGATIVE",
            "weight": 0.40,
            "description": f"Current location is {int(route_deviation_meters)}m away from verified safe corridor."
        })

    # 6. Proximity to Safe Havens
    if distance_from_safe_zone <= 300:
        factors.append({
            "name": "Safe Haven Proximity",
            "impact": "POSITIVE",
            "weight": 0.22,
            "description": f"Within {int(distance_from_safe_zone)}m of 24/7 verified safe haven (Police / Medical)."
        })

    # Overall recommendation text
    if risk_score <= 20:
        recommendation = "Optimal route. Safe corridor conditions with high lighting and verified infrastructure."
    elif risk_score <= 40:
        recommendation = "Acceptable route. Keep phone accessible and maintain awareness of surroundings."
    elif risk_score <= 65:
        recommendation = "Elevated risk detected. AI suggests switching to the well-lit main avenue route."
    else:
        recommendation = "High risk area. Automatic escalation active. Re-routing or companion escort recommended."

    return factors, recommendation
