const { Given, When, Then } = require('@cucumber/cucumber');
const assert = require('assert');

// Guardamos las credenciales generadas para reutilizarlas en el login del escenario completo
let usuarioActual = {};

Given('que accedo al portal TuRutaToledo', async function () {
  await this.page.goto(this.baseUrl);
  await this.page.waitForSelector('#trt-top');
});

When('pulso en el enlace {string}', async function (textoEnlace) {
  await this.page.click(`text="${textoEnlace}"`);
});

Then('debo ver el encabezado {string}', async function (textoEncabezado) {
  const h2 = await this.page.waitForSelector(`h2:has-text("${textoEncabezado}")`);
  assert.ok(h2, `No se encontró el encabezado: ${textoEncabezado}`);
});

Then('el contenedor del mapa de rutas debe estar visible', async function () {
  const mapaFrame = await this.page.waitForSelector('.trt-map-frame');
  const contenido = await mapaFrame.textContent();
  assert.ok(
    !contenido.includes('Activa primero el plugin Toledo Rutas'),
    'El shortcode [toledo_rutas] no está activo en WordPress'
  );
  // Usamos state: 'attached' porque Leaflet crea capas internas sin dimensiones directas
  await this.page.waitForSelector('#tr-mapa .leaflet-tile-pane', { state: 'attached' });
});

When('navego a la sección de {string}', async function (seccion) {
  await this.page.click(`#trt-menu a:has-text("${seccion}")`);
});

When('completo el formulario de registro con un usuario nuevo', async function () {
  await this.page.waitForSelector('#registro');
  const idUnico = Date.now();
  usuarioActual = {
    username: `turista_${idUnico}`,
    email: `turista_${idUnico}@ejemplo.com`,
    password: 'PasswordSegura1234!'
  };

  await this.page.fill('#registro input[name="username"]', usuarioActual.username);
  await this.page.fill('#registro input[name="email"]', usuarioActual.email);
  await this.page.fill('#registro input[name="password"]', usuarioActual.password);
  await this.page.fill('#registro input[name="password_confirm"]', usuarioActual.password);
  await this.page.check('#registro input[name="privacy"]');

  await this.page.click('#registro button[type="submit"]');
});

Then('debo ver el mensaje de confirmación {string}', async function (mensajeEsperado) {
  const aviso = await this.page.waitForSelector('.trt-auth-ok');
  const textoReal = await aviso.textContent();
  assert.strictEqual(textoReal.trim(), mensajeEsperado);
});

// --- PASOS DE OSRM Y CÁLCULO DE RUTAS ---

Given('que estoy en la sección de mapas del portal', async function () {
  await this.page.goto(this.baseUrl);
  await this.page.click('#trt-menu a:has-text("Mapas")');
  await this.page.waitForSelector('#tr-planificador');
  await this.page.waitForFunction(() => {
    const sel = document.getElementById('tr-ruta-origen');
    return sel && sel.options.length > 3;
  });
});

When('selecciono el modo de transporte {string}', async function (modo) {
  this.modoActual = modo;
  await this.page.selectOption('#tr-ruta-modo', modo);
});

When('elijo el primer y el segundo lugar del catálogo como origen y destino', async function () {
  const valores = await this.page.evaluate(() => {
    const origen = document.getElementById('tr-ruta-origen');
    const destino = document.getElementById('tr-ruta-destino');
    return {
      primerLugar: origen.options[3].value,
      segundoLugar: destino.options[4].value
    };
  });

  await this.page.selectOption('#tr-ruta-origen', valores.primerLugar);
  await this.page.selectOption('#tr-ruta-destino', valores.segundoLugar);
});

When('pulso el botón de calcular ruta', async function () {
  this.promesaOsrm = this.page.waitForResponse(response =>
    response.url().includes(`/toledo-rutas/v1/enrutar/route/v1/${this.modoActual}/`) &&
    response.request().method() === 'GET'
  );

  await this.page.click('#tr-btn-trazar');
});

Then('el contenedor OSRM responde correctamente y se muestra la información de la ruta', async function () {
  const respuestaOsrm = await this.promesaOsrm;
  assert.strictEqual(
    respuestaOsrm.status(),
    200,
    `El proxy OSRM (${this.modoActual}) devolvió error HTTP ${respuestaOsrm.status()}`
  );

  const jsonOsrm = await respuestaOsrm.json();
  assert.strictEqual(jsonOsrm.code, 'Ok', 'OSRM no devolvió code: Ok');

  const panelInfo = await this.page.waitForSelector('#tr-ruta-info', { state: 'visible' });
  const textoInfo = await panelInfo.textContent();
  assert.ok(textoInfo.trim().length > 0, 'El panel de información de la ruta está vacío');

  // state: 'attached' evita el timeout con los <path> auxiliares de Leaflet
  await this.page.waitForSelector('#tr-mapa .leaflet-overlay-pane path', { state: 'attached' });
});

Then('la ruta queda guardada en el historial del navegador', async function () {
  await this.page.waitForFunction(() => {
    const status = document.getElementById('trt-history-status');
    return status && status.textContent.includes('Ruta guardada en tu historial.');
  });
});

// --- NUEVOS PASOS: LOGIN, COMPARTIR EN COMUNIDAD Y VOTAR ---

When('inicio sesión con el usuario recién creado', async function () {
  // Tras registrarse, WordPress suele redirigir al formulario de login (#login)
  if (!(await this.page.$('#login'))) {
    await this.page.click('#trt-menu a:has-text("Iniciar sesión")');
  }
  await this.page.waitForSelector('#login');
  await this.page.fill('#login input[name="username"]', usuarioActual.username);
  await this.page.fill('#login input[name="password"]', usuarioActual.password);
  await this.page.click('#login button[type="submit"]');

  // Esperamos a que aparezca el enlace "Cerrar sesión" en el menú
  await this.page.waitForSelector('#trt-menu a:has-text("Cerrar sesión")');
});

When('calculo una ruta en modo {string} en la sección de mapas', async function (modo) {
  this.modoActual = modo;
  await this.page.click('#trt-menu a:has-text("Mapas")');
  await this.page.waitForSelector('#tr-planificador');
  await this.page.waitForFunction(() => {
    const sel = document.getElementById('tr-ruta-origen');
    return sel && sel.options.length > 3;
  });

  await this.page.selectOption('#tr-ruta-modo', modo);
  const valores = await this.page.evaluate(() => ({
    primerLugar: document.getElementById('tr-ruta-origen').options[3].value,
    segundoLugar: document.getElementById('tr-ruta-destino').options[4].value
  }));
  await this.page.selectOption('#tr-ruta-origen', valores.primerLugar);
  await this.page.selectOption('#tr-ruta-destino', valores.segundoLugar);

  const promesaOsrm = this.page.waitForResponse(r =>
    r.url().includes(`/toledo-rutas/v1/enrutar/route/v1/${modo}/`) && r.status() === 200
  );
  await this.page.click('#tr-btn-trazar');
  await promesaOsrm;

  // Esperamos a que AJAX guarde la ruta en MariaDB (user_meta de WordPress)
  await this.page.waitForFunction(() => {
    const status = document.getElementById('trt-history-status');
    return status && status.textContent.includes('Ruta guardada en tu historial.');
  });
});

When('comparto la ruta calculada con el título {string}', async function (tituloRuta) {
  await this.page.waitForSelector('.trt-share');
  // Esperamos a que el select #trt-share-route tenga al menos 1 ruta guardada (option[1])
  await this.page.waitForFunction(() => {
    const sel = document.getElementById('trt-share-route');
    return sel && sel.options.length > 1;
  });

  const primeraRutaId = await this.page.evaluate(() =>
    document.getElementById('trt-share-route').options[1].value
  );

  await this.page.selectOption('#trt-share-route', primeraRutaId);
  await this.page.fill('.trt-share input[name="title"]', tituloRuta);
  await this.page.fill('.trt-share textarea[name="description"]', 'Ruta verificada automáticamente mediante pruebas E2E con Cucumber y Playwright.');
  await this.page.check('.trt-share input[name="public_points"]');
  await this.page.click('.trt-share button[type="submit"]');
});

Then('debo ver el aviso de comunidad {string}', async function (mensajeEsperado) {
  const aviso = await this.page.waitForSelector('#comunidad .trt-auth-ok');
  const textoReal = await aviso.textContent();
  assert.strictEqual(textoReal.trim(), mensajeEsperado);
});

When('voto la ruta recién publicada con {int} estrellas', async function (estrellas) {
  // Localizamos la tarjeta <article> que contiene el título recién publicado
  const tarjeta = this.page.locator('#comunidad article.trt-card', {
    hasText: 'Paseo turístico automatizado'
  }).first();

  await tarjeta.locator('select[name="stars"]').selectOption(String(estrellas));
  await tarjeta.locator('form.trt-vote button[type="submit"]').click();
});
