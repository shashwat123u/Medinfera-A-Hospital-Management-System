import hmac
import os
from pathlib import Path
from typing import Any

import joblib
from fastapi import FastAPI, Header, HTTPException
from pydantic import BaseModel, ConfigDict, Field

from ml.no_show.train_model import feature_row


MODEL_PATH = Path(__file__).parent / "models" / "no_show_model.joblib"
APP_ENV = os.getenv("APP_ENV", "development").lower()
API_KEY = os.getenv("NO_SHOW_AI_API_KEY", "")

if not MODEL_PATH.is_file():
    raise RuntimeError(
        "No-show model artifact is missing. Run ml/no_show/train_model.py with the Kaggle CSV first."
    )
if APP_ENV == "production" and not API_KEY:
    raise RuntimeError("NO_SHOW_AI_API_KEY is required when APP_ENV=production")

MODEL_BUNDLE: dict[str, Any] = joblib.load(MODEL_PATH)
if not isinstance(MODEL_BUNDLE.get("model_version"), str) or "pipeline" not in MODEL_BUNDLE:
    raise RuntimeError("No-show model artifact has an invalid format")

app = FastAPI(title="MedInfera No-show Prediction Service")


class PredictionRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    leadDays: int = Field(ge=0, le=179)
    appointmentWeekday: int = Field(ge=0, le=6)
    priorAppointments: int = Field(ge=0)
    priorNoShowRate: float = Field(ge=0, le=1)


@app.get("/health")
def health() -> dict[str, Any]:
    return {"success": True, "data": {"status": "ready", "modelVersion": MODEL_BUNDLE["model_version"]}}


@app.post("/v1/no-show/predict")
def predict(
    payload: PredictionRequest,
    x_api_key: str | None = Header(default=None),
) -> dict[str, Any]:
    if API_KEY:
        if not x_api_key or not hmac.compare_digest(x_api_key, API_KEY):
            raise HTTPException(status_code=401, detail="Invalid API key")
    elif APP_ENV != "development":
        raise HTTPException(status_code=503, detail="Prediction service authentication is not configured")

    features = feature_row(
        payload.leadDays,
        payload.appointmentWeekday,
        payload.priorAppointments,
        payload.priorNoShowRate,
    )
    probability = float(MODEL_BUNDLE["pipeline"].predict_proba(features)[0, 1])
    return {
        "success": True,
        "data": {
            "probability": probability,
            "modelVersion": MODEL_BUNDLE["model_version"],
        },
    }
