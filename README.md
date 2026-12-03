# Rutoletum | PIMA-VS2ASIR

**Automatización Git y Git LFS para el equipo · versión 2.0**

Proyecto intermodular de 2.º de ASIR: aplicación de rutas turísticas de Toledo con WordPress y OSRM. Esta guía sustituye el README anterior y el LEEME.txt del control LFS. Los tres lanzadores utilizan el mismo motor PowerShell.

## 1. Guía rápida

| Archivo | Cuándo | Qué hace |
| --- | --- | --- |
| `Configurar-Git.bat` | Primera vez por clon; repetir si falta configuración | Detecta/instala Git y LFS, configura identidad y rama personal. |
| `Actualizar-Proyecto.bat` | Antes de empezar | Descarga cambios e integra `main` en la rama personal. No hace push. |
| `Subir-Cambios.bat` | Al terminar | Detecta archivos grandes, prepara LFS, valida, confirma commit y push. |
| `Git-Equipo.ps1` | Motor interno | Lógica compartida. También ofrece diagnóstico. |
| `README.md` | Consulta | Único manual del equipo. |

No se necesitan los antiguos `Comprobar-LFS.bat`, `Comprobar-LFS.ps1`, `Validar-Commit-LFS.bat`, `Revisar-Commits-LFS.bat` ni `LEEME.txt`. No se ejecutan automáticamente ni se borran por el nuevo sistema.

## 2. Instalación de la nueva versión (responsable del repositorio)

1. Trabaja en tu rama personal `equipo/usuario`, con un estado conocido y sin una operación Git pendiente. Si conservas cambios de la versión antigua, revísalos y haz una copia fuera del repositorio antes de reemplazar nada.
2. Extrae los **cinco archivos** del ZIP directamente en la raíz del clon (no en una subcarpeta). Sustituye los tres BAT, `Git-Equipo.ps1` y el README anteriores. Retira manualmente los cinco archivos antiguos del control separado si están presentes y no contienen modificaciones que necesites conservar.
3. No sustituyas `.gitattributes`, `.gitignore`, archivos de OSRM, WordPress ni Docker. No borres `.git`.
4. Comprueba `git status`, `git diff --stat` y revisa el código. Prueba la versión en un clon de pruebas antes de distribuirla. Después, publica las modificaciones en tu rama y crea un Pull Request hacia `main`. Si el administrador aún no tiene su rama/configuración, configúrala **antes** de copiar el paquete, o prepara el cambio manualmente con ayuda; el modo Configurar no permite cambiar de rama con archivos modificados.
5. Una vez aprobado e integrado el Pull Request, los compañeros deben obtener la nueva versión del conjunto completo. No mezclar BAT de una versión con el PS1 de otra.

Ejemplo de estructura final (se muestran archivos relevantes):

```text
PIMA-VS2ASIR/
├── .git/
├── .gitattributes
├── .gitignore
├── Configurar-Git.bat
├── Actualizar-Proyecto.bat
├── Subir-Cambios.bat
├── Git-Equipo.ps1
├── README.md
├── toledo-rutas/
│   ├── .gitattributes
│   ├── .gitignore
│   ├── compose.yaml
│   ├── osrm-data/
│   └── wordpress/
├── v0.1a/
└── v0.2a/
```

Para un compañero con clon existente y limpio que aún está en `main`, obtener la nueva versión sin el antiguo lanzador:

```powershell
git status
git pull --ff-only origin main
.\Configurar-Git.bat
```

Si está en su rama personal y el clon está limpio, tiene Git y LFS operativos, y no hay commits pesados pendientes:

```powershell
git fetch origin
git merge --ff-only origin/equipo/TUUSUARIO  # solo si esa rama existe en GitHub
git merge --no-edit origin/main
```

Detenerse ante cualquier error. No ejecutar el siguiente comando si falla el anterior. No usar estos merges con cambios locales o conflictos; pedir ayuda. Si el script antiguo ya funciona, también puede usarse para actualizar. Al recibir la nueva versión, ejecutar Configurar solo si no existe `equipo.rama` o es incorrecta.

## 3. Primera instalación en Windows

Requisitos: Windows con PowerShell 5.1, acceso a GitHub, espacio para los mapas y Git/Git LFS actuales. Cada persona usa su propia cuenta de GitHub. Aceptar primero la invitación al repositorio privado.

### Si no tienes Git o Git LFS (antes de clonar)

Puedes utilizar los dos archivos `Configurar-Git.bat` y `Git-Equipo.ps1` del paquete en una carpeta temporal **fuera del futuro clon**. Desde esa carpeta, abre PowerShell y ejecuta:

```powershell
.\Configurar-Git.bat -SoloInstalar
```

El asistente comprueba Git y LFS. Si falta uno, ofrece instalarlo mediante WinGet (`Git.Git` o `GitHub.GitLFS`). No instala nada sin tu confirmación. Si realiza una instalación, cierra y vuelve a abrir el lanzador para que Windows actualice PATH. Repite el comando hasta que indique que Git y LFS están listos. `-SoloInstalar` ejecuta `git lfs install` para el usuario, sin necesitar un clon; no modifica ramas ni clona nada. Si ya hay hooks personalizados, no se fuerzan: consulta al responsable si aparece un error.

Alternativa si WinGet no está disponible o está restringido:

- Git para Windows: https://git-scm.com/install/windows (mantener Git LFS y Git Credential Manager en la instalación).
- Git LFS, si aún falta: https://git-lfs.com/ o https://github.com/git-lfs/git-lfs/releases

Después de instalar, abrir una nueva terminal y comprobar:

```powershell
git --version
git lfs version
git lfs install
```

### Clonar y configurar

Desde la carpeta donde quieras guardar el proyecto:

```powershell
git clone https://github.com/PIMA-VS2ASIR/PIMA-VS2ASIR.git
cd PIMA-VS2ASIR
.\Configurar-Git.bat
```

No usar Download ZIP como sustituto del clonado. Si se solicita autenticación, entrar con tu cuenta mediante Git Credential Manager; no compartir contraseñas ni tokens. La descarga puede tardar y consumir espacio/cuota de LFS.

Introduce tu usuario de GitHub (sin `@`), tu nombre para los commits y tu correo asociado a GitHub (puedes usar el noreply de Settings > Emails). El asistente crea o recupera `equipo/usuario`, descarga LFS y guarda la identidad y `equipo.rama` en `.git/config`, solo para este clon. No hace push. Si falta Git o LFS en un clon existente, también ofrece instalarlo desde Configurar. Debe quedar:

```text
Configuracion terminada. Tu rama: equipo/usuario
```

Comprueba `git status`, `git branch --show-current` y `git config --local --get equipo.rama`. Si el clon no está limpio, no fuerces el cambio de rama: consulta la sección 7. No tienes que repetir Configurar cada día. No ejecutes varios scripts al mismo tiempo.

## 4. Rutina diaria

**Antes de trabajar:** ejecutar `Actualizar-Proyecto.bat`. Exige tu rama personal y árbol limpio, hace fetch de origin, integra la rama personal remota con `--ff-only` si existe e incorpora `origin/main` con un merge normal. Descarga LFS y valida los punteros del commit resultante. No hace push. Si un merge de main iniciado con el árbol limpio entra en conflicto, intenta cancelarlo y se detiene. Si hay divergencia con la rama personal remota, pide ayuda; no fuerza merges ni pushes.

**Después de trabajar:** guarda el código y ejecuta `Subir-Cambios.bat`. El orden es:

1. Verificar Git/LFS, rama personal, bloqueos y operaciones pendientes.
2. Actualizar las referencias remotas y revisar objetos de commits locales pendientes de publicar. Si ya contienen blobs pesados, detenerse antes de crear otro commit.
3. Detectar eliminaciones masivas y listar cambios y candidatos LFS. Revisar la lista; no subir secretos, backups o datos innecesarios. Confirmar con `S` para preparar todo lo que no esté ignorado (incluye borrados y cambios ya preparados).
4. Registrar los candidatos nuevos mediante `git lfs track --filename` cuando no exista una regla efectiva, normalizar los candidatos rastreados y preparar con `git add -A`. Se incluyen los cambios de `.gitattributes` en el mismo commit. Se valida el índice y se muestra el resumen y las rutas.
5. Introducir un mensaje descriptivo (p. ej. `Mejorado el filtro de rutas`) y confirmar con `S` para crear el commit. Si no existen cambios, se pueden subir commits pendientes.
6. Volver a consultar origin e integrar la rama personal remota solo por fast-forward; validar índice, punteros y objetos salientes. Confirmar la subida con `S`. Se utiliza `git push -u origin HEAD:refs/heads/equipo/usuario`, nunca main ni test.

Si cancelas después de preparar, los cambios quedan preparados. Si cancelas después del commit o falla el push, el commit sigue en tu ordenador. Puedes volver a ejecutar Subir tras corregir el problema; no crees commits repetidos a ciegas. El script no ignora errores ni realiza una subida forzada.

**Pull Request:** entra en https://github.com/PIMA-VS2ASIR/PIMA-VS2ASIR, abre Pull requests > New pull request, selecciona `main` como base y `equipo/usuario` como compare. Revisa Files changed, añade descripción y pide aprobación a otro compañero. No apruebes tu propio PR. Para ramas personales reutilizadas, recomendamos Create a merge commit (si está disponible) y no borrar la rama personal después. `test` queda disponible para pruebas según el acuerdo del equipo; el flujo de estos lanzadores conserva el destino `main` del README original. Si decidís pasar primero por `test`, debe acordarse y adaptarse el flujo.

## 5. Git LFS integrado

Git LFS conserva punteros pequeños en Git y los datos pesados en almacenamiento LFS. Las reglas descritas en el README original son `*.osm.pbf filter=lfs diff=lfs merge=lfs -text` en la raíz y `osrm-data/* filter=lfs diff=lfs merge=lfs -text` en `toledo-rutas/.gitattributes` (esta última cubre archivos directamente dentro de esa carpeta). No se recibieron los archivos de atributos para verificar que sigan exactamente así: el motor consulta las reglas efectivas con `git check-attr` y no sustituye los archivos.

Se detectan archivos de **50 MiB o más**, los formatos `.osm.pbf`, `.osrm`, `.osrm.*` incluso si son pequeños, y los archivos con reglas LFS existentes que necesitan preparación. Se revisan los archivos rastreados y los nuevos no ignorados. Los candidatos que no tengan filtro LFS se registran individualmente, no por una extensión genérica. Se normalizan los candidatos rastreados; no se vacía el índice ni se reindexa todo el repositorio. Antes de confirmar se valida que los blobs normales del índice estén por debajo del umbral y que las rutas LFS tengan punteros canónicos (los archivos vacíos son un caso especial válido). Se revisan también los punteros de los commits salientes.

Los límites del almacenamiento y transferencia LFS dependen de la cuenta. No es una forma de subir copias privadas, datos innecesarios o todos los archivos del disco. `.gitignore` no deja de rastrear archivos ya registrados. La validación no es un escáner de secretos ni garantiza que todos los datos LFS estén descargados o que el servidor admita la subida. El umbral es preventivo, no una medición del pack comprimido. Se muestra el volumen acumulado sin comprimir de blobs nuevos respecto a origin y se pide confirmación si llega a 250 MiB. No garantiza evitar todo HTTP 408.

El umbral puede reducirse si se acuerda con el equipo:

```powershell
.\Subir-Cambios.bat -UmbralMiB 25
```

No elevarlo sin valorar las restricciones del servidor. Se aplica el mismo umbral a la preparación, índice e historial de esa ejecución.

## 6. Diagnóstico y mantenimiento

Sin otro BAT, desde la raíz y una terminal PowerShell:

```powershell
powershell.exe -NoProfile -File .\Git-Equipo.ps1 -Modo Diagnostico
```

Usa las referencias remotas locales; si quieres actualizar la comparación, ejecuta antes `git fetch --prune origin`. No añade reglas, no prepara archivos, no hace commit ni push. Lista candidatos, comprueba los objetos salientes y después el índice; si la primera validación falla, se detiene. Las referencias podrían estar desactualizadas si no haces fetch.

Comandos útiles:

```powershell
git status
git branch -vv
git config --local --get equipo.rama
git lfs status
git lfs track
git lfs ls-files
git lfs fsck --dry-run --pointers HEAD
git lfs fsck --dry-run --objects HEAD
git log --oneline HEAD --not --remotes=origin
```

Códigos del lanzador: `0` ejecución correcta o cancelación voluntaria sin error; `1` error y operación detenida; `2` instalación completada, cerrar y reabrir el lanzador. Los errores de Git muestran el comando exacto y el código; `git config --get`, `show-ref --quiet` y `diff --quiet` tratan sus códigos esperados por separado.

## 7. Errores frecuentes

| Error | Qué hacer |
| --- | --- |
| `Modo Actualizar` no pertenece a ValidateSet | Sustituir BAT y PS1 por el conjunto de la misma versión. |
| Falta `equipo.rama` | Ejecutar Configurar con el árbol limpio; comprobar rama e identidad. |
| Git LFS no existe | Configurar ofrece instalación. Cerrar y abrir de nuevo tras instalar. |
| `index.lock` | Cerrar las otras operaciones Git y comprobar procesos. No borrar el lock si hay una operación activa. |
| Muchos `deleted` y `untracked` para los mismos archivos | No ejecutar commit, clean ni push. Revisar con el responsable; `git restore --staged .` puede recuperar el índice sin modificar los archivos de trabajo. |
| `does not have a commit checked out` | Revisar repositorios anidados accidentales; moverlos fuera tras confirmar que no contienen trabajo necesario. No borrar `.git` del proyecto. |
| `should have been a pointer, but wasn't` | Verificar `.gitattributes`, `git lfs fsck --pointers HEAD` y reparar las ramas afectadas de manera coordinada. No acumular stashes para el mismo error. |
| HTTP 408 / blobs pesados en commits pendientes | No repetir push a ciegas. Ver sección siguiente. |
| Divergencia o conflicto | No forzar nada; pedir ayuda y conservar el trabajo. |
| Autenticación | Verificar invitación, permisos y cuenta de GitHub. |

El script detiene eliminaciones de 20 o más archivos, o de al menos 5 que supongan la mitad o más de los archivos de HEAD. Este control es deliberadamente conservador (un renombrado puede contarse como borrado). Si el cambio masivo es intencional, revisarlo y gestionarlo manualmente con el responsable, no desactivar la protección sin comprobarlo. No admite submódulos/repositorios anidados nuevos, rutas especiales no interpretables ni sparse-checkout; esta decisión se ha tomado para el repositorio actual.

### Error de 582 MiB de Arthur: commits ya creados

El nuevo sistema detecta blobs normales pesados alcanzables desde HEAD que no están en las referencias remotas de origin. No modifica automáticamente commits anteriores. Añadir LFS en un commit posterior no elimina los blobs del anterior. Ejecutar primero:

```powershell
git fetch --prune origin
git status
git branch -vv
git log --oneline HEAD --not --remotes=origin
git lfs migrate info --pointers=ignore
git lfs migrate info --fixup
```

Enviar el resultado al responsable. Si se confirma que el problema está exclusivamente en commits no publicados, con el árbol limpio se puede crear una rama local de respaldo y estudiar `git lfs migrate import --fixup` (solo convierte archivos cubiertos por atributos de su commit; otros requieren reglas/patrones adecuados). No ejecutar la migración a ciegas: cambia identificadores de commits. No usar `--everything`, `git push --force` ni borrar la copia de respaldo. Antes de volver a subir, comprobar contenido, historial, punteros y ascendencia remota. Si el problema es de conexión o cuota, una migración no lo solucionará.

## 8. Seguridad y Windows

Los BAT usan `RemoteSigned` solo para el proceso PowerShell, no cambian la política global y no utilizan Bypass. Si Smart App Control bloquea un archivo descargado, inspeccionar su código, analizar con Defender y obtener el conjunto desde el repositorio de confianza o utilizar scripts firmados/aprobados por el administrador. No desactivar Smart App Control, Defender ni una política corporativa para ejecutar estos archivos. La firma de los scripts no está incluida. Si el equipo no admite scripts, se pueden ejecutar manualmente los comandos Git revisados.

El motor nunca elimina locks, no usa `git reset --hard`, `git clean`, `git rm --cached -r .`, push forzado ni reescritura automática de historial. Puede cambiar de rama en Configurar, crear merges/commits y actualizar el índice tras confirmación. Los hooks LFS se instalan localmente sin `--force`. Un fallo tras la preparación puede dejar cambios en el índice o en atributos; revisar `git status`. Los scripts no pueden impedir operaciones manuales fuera de ellos. El ruleset de GitHub debe aplicarse y comprobarse separadamente; no se ha verificado su estado efectivo. No compartir credenciales, tokens ni claves privadas en Git o capturas.

## 9. Validación y despliegue

Esta versión consolida los dos motores y los README anteriores. Se revisaron los archivos proporcionados y la semántica de los comandos Git/LFS; no se ha ejecutado el nuevo motor en Windows/PowerShell/Git LFS ni contra el repositorio privado. No se garantiza su funcionamiento hasta probarlo. Las pruebas de la versión anterior citadas en su README no son pruebas de esta versión. Antes de distribuir, usar un clon o repositorio de prueba y comprobar:

- Instalación de Git/LFS ausentes y configuración de la rama nueva/existente.
- Actualización limpia desde main y bloqueo por cambios/conflictos.
- Subida de archivo normal, archivo de prueba de 51 MiB y archivo pequeño `.osrm`; comprobar sus punteros con `git lfs ls-files`.
- Archivo ignorado, cancelación, borrado masivo, repo anidado y lock.
- Commit local con blob pesado creado sin LFS en un repositorio de prueba: debe impedir el push antes de crear otro commit.
- Descarga desde otro clon y prueba de WordPress/OSRM con Docker.

El sistema no despliega la aplicación. El futuro workflow de GitHub Actions puede desplegar cambios aprobados de `main` en el VPS con Docker y utilizar `lfs: true` en el checkout cuando necesite los datos. Mantener el código y la documentación alineados con las ramas acordadas.

Referencias oficiales: [Git para Windows](https://git-scm.com/install/windows), [Git LFS](https://git-lfs.com/), [git-lfs-track](https://github.com/git-lfs/git-lfs/blob/main/docs/man/git-lfs-track.adoc), [git-lfs-faq](https://github.com/git-lfs/git-lfs/blob/main/docs/man/git-lfs-faq.adoc), [git-lfs-migrate](https://github.com/git-lfs/git-lfs/blob/main/docs/man/git-lfs-migrate.adoc), [git-lfs-fsck](https://github.com/git-lfs/git-lfs/blob/main/docs/man/git-lfs-fsck.adoc).
