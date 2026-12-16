@echo off
setlocal
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0Revisar-PullRequest.ps1"
set "RESULTADO=%ERRORLEVEL%"
pause
exit /b %RESULTADO%
