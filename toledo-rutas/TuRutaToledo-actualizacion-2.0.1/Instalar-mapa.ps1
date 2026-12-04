param([string]$Proyecto=(Get-Location).Path)
$ErrorActionPreference='Stop'
$Proyecto=(Resolve-Path -LiteralPath $Proyecto).Path
if (!(Test-Path -LiteralPath (Join-Path $Proyecto 'compose.yaml'))) { throw 'Ejecuta el script desde la carpeta toledo-rutas, al lado de compose.yaml.' }
$hashes=Get-Content -LiteralPath (Join-Path $PSScriptRoot 'revision\huellas-originales.json') -Raw | ConvertFrom-Json
# No reemplazar archivos que hayan cambiado despues de enviar la copia.
foreach($relative in @('wordpress/toledo-rutas.php','wordpress/assets/js/app.js')) {
    $target=Join-Path $Proyecto $relative
    if (!(Test-Path -LiteralPath $target -PathType Leaf)) { throw "No existe $target. No se ha modificado nada." }
    $old=$hashes.PSObject.Properties[$relative].Value
    $current=(Get-FileHash -LiteralPath $target -Algorithm SHA256).Hash
    $new=(Get-FileHash -LiteralPath (Join-Path $PSScriptRoot $relative) -Algorithm SHA256).Hash
    if ($current -ne $old -and $current -ne $new) { throw "El archivo $relative ha cambiado desde la copia enviada. Se cancela la instalacion para no perder cambios. No se ha modificado nada." }
}
$files=@('wordpress/toledo-rutas.php','wordpress/assets/js/app.js','wordpress/assets/css/catalogo.css','wordpress/datos/catalogo.php','wordpress/datos/catalogo-base.json','herramientas/importar_catalogo.py')
foreach($relative in $files) { if (!(Test-Path -LiteralPath (Join-Path $PSScriptRoot $relative) -PathType Leaf)) { throw "Paquete incompleto: $relative" } }
$backup=Join-Path $Proyecto ('respaldo-mapa-'+(Get-Date -Format yyyyMMdd-HHmmssfff))
New-Item -ItemType Directory -Path $backup | Out-Null
$existing=@(); $added=@()
foreach($relative in $files) {
    $target=Join-Path $Proyecto $relative
    if(Test-Path -LiteralPath $target -PathType Leaf){
        $save=Join-Path $backup $relative
        New-Item -ItemType Directory -Path (Split-Path -Parent $save) -Force | Out-Null
        Copy-Item -LiteralPath $target -Destination $save -Force
        $existing+=$relative
    }else{$added+=$relative}
}
@{existing=$existing;added=$added}|ConvertTo-Json|Set-Content -LiteralPath (Join-Path $backup 'manifest.json') -Encoding UTF8
try {
    foreach($relative in $files){
        $target=Join-Path $Proyecto $relative
        New-Item -ItemType Directory -Path (Split-Path -Parent $target) -Force | Out-Null
        Copy-Item -LiteralPath (Join-Path $PSScriptRoot $relative) -Destination $target -Force
    }
}catch{
    foreach($relative in $existing){ Copy-Item -LiteralPath (Join-Path $backup $relative) -Destination (Join-Path $Proyecto $relative) -Force }
    foreach($relative in $added){ $target=Join-Path $Proyecto $relative; if(Test-Path -LiteralPath $target -PathType Leaf){Remove-Item -LiteralPath $target -Force} }
    throw
}
Write-Host "Mapa 2.0.1 actualizado. Copia de seguridad: $backup" -ForegroundColor Green
Write-Host 'No se ha cambiado app.css, compose.yaml, .env, osrm-data, el portal ni MariaDB.'
Write-Host 'Conserva el portal 1.0.6 activo. Reinicia WordPress y recarga el navegador.'
