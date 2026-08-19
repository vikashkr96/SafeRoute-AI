import math
from typing import List, Tuple, Dict, Any


def haversine_meters(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """
    Calculate the great circle distance between two points on the earth in meters.
    """
    R = 6371000.0  # Earth radius in meters
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    delta_phi = math.radians(lat2 - lat1)
    delta_lambda = math.radians(lon2 - lon1)

    a = (math.sin(delta_phi / 2.0) ** 2 +
         math.cos(phi1) * math.cos(phi2) * math.sin(delta_lambda / 2.0) ** 2)
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))

    return R * c


def point_to_segment_distance(
    plat: float, plon: float,
    alat: float, alon: float,
    blat: float, blon: float
) -> float:
    """
    Calculate the minimum distance in meters from point P to line segment AB.
    """
    # Convert lat/lon degrees to meters approximation around the point
    lat_mid = math.radians((alat + blat) / 2.0)
    m_per_deg_lat = 111132.954 - 559.822 * math.cos(2 * lat_mid) + 1.175 * math.cos(4 * lat_mid)
    m_per_deg_lon = 111412.84 * math.cos(lat_mid) - 93.5 * math.cos(3 * lat_mid)

    px, py = (plon - alon) * m_per_deg_lon, (plat - alat) * m_per_deg_lat
    bx, by = (blon - alon) * m_per_deg_lon, (blat - alat) * m_per_deg_lat

    seg_len_sq = bx * bx + by * by
    if seg_len_sq == 0:
        return math.sqrt(px * px + py * py)

    # Project point onto segment
    t = max(0.0, min(1.0, (px * bx + py * by) / seg_len_sq))
    proj_x = t * bx
    proj_y = t * by

    dx = px - proj_x
    dy = py - proj_y
    return math.sqrt(dx * dx + dy * dy)


def calculate_route_deviation(
    current_lat: float,
    current_lng: float,
    route_coordinates: List[List[float]],
    threshold_meters: float = 150.0,
    original_safety_score: int = 91
) -> Dict[str, Any]:
    """
    Calculates the shortest distance between current position and planned route polyline.
    If deviation > threshold, determines warning level and updated safety score.
    """
    if not route_coordinates or len(route_coordinates) < 2:
        return {
            "is_deviated": False,
            "deviation_meters": 0.0,
            "threshold_meters": threshold_meters,
            "current_safety_score": original_safety_score,
            "original_safety_score": original_safety_score,
            "warning_message": None,
            "severity": "NONE",
            "suggested_action": "Continue on planned path."
        }

    min_distance = float("inf")
    for i in range(len(route_coordinates) - 1):
        p1 = route_coordinates[i]
        p2 = route_coordinates[i + 1]
        dist = point_to_segment_distance(
            current_lat, current_lng,
            p1[0], p1[1],
            p2[0], p2[1]
        )
        if dist < min_distance:
            min_distance = dist

    deviation_meters = round(min_distance, 1)
    is_deviated = deviation_meters > threshold_meters

    if is_deviated:
        # Score drops proportionally with deviation distance
        penalty = min(50, int((deviation_meters - threshold_meters) / 10.0) + 15)
        new_safety_score = max(10, original_safety_score - penalty)

        if deviation_meters > 300:
            severity = "CRITICAL"
            warning_msg = f"Critical Route Deviation: You have moved approximately {int(deviation_meters)}m away from your planned route."
            suggested_action = "Acknowledge safety check or initiate immediate SOS re-routing."
        else:
            severity = "WARNING"
            warning_msg = f"Unusual Route Deviation: You have moved approximately {int(deviation_meters)}m away from your planned route."
            suggested_action = "Please verify your safety or tap 'Recalculate Safe Route'."
    else:
        new_safety_score = original_safety_score
        severity = "NONE"
        warning_msg = None
        suggested_action = "On planned corridor."

    return {
        "is_deviated": is_deviated,
        "deviation_meters": deviation_meters,
        "threshold_meters": threshold_meters,
        "current_safety_score": new_safety_score,
        "original_safety_score": original_safety_score,
        "warning_message": warning_msg,
        "severity": severity,
        "suggested_action": suggested_action
    }
