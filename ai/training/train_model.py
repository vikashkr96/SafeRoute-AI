import os
import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import StandardScaler

FEATURE_COLS = [
    "hour",
    "incident_count",
    "lighting_score",
    "crowd_score",
    "distance_from_safe_zone",
    "route_deviation_meters"
]


def generate_training_data(n_samples: int = 3000, seed: int = 42) -> pd.DataFrame:
    np.random.seed(seed)
    hours = np.random.randint(0, 24, size=n_samples)
    incident_counts = np.clip(np.random.poisson(lam=2.5, size=n_samples), 0, 15)

    lighting_scores = np.random.beta(a=2, b=2, size=n_samples)
    night_mask = (hours >= 21) | (hours <= 5)
    lighting_scores[night_mask] *= np.random.uniform(0.3, 0.7, size=np.sum(night_mask))
    lighting_scores = np.clip(lighting_scores, 0.0, 1.0)

    crowd_scores = np.random.beta(a=2, b=2, size=n_samples)
    crowd_scores[night_mask] *= np.random.uniform(0.2, 0.6, size=np.sum(night_mask))
    crowd_scores = np.clip(crowd_scores, 0.0, 1.0)

    distance_from_safe_zone = np.clip(np.random.exponential(scale=600, size=n_samples), 10, 3000)
    route_deviation_meters = np.clip(np.random.exponential(scale=50, size=n_samples), 0, 1000)

    deviated_indices = np.random.choice(n_samples, size=int(0.15 * n_samples), replace=False)
    route_deviation_meters[deviated_indices] = np.random.uniform(150, 800, size=len(deviated_indices))

    base_risk = 15.0
    time_penalty = np.where((hours >= 22) | (hours <= 5), 25.0 + 5.0 * np.sin(hours), 5.0)
    incident_penalty = np.clip(incident_counts * 3.5, 0, 35)
    lighting_penalty = (1.0 - lighting_scores) * 20.0
    isolation_penalty = (1.0 - crowd_scores) * 15.0
    safe_zone_penalty = np.clip(distance_from_safe_zone / 200.0, 0, 15)
    deviation_penalty = np.where(route_deviation_meters > 150, np.clip((route_deviation_meters - 150) / 15.0, 10, 35), 0.0)
    noise = np.random.normal(0, 3.0, size=n_samples)

    total_risk = np.clip(base_risk + time_penalty + incident_penalty + lighting_penalty + isolation_penalty + safe_zone_penalty + deviation_penalty + noise, 0.0, 100.0)

    return pd.DataFrame({
        "hour": hours,
        "incident_count": incident_counts,
        "lighting_score": lighting_scores,
        "crowd_score": crowd_scores,
        "distance_from_safe_zone": distance_from_safe_zone,
        "route_deviation_meters": route_deviation_meters,
        "risk_score": total_risk
    })


def train():
    current_dir = os.path.dirname(os.path.abspath(__file__))
    data_dir = os.path.join(current_dir, "..", "data")
    models_dir = os.path.join(current_dir, "..", "models")
    os.makedirs(data_dir, exist_ok=True)
    os.makedirs(models_dir, exist_ok=True)

    df = generate_training_data()
    csv_path = os.path.join(data_dir, "urban_safety_dataset.csv")
    df.to_csv(csv_path, index=False)
    print(f"Generated synthetic training dataset: {csv_path}")

    X = df[FEATURE_COLS].values
    y = df["risk_score"].values

    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)

    model = RandomForestRegressor(n_estimators=100, max_depth=10, random_state=42, n_jobs=-1)
    model.fit(X_scaled, y)

    joblib.dump(model, os.path.join(models_dir, "safety_risk_rf.joblib"))
    joblib.dump(scaler, os.path.join(models_dir, "safety_scaler.joblib"))
    print("Successfully trained and saved model & scaler to /ai/models/")


if __name__ == "__main__":
    train()
