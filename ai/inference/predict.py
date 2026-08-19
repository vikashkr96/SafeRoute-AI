import os
import joblib
import numpy as np


def predict(
    hour: int = 22,
    incident_count: int = 2,
    lighting_score: float = 0.5,
    crowd_score: float = 0.5,
    distance_from_safe_zone: float = 500.0,
    route_deviation_meters: float = 0.0
):
    models_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "models")
    model = joblib.load(os.path.join(models_dir, "safety_risk_rf.joblib"))
    scaler = joblib.load(os.path.join(models_dir, "safety_scaler.joblib"))

    X = np.array([[hour, incident_count, lighting_score, crowd_score, distance_from_safe_zone, route_deviation_meters]])
    X_scaled = scaler.transform(X)
    risk_score = int(np.clip(round(float(model.predict(X_scaled)[0])), 0, 100))
    safety_score = 100 - risk_score
    return {
        "risk_score": risk_score,
        "safety_score": safety_score,
        "risk_level": "LOW" if risk_score <= 20 else ("MODERATE" if risk_score <= 40 else ("HIGH" if risk_score <= 65 else "CRITICAL"))
    }


if __name__ == "__main__":
    res = predict(hour=23, incident_count=4, lighting_score=0.2, crowd_score=0.1)
    print("Inference Test Result:", res)
