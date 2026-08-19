import os
import joblib
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import StandardScaler
from app.ai.synthetic_data import generate_synthetic_safety_data
from app.ai.explainability import generate_risk_explanation

MODEL_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_FILE = os.path.join(MODEL_DIR, "safety_risk_rf.joblib")
SCALER_FILE = os.path.join(MODEL_DIR, "safety_scaler.joblib")

FEATURE_COLS = [
    "hour",
    "incident_count",
    "lighting_score",
    "crowd_score",
    "distance_from_safe_zone",
    "route_deviation_meters"
]


class SafetyRiskModel:
    def __init__(self):
        self.model = None
        self.scaler = None
        self.feature_names = FEATURE_COLS
        self._load_or_train()

    def _load_or_train(self):
        if os.path.exists(MODEL_FILE) and os.path.exists(SCALER_FILE):
            try:
                self.model = joblib.load(MODEL_FILE)
                self.scaler = joblib.load(SCALER_FILE)
                print("[AI Engine] Loaded trained Random Forest Risk Model.")
                return
            except Exception as e:
                print(f"[AI Engine] Error loading model files: {e}. Retraining...")

        self.train_and_save()

    def train_and_save(self):
        print("[AI Engine] Training new Random Forest Risk Model on synthetic safety telemetry...")
        df = generate_synthetic_safety_data(n_samples=2500)
        X = df[FEATURE_COLS].values
        y = df["risk_score"].values

        self.scaler = StandardScaler()
        X_scaled = self.scaler.fit_transform(X)

        self.model = RandomForestRegressor(
            n_estimators=100,
            max_depth=10,
            random_state=42,
            n_jobs=-1
        )
        self.model.fit(X_scaled, y)

        joblib.dump(self.model, MODEL_FILE)
        joblib.dump(self.scaler, SCALER_FILE)
        print(f"[AI Engine] Model trained & saved to {MODEL_FILE}")

    def predict_risk(
        self,
        hour: int = 22,
        incident_count: int = 2,
        lighting_score: float = 0.5,
        crowd_score: float = 0.5,
        distance_from_safe_zone: float = 500.0,
        route_deviation_meters: float = 0.0
    ):
        features = np.array([[
            float(hour),
            float(incident_count),
            float(lighting_score),
            float(crowd_score),
            float(distance_from_safe_zone),
            float(route_deviation_meters)
        ]])

        scaled_features = self.scaler.transform(features)
        
        # Forest prediction
        raw_risk = float(self.model.predict(scaled_features)[0])
        risk_score = int(np.clip(round(raw_risk), 0, 100))
        safety_score = 100 - risk_score

        # Calculate prediction confidence based on tree variance
        predictions_per_tree = [tree.predict(scaled_features)[0] for tree in self.model.estimators_]
        variance = float(np.var(predictions_per_tree))
        # Lower variance means higher model consensus
        confidence = float(np.clip(1.0 - (variance / 150.0), 0.75, 0.98))
        confidence = round(confidence, 2)

        # Risk classification
        if risk_score <= 20:
            risk_level = "LOW"
        elif risk_score <= 40:
            risk_level = "MODERATE"
        elif risk_score <= 65:
            risk_level = "HIGH"
        else:
            risk_level = "CRITICAL"

        # Generate explainability factors
        factors, recommendation = generate_risk_explanation(
            hour=hour,
            incident_count=incident_count,
            lighting_score=lighting_score,
            crowd_score=crowd_score,
            distance_from_safe_zone=distance_from_safe_zone,
            route_deviation_meters=route_deviation_meters,
            risk_score=risk_score
        )

        return {
            "risk_score": risk_score,
            "safety_score": safety_score,
            "risk_level": risk_level,
            "confidence": confidence,
            "factors": factors,
            "recommendation": recommendation
        }


# Global singleton instance
_model_instance = None


def get_risk_model() -> SafetyRiskModel:
    global _model_instance
    if _model_instance is None:
        _model_instance = SafetyRiskModel()
    return _model_instance
