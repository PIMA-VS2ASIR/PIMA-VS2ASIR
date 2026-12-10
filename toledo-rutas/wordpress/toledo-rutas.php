<?php
/**
 * Plugin Name: Toledo Rutas
 * Description: Aplicación turística interactiva con mapa y establecimientos.
 * Version: 2.0.3
 * Author: Proyecto ASIR
 */

if (!defined('ABSPATH')) {
    exit;
}


/**
 * ==========================================================
 * DATOS DE LA APLICACIÓN
 * ==========================================================
 */

require_once __DIR__ . '/datos/catalogo.php';

/**
 * URL base del proxy OSRM.
 *
 * Se construye a partir de la opción "home" de WordPress y no de rest_url(),
 * porque los plugins de traducción modifican rest_url() según el idioma
 * (prefijos /en/, parámetros ?lang=, etc.) y eso rompe la ruta /driving/...
 * que añade Leaflet Routing Machine.
 */
function tr_url_osrm_limpia() {

    $raiz = untrailingslashit( get_option( 'home' ) );

    $ruta = 'toledo-rutas/v1/enrutar/route/v1';

    if ( get_option( 'permalink_structure' ) ) {

        // Enlaces "bonitos": /wp-json/toledo-rutas/v1/...
        return $raiz . '/' . rest_get_url_prefix() . '/' . $ruta;
    }

    // Enlaces "Plano": index.php?rest_route=/toledo-rutas/v1/...
    // La ruta de OSRM se añade después con "&" (ver crearRouterOsrm en el JS).
    return $raiz . '/index.php?rest_route=/' . $ruta;
}

function tr_obtener_datos_aplicacion() {
    return array(
        'lugares' => tr_catalogo_lugares(),
        'catalogoVersion' => '2.0.0',
        'osrmUrl' => tr_url_osrm_limpia()
    );
}

/**
 * ==========================================================
 * CARGA DE CSS Y JAVASCRIPT
 * ==========================================================
 */

function tr_cargar_recursos() {

    /*
     * CDN correcta para Leaflet y Leaflet Routing Machine.
     */
    $domain = 'https://cdnjs.cloudflare.com';


    /*
     * Leaflet.
     */
    $leaflet_css =
        $domain .
        '/ajax/libs/leaflet/1.9.4/leaflet.css';

    $leaflet_js =
        $domain .
        '/ajax/libs/leaflet/1.9.4/leaflet.js';


    /*
     * Leaflet Routing Machine.
     */
    $lrm_css =
        $domain .
        '/ajax/libs/leaflet-routing-machine/3.2.12/leaflet-routing-machine.css';

    $lrm_js =
        $domain .
        '/ajax/libs/leaflet-routing-machine/3.2.12/leaflet-routing-machine.js';


    /*
     * Leaflet CSS.
     */
    wp_enqueue_style(
        'tr-leaflet',
        $leaflet_css,
        array(),
        '1.9.4'
    );


    /*
     * Leaflet JS.
     */
    wp_enqueue_script(
        'tr-leaflet',
        $leaflet_js,
        array(),
        '1.9.4',
        true
    );


    /*
     * Leaflet Routing Machine CSS.
     */
    wp_enqueue_style(
        'tr-lrm-css',
        $lrm_css,
        array('tr-leaflet'),
        '3.2.12'
    );


    /*
     * Leaflet Routing Machine JS.
     */
    wp_enqueue_script(
        'tr-lrm-js',
        $lrm_js,
        array('tr-leaflet'),
        '3.2.12',
        true
    );


    wp_enqueue_style('tr-cluster', 'https://cdnjs.cloudflare.com/ajax/libs/leaflet.markercluster/1.5.3/MarkerCluster.css', array('tr-leaflet'), '1.5.3');
    wp_enqueue_style('tr-cluster-default', 'https://cdnjs.cloudflare.com/ajax/libs/leaflet.markercluster/1.5.3/MarkerCluster.Default.css', array('tr-cluster'), '1.5.3');
    wp_enqueue_script('tr-cluster', 'https://cdnjs.cloudflare.com/ajax/libs/leaflet.markercluster/1.5.3/leaflet.markercluster.js', array('tr-leaflet'), '1.5.3', true);

    /*
     * CSS de nuestra aplicación.
     */
    wp_enqueue_style(
        'tr-app',
        plugin_dir_url(__FILE__) . 'assets/css/app.css',
        array(
            'tr-leaflet',
            'tr-lrm-css'
        ),
        '2.0.3'
    );


    /*
     * JavaScript de nuestra aplicación.
     */
    wp_enqueue_script(
        'tr-app',
        plugin_dir_url(__FILE__) . 'assets/js/app.js',
        array(
            'tr-leaflet',
            'tr-lrm-js',
            'tr-cluster'
        ),
        '2.0.3',
        true
    );


    /*
     * Datos PHP que necesita app.js.
     */
    wp_enqueue_style('tr-catalogo', plugin_dir_url(__FILE__) . 'assets/css/catalogo.css', array('tr-app'), '2.0.3');
    wp_add_inline_style('tr-app', <<<'TR_CSS'
.tr-mapa-contenedor { position: relative; }
.tr-buscador { position: absolute; top: 10px; left: 58px; width: min(240px, calc(100% - 150px)); z-index: 1001; }
.tr-buscar-input { width: 100%; box-sizing: border-box; padding: 6px 12px; border: 1px solid #cbd5e1; border-radius: 18px; box-shadow: 0 1px 4px rgba(0,0,0,.25); font-size: 13px; background: #fff; }
.tr-buscar-lista { list-style: none; margin: 4px 0 0; padding: 3px 0; background: #fff; border-radius: 10px; box-shadow: 0 3px 10px rgba(0,0,0,.25); max-height: 220px; overflow-y: auto; font-size: 13px; }
.tr-buscar-item { display: flex; flex-direction: column; padding: 5px 10px; cursor: pointer; }
.tr-buscar-item strong { font-size: 13px; }
.tr-buscar-item small { color: #64748b; font-size: 11px; }
.tr-buscar-item[aria-selected="true"], .tr-buscar-item:hover { background: #f1f5f9; }
.tr-buscar-vacio { padding: 6px 10px; color: #64748b; font-size: 12px; }
.tr-popup-btns { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 6px; }
.tr-popup-btns button { font-size: 11px; padding: 2px 7px; line-height: 1.3; border: 1px solid #cbd5e1; border-radius: 5px; background: #fff; cursor: pointer; }
.tr-buscar-lista[hidden] { display: none; }
.tr-buscar-item { display: flex; flex-direction: column; padding: 8px 14px; cursor: pointer; }
.tr-buscar-item small { color: #64748b; }
.tr-buscar-item[aria-selected="true"], .tr-buscar-item:hover { background: #f1f5f9; }
.tr-buscar-vacio { padding: 8px 14px; color: #64748b; }
.tr-guia-opciones { display: flex; flex-direction: column; gap: 6px; margin: 8px 0; }
.tr-voz-opcion { display: flex; align-items: center; gap: 8px; }
.tr-voz-opcion input { margin: 0; }
.tr-ayuda-voz { font-size: 12px; color: #475569; margin: 4px 0 8px; }
.tr-acciones-ruta { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 6px; }
.tr-acciones-ruta button { font-size: 12px; padding: 5px 8px; }
.tr-acciones-ruta button:disabled { opacity: .5; cursor: not-allowed; }
.tr-nav-estado { margin-top: 8px; padding: 8px 10px; font-size: 13px; border-radius: 8px; background: #eff6ff; color: #1e3a8a; }
.tr-nav-estado.tr-nav-alerta { background: #fef2f2; color: #991b1b; }
.tr-nav-banner { position: absolute; bottom: 14px; left: 50%; transform: translateX(-50%); z-index: 1001; width: min(440px, calc(100% - 24px)); display: flex; align-items: center; gap: 10px; padding: 10px 12px; background: #0f172a; color: #fff; border-radius: 12px; box-shadow: 0 4px 14px rgba(0,0,0,.35); box-sizing: border-box; }
.tr-nav-banner[hidden] { display: none; }
.tr-nav-flecha { font-size: 28px; line-height: 1; min-width: 34px; text-align: center; }
.tr-nav-texto { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.tr-nav-texto strong { font-size: 15px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.tr-nav-texto small { font-size: 12px; color: #cbd5e1; }
.tr-nav-boton { font-size: 12px; padding: 5px 8px; border-radius: 8px; border: 1px solid #334155; background: #1e293b; color: #fff; cursor: pointer; }
.tr-nav-boton[hidden] { display: none; }
.tr-mapa-aviso { background: #fff; border-radius: 10px; box-shadow: 0 2px 8px rgba(0,0,0,.3); padding: 6px 10px; font-size: 12px; max-width: min(240px, 60vw); }
.tr-mapa-aviso[hidden] { display: none; }
.tr-mapa-aviso-fila { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; line-height: 1.5; }
#tr-app .tr-buscar-input, #tr-app .tr-buscar-input:focus { color: #000; -webkit-text-fill-color: #000; background: #fff; }
#tr-app .tr-buscar-input::placeholder { color: #374151; opacity: 1; }
#tr-app .tr-buscar-lista { background: #fff; color: #000; }
#tr-app .tr-buscar-item, #tr-app .tr-buscar-item strong { color: #000; }
#tr-app .tr-buscar-item small { color: #1f2937; }
#tr-app .tr-buscar-item[aria-selected="true"], #tr-app .tr-buscar-item:hover { background: #e2e8f0; color: #000; }
#tr-app .tr-buscar-vacio { color: #1f2937; }
TR_CSS
    );

    $datos = tr_obtener_datos_aplicacion();


    /*
     * Creamos la variable global:
     *
     * trDatos
     *
     * antes de cargar app.js.
     */
    wp_add_inline_script(
        'tr-app',
        'var trDatos = ' . wp_json_encode($datos, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) . ';',
        'before'
    );
}

add_action(
    'wp_enqueue_scripts',
    'tr_cargar_recursos'
);


/**
 * ==========================================================
 * SHORTCODE
 * ==========================================================
 *
 * Uso:
 *
 * [toledo_rutas]
 */

function tr_mostrar_aplicacion() {

    ob_start();

    ?>

    <div id="tr-app">

        <!-- ==================================================
             FILTROS
        =================================================== -->

        <aside class="tr-filtros">

            <h2>Explora Toledo</h2>


            <label for="tr-tipo">
                Tipo de ruta
            </label>

            <select id="tr-tipo">
                <?php foreach (tr_catalogo_tipos() as $clave => $etiqueta): ?><option value="<?php echo esc_attr($clave); ?>"><?php echo esc_html($etiqueta); ?></option><?php endforeach; ?>
            </select>


            <label for="tr-zona">
                Zona
            </label>

            <select id="tr-zona">
                <?php foreach (tr_catalogo_zonas() as $clave => $etiqueta): ?><option value="<?php echo esc_attr($clave); ?>"><?php echo esc_html($etiqueta); ?></option><?php endforeach; ?>
            </select>


            <label for="tr-precio">
                Precio máximo
            </label>

            <select id="tr-precio">
                <option value="todos">Cualquier precio</option><option value="0">Gratuitos</option><option value="5">Hasta 5 €</option><option value="10">Hasta 10 €</option><option value="15">Hasta 15 €</option><option value="20">Hasta 20 €</option><option value="25">Hasta 25 €</option><option value="30">Hasta 30 €</option><option value="50">Hasta 50 €</option><option value="100">Hasta 100 €</option>
            </select>


            <label for="tr-valoracion">
                Valoración mínima
            </label>

            <select id="tr-valoracion">
                <option value="0">Cualquiera</option><option value="1">1 estrella o más</option><option value="2">2 estrellas o más</option><option value="3">3 estrellas o más</option><option value="3.5">3,5 estrellas o más</option><option value="4">4 estrellas o más</option><option value="4.5">4,5 estrellas o más</option><option value="4.8">4,8 estrellas o más</option>
            <option value="5">5 estrellas</option></select>


            <button
                type="button"
                id="tr-aplicar">

                Aplicar filtros

            </button>
            <button type="button" id="tr-restablecer" class="tr-btn-secundario">Restablecer filtros</button>
            <p id="tr-contador" aria-live="polite"></p>
            <p class="tr-catalogo-nota">Consulta la unidad de cada precio en su ficha. Los precios desconocidos no cumplen filtros numéricos.</p>
            <p class="tr-catalogo-nota">Datos: <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap contributors (ODbL)</a> y fuentes de cada ficha.</p>
        </aside>


        <!-- ==================================================
             MAPA
        =================================================== -->

        <section class="tr-mapa-contenedor">

            <div id="tr-nav-banner" class="tr-nav-banner" hidden>
                <span id="tr-nav-flecha" class="tr-nav-flecha" aria-hidden="true">⬆</span>
                <div class="tr-nav-texto">
                    <strong id="tr-nav-instruccion" aria-live="polite">Sigue la ruta</strong>
                    <small id="tr-nav-resumen"></small>
                </div>
                <button type="button" id="tr-nav-recentrar" class="tr-nav-boton" hidden>Recentrar</button>
                <button type="button" id="tr-nav-ruta" class="tr-nav-boton">Ver ruta</button>
            </div>

            <div class="tr-buscador" role="search">
                <input
                    type="search"
                    id="tr-buscar"
                    class="tr-buscar-input"
                    placeholder="Buscar lugares en Toledo…"
                    data-i18n-ph="busqueda_placeholder"
                    autocomplete="off"
                    role="combobox"
                    aria-autocomplete="list"
                    aria-expanded="false"
                    aria-controls="tr-buscar-lista"
                    aria-label="Buscar puntos de interés">
                <ul id="tr-buscar-lista" class="tr-buscar-lista" role="listbox" hidden></ul>
            </div>


            <div
                id="tr-mapa"
                style="width: 100%; height: 500px; min-height: 500px;"
                aria-label="Mapa turístico de Toledo">
            </div>

        </section>


        <!-- ==================================================
             PANEL DERECHO
        =================================================== -->

        <aside
            class="tr-ficha"
            aria-live="polite">


            <!-- ==============================================
                 PLANIFICADOR DE RUTA
            =============================================== -->

            <div
                id="tr-planificador"
                class="tr-modulo-ruta">


                <h2>
                    🧭 Planificador de Ruta
                </h2>


                <!-- MODO -->

                <div class="tr-grupo-campo">

                    <label for="tr-ruta-modo">
                        🚲 Modo de Transporte
                    </label>

                    <select id="tr-ruta-modo">

                        <option value="driving">
                            🚗 Coche
                        </option>

                        <option value="bicycle">
                            🚲 Bicicleta
                        </option>

                        <option value="foot">
                            🚶 Caminando
                        </option>

                    </select>

                </div>


                <!-- ORIGEN -->

                <div class="tr-grupo-campo">

                    <label for="tr-ruta-origen">
                        🟢 Punto de Origen
                    </label>

                    <select id="tr-ruta-origen">

                        <option value="">
                            -- Elige punto de origen --
                        </option>

                        <option value="gps">
                            📍 Mi ubicación actual (GPS)
                        </option>

                        <option value="mapa">
                            🗺️ Clicar punto en el mapa...
                        </option>

                    </select>

                </div>


                <!-- INVERTIR -->

                <div class="tr-fila-invertir">

                    <button
                        type="button"
                        id="tr-btn-invertir"
                        class="tr-btn-secundario"
                        title="Intercambiar origen y destino">

                        ⇅ Invertir puntos

                    </button>

                </div>


                <!-- DESTINO -->

                <div class="tr-grupo-campo">

                    <label for="tr-ruta-destino">
                        🏁 Punto de Destino
                    </label>

                    <select id="tr-ruta-destino">

                        <option value="">
                            -- Elige punto de destino --
                        </option>

                        <option value="gps">
                            📍 Mi ubicación actual (GPS)
                        </option>

                        <option value="mapa">
                            🗺️ Clicar punto en el mapa...
                        </option>

                    </select>

                </div>


                <div class="tr-grupo-campo"><h3>Paradas de mi ruta</h3><ol id="tr-paradas"></ol><p class="tr-catalogo-nota">Añade paradas desde la ficha de un lugar (máximo 23).</p></div>
                <!-- BOTONES -->

                <div class="tr-acciones-ruta">

                    <button
                        type="button"
                        id="tr-btn-trazar"
                        class="tr-btn-principal">

                        🧭 Calcular Ruta

                    </button>


                    <button
                        type="button"
                        id="tr-btn-limpiar"
                        class="tr-btn-peligro"
                        title="Borrar la ruta">

                        ✕ Limpiar

                    </button>

                </div>


                <!-- INFORMACIÓN DE LA RUTA -->

                <div
                    id="tr-ruta-info"
                    class="tr-ruta-info"
                    style="display: none;">
                </div>

                <div id="tr-nav-estado" class="tr-nav-estado" role="status" aria-live="polite" style="display: none;"></div>

            </div>


            <hr class="tr-separador">


            <!-- ==============================================
                 FICHA DEL LUGAR
            =============================================== -->

            <div id="tr-detalle">

                <h2>
                    Selecciona un lugar
                </h2>

                <p>
                    Pulsa un marcador del mapa para ver su información
                    y trazar rutas hacia o desde él.
                </p>

            </div>

        </aside>

    </div>

    <?php

    return ob_get_clean();
}


add_shortcode(
    'toledo_rutas',
    'tr_mostrar_aplicacion'
);


/**
 * ==========================================================
 * PROXY OSRM
 * ==========================================================
 *
 * Recibe las peticiones de Leaflet Routing Machine
 * y las envía al contenedor OSRM correspondiente.
 */

function tr_registrar_proxy_osrm() {

    register_rest_route(

        'toledo-rutas/v1',

        '/enrutar/route/v1/(?P<modo>driving|bicycle|foot)/(?P<coordenadas>[^/]+)',

        array(

            'methods' => 'GET',

            'callback' => 'tr_callback_proxy_osrm',

            'permission_callback' => '__return_true'

        )
    );
}


add_action(
    'rest_api_init',
    'tr_registrar_proxy_osrm'
);


/**
 * Callback del proxy OSRM.
 */

function tr_callback_proxy_osrm($request) {


    /**
     * ------------------------------------------------------
     * 1. MODO DE TRANSPORTE
     * ------------------------------------------------------
     */

    $modo = sanitize_text_field(
        $request->get_param('modo')
    );


    /**
     * ------------------------------------------------------
     * 2. COORDENADAS
     * ------------------------------------------------------
     *
     * Ejemplo:
     *
     * -4.0232,39.8579;-4.0226,39.8589
     */

    /*
     * Con enlaces "Plano" de WordPress la URL llega como
     * ?rest_route=.../coords?overview=false&...
     * y la parte "?overview=..." queda pegada al último par de coordenadas.
     */
    $coordenadas_crudas = (string) $request->get_param('coordenadas');
    $partes_coordenadas = explode('?', $coordenadas_crudas, 2);

    $coordenadas = sanitize_text_field($partes_coordenadas[0]);

    $consulta_pegada = array();
    if (isset($partes_coordenadas[1])) {
        parse_str($partes_coordenadas[1], $consulta_pegada);
    }

    // Valor de un parámetro OSRM: petición REST, luego consulta pegada, luego valor por defecto
    $parametro = function ($nombre, $defecto) use ($request, $consulta_pegada) {

        $valor = $request->get_param($nombre);

        if ($valor === null || $valor === '') {
            $valor = isset($consulta_pegada[$nombre]) ? $consulta_pegada[$nombre] : '';
        }

        return $valor !== '' ? sanitize_text_field((string) $valor) : $defecto;
    };


    /**
     * ------------------------------------------------------
     * 3. CONTENEDORES OSRM
     * ------------------------------------------------------
     */

    $aliases = array(

        'driving' =>
            'http://osrm-car:5000',

        'bicycle' =>
            'http://osrm-bike:5000',

        'foot' =>
            'http://osrm-foot:5000'

    );


    /**
     * ------------------------------------------------------
     * 4. VALIDAR EL MODO
     * ------------------------------------------------------
     */

    if (!isset($aliases[$modo])) {

        return new WP_REST_Response(

            array(
                'error' =>
                    'Modo de transporte no válido'
            ),

            400
        );
    }


    /**
     * ------------------------------------------------------
     * 5. VALIDAR COORDENADAS
     * ------------------------------------------------------
     */

    if (empty($coordenadas)) {

        return new WP_REST_Response(

            array(
                'error' =>
                    'No se han recibido coordenadas'
            ),

            400
        );
    }


    /*
     * Validar que las coordenadas tengan el formato:
     * longitud,latitud;longitud,latitud
     */
    $pares = explode(';', $coordenadas);

    if (count($pares) < 2 || count($pares) > 25) {

        return new WP_REST_Response(

            array(
                'error' =>
                    'Número de coordenadas no válido'
            ),

            400
        );
    }


    foreach ($pares as $par) {

        $coordenada = explode(',', $par);

        if (
            count($coordenada) !== 2 ||
            !is_numeric($coordenada[0]) ||
            !is_numeric($coordenada[1])
        ) {

            return new WP_REST_Response(

                array(
                    'error' =>
                        'Formato de coordenadas no válido'
                ),

                400
            );
        }


        $lng = (float) $coordenada[0];
        $lat = (float) $coordenada[1];


        if (
            $lng < -180 ||
            $lng > 180 ||
            $lat < -90 ||
            $lat > 90
        ) {

            return new WP_REST_Response(

                array(
                    'error' =>
                        'Coordenadas fuera de rango'
                ),

                400
            );
        }
    }


    /**
     * ------------------------------------------------------
     * 6. SELECCIONAR CONTENEDOR
     * ------------------------------------------------------
     */

    $base_url = $aliases[$modo];


    /**
     * ------------------------------------------------------
     * 7. PARÁMETROS OSRM
     * ------------------------------------------------------
     */

    $parametros = array(

        'alternatives' => $parametro('alternatives', 'false'),
        'steps'        => $parametro('steps', 'true'),
        'geometries'   => $parametro('geometries', 'polyline'),
        'overview'     => $parametro('overview', 'full')

    );


    /**
     * ------------------------------------------------------
     * 8. CONSTRUIR URL INTERNA DE OSRM
     * ------------------------------------------------------
     *
     * Ejemplo coche:
     *
     * http://osrm-car:5000/
     * route/v1/driving/
     * -4.0232,39.8579;-4.0226,39.8589
     */

    $url_final =
        $base_url .
        '/route/v1/' .
        $modo .
        '/' .
        $coordenadas .
        '?' .
        http_build_query($parametros);


    /**
     * ------------------------------------------------------
     * 9. PETICIÓN A OSRM
     * ------------------------------------------------------
     */

    $max_intentos = 3;
    $respuesta = null;


    for (
        $intento = 1;
        $intento <= $max_intentos;
        $intento++
    ) {

        $respuesta = wp_remote_get(

            $url_final,

            array(
                'timeout' => 15
            )
        );


        if (!is_wp_error($respuesta)) {
            break;
        }


        if ($intento < $max_intentos) {

            /*
             * Esperamos 250 ms antes de volver a intentarlo.
             * Esto ayuda si OSRM todavía está terminando de arrancar.
             */
            usleep(250000);
        }
    }


    /**
     * ------------------------------------------------------
     * 10. ERROR DE CONEXIÓN
     * ------------------------------------------------------
     */

    if (is_wp_error($respuesta)) {

        return new WP_REST_Response(

            array(
                'error' =>
                    'No se pudo conectar con el motor OSRM'
            ),

            502
        );
    }


    /**
     * ------------------------------------------------------
     * 11. CÓDIGO HTTP DE OSRM
     * ------------------------------------------------------
     */

    $codigo_http =
        wp_remote_retrieve_response_code(
            $respuesta
        );


    /**
     * ------------------------------------------------------
     * 12. RESPUESTA JSON
     * ------------------------------------------------------
     */

    $cuerpo =
        wp_remote_retrieve_body(
            $respuesta
        );


    $datos =
        json_decode(
            $cuerpo,
            true
        );


    /**
     * ------------------------------------------------------
     * 13. COMPROBAR JSON
     * ------------------------------------------------------
     */

    if ($datos === null) {

        return new WP_REST_Response(

            array(
                'error' =>
                    'OSRM devolvió una respuesta no válida'
            ),

            502
        );
    }


    /**
     * ------------------------------------------------------
     * 14. DEVOLVER RESPUESTA A LEAFLET
     * ------------------------------------------------------
     */

    return new WP_REST_Response(
        $datos,
        $codigo_http
    );
}


/**
 * ==========================================================
 * ACTIVACIÓN DEL PLUGIN
 * ==========================================================
 */

function tr_activar_plugin_rutas() {

    /*
     * Registramos temporalmente la ruta REST.
     */
    tr_registrar_proxy_osrm();


    /*
     * Actualizamos las reglas de WordPress.
     */
    flush_rewrite_rules();
}


register_activation_hook(
    __FILE__,
    'tr_activar_plugin_rutas'
);