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

function tr_obtener_datos_aplicacion() {
    return array(
        'lugares' => tr_catalogo_lugares(),
        'catalogoVersion' => '2.0.0',
        'osrmUrl' => untrailingslashit(rest_url('toledo-rutas/v1/enrutar/route/v1'))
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

    $coordenadas = sanitize_text_field(
        $request->get_param('coordenadas')
    );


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

        'alternatives' =>
            $request->get_param('alternatives')
                ?: 'false',

        'steps' =>
            $request->get_param('steps')
                ?: 'true',

        'geometries' =>
            $request->get_param('geometries')
                ?: 'polyline',

        'overview' =>
            $request->get_param('overview')
                ?: 'full'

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