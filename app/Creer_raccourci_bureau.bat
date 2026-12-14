@echo off
chcp 65001 >nul
set "APP=%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -Command "$app=$env:APP; $d=[Environment]::GetFolderPath('Desktop'); $s=(New-Object -ComObject WScript.Shell).CreateShortcut((Join-Path $d 'Smart Reporting.lnk')); $s.TargetPath=(Join-Path $app 'Demarrer_Smart_Reporting.bat'); $s.WorkingDirectory=$app; $s.IconLocation=(Join-Path $app 'Smart_Reporting.ico')+',0'; $s.WindowStyle=7; $s.Description='Smart Reporting - Excel vers Power BI'; $s.Save()"
ie4uinit.exe -show >nul 2>&1
echo.
echo Raccourci "Smart Reporting" cree sur le bureau avec le nouveau logo.
pause
