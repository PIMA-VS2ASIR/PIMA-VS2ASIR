$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot

function Invoke-RepoGit {
    & git @args
    if ($LASTEXITCODE -ne 0) {
        throw "Git devolvio un error ($LASTEXITCODE). Revisa la salida anterior."
    }
}

$destino = $null
try {
    Write-Host '=== RUTOLETUM / Revisar Pull Request ==='
    if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
        throw 'Instala Git para Windows con Git LFS.'
    }
    Invoke-RepoGit --version
    Invoke-RepoGit lfs version
    $raiz = (Resolve-Path -LiteralPath (Invoke-RepoGit rev-parse --show-toplevel)).Path
    if ($raiz -ne (Resolve-Path -LiteralPath $PSScriptRoot).Path) {
        throw 'Coloca los dos scripts en la raiz del repositorio.'
    }
    $null = Invoke-RepoGit remote get-url origin
    $numero = (Read-Host 'Numero del Pull Request (sin #)').Trim()
    if ($numero -notmatch '^[1-9][0-9]{0,9}$') {
        throw 'Introduce un numero de Pull Request valido.'
    }

    Write-Host '1. Descargando el commit exacto del Pull Request...'
    Invoke-RepoGit fetch --no-tags origin "refs/pull/$numero/head"
    $commit = Invoke-RepoGit rev-parse --verify 'FETCH_HEAD^{commit}'
    $corto = $commit.Substring(0, 12)
    $padre = Split-Path -Parent $raiz
    $nombre = Split-Path -Leaf $raiz
    $marca = Get-Date -Format 'yyyyMMdd-HHmmss-fff'
    $destino = Join-Path $padre ("{0}-PR-{1}-{2}-{3}" -f $nombre,$numero,$corto,$marca)
    if (Test-Path -LiteralPath $destino) {
        throw 'Ya existe la carpeta de revision. No se sobrescribira.'
    }
    Write-Host "Commit: $commit"
    Write-Host "Carpeta: $destino"
    Write-Host 'Se creara una copia de trabajo separada. No se hara merge ni push.'
    if ((Read-Host 'Continuar? (S/N)').Trim() -notmatch '^[sS]$') {
        Write-Host 'Operacion cancelada.'
        exit 0
    }

    Write-Host '2. Creando la copia de trabajo...'
    Invoke-RepoGit worktree add --detach $destino $commit
    Write-Host '3. Descargando los archivos LFS...'
    Invoke-RepoGit -C $destino lfs pull --include= --exclude= origin
    Write-Host '4. Comprobando la integridad de LFS...'
    Invoke-RepoGit -C $destino lfs fsck --objects HEAD
    Invoke-RepoGit -C $destino lfs fsck --pointers HEAD
    $actual = Invoke-RepoGit -C $destino rev-parse HEAD
    if ($actual -ne $commit) { throw 'El commit de la copia no coincide con el solicitado.' }
    if (@(Invoke-RepoGit -C $destino status --porcelain).Count -ne 0) {
        throw 'La copia de revision contiene cambios inesperados. Revisala antes de usarla.'
    }
    Write-Host 'Copia de revision preparada correctamente.' -ForegroundColor Green
    Write-Host "PR #$numero / Commit: $commit"
    Write-Host "Carpeta: $destino"
    Write-Host 'No se ha cambiado tu rama ni se ha aprobado o fusionado el PR.'
    Write-Host 'Revisa el codigo antes de ejecutar scripts o contenedores.'
    Write-Host 'Cuando termines, desde el repositorio original puedes ejecutar:'
    Write-Host ('git worktree remove "{0}"' -f $destino)
    if ((Read-Host 'Abrir carpeta en el Explorador? (S/N)').Trim() -match '^[sS]$') {
        Invoke-Item -LiteralPath $destino
    }
    exit 0
} catch {
    Write-Host "ERROR: $($_.Exception.Message)" -ForegroundColor Red
    if ($destino -and (Test-Path -LiteralPath $destino)) {
        Write-Host "Puede haber una copia incompleta en: $destino"
        Write-Host 'No la uses hasta resolver el error. No se eliminara automaticamente.'
        Write-Host 'Consulta git worktree list desde el repositorio original.'
    }
    exit 1
}
