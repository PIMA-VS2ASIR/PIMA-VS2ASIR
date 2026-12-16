document.addEventListener("DOMContentLoaded", function () {
    const contenedor = document.getElementById("tr-app");

    if (!contenedor || typeof L === "undefined") {
        return;
    }

    // 1. Configuración de idioma español para Leaflet Routing Machine
    if (L.Routing && L.Routing.Localization) {
        L.Routing.Localization["es"] = {
            directions: {
                N: "norte",
                NE: "noreste",
                E: "este",
                SE: "sureste",
                S: "sur",
                SW: "suroeste",
                W: "oeste",
                NW: "noroeste",
                SlightRight: "levemente a la derecha",
                Right: "a la derecha",
                SharpRight: "pronunciado a la derecha",
                SlightLeft: "levemente a la izquierda",
                Left: "a la izquierda",
                SharpLeft: "pronunciado a la izquierda",
                Uturn: "cambio de sentido"
            },

            instructions: {
                Head: ["Dirígete al {dir}", " por {path}"],
                Continue: ["Continúa hacia el {dir}", " por {path}"],
                TurnAround: ["Da la vuelta"],
                WaypointReached: ["Punto intermedio alcanzado"],
                Roundabout: ["En la rotonda, toma la {exitStr} salida hacia {path}"],
                DestinationReached: ["Has llegado a tu destino"],
                Fork: ["En la bifurcación, toma {modifier} hacia {path}"],
                Merge: ["Incorpórate {modifier} a {path}"],
                OnRamp: ["Toma el ramal {modifier} hacia {path}"],
                OffRamp: ["Toma la salida {modifier} hacia {path}"],
                EndOfRoad: ["Al final de la calle, gira {modifier} hacia {path}"],
                Onto: "hacia {path}"
            },

            formatOrder: function (n) {
                return n + "ª";
            }
        };
    }

    // 2. Inicialización del mapa en Toledo
    const mapa = L.map("tr-mapa").setView(
        [39.858, -4.023],
        15
    );

    L.tileLayer(
        "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            attribution:
                '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',

            maxZoom: 19
        }
    ).addTo(mapa);

    // 3. Variables de estado
    const lugares =
        typeof trDatos !== "undefined" &&
        trDatos.lugares
            ? trDatos.lugares
            : [];

    const osrmUrl =
        typeof trDatos !== "undefined" &&
        trDatos.osrmUrl
            ? trDatos.osrmUrl
            : null;

    const marcadores = new Map();
    const grupoLugares = typeof L.markerClusterGroup === "function" ? L.markerClusterGroup({chunkedLoading: false, maxClusterRadius: 45, spiderfyOnMaxZoom: true}) : L.layerGroup();
    grupoLugares.addTo(mapa);
    const TIPOS = {
        monumento: ["Monumento histórico", "🏛", "#2563eb"], museo: ["Museo", "🖼", "#9333ea"],
        iglesia: ["Iglesia o catedral", "⛪", "#b8860b"], sinagoga: ["Sinagoga", "✡", "#b8860b"], mezquita: ["Mezquita", "☪", "#b8860b"], convento: ["Convento o monasterio", "✦", "#b8860b"],
        muralla: ["Puerta o muralla", "🏰", "#2563eb"], puente: ["Puente histórico", "🌉", "#2563eb"], mirador: ["Mirador", "◉", "#ca8a04"], parque: ["Parque o jardín", "🌳", "#15803d"], naturaleza: ["Espacio natural", "🌿", "#15803d"], arqueologia: ["Yacimiento arqueológico", "🏺", "#2563eb"],
        restaurante: ["Restaurante", "🍴", "#ea580c"], bar: ["Bar o taberna", "🍷", "#dc2626"], cafe: ["Cafetería", "☕", "#92400e"], dulce: ["Heladería o pastelería", "🍦", "#a16207"], cocteleria: ["Coctelería", "🍸", "#db2777"], pub: ["Pub", "♫", "#db2777"], discoteca: ["Discoteca", "♫", "#db2777"], comercial: ["Centro comercial", "🛍", "#475569"], ocio: ["Ocio", "🎭", "#0d9488"], cultura: ["Interés cultural", "📚", "#7c3aed"], turismo_info: ["Oficina de turismo", "ℹ", "#0e7490"], transporte: ["Estación de transporte", "🚉", "#64748b"], parking: ["Aparcamiento", "P", "#64748b"], hotel: ["Hotel", "🏨", "#0284c7"]
    };
    function infoTipo(tipo) { return TIPOS[tipo] || ["Lugar", "📍", "#64748b"]; }
    function crearIconoLugar(lugar) {
        const t=infoTipo(lugar.tipo);
        return L.divIcon({className:"tr-marcador-lugar", html:`<span class="tr-icono-poi" style="background:${t[2]}">${t[1]}${lugar.destacado?'<b>★</b>':''}</span>`,iconSize:[32,32],iconAnchor:[16,16],popupAnchor:[0,-16]});
    }
    function puntoDeLugar(l) { return {id:l.id,tipo:"lugar",nombre:l.nombre,lat:l.lat,lng:l.lng}; }
    function textoPrecio(l) {
        if (typeof l.precio !== "number") return "Precio no disponible";
        if(l.precio===0) return "Gratis";
        return `${l.precio}${typeof l.precio_max==="number"&&l.precio_max!==l.precio?"–"+l.precio_max:""} €${l.unidad_precio?" / "+l.unidad_precio:""}`;
    }
    function urlSegura(u) { try { const x=new URL(u); return ["http:","https:"].includes(x.protocol)?x.href:null; } catch (_) {return null;} }
    let paradas = [];
    function renderParadas() {
        const lista=document.getElementById("tr-paradas"); if(!lista)return; lista.replaceChildren();
        paradas.forEach((p,i)=>{const li=document.createElement("li"); const text=document.createElement("span"); text.textContent=p.nombre; const b=document.createElement("button"); b.type="button"; b.textContent="Quitar"; b.addEventListener("click",()=>{paradas.splice(i,1);renderParadas();if(puntoOrigen&&puntoDestino)trazarRuta();});li.append(text,b);lista.append(li);});
    }
    function agregarParada(l) {
        if(paradas.length>=23){mostrarMensajeRuta("Máximo 23 paradas intermedias.",true);return;}
        if(paradas.some(p=>p.id===l.id)){mostrarMensajeRuta("Este lugar ya es una parada.",true);return;}
        paradas.push(puntoDeLugar(l));renderParadas();if(puntoOrigen&&puntoDestino)trazarRuta();else mostrarMensajeRuta("Parada añadida. Selecciona origen y destino.");
    }


    let seleccionActual =
        null;

    let controlRuta =
        null;

    let peticionActualId =
        0;

    let puntoOrigen =
        null;

    let puntoDestino =
        null;

    let modoSeleccionMapa =
        null;

    // Referencias DOM

    const detalle =
        document.getElementById(
            "tr-detalle"
        );

    const selectModo =
        document.getElementById(
            "tr-ruta-modo"
        );

    const tipoSelect =
        document.getElementById(
            "tr-tipo"
        );

    const zonaSelect =
        document.getElementById(
            "tr-zona"
        );

    const precioSelect =
        document.getElementById(
            "tr-precio"
        );

    const valoracionSelect =
        document.getElementById(
            "tr-valoracion"
        );

    const selectOrigen =
        document.getElementById(
            "tr-ruta-origen"
        );

    const selectDestino =
        document.getElementById(
            "tr-ruta-destino"
        );

    const btnInvertir =
        document.getElementById(
            "tr-btn-invertir"
        );

    const btnTrazar =
        document.getElementById(
            "tr-btn-trazar"
        );

    const btnLimpiar =
        document.getElementById(
            "tr-btn-limpiar"
        );

    const rutaInfo =
        document.getElementById(
            "tr-ruta-info"
        );

    // Respaldo: añadir GPS como destino si el HTML no lo trae
    if (
        selectDestino &&
        !selectDestino.querySelector(
            'option[value="gps"]'
        )
    ) {

        const optGpsDestino =
            document.createElement(
                "option"
            );

        optGpsDestino.value =
            "gps";

        optGpsDestino.textContent =
            "📍 Mi ubicación actual (GPS)";

        const opcionMapaDestino =
            selectDestino.querySelector(
                'option[value="mapa"]'
            );

        if (opcionMapaDestino) {

            selectDestino.insertBefore(
                optGpsDestino,
                opcionMapaDestino
            );

        } else {

            selectDestino.appendChild(
                optGpsDestino
            );
        }
    }

    // Icono personalizado para puntos de ruta
    function crearIconoRuta(
        tipo,
        letra
    ) {

        return L.divIcon({

            className:
                "tr-custom-marker",

            html:
                `<div class="tr-pin-ruta tr-pin-${tipo}">
                    <span>${letra}</span>
                </div>`,

            iconSize:
                [28, 28],

            iconAnchor:
                [14, 28],

            popupAnchor:
                [0, -28]
        });
    }

    // Mensajes de ruta
    function mostrarMensajeRuta(
        texto,
        esAlerta = false
    ) {

        if (!rutaInfo) {
            return;
        }

        if (!texto) {

            rutaInfo.style.display =
                "none";

            rutaInfo.textContent =
                "";

            rutaInfo.classList.remove(
                "tr-alerta"
            );

            return;
        }

        rutaInfo.textContent =
            texto;

        rutaInfo.style.display =
            "block";

        if (esAlerta) {

            rutaInfo.classList.add(
                "tr-alerta"
            );

        } else {

            rutaInfo.classList.remove(
                "tr-alerta"
            );
        }
    }

    // 4. Poblar selectores
    function poblarSelectores() {

        if (
            !selectOrigen ||
            !selectDestino
        ) {
            return;
        }

        lugares.forEach(
            function (lugar) {

                const optOri =
                    document.createElement(
                        "option"
                    );

                optOri.value =
                    lugar.id;

                optOri.textContent =
                    lugar.nombre;

                selectOrigen.appendChild(
                    optOri
                );

                const optDest =
                    document.createElement(
                        "option"
                    );

                optDest.value =
                    lugar.id;

                optDest.textContent =
                    lugar.nombre;

                selectDestino.appendChild(
                    optDest
                );
            }
        );
    }

    poblarSelectores();

    // 5. Calcular y trazar ruta
    function trazarRuta() {

        if (
            !puntoOrigen ||
            !puntoDestino
        ) {

            if (
                !puntoOrigen &&
                !puntoDestino
            ) {

                mostrarMensajeRuta(
                    "Por favor, selecciona un origen y un destino.",
                    true
                );

            } else if (
                !puntoOrigen
            ) {

                mostrarMensajeRuta(
                    "Falta indicar el punto de origen.",
                    true
                );

            } else {

                mostrarMensajeRuta(
                    "Falta indicar el punto de destino.",
                    true
                );
            }

            return;
        }

        peticionActualId++;

        const miPeticionId =
            peticionActualId;

        if (controlRuta) {

            mapa.removeControl(
                controlRuta
            );

            controlRuta =
                null;
        }

        const panelResidual =
            contenedor.querySelector(
                ".leaflet-routing-container"
            );

        if (panelResidual) {

            panelResidual.remove();
        }

        const modoActivo =
            selectModo
                ? selectModo.value
                : "driving";

        const textosModo = {

            driving:
                "en coche",

            bicycle:
                "en bicicleta",

            foot:
                "caminando"
        };

        if (!osrmUrl) {

            mostrarMensajeRuta(
                "No se ha podido obtener la URL del servicio de rutas.",
                true
            );

            return;
        }

        mostrarMensajeRuta(
            `Calculando mejor ruta ${textosModo[modoActivo]} con OSRM...`
        );

        try {

            controlRuta =
                L.Routing.control({

                    waypoints: [puntoOrigen, ...paradas, puntoDestino].map(p => L.latLng(p.lat, p.lng)),
                    addWaypoints: false,

                    router:
                        L.Routing.osrmv1({

                            serviceUrl:
                                osrmUrl,

                            profile:
                                modoActivo,

                            useHints:
                                false,

                            language:
                                "es"

                        }),

                    formatter:
                        new L.Routing.Formatter({

                            language:
                                "es",

                            units:
                                "metric",

                            roundingSensitivity:
                                1

                        }),

                    routeWhileDragging:
                        false,

                    showAlternatives:
                        true,

                    collapsible:
                        true,

                    // RUTA PRINCIPAL: AZUL
                    lineOptions: {
                        styles: [
                            {
                                color: "#38bdf8",
                                opacity: 0.95,
                                weight: 7
                            }
                        ]
                    },

                    // RUTA ALTERNATIVA: NARANJA
                    altLineOptions: {
                        styles: [
                            {
                                color: "#f59e0b",
                                opacity: 0.85,
                                weight: 6
                            }
                        ]
                    },

                createMarker: function (i, wp, total) {
                    const esOrigen=i===0, esDestino=i===total-1;
                    const punto=esOrigen?puntoOrigen:esDestino?puntoDestino:paradas[i-1];
                    const etiqueta=esOrigen?"Origen":esDestino?"Destino":`Parada ${i}`;
                    const letra=esOrigen?"A":esDestino?"B":String(i);
                    const caja=document.createElement("span"); caja.textContent=etiqueta+": "+(punto?punto.nombre:"");
                    return L.marker(wp.latLng,{icon:crearIconoRuta(esOrigen?"origen":esDestino?"destino":"parada",letra),draggable:esOrigen||esDestino}).bindPopup(caja);
                }
            }).addTo(mapa);

            controlRuta.on(
                "routesfound",
                function (e) {

                    if (
                        miPeticionId !==
                        peticionActualId
                    ) {
                        return;
                    }

                    const rutas =
                        e.routes;

                    if (
                        rutas &&
                        rutas.length > 0
                    ) {

                        const ruta =
                            rutas[0];

                        const distanciaKm =
                            (
                                ruta.summary.totalDistance /
                                1000
                            ).toFixed(1);

                        const minutos =
                            Math.round(
                                ruta.summary.totalTime /
                                60
                            );

                        mostrarMensajeRuta(
                            `✓ Ruta trazada: ${distanciaKm} km (~${minutos} min ${textosModo[modoActivo]}).`
                        );
                    const points= ruta.inputWaypoints || (controlRuta && controlRuta.getWaypoints());
                    const nombres=[puntoOrigen,...paradas,puntoDestino];
                    if(points && points.length===nombres.length) {
                        const serial=points.map((wp,i)=>{const p=wp.latLng||wp; const n=nombres[i]; const same=n&&Math.abs(n.lat-p.lat)<0.00005&&Math.abs(n.lng-p.lng)<0.00005;return {name:same?n.nombre:`Punto (${p.lat.toFixed(5)}, ${p.lng.toFixed(5)})`,lat:p.lat,lng:p.lng};});
                        window.dispatchEvent(new CustomEvent("trt:route-calculated",{detail:{mode:modoActivo,origin:serial[0],destination:serial[serial.length-1],stops:serial.slice(1,-1),km:Number(distanciaKm),minutes:minutos,autoBridge:true}}));
                    }


                    } else {

                        mostrarMensajeRuta(
                            "No se encontró ninguna ruta válida entre estos puntos.",
                            true
                        );
                    }
                }
            );

            controlRuta.on(
                "routingerror",
                function (err) {

                    if (
                        miPeticionId !==
                        peticionActualId
                    ) {
                        return;
                    }

                    console.error(
                        "Error al calcular ruta OSRM:",
                        err
                    );

                    mostrarMensajeRuta(
                        "No se pudo calcular la ruta. Verifica que el contenedor OSRM de ese perfil está activo.",
                        true
                    );
                }
            );

            controlRuta.on("waypointschanged",function(e){
                if(miPeticionId!==peticionActualId || !e.waypoints || e.waypoints.length<2)return;
                const w=e.waypoints;
                function sync(p,wp,sel){if(!p||!wp||!wp.latLng)return p; const q=wp.latLng;if(Math.abs(p.lat-q.lat)<1e-8&&Math.abs(p.lng-q.lng)<1e-8)return p; if(sel)sel.value="mapa";return {tipo:"mapa",nombre:`Punto modificado (${q.lat.toFixed(5)}, ${q.lng.toFixed(5)})`,lat:q.lat,lng:q.lng};}
                puntoOrigen=sync(puntoOrigen,w[0],selectOrigen);
                puntoDestino=sync(puntoDestino,w[w.length-1],selectDestino);
            });

        } catch (error) {

            console.error(
                error
            );

            mostrarMensajeRuta(
                "Error al inicializar la ruta.",
                true
            );
        }
    }

    // Cambio de vehículo
    if (selectModo) {

        selectModo.addEventListener(
            "change",
            function () {

                if (
                    puntoOrigen &&
                    puntoDestino
                ) {

                    trazarRuta();
                }
            }
        );
    }

    // 6. Asignar origen
    function establecerOrigen(
        punto,
        actualizarSelect = true
    ) {

        puntoOrigen =
            punto;

        if (
            actualizarSelect &&
            selectOrigen
        ) {

            if (punto.id) {

                selectOrigen.value =
                    String(
                        punto.id
                    );

            } else if (
                punto.tipo ===
                "gps"
            ) {

                selectOrigen.value =
                    "gps";

            } else {

                selectOrigen.value =
                    "mapa";
            }
        }

        if (puntoDestino) {

            trazarRuta();

        } else {

            mostrarMensajeRuta(
                `🟢 Origen fijado: "${punto.nombre}". Ahora elige un destino.`
            );
        }
    }

    // Asignar destino
    function establecerDestino(
        punto,
        actualizarSelect = true
    ) {

        puntoDestino =
            punto;

        if (
            actualizarSelect &&
            selectDestino
        ) {

            if (punto.id) {

                selectDestino.value =
                    String(
                        punto.id
                    );

            } else if (
                punto.tipo ===
                "gps"
            ) {

                selectDestino.value =
                    "gps";

            } else {

                selectDestino.value =
                    "mapa";
            }
        }

        if (puntoOrigen) {

            trazarRuta();

        } else {

            mostrarMensajeRuta(
                `🏁 Destino fijado: "${punto.nombre}". Ahora elige un origen.`
            );
        }
    }

    // 7. Geolocalización
    function activarGPS(
        destino = "origen"
    ) {

        if (
            !navigator.geolocation
        ) {

            mostrarMensajeRuta(
                "Tu navegador no soporta geolocalización.",
                true
            );

            return;
        }

        mostrarMensajeRuta(
            "Obteniendo tu ubicación por GPS..."
        );

        navigator.geolocation.getCurrentPosition(

            function (pos) {

                const punto = {

                    tipo:
                        "gps",

                    nombre:
                        "Mi ubicación actual",

                    lat:
                        pos.coords.latitude,

                    lng:
                        pos.coords.longitude
                };

                if (
                    destino ===
                    "destino"
                ) {

                    establecerDestino(
                        punto,
                        false
                    );

                    if (
                        selectDestino
                    ) {

                        selectDestino.value =
                            "gps";
                    }

                } else {

                    establecerOrigen(
                        punto,
                        false
                    );

                    if (
                        selectOrigen
                    ) {

                        selectOrigen.value =
                            "gps";
                    }
                }

                mapa.flyTo(
                    [
                        punto.lat,
                        punto.lng
                    ],
                    16
                );
            },

            function (err) {

                console.warn(
                    "Error geolocalización:",
                    err
                );

                mostrarMensajeRuta(
                    "No se pudo obtener tu ubicación (permiso denegado o sin cobertura).",
                    true
                );

                if (
                    destino ===
                    "destino"
                ) {

                    if (
                        selectDestino
                    ) {

                        selectDestino.value =
                            "";
                    }

                } else {

                    if (
                        selectOrigen
                    ) {

                        selectOrigen.value =
                            "";
                    }
                }
            },

            {
                enableHighAccuracy:
                    true,

                timeout:
                    10000,

                maximumAge:
                    0
            }
        );
    }

    // 8. Eventos selector origen
    if (selectOrigen) {

        selectOrigen.addEventListener(
            "change",
            function () {

                const val =
                    this.value;

                if (!val) {

                    puntoOrigen =
                        null;

                    mostrarMensajeRuta(
                        ""
                    );

                    return;
                }

                if (
                    val ===
                    "gps"
                ) {

                    activarGPS(
                        "origen"
                    );

                } else if (
                    val ===
                    "mapa"
                ) {

                    modoSeleccionMapa =
                        "origen";

                    mostrarMensajeRuta(
                        "Haz clic en cualquier punto del mapa para fijar el ORIGEN."
                    );

                } else {

                    const lugar =
                        lugares.find(
                            l =>
                                l.id ===
                                Number(val)
                        );

                    if (lugar) {

                        establecerOrigen(
                            {
                                id:
                                    lugar.id,

                                tipo:
                                    "lugar",

                                nombre:
                                    lugar.nombre,

                                lat:
                                    lugar.lat,

                                lng:
                                    lugar.lng
                            },

                            false
                        );
                    }
                }
            }
        );
    }

    // Evento selector destino
    if (selectDestino) {

        selectDestino.addEventListener(
            "change",
            function () {

                const val =
                    this.value;

                if (!val) {

                    puntoDestino =
                        null;

                    mostrarMensajeRuta(
                        ""
                    );

                    return;
                }

                if (
                    val ===
                    "gps"
                ) {

                    activarGPS(
                        "destino"
                    );

                } else if (
                    val ===
                    "mapa"
                ) {

                    modoSeleccionMapa =
                        "destino";

                    mostrarMensajeRuta(
                        "Haz clic en cualquier punto del mapa para fijar el DESTINO."
                    );

                } else {

                    const lugar =
                        lugares.find(
                            l =>
                                l.id ===
                                Number(val)
                        );

                    if (lugar) {

                        establecerDestino(
                            {
                                id:
                                    lugar.id,

                                tipo:
                                    "lugar",

                                nombre:
                                    lugar.nombre,

                                lat:
                                    lugar.lat,

                                lng:
                                    lugar.lng
                            },

                            false
                        );
                    }
                }
            }
        );
    }

    // Invertir origen/destino
    if (btnInvertir) {

        btnInvertir.addEventListener(
            "click",
            function () {

                if (
                    !puntoOrigen &&
                    !puntoDestino
                ) {

                    mostrarMensajeRuta(
                        "Selecciona al menos un punto para intercambiar.",
                        true
                    );

                    return;
                }

                const temp =
                    puntoOrigen;

                puntoOrigen =
                    puntoDestino;

                puntoDestino =
                    temp;
                paradas.reverse(); renderParadas();

                if (selectOrigen) {

                    selectOrigen.value =
                        puntoOrigen
                            ? (
                                puntoOrigen.id
                                    ? String(
                                        puntoOrigen.id
                                    )
                                    : (
                                        puntoOrigen.tipo ||
                                        "mapa"
                                    )
                            )
                            : "";
                }

                if (selectDestino) {

                    selectDestino.value =
                        puntoDestino
                            ? (
                                puntoDestino.id
                                    ? String(
                                        puntoDestino.id
                                    )
                                    : (
                                        puntoDestino.tipo ||
                                        "mapa"
                                    )
                            )
                            : "";
                }

                if (
                    puntoOrigen &&
                    puntoDestino
                ) {

                    trazarRuta();

                } else {

                    mostrarMensajeRuta(
                        "Puntos intercambiados."
                    );
                }
            }
        );
    }

    // Botón calcular
    if (btnTrazar) {

        btnTrazar.addEventListener(
            "click",
            trazarRuta
        );
    }

    // Botón limpiar
    if (btnLimpiar) {

        btnLimpiar.addEventListener(
            "click",
            function () {

                if (controlRuta) {

                    mapa.removeControl(
                        controlRuta
                    );

                    controlRuta =
                        null;
                }

                peticionActualId++;
                paradas = []; renderParadas();
                puntoOrigen =
                    null;

                puntoDestino =
                    null;

                modoSeleccionMapa =
                    null;

                if (selectOrigen) {

                    selectOrigen.value =
                        "";
                }

                if (selectDestino) {

                    selectDestino.value =
                        "";
                }

                mostrarMensajeRuta(
                    ""
                );
            }
        );
    }

    // 9. Clic directo en mapa
    mapa.on(
        "click",
        function (e) {

            const coords =
                e.latlng;

            if (
                modoSeleccionMapa ===
                "origen"
            ) {

                modoSeleccionMapa =
                    null;

                establecerOrigen(
                    {
                        tipo:
                            "mapa",

                        nombre:
                            `Punto en mapa (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)})`,

                        lat:
                            coords.lat,

                        lng:
                            coords.lng
                    },

                    true
                );

                return;
            }

            if (
                modoSeleccionMapa ===
                "destino"
            ) {

                modoSeleccionMapa =
                    null;

                establecerDestino(
                    {
                        tipo:
                            "mapa",

                        nombre:
                            `Punto en mapa (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)})`,

                        lat:
                            coords.lat,

                        lng:
                            coords.lng
                    },

                    true
                );

                return;
            }

            const contenedorPopup =
                document.createElement(
                    "div"
                );

            contenedorPopup.className =
                "tr-popup-click";

            const titulo =
                document.createElement(
                    "strong"
                );

            titulo.textContent =
                "Punto en el mapa";

            const cajaBtns =
                document.createElement(
                    "div"
                );

            cajaBtns.className =
                "tr-popup-btns";

            const btnPopOrigen =
                document.createElement(
                    "button"
                );

            btnPopOrigen.type =
                "button";

            btnPopOrigen.className =
                "tr-btn-pop-origen";

            btnPopOrigen.textContent =
                "🟢 Salir desde aquí";

            btnPopOrigen.addEventListener(
                "click",
                function () {

                    mapa.closePopup();

                    establecerOrigen(
                        {
                            tipo:
                                "mapa",

                            nombre:
                                `Punto (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)})`,

                            lat:
                                coords.lat,

                            lng:
                                coords.lng
                        },

                        true
                    );
                }
            );

            const btnPopDestino =
                document.createElement(
                    "button"
                );

            btnPopDestino.type =
                "button";

            btnPopDestino.className =
                "tr-btn-pop-destino";

            btnPopDestino.textContent =
                "🏁 Llegar aquí";

            btnPopDestino.addEventListener(
                "click",
                function () {

                    mapa.closePopup();

                    establecerDestino(
                        {
                            tipo:
                                "mapa",

                            nombre:
                                `Punto (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)})`,

                            lat:
                                coords.lat,

                            lng:
                                coords.lng
                        },

                        true
                    );
                }
            );

            cajaBtns.appendChild(
                btnPopOrigen
            );

            cajaBtns.appendChild(
                btnPopDestino
            );

            contenedorPopup.appendChild(
                titulo
            );

            contenedorPopup.appendChild(
                cajaBtns
            );

            L.popup()
                .setLatLng(
                    coords
                )
                .setContent(
                    contenedorPopup
                )
                .openOn(
                    mapa
                );
        }
    );

    // 10. Ficha ampliada, marcadores y filtros combinados
    function mostrarDetalle(lugar) {
        seleccionActual = lugar.id;
        detalle.replaceChildren();
        const titulo = document.createElement("h2");
        titulo.textContent = lugar.nombre;
        detalle.append(titulo);

        function fila(contenedor, label, value) {
            const p = document.createElement("p");
            const b = document.createElement("strong");
            b.textContent = label + ": ";
            p.append(b, document.createTextNode(value ?? "No disponible"));
            contenedor.append(p);
        }
        const resumen = document.createElement("div");
        resumen.className = "tr-ficha-resumen";
        const categoria = document.createElement("span");
        categoria.className = "tr-tipo";
        categoria.textContent = infoTipo(lugar.tipo)[0];
        resumen.append(categoria);
        if (lugar.destacado) {
            const destacado = document.createElement("span");
            destacado.className = "tr-ficha-destacado";
            destacado.textContent = "★ Destacado";
            resumen.append(destacado);
        }
        fila(resumen, "Zona", lugar.zona);
        fila(resumen, "Precio", textoPrecio(lugar));
        const v = lugar.valoracion;
        const valoracion = typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 5
            ? "★".repeat(Math.round(v)) + "☆".repeat(5 - Math.round(v)) + ` ${v} / 5`
            : "Sin valoración disponible";
        if (typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 5) {
            fila(resumen, "Valoración", valoracion);
        }
        detalle.append(resumen);

        // Desplegable nativo: cerrado cada vez que se selecciona un lugar.
        const informacion = document.createElement("details");
        informacion.className = "tr-ficha-informacion";
        const encabezado = document.createElement("summary");
        encabezado.textContent = "Más información";
        const cuerpo = document.createElement("div");
        cuerpo.className = "tr-ficha-informacion-cuerpo";
        cuerpo.tabIndex = 0;
        cuerpo.setAttribute("role", "region");
        cuerpo.setAttribute("aria-label", "Información del lugar");
        informacion.append(encabezado, cuerpo);
        fila(cuerpo, "Descripción", lugar.descripcion);
        fila(cuerpo, "Subcategoría", lugar.subcategoria);
        fila(cuerpo, "Barrio administrativo", lugar.barrio);
        fila(cuerpo, "Dirección", lugar.direccion);
        fila(cuerpo, "Horario", lugar.horario);
        fila(cuerpo, "Valoración", valoracion);
        fila(cuerpo, "Reseñas", lugar.resenas);
        fila(cuerpo, "Fuente de valoración", lugar.fuente_valoracion);
        fila(cuerpo, "Coordenadas", lugar.precision);
        fila(cuerpo, "Estado", lugar.estado);
        if (lugar.destacado) fila(cuerpo, "Popularidad", "★ Destacado · " + (lugar.criterio_popularidad || "Selección turística"));
        fila(cuerpo, "Actualización", lugar.actualizado);
        function link(label, u) {
            const safe = urlSegura(u);
            if (!safe) return;
            const a = document.createElement("a");
            a.href = safe;
            a.target = "_blank";
            a.rel = "noopener noreferrer";
            a.textContent = label;
            cuerpo.append(a);
        }
        link("Web oficial / indicada por la fuente", lugar.web);
        (lugar.fuente || []).forEach((u, i) => link("Fuente " + (i + 1), u));
        const caja=document.createElement("div");caja.className="tr-acciones-lugar";
        function accion(t,cl,fn){const b=document.createElement("button");b.type="button";b.className=cl;b.textContent=t;b.addEventListener("click",fn);caja.append(b);}
        accion("🟢 Establecer como origen","tr-btn-origen",()=>establecerOrigen(puntoDeLugar(lugar),true));
        accion("🏁 Establecer como destino","tr-btn-destino",()=>establecerDestino(puntoDeLugar(lugar),true));
        accion("＋ Añadir a mi ruta","tr-btn-principal",()=>agregarParada(lugar)); detalle.append(caja, informacion);
        const m=marcadores.get(lugar.id); if(m){if(grupoLugares.zoomToShowLayer&&grupoLugares.hasLayer(m))grupoLugares.zoomToShowLayer(m,()=>m.openPopup());else{mapa.flyTo(m.getLatLng(),16);m.openPopup();}}
    }
    lugares.forEach(function(lugar){
        const marcador=L.marker([lugar.lat,lugar.lng],{icon:crearIconoLugar(lugar),title:lugar.nombre});
        const popup=document.createElement("div"); const strong=document.createElement("strong");strong.textContent=lugar.nombre;popup.append(strong,document.createElement("br"),document.createTextNode(infoTipo(lugar.tipo)[0]+" · "+(lugar.direccion||lugar.zona||"")));
        marcador.bindPopup(popup); marcador.on("click",()=>mostrarDetalle(lugar));marcadores.set(lugar.id,marcador);
    });
    function aplicarFiltros(ajustar=true){
        const tipo=tipoSelect?.value||"todos",zona=zonaSelect?.value||"todas",precio=precioSelect?.value||"todos",valoracion=Number(valoracionSelect?.value||0);
        const visibles=lugares.filter(l=>{
            const tipoOk=tipo==="todos"||(tipo==="famosas"?l.destacado===true:tipo==="turismo"?["monumento","museo","iglesia","sinagoga","mezquita","convento","muralla","puente","mirador","arqueologia"].includes(l.tipo):tipo==="copas"?["bar","cocteleria","pub","discoteca"].includes(l.tipo):tipo==="museo"?(l.tipo==="museo"||l.subcategoria?.toLowerCase().includes("museo")):l.tipo===tipo);
            const zonaOk=zona==="todas"||l.zona===zona||l.barrio===zona||(zona==="Casco Histórico"&&["Judería","Zona de Zocodover","Zona de la Catedral","Zona del Alcázar"].includes(l.zona));
            const p=typeof l.precio_max==="number"?l.precio_max:l.precio;
            const precioOk=precio==="todos"||(typeof p==="number"&&p<=Number(precio));
            return tipoOk&&zonaOk&&precioOk&&(valoracion===0||(typeof l.valoracion==="number"&&l.valoracion>=valoracion));
        });
        grupoLugares.clearLayers(); const ms=visibles.map(l=>marcadores.get(l.id)); if(grupoLugares.addLayers)grupoLugares.addLayers(ms);else ms.forEach(m=>grupoLugares.addLayer(m));
        const contador=document.getElementById("tr-contador");if(contador)contador.textContent=visibles.length ? `${visibles.length} lugares encontrados` : "No hay lugares con esos filtros.";
        if(seleccionActual!==null&&!visibles.some(l=>l.id===seleccionActual)){seleccionActual=null;detalle.textContent="Selecciona un lugar para ver su información y trazar rutas.";}
        if(ajustar&&visibles.length)mapa.fitBounds(visibles.map(l=>[l.lat,l.lng]),{padding:[30,30],maxZoom:16});
    }
    document.getElementById("tr-restablecer")?.addEventListener("click",()=>{tipoSelect.value="todos";zonaSelect.value="todas";precioSelect.value="todos";valoracionSelect.value="0";aplicarFiltros();});
    // Contrato explícito con el portal; las rutas antiguas sin paradas siguen siendo válidas.
    window.addEventListener("trt:replay",function(e){const r=e.detail;const valid=p=>p&&typeof p.name==="string"&&Number.isFinite(p.lat)&&Number.isFinite(p.lng)&&Math.abs(p.lat)<=90&&Math.abs(p.lng)<=180;if(!r||!valid(r.origin)||!valid(r.destination)||!["driving","bicycle","foot"].includes(r.mode)||(r.stops!==undefined&&(!Array.isArray(r.stops)||r.stops.length>23||!r.stops.every(valid))))return;const mk=p=>({tipo:"mapa",nombre:p.name,lat:p.lat,lng:p.lng});if(selectModo)selectModo.value=r.mode;puntoOrigen=mk(r.origin);puntoDestino=mk(r.destination);paradas=(Array.isArray(r.stops)?r.stops:[]).slice(0,23).map(mk);if(selectOrigen)selectOrigen.value="mapa";if(selectDestino)selectDestino.value="mapa";modoSeleccionMapa=null;renderParadas();trazarRuta();});
    window.trtMapBridgeReady=true;
    renderParadas();

    const btnAplicar =
        document.getElementById(
            "tr-aplicar"
        );

    if (btnAplicar) {

        btnAplicar.addEventListener(
            "click",
            () => aplicarFiltros()
        );
    }

    aplicarFiltros();

    window.setTimeout(
        function () {

            mapa.invalidateSize();
        },

        200
    );

    window.setTimeout(
        function () {

            mapa.invalidateSize();

        },

        1000
    );
});