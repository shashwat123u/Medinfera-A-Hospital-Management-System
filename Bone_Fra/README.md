# Bone fracture analysis service

This Flask service loads `fracture_classification_model.h5` and provides the
model endpoint used by MedInfera. It is an experimental decision-support tool;
it is not a medical device or a substitute for a clinician's assessment.

## Run locally on Windows

From this directory, create and activate a virtual environment, install the
dependencies, and set a long random key:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
$env:FRACTURE_AI_API_KEY = "use-a-long-random-secret"
python app.py
```

Set the same `FRACTURE_AI_API_KEY` in the MedInfera backend `.env` file and
leave `FRACTURE_AI_URL=http://127.0.0.1:5001` for a local setup. The service
binds to loopback by default and rejects prediction requests without the key.
For a deployed backend, expose the service only on a private network, set
`FRACTURE_AI_HOST` to the required private interface, and configure its private
URL and the same key in the backend.

The backend applies the migration with `npx prisma migrate deploy`. A doctor
selects an active patient in the same hospital, uploads a PNG/JPEG X-ray
(maximum 5 MB), reviews the model flag and adds an assessment/recommendations
before sending. Create the patient's account with the same email in the same
hospital as their patient profile; either can be created first and the backend
links them. Sending requires that linked account. The X-ray is stored with the
report in the database and is returned only by authenticated, role- and
patient-scoped report endpoints.
