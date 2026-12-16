# Ejecutar desde la carpeta toledo-rutas. Conserva el JS existente.
$ErrorActionPreference = 'Stop'
$path = Join-Path (Get-Location) 'wordpress\assets\js\app.js'
if (!(Test-Path -LiteralPath $path)) { throw 'No se encuentra wordpress\assets\js\app.js. Abre PowerShell en toledo-rutas.' }
$utf8 = New-Object System.Text.UTF8Encoding($false)
$js = [System.IO.File]::ReadAllText($path)
if ($js.Contains('trt:route-calculated') -or $js.Contains('trtMapBridgeReady')) { throw 'El conector ya esta instalado o parcialmente instalado. No se ha modificado el archivo.' }
$hook = @'

                    // TuRutaToledo: guardar solo las rutas calculadas correctamente.
                    if (puntoOrigen && puntoDestino) {
                        window.dispatchEvent(new CustomEvent("trt:route-calculated", {
                            detail: {
                                mode: modoActivo,
                                origin: { name: puntoOrigen.nombre, lat: Number(puntoOrigen.lat), lng: Number(puntoOrigen.lng) },
                                destination: { name: puntoDestino.nombre, lat: Number(puntoDestino.lat), lng: Number(puntoDestino.lng) },
                                km: Math.round(ruta.summary.totalDistance / 100) / 10,
                                minutes: Math.round(ruta.summary.totalTime / 60)
                            }
                        }));
                    }
'@
$replay = @'

    // TuRutaToledo: recuperar una ruta sin cambiar el proxy OSRM.
    window.addEventListener("trt:replay", function (e) {
        const r = e.detail;
        if (!r || !r.origin || !r.destination || !["driving", "bicycle", "foot"].includes(r.mode)) return;
        if (selectModo) selectModo.value = r.mode;
        puntoOrigen = { tipo: "mapa", nombre: r.origin.name, lat: r.origin.lat, lng: r.origin.lng };
        puntoDestino = { tipo: "mapa", nombre: r.destination.name, lat: r.destination.lat, lng: r.destination.lng };
        modoSeleccionMapa = null;
        if (selectOrigen) selectOrigen.value = "mapa";
        if (selectDestino) selectDestino.value = "mapa";
        trazarRuta();
    });
    window.trtMapBridgeReady = true;
'@
$pattern = 'const\s+ruta\s*=\s*rutas\[0\];'
$matches = [regex]::Matches($js, $pattern)
if ($matches.Count -ne 1 -or !$js.Contains('modoActivo') -or !$js.Contains('selectModo') -or !$js.Contains('puntoOrigen') -or !$js.Contains('puntoDestino')) { throw 'La version de app.js no coincide con la esperada. No se ha modificado nada.' }
$end = [regex]::Match($js, '\}\);\s*$')
if (!$end.Success) { throw 'No se encuentra el cierre del JS. No se ha modificado nada.' }
$js = $js.Insert($end.Index, $replay + "`r`n")
$js = $js.Insert($matches[0].Index + $matches[0].Length, $hook + "`r`n")
$backup = "$path.bak-$(Get-Date -Format yyyyMMdd-HHmmss)"
Copy-Item -LiteralPath $path -Destination $backup
[System.IO.File]::WriteAllText($path, $js, $utf8)
Write-Host "Conector instalado. Copia de seguridad: $backup" -ForegroundColor Green
