# No-show prediction prototype

This service trains a logistic-regression baseline on the public
`KaggleV2-May-2016.csv` dataset and exposes predictions to the backend. The
model uses only a booking lead-time bucket, appointment weekday, and prior resolved
appointment history so its training and live inference features match. It does
not use patient names, IDs, demographics, diagnoses, or reminder status.

Lead-time buckets are same day, 1-7, 8-30, 31-90, and 91-179 days to avoid
extrapolating a linear risk increase across rare long waits. The public dataset is not MedInfera hospital data. This prototype is not
validated for clinical or operational decisions; use estimates only to help
staff consider follow-up, never to deny or automatically change appointments.

## Train the model

Run these commands from the backend project directory:

```powershell
py -3.10 -m pip install -r ml\no_show\requirements.txt
py -3.10 ml\no_show\train_model.py --csv "C:\path\to\KaggleV2-May-2016.csv"
```

Training writes `ml\no_show\models\no_show_model.joblib` and
`ml\no_show\models\training_metrics.json`. The metrics use a chronological
80/20 split and include average precision and Brier score. Five rows with
negative booking lead times are excluded.

## Run the prediction service

```powershell
py -3.10 -m uvicorn ml.no_show.app:app --host 127.0.0.1 --port 5002
```

The local development service permits requests without a key only while bound
to loopback. In production, set `APP_ENV=production` and set
`NO_SHOW_AI_API_KEY` to the same secret in both the model service and backend.
Keep the model service on a private network.

## Run the focused test

```powershell
py -3.10 -m unittest ml.no_show.tests.test_training
```
