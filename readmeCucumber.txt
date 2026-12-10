
Documentación de Pruebas E2E con Cucumber y Playwright


1. Descripción General

Para validar de extremo a extremo (End-to-End) el funcionamiento de la aplicación TuRutaToledo desplegada en contenedores Docker (WordPress, MariaDB y los tres motores de enrutamiento OSRM: coche, bicicleta y a pie), se ha implementado una suite de pruebas automatizadas utilizando Cucumber.js (metodología BDD en lenguaje Gherkin) y Playwright (automatización de navegador real Chromium).

2. Arquitectura del Entorno de Pruebas

Las pruebas se han aislado en una carpeta independiente tests/ en la raíz del proyecto para no interferir con los archivos de producción de los plugins de WordPress ni aumentar el tamaño de las imágenes Docker:
Mostrar código
Descargar SVG del diagrama

3. Pasos de Instalación y Configuración


3.1. Creación de la estructura e inicialización de Node.js

Desde la raíz del proyecto, se creó la carpeta tests/ con sus subdirectorios (features, step_definitions y support) y se configuró el archivo tests/package.json:
json
{
  "name": "tests",
  "version": "1.0.0",
  "scripts": {
    "test": "cucumber-js --require step_definitions/**/*.js --require support/**/*.js"
  }
}

3.2. Instalación de dependencias y navegador

Dentro del directorio tests/, se instalaron las librerías necesarias para Cucumber, Playwright, la lectura de variables de entorno (.env) y el cliente de MariaDB, además del binario de Chromium:
powershell
cd tests
npm install --save-dev @cucumber/cucumber playwright mariadb dotenv
npx playwright install chromium

3.3. Control de versiones (.gitignore)

Para evitar subir dependencias pesadas al repositorio Git, se añadió la siguiente regla al archivo .gitignore raíz:
gitignore
# Librerias Cucumber
tests/node_modules/

4. Componentes de la Suite de Pruebas


4.1. Contexto y Ciclo de Vida (tests/support/world.js)

Configura el entorno global (CustomWorld) antes y después de cada escenario:
• Navegador: Lanza una instancia limpia de Chromium mediante Playwright apuntando a http://127.0.0.1:8080 (puerto expuesto por el contenedor toledo-rutas-wordpress).
• Timeouts: Establece un límite de 30 segundos por paso para absorber los tiempos de respuesta del cálculo de rutas en OSRM.
• Base de Datos: Carga las credenciales desde el archivo .env de la raíz del proyecto y expone un método auxiliar queryDb() mediante el driver mariadb para consultas SQL directas contra toledorutas.

4.2. Escenarios de Prueba (tests/features/calcular_ruta.feature)

Define en lenguaje natural (# language: es) las pruebas funcionales críticas del sistema:
1. Navegación y carga del mapa: Verifica que la portada carga correctamente, navega a la sección Mapas y comprueba que el shortcode [toledo_rutas] renderiza el lienzo de Leaflet (#tr-mapa).
2. Cálculo de rutas multimodales con OSRM (Esquema del escenario): Ejecuta tres iteraciones independientes (driving, bicycle y foot) seleccionando dos puntos del catálogo, pulsando Calcular Ruta, verificando la respuesta HTTP 200 OK del proxy REST (/wp-json/toledo-rutas/v1/enrutar/route/v1/{modo}/...), comprobando el trazado en pantalla (#tr-mapa .leaflet-overlay-pane path) y confirmando su almacenamiento en el historial.
3. Flujo completo de usuario y persistencia en MariaDB:
	• Registra un usuario nuevo con identificador único (turista_<timestamp>).
	• Inicia sesión en el portal (trt_login).
	• Calcula una ruta a pie (foot) y la guarda en el historial de usuario en MariaDB.
	• Accede a la sección Comunidad, publica la ruta calculada (trt_share) y la valora con 5 estrellas (trt_vote), verificando los avisos de confirmación en cada paso.

4.3. Definición de Pasos (tests/step_definitions/rutas.steps.js)

Traduce cada sentencia Gherkin a acciones reales del DOM sobre las vistas de portal-view.php y toledo-rutas.php (#tr-ruta-modo, #tr-ruta-origen, #tr-ruta-destino, #tr-btn-trazar, #registro, #login, .trt-share, etc.), interceptando las peticiones de red hacia la API REST de WordPress para garantizar que los contenedores osrm-car, osrm-bike y osrm-foot responden correctamente.

5. Guía de Ejecución

1. Levantar la infraestructura Docker desde la carpeta toledo-rutas/:powershell
docker compose up -d --remove-orphans
(Verificar que toledo-rutas-db esté en estado Healthy y toledo-rutas-wordpress y los contenedores OSRM estén iniciados).
2. Nota importante para compañeros de equipo
Cuando el resto del equipo descargue los cambios (Actualizar-Proyecto.bat o git pull), solo tendrán que entrar una única vez a la carpeta tests y ejecutar:
(En powershell)
npm install
npx playwright install chromium

3. Ejecutar la batería de pruebas desde la carpeta tests/:powershell
cd tests
npm test