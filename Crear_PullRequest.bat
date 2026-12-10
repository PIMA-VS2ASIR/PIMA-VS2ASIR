@echo off
chcp 65001 > nul
title Crear Pull Request - TuRutaToledo
color 0B

echo ========================================================
echo       ASISTENTE PARA CREAR UN PULL REQUEST (PR)
echo ========================================================
echo.

for /f "tokens=*" %%i in ('git branch --show-current') do set "RAMA_ACTUAL=%%i"

if "%RAMA_ACTUAL%"=="" (
    color 0C
    echo [ERROR] No se ha podido detectar la rama de Git actual.
    pause
    exit /b 1
)

if "%RAMA_ACTUAL%"=="main" (
    color 0E
    echo [AVISO] Estas en la rama 'main'. Cambia primero a tu rama de trabajo.
    pause
    exit /b 1
)

echo Rama origen:  %RAMA_ACTUAL%
echo Rama destino: main
echo.

git diff-index --quiet HEAD --
if %errorlevel% neq 0 (
    color 0E
    echo [AVISO] Tienes cambios locales sin subir.
    set /p SUBIR="¿Quieres hacer commit y push antes de abrir el PR? (S/N): "
    if /i "%SUBIR%"=="S" (
        set /p MENSAJE="Escribe el mensaje del commit: "
        git add .
        git commit -m "%MENSAJE%"
    )
)

echo.
echo [1/2] Subiendo cambios a '%RAMA_ACTUAL%'...
git push -u origin "%RAMA_ACTUAL%"
if %errorlevel% neq 0 (
    color 0C
    echo [ERROR] No se pudo subir la rama a GitHub.
    pause
    exit /b 1
)

echo.
echo [2/2] Abriendo Pull Request hacia 'main'...

:: Extraemos y limpiamos la URL fuera del bloque IF para evitar variables vacias en Batch
for /f "tokens=*" %%u in ('git config --get remote.origin.url') do set "REPO_URL=%%u"
set "REPO_URL=%REPO_URL:.git=%"
set "REPO_URL=%REPO_URL:git@github.com:=https://github.com%"

where gh >nul 2>nul
if %errorlevel% equ 0 (
    set /p TITULO_PR="Titulo del Pull Request: "
    set /p CUERPO_PR="Descripcion breve de los cambios: "
    gh pr create --base main --head "%RAMA_ACTUAL%" --title "%TITULO_PR%" --body "%CUERPO_PR%"
) else (
    echo Abriendo: %REPO_URL%/compare/main...%RAMA_ACTUAL%?expand=1
    start "" "%REPO_URL%/compare/main...%RAMA_ACTUAL%?expand=1"
)

echo.
echo ========================================================
echo   LISTO: Confirma el Pull Request en GitHub
echo ========================================================
pause
