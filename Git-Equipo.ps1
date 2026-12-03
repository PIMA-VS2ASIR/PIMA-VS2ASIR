[CmdletBinding()]
param(
    [Parameter(Mandatory=$true)]
    [ValidateSet('Configurar','Actualizar','Subir','Diagnostico')][string]$Modo,
    [ValidateRange(1,100)][int]$UmbralMiB = 50,
    [switch]$SoloInstalar
)
# RUTOLETUM - Git para el equipo. Compatible con Windows PowerShell 5.1.
# Sin reset --hard, clean, push forzado, migracion automatica ni borrado de locks.
$ErrorActionPreference = 'Stop'
$utf8 = New-Object System.Text.UTF8Encoding($false)
$OutputEncoding = $utf8
[Console]::OutputEncoding = $utf8
$limite = [long]$UmbralMiB * 1MB

function Git {
    $ga = @($args)
    & git.exe @ga
    $rc = $LASTEXITCODE
    if ($rc -ne 0) { throw "Git devolvio $rc al ejecutar: git $($ga -join ' ')" }
}
function Confirmar([string]$Pregunta) {
    return ((Read-Host "$Pregunta (S/N)").Trim() -match '^[sS]$')
}
function Existe-Ref([string]$Ref) {
    & git.exe show-ref --verify --quiet $Ref
    $rc = $LASTEXITCODE
    if ($rc -eq 0) { return $true }
    if ($rc -eq 1) { return $false }
    throw "No se pudo consultar $Ref (git show-ref: $rc)."
}
function Config-Local([string]$Clave) {
    $v = & git.exe config --local --get $Clave
    $rc = $LASTEXITCODE
    if ($rc -eq 1) { return '' }
    if ($rc -ne 0) { throw "git config --local --get $Clave fallo ($rc)." }
    return [string]$v
}
function Instalar-Paquete([string]$Id,[string]$Url) {
    Write-Host "Falta $Id. Instalador oficial: $Url" -ForegroundColor Yellow
    if (-not (Get-Command winget.exe -ErrorAction SilentlyContinue)) {
        throw 'WinGet no disponible. Instala desde el enlace oficial y vuelve a abrir la terminal.'
    }
    if (-not (Confirmar "Instalar $Id mediante WinGet?")) { throw 'Instalacion cancelada.' }
    & winget.exe install --id $Id -e --source winget
    if ($LASTEXITCODE -ne 0) { throw "WinGet no completo la instalacion de $Id. Usa el instalador oficial o pide ayuda." }
    Write-Host 'Instalacion terminada. Cierra y vuelve a abrir el lanzador para actualizar PATH.' -ForegroundColor Green
    exit 2
}
function Comprobar-Herramientas {
    if (-not (Get-Command git.exe -ErrorAction SilentlyContinue)) {
        if ($Modo -ne 'Configurar') { throw 'Falta Git. Ejecuta Configurar-Git.bat.' }
        Instalar-Paquete 'Git.Git' 'https://git-scm.com/install/windows'
    }
    Git --version | Out-Host
    # La sonda no debe convertir la ausencia de LFS en un error de PowerShell.
    $prev = $ErrorActionPreference
    try {
        $ErrorActionPreference = 'Continue'
        $v = & git.exe lfs version 2>$null
        $rc = $LASTEXITCODE
    } finally { $ErrorActionPreference = $prev }
    if ($rc -ne 0) {
        if ($Modo -ne 'Configurar') { throw 'Falta Git LFS. Ejecuta Configurar-Git.bat.' }
        Instalar-Paquete 'GitHub.GitLFS' 'https://git-lfs.com/'
    }
    $v | Out-Host
}
function Comprobar-Operacion {
    foreach ($estado in @('index.lock','MERGE_HEAD','CHERRY_PICK_HEAD','REVERT_HEAD','rebase-merge','rebase-apply','sequencer')) {
        $p = [string](Git rev-parse --git-path $estado)
        if (Test-Path -LiteralPath $p) { throw "Hay una operacion o bloqueo Git: $estado. Cierra otras operaciones y pide ayuda. No se elimina automaticamente." }
    }
}
function Exigir-Limpio {
    if (@(Git status --porcelain).Count -ne 0) {
        Git status --short | Out-Host
        throw 'Hay cambios locales. No se cambiara de rama ni se fusionara. Guarda tu trabajo y revisa git status.'
    }
}
function Rama-Personal {
    $r = [string](Git branch --show-current)
    $esperada = Config-Local 'equipo.rama'
    if (-not $esperada) { throw 'Falta la configuracion local equipo.rama. Ejecuta Configurar-Git.bat primero (con el arbol limpio).' }
    if ($r -ne $esperada -or $r -notmatch '^equipo/[a-z0-9][a-z0-9-]{0,38}$') {
        throw "Rama actual '$r', esperada '$esperada'. No se permite operar fuera de tu rama personal."
    }
    return $r
}
function Get-IndexEntries {
    foreach ($line in @(Git -c core.quotepath=false ls-files --stage)) {
        if ($line -notmatch '^(\d+) ([0-9a-f]+) ([0-3])\t(.+)$') { throw "Entrada de indice no reconocida: $line" }
        $mode = $Matches[1]; $oid = $Matches[2]; $stage = $Matches[3]; $p = $Matches[4]
        if ($stage -ne '0') { throw 'Hay conflictos de merge pendientes.' }
        if ($mode -eq '160000') { throw "Submodulo o repositorio anidado detectado: $p. Este proyecto no los admite automaticamente." }
        if ($p.StartsWith('"')) { throw "Ruta con caracteres especiales no admitida: $p" }
        [pscustomobject]@{Mode=$mode; Oid=$oid; Path=$p}
    }
}
function Get-Sizes([string[]]$Oids) {
    $sizes = @{}
    if ($Oids.Count -gt 0) {
        $lines = @($Oids | Sort-Object -Unique | & git.exe cat-file '--batch-check=%(objectname) %(objecttype) %(objectsize)')
        if ($LASTEXITCODE -ne 0) { throw 'Fallo git cat-file --batch-check (indice).' }
        foreach ($line in $lines) {
            if ($line -notmatch '^([0-9a-f]+) blob (\d+)$') { throw "Objeto de indice no valido: $line" }
            $sizes[$Matches[1]] = [long]$Matches[2]
        }
    }
    return $sizes
}
function Filtro-LFS([string]$Path,[switch]$Cached) {
    $ga = @('check-attr')
    if ($Cached) { $ga += '--cached' }
    $ga += @('filter','--',$Path)
    $v = @(Git @ga)
    return ($v.Count -eq 1 -and $v[0] -match ': filter: lfs$')
}
function Es-OSRM([string]$Path) { return ($Path -match '(?i)\.(osm\.pbf|osrm(?:\..+)?)$') }
function Assert-Puntero($Entry,[long]$Size) {
    # Git LFS deja los archivos vacios como blobs vacios.
    if ($Size -eq 0) { return }
    if ($Size -ge 1024) { throw "El indice contiene datos en vez de un puntero LFS: $($Entry.Path)" }
    $lineas = @(Git cat-file -p $Entry.Oid)
    $text = ($lineas -join "`n") + "`n"
    if ($utf8.GetByteCount($text) -ne $Size) { throw "Puntero no canonico: $($Entry.Path)" }
    $tmp = [IO.Path]::GetTempFileName()
    try {
        [IO.File]::WriteAllText($tmp,$text,$utf8)
        Git lfs pointer --check --strict "--file=$tmp" | Out-Host
    } finally { Remove-Item -LiteralPath $tmp -Force }
}
function Assert-Index {
    $entries = @(Get-IndexEntries | Where-Object { $_.Mode -in @('100644','100755') })
    $sizes = Get-Sizes @($entries | ForEach-Object {$_.Oid})
    foreach ($e in $entries) {
        $size = [long]$sizes[$e.Oid]
        if ($size -ge $limite) { throw ('Blob normal demasiado pesado: {0:N2} MiB - {1}' -f ($size/1MB),$e.Path) }
        $lfs = Filtro-LFS $e.Path -Cached
        if ((Es-OSRM $e.Path) -and -not $lfs) { throw "Falta regla LFS en el indice: $($e.Path)" }
        if ($lfs) { Assert-Puntero $e $size }
    }
    Write-Host 'OK: indice sin blobs pesados y con punteros LFS validos.' -ForegroundColor Green
}
function Assert-Eliminaciones {
    # No confundir un indice vaciado con una eliminacion intencionada.
    $total = @(Git ls-tree -r --name-only HEAD).Count
    $staged = @(Git -c core.quotepath=false diff --cached --no-renames --diff-filter=D --name-only)
    $local = @(Git -c core.quotepath=false ls-files --deleted)
    $d = @(@($staged) + @($local) | Sort-Object -Unique).Count
    if ($d -ge 20 -or ($total -gt 0 -and $d -ge 5 -and $d -ge ($total/2))) {
        throw "Proteccion: $d eliminaciones detectadas. Revisa git status. No se prepararan ni confirmaran automaticamente."
    }
}
function Get-Candidatos {
    $entries = @(Get-IndexEntries)
    $tracked = @{}
    foreach ($e in $entries) { $tracked[$e.Path] = $e }
    $sizes = Get-Sizes @($entries | Where-Object {$_.Mode -in @('100644','100755')} | ForEach-Object {$_.Oid})
    $new = @(Git -c core.quotepath=false ls-files --others --exclude-standard)
    $changed = @{}
    foreach ($p in @(Git -c core.quotepath=false ls-files --modified)) { $changed[$p] = $true }
    $all = @(@($tracked.Keys) + @($new) | Sort-Object -Unique)
    foreach ($p in $all) {
        if ($p.EndsWith('/')) { throw "Directorio no rastreado o Git anidado: $p. Revisalo antes de continuar." }
        if ($p.StartsWith('"')) { throw "Ruta con caracteres especiales no admitida: $p" }
        if ($tracked.ContainsKey($p) -and $tracked[$p].Mode -notin @('100644','100755')) { continue }
        if (-not (Test-Path -LiteralPath $p -PathType Leaf)) { continue }
        $item = Get-Item -LiteralPath $p -Force
        if ($item.Attributes -band [IO.FileAttributes]::ReparsePoint) { throw "Enlace o punto de reanalisis no admitido: $p" }
        $esLfs = Filtro-LFS $p
        $esTracked = $tracked.ContainsKey($p)
        $sizeIndex = 0
        if ($esTracked) { $sizeIndex = [long]$sizes[$tracked[$p].Oid] }
        # Un puntero puede ser pequeno: revisar tambien el tamano del blob del indice.
        if ($item.Length -lt $limite -and $sizeIndex -lt $limite -and -not (Es-OSRM $p) -and -not $esLfs) { continue }
        if ($p -match '(^|/)\.(gitattributes|gitignore)$') { throw "Archivo de configuracion candidato inesperado: $p" }
        $normal = $false
        if ($esTracked -and $esLfs -and $sizeIndex -gt 0) {
            if ($sizeIndex -ge 1024) { $normal = $true }
            else {
                try { Assert-Puntero $tracked[$p] $sizeIndex } catch { $normal = $true }
            }
        }
        if ($esLfs -and $esTracked -and -not $changed.ContainsKey($p) -and -not $normal -and $sizeIndex -lt $limite) { continue }
        [pscustomobject]@{Path=$p; MiB=[math]::Round($item.Length/1MB,2); LFS=$esLfs; Tracked=$esTracked}
    }
}
function Preparar-LFS($Candidatos) {
    foreach ($c in $Candidatos) {
        if (-not $c.LFS) {
            Git lfs track --filename -- $c.Path | Out-Host
            if (-not (Filtro-LFS $c.Path)) { throw "Una regla anidada prevalece sobre LFS: $($c.Path). Revisa .gitattributes." }
        }
    }
    foreach ($c in $Candidatos) {
        if ($c.Tracked) { Git --literal-pathspecs add --renormalize -- $c.Path | Out-Host }
        else { Git --literal-pathspecs add -- $c.Path | Out-Host }
    }
}
function Assert-Salientes {
    if (@(Git for-each-ref '--format=%(refname)' refs/remotes/origin/).Count -eq 0) { throw 'No hay referencias de origin. Comprueba git fetch origin.' }
    $objects = @(Git -c core.quotepath=false rev-list --objects HEAD --not --remotes=origin)
    $sum = [long]0; $bad = 0
    if ($objects.Count -gt 0) {
        $lines = @($objects | & git.exe cat-file '--batch-check=%(objectname) %(objecttype) %(objectsize) %(rest)')
        if ($LASTEXITCODE -ne 0) { throw 'Fallo git cat-file --batch-check (objetos salientes).' }
        foreach ($line in $lines) {
            if ($line -notmatch '^([0-9a-f]+) (blob|tree|commit|tag) (\d+)(?: (.*))?$') { throw "Objeto no reconocido: $line" }
            if ($Matches[2] -eq 'blob') {
                $n = [long]$Matches[3]; $sum += $n
                if ($n -ge $limite) {
                    Write-Host ('  {0:N2} MiB | {1} | {2}' -f ($n/1MB),$Matches[1],$Matches[4]) -ForegroundColor Red
                    $bad++
                }
            }
        }
    }
    Write-Host ('Tamano sin comprimir de blobs nuevos respecto a origin: {0:N2} MiB' -f ($sum/1MB))
    if ($bad -gt 0) { throw 'Hay blobs pesados en commits locales pendientes. No basta con otro commit; pide ayuda para reparar el historial. No se hace push.' }
    if ($sum -ge 250MB) {
        Write-Host 'Aviso: volumen acumulado elevado. No equivale al tamano comprimido del push.' -ForegroundColor Yellow
        if ($Modo -eq 'Subir' -and -not (Confirmar 'Continuar pese al volumen acumulado?')) { throw 'Subida cancelada.' }
    }
    # Revisar los punteros tambien en commits anteriores, no solo en HEAD.
    foreach ($commit in @(Git rev-list HEAD --not --remotes=origin)) {
        Git -c lfs.fetchexclude= lfs fsck --dry-run --pointers $commit | Out-Host
    }
    Write-Host 'OK: no hay blobs individuales pesados en objetos nuevos respecto a origin.' -ForegroundColor Green
}
function Integrar-RemotaPersonal([string]$Rama) {
    if (Existe-Ref "refs/remotes/origin/$Rama") { Git merge --ff-only "origin/$Rama" | Out-Host }
}
function Integrar-Main {
    if (-not (Existe-Ref 'refs/remotes/origin/main')) { throw 'Falta origin/main.' }
    Write-Host 'Integrando origin/main...'
    & git.exe merge --no-edit origin/main
    $rc = $LASTEXITCODE
    if ($rc -ne 0) {
        $p = [string](Git rev-parse --git-path MERGE_HEAD)
        if (Test-Path -LiteralPath $p) { Git merge --abort | Out-Host; throw 'Conflicto al integrar main. Fusion cancelada; pide ayuda.' }
        throw "git merge --no-edit origin/main fallo ($rc)."
    }
}

try {
    Set-Location -LiteralPath $PSScriptRoot
    Write-Host "=== RUTOLETUM / $Modo / v2.0 ==="
    Comprobar-Herramientas
    if ($SoloInstalar) {
        if ($Modo -ne 'Configurar') { throw '-SoloInstalar solo se admite con Configurar.' }
        Git lfs install | Out-Host
        Write-Host 'Git y LFS listos. Ya puedes clonar el repositorio.' -ForegroundColor Green
        exit 0
    }
    $root = [string](Git rev-parse --show-toplevel)
    if ((Resolve-Path -LiteralPath $root).Path -ne (Resolve-Path -LiteralPath $PSScriptRoot).Path) { throw 'Coloca los scripts en la raiz del repositorio clonado.' }
    $null = Git remote get-url origin
    Comprobar-Operacion
    if ((Config-Local 'core.sparseCheckout') -eq 'true') { throw 'El script requiere un clon completo, sin sparse-checkout.' }
    if ($Modo -ne 'Diagnostico') { Git lfs install --local | Out-Host }
    if ($Modo -eq 'Diagnostico') {
        Git --no-optional-locks status --short --branch | Out-Host
        Write-Host "Rama configurada: $(Config-Local 'equipo.rama')"
        Git lfs track | Out-Host
        $c = @(Get-Candidatos)
        if ($c.Count) { $c | Format-Table -AutoSize -Wrap | Out-Host } else { Write-Host 'Sin candidatos LFS.' }
        # Diagnostico no ejecuta fetch ni modifica el indice: refs pueden estar desactualizadas.
        Assert-Salientes
        Assert-Index
        exit 0
    }
    if ($Modo -eq 'Configurar') {
        Exigir-Limpio
        $usuario = (Read-Host 'Usuario de GitHub (sin @)').Trim().ToLowerInvariant()
        if ($usuario -notmatch '^[a-z0-9][a-z0-9-]{0,38}$') { throw 'Usuario de GitHub no valido.' }
        $nombre = (Read-Host 'Nombre para los commits').Trim()
        $correo = (Read-Host 'Correo de GitHub (puedes usar noreply)').Trim()
        if (-not $nombre -or $correo -notmatch '^[^\s@]+@[^\s@]+\.[^\s@]+$') { throw 'Nombre o correo no valido.' }
        $rama = "equipo/$usuario"
        Git fetch --prune origin | Out-Host
        if (Existe-Ref "refs/heads/$rama") { Git switch $rama | Out-Host }
        elseif (Existe-Ref "refs/remotes/origin/$rama") { Git switch --track -c $rama "origin/$rama" | Out-Host }
        else { Git switch --no-track -c $rama origin/main | Out-Host }
        Integrar-RemotaPersonal $rama
        Git lfs pull origin | Out-Host
        Git -c lfs.fetchexclude= lfs fsck --dry-run --pointers HEAD | Out-Host
        Git config --local user.name $nombre
        Git config --local user.email $correo
        Git config --local equipo.rama $rama
        Exigir-Limpio
        Write-Host "Configuracion terminada. Tu rama: $rama" -ForegroundColor Green
        exit 0
    }
    $rama = Rama-Personal
    $null = Git var GIT_AUTHOR_IDENT
    $null = Git var GIT_COMMITTER_IDENT
    if ($Modo -eq 'Actualizar') {
        Exigir-Limpio
        Git fetch --prune origin | Out-Host
        Integrar-RemotaPersonal $rama
        Integrar-Main
        Git lfs pull origin | Out-Host
        Git -c lfs.fetchexclude= lfs fsck --dry-run --pointers HEAD | Out-Host
        Exigir-Limpio
        Write-Host "Rama actualizada: $rama. No se ha hecho push." -ForegroundColor Green
        exit 0
    }
    # Subir: comprobar historial ANTES de crear otro commit.
    Git fetch --prune origin | Out-Host
    Assert-Salientes
    Assert-Eliminaciones
    Git status --short --branch | Out-Host
    $c = @(Get-Candidatos)
    if ($c.Count -gt 0) {
        Write-Host "Candidatos para Git LFS (umbral $UmbralMiB MiB):"
        $c | Format-Table -AutoSize -Wrap | Out-Host
    }
    if (@(Git status --porcelain).Count -ne 0 -or $c.Count -gt 0) {
        Write-Host 'Se prepararan TODOS los cambios no ignorados, incluidos borrados, reglas LFS y archivos candidatos.'
        Write-Host 'No subas secretos, backups ni datos innecesarios. Los archivos ya rastreados no se excluyen por .gitignore.'
        if (-not (Confirmar 'Preparar estos cambios?')) { Write-Host 'Cancelado.'; exit 0 }
        Preparar-LFS $c
        Git add -A | Out-Host
        Assert-Eliminaciones
        Assert-Index
        Git diff --cached --stat | Out-Host
        Git diff --cached --name-status | Out-Host
        & git.exe diff --cached --quiet
        $rc = $LASTEXITCODE
        if ($rc -eq 1) {
            $mensaje = (Read-Host 'Mensaje del commit (Enter para mensaje automatico)').Trim()
            if (-not $mensaje) { $mensaje = 'Actualizacion - ' + (Get-Date -Format 'yyyy-MM-dd HH:mm:ss') }
            if (-not (Confirmar 'Crear commit?')) { Write-Host 'Cancelado. Los cambios quedan preparados.'; exit 0 }
            Git commit -m $mensaje | Out-Host
        } elseif ($rc -ne 0) { throw "git diff --cached --quiet fallo ($rc)." }
    } else { Write-Host 'Sin cambios nuevos. Se comprobaran los commits pendientes.' }
    Exigir-Limpio
    Git fetch --prune origin | Out-Host
    Integrar-RemotaPersonal $rama
    Assert-Index
    Git -c lfs.fetchexclude= lfs fsck --dry-run --pointers HEAD | Out-Host
    Assert-Salientes
    if (-not (Confirmar "Subir tu rama $rama a GitHub?")) { Write-Host 'Cancelado. Los commits siguen guardados localmente.'; exit 0 }
    Git push -u origin "HEAD:refs/heads/$rama" | Out-Host
    Write-Host "Subida correcta a $rama. Revisa o crea tu Pull Request." -ForegroundColor Green
    exit 0
} catch {
    Write-Host "ERROR: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host 'Operacion detenida. No se fuerza ninguna subida. Los commits y cambios locales se conservan; revisa git status.'
    exit 1
}
