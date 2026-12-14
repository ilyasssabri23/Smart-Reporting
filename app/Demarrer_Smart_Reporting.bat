@echo off
title Smart Reporting
chcp 65001 >nul
set URL=http://localhost:5678/webhook/smart-reporting

rem Si n8n tourne deja, on ouvre directement l interface
powershell -NoProfile -Command "try{Invoke-WebRequest -UseBasicParsing http://localhost:5678/healthz -TimeoutSec 2 | Out-Null; exit 0}catch{exit 1}"
if %errorlevel%==0 goto open

echo Demarrage de n8n (30 secondes environ)...
start "n8n (ne pas fermer pendant l utilisation)" /min cmd /k n8n

:wait
timeout /t 2 /nobreak >nul
powershell -NoProfile -Command "try{Invoke-WebRequest -UseBasicParsing http://localhost:5678/healthz -TimeoutSec 2 | Out-Null; exit 0}catch{exit 1}"
if not %errorlevel%==0 goto wait
timeout /t 3 /nobreak >nul

:open
start "" "%URL%"
exit
