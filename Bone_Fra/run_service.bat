@echo off
cd /d "%~dp0"
set PORT=5001

if "%FRACTURE_AI_API_KEY%"=="" (
  for /f "usebackq tokens=1,* delims==" %%A in ("..\Integration\medinfera-backend\.env") do (
    if /i "%%A"=="FRACTURE_AI_API_KEY" set "FRACTURE_AI_API_KEY=%%B"
  )
)
if "%FRACTURE_AI_API_KEY%"=="" (
  echo Set FRACTURE_AI_API_KEY in the backend .env or in your environment before starting the service.
  pause
  exit /b 1
)
echo Starting MedInfera Bone Fracture Detection AI Microservice on port 5001...
if exist ".venv\Scripts\python.exe" (
  ".venv\Scripts\python.exe" app.py
) else (
  python app.py
)
pause
