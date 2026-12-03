@echo off
setlocal
powershell.exe -NoLogo -NoProfile -ExecutionPolicy RemoteSigned -File "%~dp0Git-Equipo.ps1" -Modo Actualizar %*
set "RESULTADO=%ERRORLEVEL%"
if "%RESULTADO%"=="2" echo Cierra y vuelve a abrir el lanzador tras la instalacion.
if not "%RESULTADO%"=="0" if not "%RESULTADO%"=="2" echo Operacion detenida. Revisa la salida anterior.
pause
exit /b %RESULTADO%
