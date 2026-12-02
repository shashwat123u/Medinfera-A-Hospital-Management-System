import unittest
from datetime import date, datetime, timezone

from ml.no_show.train_model import (
    TrainingRecord,
    build_patient_history,
    feature_matrix,
    lead_time_bucket,
)


class PatientHistoryFeatureTests(unittest.TestCase):
    def test_only_outcomes_known_by_booking_time_are_used(self) -> None:
        records = [
            TrainingRecord(
                patient_id="patient-a",
                scheduled_at=datetime(2026, 1, 1, tzinfo=timezone.utc),
                appointment_day=date(2026, 1, 30),
                label=1,
            ),
            TrainingRecord(
                patient_id="patient-a",
                scheduled_at=datetime(2026, 1, 5, tzinfo=timezone.utc),
                appointment_day=date(2026, 1, 7),
                label=1,
            ),
            TrainingRecord(
                patient_id="patient-a",
                scheduled_at=datetime(2026, 1, 10, tzinfo=timezone.utc),
                appointment_day=date(2026, 1, 12),
                label=0,
            ),
        ]

        build_patient_history(records)

        self.assertEqual(records[0].prior_appointments, 0)
        self.assertEqual(records[1].prior_appointments, 0)
        self.assertEqual(records[2].prior_appointments, 1)
        self.assertEqual(records[2].prior_no_show_rate, 1.0)
        self.assertEqual(feature_matrix(records).shape, (3, 4))

    def test_lead_time_is_bucketed_without_linear_extrapolation(self) -> None:
        self.assertEqual(lead_time_bucket(0), 0)
        self.assertEqual(lead_time_bucket(7), 1)
        self.assertEqual(lead_time_bucket(8), 2)
        self.assertEqual(lead_time_bucket(30), 2)
        self.assertEqual(lead_time_bucket(31), 3)
        self.assertEqual(lead_time_bucket(90), 3)
        self.assertEqual(lead_time_bucket(91), 4)
        self.assertEqual(lead_time_bucket(179), 4)


if __name__ == "__main__":
    unittest.main()
