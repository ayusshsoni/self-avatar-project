# run-dev.ps1
# Starts backend and frontend in separate PowerShell windows (Windows)
# Usage: Open PowerShell as needed and run: .\run-dev.ps1

# Adjust paths if your env is different
$backendCmd = 'cd "d:\timepass\antigravity\backend"; if (Test-Path .\.venv\Scripts\Activate.ps1) { . .\.venv\Scripts\Activate.ps1 } ; uvicorn main:app --reload --port 8001'
$frontendCmd = 'cd "d:\timepass\antigravity\frontend"; npm run dev'

Start-Process -NoNewWindow -FilePath "powershell.exe" -ArgumentList "-NoExit","-Command","$backendCmd"
Start-Process -NoNewWindow -FilePath "powershell.exe" -ArgumentList "-NoExit","-Command","$frontendCmd"

Write-Host "Started backend and frontend in new PowerShell windows." -ForegroundColor Green
