import numpy as np
import pandas as pd


def generate_synthetic_safety_data(n_samples: int = 1500, random_state: int = 42) -> pd.DataFrame:
    """
    Generates synthetic realistic urban safety data for training the risk estimation model.
    
    Features:
    - hour (0-23)
    - incident_count (0-15)
    - lighting_score (0.0 dark to 1.0 bright)
    - crowd_score (0.0 empty to 1.0 crowded)
    - distance_from_safe_zone (0 to 3000 meters)
    - route_deviation_meters (0 to 1000 meters)
    
    Target:
    - risk_score (0 Safest to 100 Most Dangerous)
    """
    np.random.seed(random_state)

    hours = np.random.randint(0, 24, size=n_samples)
    incident_counts = np.random.poisson(lam=2.5, size=n_samples)
    incident_counts = np.clip(incident_counts, 0, 15)

    lighting_scores = np.random.beta(a=2, b=2, size=n_samples)
    # Night hours typically have lower lighting
    night_mask = (hours >= 21) | (hours <= 5)
    lighting_scores[night_mask] *= np.random.uniform(0.3, 0.7, size=np.sum(night_mask))
    lighting_scores = np.clip(lighting_scores, 0.0, 1.0)

    crowd_scores = np.random.beta(a=2, b=2, size=n_samples)
    crowd_scores[night_mask] *= np.random.uniform(0.2, 0.6, size=np.sum(night_mask))
    crowd_scores = np.clip(crowd_scores, 0.0, 1.0)

    distance_from_safe_zone = np.random.exponential(scale=600, size=n_samples)
    distance_from_safe_zone = np.clip(distance_from_safe_zone, 10, 3000)

    route_deviation_meters = np.random.exponential(scale=50, size=n_samples)
    # 15% of samples have significant deviations
    deviated_indices = np.random.choice(n_samples, size=int(0.15 * n_samples), replace=False)
    route_deviation_meters[deviated_indices] = np.random.uniform(150, 800, size=len(deviated_indices))
    route_deviation_meters = np.clip(route_deviation_meters, 0, 1000)

    # Calculate ground truth risk score (0-100) with realistic non-linear penalties
    # Base risk
    base_risk = 15.0

    # Time penalty (peaking around 1 AM - 4 AM)
    time_penalty = np.where((hours >= 22) | (hours <= 5), 25.0 + 5.0 * np.sin(hours), 5.0)

    # Incident density penalty (up to 30 pts)
    incident_penalty = np.clip(incident_counts * 3.5, 0, 35)

    # Poor lighting penalty (up to 20 pts)
    lighting_penalty = (1.0 - lighting_scores) * 20.0

    # Low crowd / isolation penalty (up to 15 pts)
    isolation_penalty = (1.0 - crowd_scores) * 15.0

    # Distance from police/hospital penalty (up to 15 pts)
    safe_zone_penalty = np.clip(distance_from_safe_zone / 200.0, 0, 15)

    # Route deviation penalty (up to 35 pts)
    deviation_penalty = np.where(route_deviation_meters > 150, np.clip((route_deviation_meters - 150) / 15.0, 10, 35), 0.0)

    # Add Gaussian noise
    noise = np.random.normal(0, 3.0, size=n_samples)

    total_risk = base_risk + time_penalty + incident_penalty + lighting_penalty + isolation_penalty + safe_zone_penalty + deviation_penalty + noise
    total_risk = np.clip(total_risk, 0.0, 100.0)

    df = pd.DataFrame({
        "hour": hours,
        "incident_count": incident_counts,
        "lighting_score": lighting_scores,
        "crowd_score": crowd_scores,
        "distance_from_safe_zone": distance_from_safe_zone,
        "route_deviation_meters": route_deviation_meters,
        "risk_score": total_risk
    })

    return df
