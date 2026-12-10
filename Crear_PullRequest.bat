@echo off
chcp 65001 > nul
title Crear Pull Request - TuRutaToledo
color 0B

echo ========================================================
echo       ASISTENTE PARA CREAR UN PULL REQUEST (PR)
echo ========================================================
echo.

:: 1. Obtener el nombre de la rama actual
for /f "tokens=*" %%i in ('git branch --show-current') do set RAMA_ACTUAL=%%i

if "%RAMA_ACTUAL%"=="" (
    color 0C
    echo [ERROR] No se ha podido detectar la rama de Git actual.
    pause
    exit /b 1
)

if "%RAMA_ACTUAL%"=="main" (
    color 0E
    echo [AVISO] Estas en la rama 'main'. No puedes hacer un PR de 'main' hacia 'main'.
    echo Cambia primero a tu rama de trabajo con: git checkout tu-rama
    pause
    exit /b 1
)

echo Rama detectada: %RAMA_ACTUAL%
echo.

:: 2. Comprobar si hay cambios sin guardar/commitear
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
echo [1/2] Asegurando que la rama '%RAMA_ACTUAL%' esta subida en GitHub...
git push -u origin %RAMA_ACTUAL%
if %errorlevel% neq 0 (
    color 0C
    echo [ERROR] No se pudo subir la rama al repositorio remoto.
    pause
    exit /b 1
)

echo.
echo [2/2] Preparando el Pull Request hacia 'main'...

:: 3. Intentar crear el PR con GitHub CLI (gh) si esta instalado
where gh >nul 2>nul
if %errorlevel% equ 0 (
    echo GitHub CLI detectado. Creando PR directamente desde consola...
    set /p TITULO_PR="Titulo del Pull Request: "
    set /p CUERPO_PR="Descripcion breve de los cambios: "
    gh pr create --base main --head %RAMA_ACTUAL% --title "%TITULO_PR%" --body "%CUERPO_PR%"
) else (
    :: Si no tienen gh instalado, construimos la URL exacta de GitHub y la abrimos en el navegador
    for /f "tokens=*" %%u in ('git config --get remote.origin.url') do set REPO_URL=%%u
    set REPO_URL=%REPO_URL:.git=%
    
    echo Abriendo el formulario de Pull Request en tu navegador...
    start "" "%REPO_URL%/compare/main...%RAMA_ACTUAL%?expand=1"
)

echo.
echo ========================================================
echo   PROCESO FINALIZADO CORRECTAMENTE
echo ========================================================
pause
