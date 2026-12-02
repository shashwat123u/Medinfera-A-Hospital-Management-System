import argparse
import csv
import heapq
import json
from dataclasses import dataclass
from datetime import date, datetime
from pathlib import Path
from typing import Any

import joblib
import numpy as np
from sklearn.compose import ColumnTransformer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import average_precision_score, brier_score_loss
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler


MODEL_VERSION = "kaggle-2016-logistic-v2"
MODEL_DIR = Path(__file__).parent / "models"
MODEL_PATH = MODEL_DIR / "no_show_model.joblib"
METRICS_PATH = MODEL_DIR / "training_metrics.json"


@dataclass
class TrainingRecord:
    patient_id: str
    scheduled_at: datetime
    appointment_day: date
    label: int
    prior_appointments: int = 0
    prior_no_show_rate: float = 0.0

    @property
    def lead_days(self) -> int:
        return (self.appointment_day - self.scheduled_at.date()).days

    @property
    def weekday(self) -> int:
        return self.appointment_day.weekday()


def lead_time_bucket(lead_days: int) -> int:
    if lead_days == 0:
        return 0
    if lead_days <= 7:
        return 1
    if lead_days <= 30:
        return 2
    if lead_days <= 90:
        return 3
    return 4


def feature_row(
    lead_days: int,
    appointment_weekday: int,
    prior_appointments: int,
    prior_no_show_rate: float,
) -> np.ndarray:
    return np.asarray(
        [[
            lead_time_bucket(lead_days),
            appointment_weekday,
            prior_appointments,
            prior_no_show_rate,
        ]],
        dtype=np.float64,
    )


def parse_datetime(value: str) -> datetime:
    return datetime.fromisoformat(value.strip().replace("Z", "+00:00"))


def load_records(csv_path: Path) -> tuple[list[TrainingRecord], int]:
    records: list[TrainingRecord] = []
    excluded_negative_leads = 0
    required_columns = {"PatientId", "ScheduledDay", "AppointmentDay", "No-show"}

    with csv_path.open("r", newline="", encoding="utf-8-sig") as source:
        reader = csv.DictReader(source)
        if not reader.fieldnames or not required_columns.issubset(reader.fieldnames):
            raise ValueError(f"CSV must contain columns: {', '.join(sorted(required_columns))}")

        for line_number, row in enumerate(reader, start=2):
            try:
                scheduled_at = parse_datetime(row["ScheduledDay"])
                appointment_day = parse_datetime(row["AppointmentDay"]).date()
                target_value = row["No-show"].strip()
                if target_value not in {"Yes", "No"}:
                    raise ValueError("No-show must be Yes or No")
                if not row["PatientId"].strip():
                    raise ValueError("PatientId is empty")
            except (AttributeError, KeyError, TypeError, ValueError) as error:
                raise ValueError(f"Invalid appointment data on CSV line {line_number}: {error}") from error

            record = TrainingRecord(
                patient_id=row["PatientId"].strip(),
                scheduled_at=scheduled_at,
                appointment_day=appointment_day,
                label=int(target_value == "Yes"),
            )
            if record.lead_days < 0:
                excluded_negative_leads += 1
                continue
            records.append(record)

    if not records:
        raise ValueError("CSV contains no appointments with valid non-negative booking lead times")

    build_patient_history(records)
    return records, excluded_negative_leads


def build_patient_history(records: list[TrainingRecord]) -> None:
    grouped: dict[str, list[TrainingRecord]] = {}
    for record in records:
        grouped.setdefault(record.patient_id, []).append(record)

    for patient_records in grouped.values():
        pending_outcomes: list[tuple[date, int]] = []
        prior_appointments = 0
        prior_no_shows = 0

        for record in sorted(patient_records, key=lambda item: item.scheduled_at):
            booking_day = record.scheduled_at.date()
            while pending_outcomes and pending_outcomes[0][0] < booking_day:
                _, prior_label = heapq.heappop(pending_outcomes)
                prior_appointments += 1
                prior_no_shows += prior_label

            record.prior_appointments = prior_appointments
            record.prior_no_show_rate = (
                prior_no_shows / prior_appointments if prior_appointments else 0.0
            )
            heapq.heappush(
                pending_outcomes,
                (record.appointment_day, record.label),
            )


def feature_matrix(records: list[TrainingRecord]) -> np.ndarray:
    return np.vstack(
        [
            feature_row(
                record.lead_days,
                record.weekday,
                record.prior_appointments,
                record.prior_no_show_rate,
            )[0]
            for record in records
        ]
    )


def build_model() -> Pipeline:
    preprocessor = ColumnTransformer(
        transformers=[
            ("numeric", StandardScaler(), [2, 3]),
            ("lead_time_bucket", OneHotEncoder(categories=[list(range(5))]), [0]),
            ("weekday", OneHotEncoder(categories=[list(range(7))]), [1]),
        ]
    )
    return Pipeline(
        steps=[
            ("preprocessor", preprocessor),
            ("classifier", LogisticRegression(max_iter=1000)),
        ]
    )


def train(csv_path: Path, model_path: Path, metrics_path: Path) -> dict[str, Any]:
    records, excluded_negative_leads = load_records(csv_path)
    ordered = sorted(records, key=lambda item: item.appointment_day)
    split_date = ordered[int(len(ordered) * 0.8)].appointment_day
    training = [record for record in records if record.appointment_day < split_date]
    evaluation = [record for record in records if record.appointment_day >= split_date]
    if not training or not evaluation:
        raise ValueError("The chronological split did not produce both training and evaluation rows")

    model = build_model()
    model.fit(feature_matrix(training), [record.label for record in training])
    probabilities = model.predict_proba(feature_matrix(evaluation))[:, 1]
    labels = [record.label for record in evaluation]

    metrics = {
        "modelVersion": MODEL_VERSION,
        "trainingRows": len(training),
        "evaluationRows": len(evaluation),
        "excludedNegativeLeadRows": excluded_negative_leads,
        "evaluationNoShowRate": sum(labels) / len(labels),
        "averagePrecision": float(average_precision_score(labels, probabilities)),
        "brierScore": float(brier_score_loss(labels, probabilities)),
        "trainingPeriod": {
            "from": min(record.appointment_day for record in training).isoformat(),
            "to": max(record.appointment_day for record in training).isoformat(),
        },
        "evaluationPeriod": {
            "from": min(record.appointment_day for record in evaluation).isoformat(),
            "to": max(record.appointment_day for record in evaluation).isoformat(),
        },
        "features": [
            "lead_time_bucket (0, 1-7, 8-30, 31-90, 91-179 days)",
            "appointment_weekday",
            "prior_appointments",
            "prior_no_show_rate",
        ],
    }

    model_path.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump({"pipeline": model, "model_version": MODEL_VERSION}, model_path)
    metrics_path.write_text(json.dumps(metrics, indent=2) + "\n", encoding="utf-8")
    return metrics


def main() -> None:
    parser = argparse.ArgumentParser(description="Train the MedInfera no-show baseline model.")
    parser.add_argument("--csv", required=True, type=Path, help="Path to KaggleV2-May-2016.csv")
    parser.add_argument("--model-out", type=Path, default=MODEL_PATH)
    parser.add_argument("--metrics-out", type=Path, default=METRICS_PATH)
    args = parser.parse_args()

    metrics = train(args.csv, args.model_out, args.metrics_out)
    print(json.dumps(metrics, indent=2))


if __name__ == "__main__":
    main()
