document.addEventListener("DOMContentLoaded", function () {

    // ===== Idiomas de la interfaz nueva (guía, buscador, bocadillos, ruta) =====
    const TR_IDIOMAS = {
        "es":    { lrm: "es", voz: "es-ES", nombre: "Español" },
        "en":    { lrm: "en", voz: "en-US", nombre: "English" },
        "zh-CN": { lrm: "en", voz: "zh-CN", nombre: "简体中文" }
    };

    const TR_TEXTOS = {
        "es": {
            busqueda_placeholder: "Buscar lugares en Toledo…",
            busqueda_vacia: "No se encontraron lugares.",
            punto_origen: "🟢 Punto de origen",
            punto_destino: "🏁 Punto de destino",
            punto_parada: "➕ Añadir parada",
            aviso_quitar: "Quitar",
            destacado: "★ Destacado",
            zona: "Zona",
            precio: "Precio",
            precio_no: "Precio no disponible",
            no_disp: "No disponible",
            sin_val: "Sin valoración disponible",
            valoracion: "Valoración",
            mas_info: "Más información",
            info_region: "Información del lugar",
            descripcion: "Descripción",
            subcategoria: "Subcategoría",
            barrio: "Barrio administrativo",
            direccion: "Dirección",
            horario: "Horario",
            resenas: "Reseñas",
            fuente_val: "Fuente de valoración",
            coordenadas: "Coordenadas",
            estado: "Estado",
            popularidad: "Popularidad",
            seleccion: "Selección turística",
            actualizacion: "Actualización",
            web: "Web oficial / indicada por la fuente",
            fuente: "Fuente",
            establecer_origen: "🟢 Establecer como origen",
            establecer_destino: "🏁 Establecer como destino",
            anadir_ruta: "＋ Añadir a mi ruta",
            tipo_monumento: "Monumento histórico",
            tipo_museo: "Museo",
            tipo_iglesia: "Iglesia o catedral",
            tipo_sinagoga: "Sinagoga",
            tipo_mezquita: "Mezquita",
            tipo_convento: "Convento o monasterio",
            tipo_muralla: "Puerta o muralla",
            tipo_puente: "Puente histórico",
            tipo_mirador: "Mirador",
            tipo_parque: "Parque o jardín",
            tipo_naturaleza: "Espacio natural",
            tipo_arqueologia: "Yacimiento arqueológico",
            tipo_restaurante: "Restaurante",
            tipo_bar: "Bar o taberna",
            tipo_cafe: "Cafetería",
            tipo_dulce: "Heladería o pastelería",
            tipo_cocteleria: "Coctelería",
            tipo_pub: "Pub",
            tipo_discoteca: "Discoteca",
            tipo_comercial: "Centro comercial",
            tipo_ocio: "Ocio",
            tipo_cultura: "Interés cultural",
            tipo_turismo_info: "Oficina de turismo",
            tipo_transporte: "Estación de transporte",
            tipo_parking: "Aparcamiento",
            tipo_hotel: "Hotel"
        },
        "en": {
            busqueda_placeholder: "Search places in Toledo…",
            busqueda_vacia: "No places found.",
            punto_origen: "🟢 Start point",
            punto_destino: "🏁 End point",
            punto_parada: "➕ Add stop",
            aviso_quitar: "Remove",
            destacado: "★ Featured",
            zona: "Area",
            precio: "Price",
            precio_no: "Price not available",
            no_disp: "Not available",
            sin_val: "No rating available",
            valoracion: "Rating",
            mas_info: "More information",
            info_region: "Place information",
            descripcion: "Description",
            subcategoria: "Subcategory",
            barrio: "Administrative district",
            direccion: "Address",
            horario: "Opening hours",
            resenas: "Reviews",
            fuente_val: "Rating source",
            coordenadas: "Coordinates",
            estado: "Status",
            popularidad: "Popularity",
            seleccion: "Tourist selection",
            actualizacion: "Updated",
            web: "Official website / source",
            fuente: "Source",
            establecer_origen: "🟢 Set as start",
            establecer_destino: "🏁 Set as end",
            anadir_ruta: "＋ Add to my route",
            tipo_monumento: "Historic monument",
            tipo_museo: "Museum",
            tipo_iglesia: "Church or cathedral",
            tipo_sinagoga: "Synagogue",
            tipo_mezquita: "Mosque",
            tipo_convento: "Convent or monastery",
            tipo_muralla: "City gate or wall",
            tipo_puente: "Historic bridge",
            tipo_mirador: "Viewpoint",
            tipo_parque: "Park or garden",
            tipo_naturaleza: "Natural area",
            tipo_arqueologia: "Archaeological site",
            tipo_restaurante: "Restaurant",
            tipo_bar: "Bar or tavern",
            tipo_cafe: "Café",
            tipo_dulce: "Ice cream or pastry shop",
            tipo_cocteleria: "Cocktail bar",
            tipo_pub: "Pub",
            tipo_discoteca: "Nightclub",
            tipo_comercial: "Shopping centre",
            tipo_ocio: "Leisure",
            tipo_cultura: "Cultural venue",
            tipo_turismo_info: "Tourist information",
            tipo_transporte: "Transport hub",
            tipo_parking: "Car park",
            tipo_hotel: "Hotel"
        },
        "zh-CN": {
            busqueda_placeholder: "搜索托莱多的地点…",
            busqueda_vacia: "未找到地点。",
            punto_origen: "🟢 设为起点",
            punto_destino: "🏁 设为终点",
            punto_parada: "➕ 添加途经点",
            aviso_quitar: "移除",
            destacado: "★ 推荐",
            zona: "区域",
            precio: "价格",
            precio_no: "价格不可用",
            no_disp: "暂无信息",
            sin_val: "暂无评分",
            valoracion: "评分",
            mas_info: "更多信息",
            info_region: "地点信息",
            descripcion: "简介",
            subcategoria: "子类别",
            barrio: "行政街区",
            direccion: "地址",
            horario: "开放时间",
            resenas: "评论数",
            fuente_val: "评分来源",
            coordenadas: "坐标",
            estado: "状态",
            popularidad: "热门度",
            seleccion: "旅游精选",
            actualizacion: "更新时间",
            web: "官方网站 / 来源网站",
            fuente: "来源",
            establecer_origen: "🟢 设为起点",
            establecer_destino: "🏁 设为终点",
            anadir_ruta: "＋ 加入我的路线",
            tipo_monumento: "历史古迹",
            tipo_museo: "博物馆",
            tipo_iglesia: "教堂或大教堂",
            tipo_sinagoga: "犹太教堂",
            tipo_mezquita: "清真寺",
            tipo_convento: "修道院",
            tipo_muralla: "城门或城墙",
            tipo_puente: "历史桥梁",
            tipo_mirador: "观景台",
            tipo_parque: "公园或花园",
            tipo_naturaleza: "自然区域",
            tipo_arqueologia: "考古遗址",
            tipo_restaurante: "餐厅",
            tipo_bar: "酒吧或小酒馆",
            tipo_cafe: "咖啡馆",
            tipo_dulce: "冰淇淋或甜品店",
            tipo_cocteleria: "鸡尾酒吧",
            tipo_pub: "酒吧（Pub）",
            tipo_discoteca: "夜总会",
            tipo_comercial: "购物中心",
            tipo_ocio: "休闲娱乐",
            tipo_cultura: "文化场所",
            tipo_turismo_info: "旅游咨询处",
            tipo_transporte: "交通枢纽",
            tipo_parking: "停车场",
            tipo_hotel: "酒店"
        },
    };

    function idiomaDesdePagina() {
        const lang = (document.documentElement.lang || "").toLowerCase();
        if (lang.startsWith("en")) return "en";
        if (lang.startsWith("zh")) return "zh-CN";
        if (lang.startsWith("es")) return "es";
        const ruta = window.location.pathname;
        const query = window.location.search;
        if (/^\/en(\/|$)/.test(ruta) || /[?&]lang=en/.test(query)) return "en";
        if (/^\/zh(\/|$)/.test(ruta) || /[?&]lang=zh/.test(query)) return "zh-CN";
        return "es";
    }

    function idiomaActual() {
        return idiomaDesdePagina();
    }

    function codigoLrm() {
        return TR_IDIOMAS[idiomaActual()].lrm;
    }

    function t(clave, params) {
        const idioma = idiomaActual();
        const plantilla = (TR_TEXTOS[idioma] && TR_TEXTOS[idioma][clave]) || TR_TEXTOS.es[clave] || clave;
        return plantilla.replace(/\{(\w+)\}/g, function (_, nombre) {
            return params && params[nombre] !== undefined ? params[nombre] : "";
        });
    }

    // Aplica los textos del idioma actual a los elementos marcados con data-i18n
    function aplicarIdioma() {
        document.querySelectorAll("[data-i18n]").forEach(function (el) {
            el.textContent = t(el.getAttribute("data-i18n"));
        });
        document.querySelectorAll("[data-i18n-ph]").forEach(function (el) {
            el.setAttribute("placeholder", t(el.getAttribute("data-i18n-ph")));
        });
    }

    // Textos de los botones de origen/destino dentro de un bocadillo ya creado
    function actualizarBotonesPopup(popup) {
        const l = popup._lugar;
        if (l) {
            const titulo = popup.querySelector("strong");
            if (titulo) { titulo.textContent = nombreLugar(l); }
            if (popup._txtInfo) { popup._txtInfo.data = tipoEtiqueta(l.tipo) + " · " + (l.direccion || l.zona || ""); }
        }
        const o = popup.querySelector(".tr-btn-pop-origen");
        const d = popup.querySelector(".tr-btn-pop-destino");
        if (o) { o.textContent = t("punto_origen"); }
        if (d) { d.textContent = t("punto_destino"); }
    }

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

    // Etiqueta del tipo en el idioma actual
    function tipoEtiqueta(tipo) {
        const clave = "tipo_" + tipo;
        const idioma = idiomaActual();
        return (TR_TEXTOS[idioma] && TR_TEXTOS[idioma][clave]) || infoTipo(tipo)[0];
    }

    // Nombres en inglés y chino de algunos lugares (ampliable). Si no hay traducción, se usa el nombre en español.
    const NOMBRES_LOCALES = {
        "Catedral de Toledo": { en: "Toledo Cathedral", "zh-CN": "托莱多大教堂" },
        "Plaza de Zocodover": { en: "Zocodover Square", "zh-CN": "索科多韦尔广场" },
        "Museo de Santa Cruz": { en: "Santa Cruz Museum", "zh-CN": "圣十字博物馆" },
        "Museo del Greco": { en: "El Greco Museum", "zh-CN": "埃尔格列柯博物馆" },
        "Monasterio de San Juan de los Reyes": { en: "Monastery of San Juan de los Reyes", "zh-CN": "圣胡安德洛斯雷耶斯修道院" },
        "Parque de las Tres Culturas": { en: "Park of the Three Cultures", "zh-CN": "三种文化公园" },
        "Paseo de San Eugenio": { en: "San Eugenio Promenade", "zh-CN": "圣欧亨尼奥步道" },
        "Restaurante Adolfo": { en: "Restaurant Adolfo", "zh-CN": "阿道夫餐厅" }
    };

    function nombreLugar(lugar) {
        const idioma = idiomaActual();
        const local = NOMBRES_LOCALES[lugar.nombre];
        return (local && local[idioma]) || lugar.nombre;
    }

    // Formateador de instrucciones: el chino usa textos propios porque la librería no lo incluye
    const FORMATEADOR_ZH = {
        formatInstruction: function (ins) {
            const acciones = { Straight: "直行", Right: "右转", Left: "左转", SlightRight: "稍向右转", SlightLeft: "稍向左转", SharpRight: "急右转", SharpLeft: "急左转", TurnAround: "掉头", Roundabout: "进入环岛", Continue: "继续直行", Head: "出发", Merge: "汇入", Ramp: "驶入匝道", Exit: "驶出", WaypointReached: "已到达途经点", DestinationReached: "您已到达目的地" };
            const tipo = String(ins.type || "");
            const accion = acciones[tipo] || "继续行驶";
            if (tipo === "DestinationReached" || tipo === "WaypointReached" || !ins.road) return accion;
            return accion + "，进入 " + ins.road;
        },
        formatDistance: function (m) { return m >= 1000 ? (m / 1000).toFixed(1) + " 公里" : Math.round(m) + " 米"; },
        formatTime: function (s) { return Math.round(s / 60) + " 分钟"; },
        // Los iconos de las maniobras no dependen del idioma: se toman del formateador de la librería
        getIconName: function (tipo, modificador) {
            return new L.Routing.Formatter({ language: "en" }).getIconName(tipo, modificador);
        }
    };

    function crearFormateadorRuta() {
        if (idiomaActual() === "zh-CN") return FORMATEADOR_ZH;
        return new L.Routing.Formatter({ language: codigoLrm(), units: "metric", roundingSensitivity: 1 });
    }
    function crearIconoLugar(lugar) {
        const t=infoTipo(lugar.tipo);
        return L.divIcon({className:"tr-marcador-lugar", html:`<span class="tr-icono-poi" style="background:${t[2]}">${t[1]}${lugar.destacado?'<b>★</b>':''}</span>`,iconSize:[32,32],iconAnchor:[16,16],popupAnchor:[0,-16]});
    }
    function puntoDeLugar(l) { return {id:l.id,tipo:"lugar",nombre:l.nombre,lat:l.lat,lng:l.lng}; }
    function textoPrecio(l) {
        if (typeof l.precio !== "number") return t("precio_no");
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

    // Marcadores provisionales A/B y aviso sobre el mapa (se ven sin salir del mapa)
    let marcadorProvOrigen = null;
    let marcadorProvDestino = null;
    let avisoMapa = null;

    function ponerMarcadorProv(punto, tipo, letra, actual) {
        if (!punto) {
            if (actual) { mapa.removeLayer(actual); }
            return null;
        }
        const ll = L.latLng(punto.lat, punto.lng);
        if (actual) {
            actual.setLatLng(ll);
            return actual;
        }
        return L.marker(ll, {
            icon: crearIconoRuta(tipo, letra),
            interactive: false,
            keyboard: false
        }).addTo(mapa);
    }

    function crearAvisoMapa() {
        const AvisoCtl = L.Control.extend({
            options: { position: "topright" },
            onAdd: function () {
                const div = L.DomUtil.create("div", "tr-mapa-aviso");
                div.hidden = true;
                L.DomEvent.disableClickPropagation(div);
                return div;
            }
        });
        avisoMapa = new AvisoCtl().addTo(mapa);
        return avisoMapa.getContainer();
    }

    function refrescarPuntosProvisionales() {
        // Cuando ya hay ruta, Leaflet Routing Machine pinta sus propios A/B
        const hayRuta = !!controlRuta;
        const o = hayRuta ? null : puntoOrigen;
        const d = hayRuta ? null : puntoDestino;

        marcadorProvOrigen = ponerMarcadorProv(o, "origen", "A", marcadorProvOrigen);
        marcadorProvDestino = ponerMarcadorProv(d, "destino", "B", marcadorProvDestino);

        const caja = avisoMapa ? avisoMapa.getContainer() : crearAvisoMapa();

        if (hayRuta || (!puntoOrigen && !puntoDestino)) {
            caja.hidden = true;
            caja.textContent = "";
            return;
        }

        caja.textContent = "";
        [
            ["🟢", t("aviso_origen"), puntoOrigen],
            ["🏁", t("aviso_destino"), puntoDestino]
        ].forEach(function (f) {
            if (!f[2]) { return; }
            const fila = document.createElement("div");
            fila.className = "tr-mapa-aviso-fila";
            const txt = document.createElement("span");
            txt.textContent = f[0] + " " + f[1] + ": " + f[2].nombre;
            fila.appendChild(txt);
            caja.appendChild(fila);
        });
        caja.hidden = false;
    }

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

        refrescarPuntosProvisionales();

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
    // Formateador de instrucciones según el idioma elegido

    // Router OSRM. Si la base usa ?rest_route= (enlaces "Plano") o parámetros de idioma,
    // las opciones de OSRM se añaden con "&" para no mezclarse con la ruta.
    function crearRouterOsrm(perfil) {
        const router = L.Routing.osrmv1({
            serviceUrl: osrmUrl,
            profile: perfil,
            useHints: false,
            language: codigoLrm()
        });

        const construirOriginal = router.buildRouteUrl;

        router.buildRouteUrl = function (waypoints, options) {
            const url = construirOriginal.call(this, waypoints, options);
            const corte = url.lastIndexOf("?");
            const base = url.slice(0, corte);
            const opciones = url.slice(corte + 1);
            return base + (base.includes("?") ? "&" : "?") + opciones;
        };

        return router;
    }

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

                    router: crearRouterOsrm(modoActivo),

                    formatter:
                        crearFormateadorRuta(),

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
            refrescarPuntosProvisionales();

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

                    const detalleOsrm = err && err.error
                        ? " [HTTP " + (err.error.status || "sin respuesta") + (err.error.message ? ": " + err.error.message : "") + "]"
                        : "";

                    mostrarMensajeRuta(
                        "No se pudo calcular la ruta. Verifica que el contenedor OSRM de ese perfil está activo." + detalleOsrm,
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

            btnPopOrigen.textContent = t("punto_origen");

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

            btnPopDestino.textContent = t("punto_destino");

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

            const btnPopParada = document.createElement("button");
            btnPopParada.type = "button";
            btnPopParada.className = "tr-btn-pop-parada";
            btnPopParada.textContent = t("punto_parada");
            btnPopParada.addEventListener("click", function () {
                mapa.closePopup();
                agregarParada({
                    nombre: `Parada (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)})`,
                    lat: coords.lat,
                    lng: coords.lng
                });
            });

            cajaBtns.appendChild(
                btnPopOrigen
            );

            cajaBtns.appendChild(
                btnPopDestino
            );

            cajaBtns.appendChild(
                btnPopParada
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
        titulo.textContent = nombreLugar(lugar);
        detalle.append(titulo);

        function fila(contenedor, label, value) {
            const p = document.createElement("p");
            const b = document.createElement("strong");
            b.textContent = label + ": ";
            p.append(b, document.createTextNode(value ?? t("no_disp")));
            contenedor.append(p);
        }
        const resumen = document.createElement("div");
        resumen.className = "tr-ficha-resumen";
        const categoria = document.createElement("span");
        categoria.className = "tr-tipo";
        categoria.textContent = tipoEtiqueta(lugar.tipo);
        resumen.append(categoria);
        if (lugar.destacado) {
            const destacado = document.createElement("span");
            destacado.className = "tr-ficha-destacado";
            destacado.textContent = t("destacado");
            resumen.append(destacado);
        }
        fila(resumen, t("zona"), lugar.zona);
        fila(resumen, t("precio"), textoPrecio(lugar));
        const v = lugar.valoracion;
        const valoracion = typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 5
            ? "★".repeat(Math.round(v)) + "☆".repeat(5 - Math.round(v)) + ` ${v} / 5`
            : t("sin_val");
        if (typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 5) {
            fila(resumen, t("valoracion"), valoracion);
        }
        detalle.append(resumen);

        // Desplegable nativo: cerrado cada vez que se selecciona un lugar.
        const informacion = document.createElement("details");
        informacion.className = "tr-ficha-informacion";
        const encabezado = document.createElement("summary");
        encabezado.textContent = t("mas_info");
        const cuerpo = document.createElement("div");
        cuerpo.className = "tr-ficha-informacion-cuerpo";
        cuerpo.tabIndex = 0;
        cuerpo.setAttribute("role", "region");
        cuerpo.setAttribute("aria-label", t("info_region"));
        informacion.append(encabezado, cuerpo);
        fila(cuerpo, t("descripcion"), lugar.descripcion);
        fila(cuerpo, t("subcategoria"), lugar.subcategoria);
        fila(cuerpo, t("barrio"), lugar.barrio);
        fila(cuerpo, t("direccion"), lugar.direccion);
        fila(cuerpo, t("horario"), lugar.horario);
        fila(cuerpo, t("valoracion"), valoracion);
        fila(cuerpo, t("resenas"), lugar.resenas);
        fila(cuerpo, t("fuente_val"), lugar.fuente_valoracion);
        fila(cuerpo, t("coordenadas"), lugar.precision);
        fila(cuerpo, t("estado"), lugar.estado);
        if (lugar.destacado) fila(cuerpo, t("popularidad"), t("destacado") + " · " + (lugar.criterio_popularidad || t("seleccion")));
        fila(cuerpo, t("actualizacion"), lugar.actualizado);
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
        link(t("web"), lugar.web);
        (lugar.fuente || []).forEach((u, i) => link(t("fuente") + " " + (i + 1), u));
        const caja=document.createElement("div");caja.className="tr-acciones-lugar";
        function accion(t,cl,fn){const b=document.createElement("button");b.type="button";b.className=cl;b.textContent=t;b.addEventListener("click",fn);caja.append(b);}
        accion(t("establecer_origen"),"tr-btn-origen",()=>establecerOrigen(puntoDeLugar(lugar),true));
        accion(t("establecer_destino"),"tr-btn-destino",()=>establecerDestino(puntoDeLugar(lugar),true));
        accion(t("anadir_ruta"),"tr-btn-principal",()=>agregarParada(lugar)); detalle.append(caja, informacion);
        const m=marcadores.get(lugar.id); if(m){if(grupoLugares.zoomToShowLayer&&grupoLugares.hasLayer(m))grupoLugares.zoomToShowLayer(m,()=>m.openPopup());else{mapa.flyTo(m.getLatLng(),16);m.openPopup();}}
    }
    lugares.forEach(function(lugar){
        const marcador=L.marker([lugar.lat,lugar.lng],{icon:crearIconoLugar(lugar),title:lugar.nombre});
        const popup=document.createElement("div"); const strong=document.createElement("strong");strong.textContent = nombreLugar(lugar);popup.append(strong,document.createElement("br"),(popup._txtInfo=document.createTextNode(tipoEtiqueta(lugar.tipo)+" · "+(lugar.direccion||lugar.zona||""))));
        popup._lugar=lugar;
        const cajaPop=document.createElement("div"); cajaPop.className="tr-popup-btns";
        const btnPopOrigenLugar=document.createElement("button"); btnPopOrigenLugar.type="button"; btnPopOrigenLugar.className="tr-btn-pop-origen"; btnPopOrigenLugar.textContent="🟢 Punto de origen";
        btnPopOrigenLugar.addEventListener("click",()=>{mapa.closePopup(); establecerOrigen(puntoDeLugar(lugar),true);});
        const btnPopDestinoLugar=document.createElement("button"); btnPopDestinoLugar.type="button"; btnPopDestinoLugar.className="tr-btn-pop-destino"; btnPopDestinoLugar.textContent="🏁 Punto de destino";
        btnPopDestinoLugar.addEventListener("click",()=>{mapa.closePopup(); establecerDestino(puntoDeLugar(lugar),true);});
        cajaPop.append(btnPopOrigenLugar, btnPopDestinoLugar); popup.append(cajaPop);
        marcador.bindPopup(function () { actualizarBotonesPopup(popup); return popup; }); marcador.on("click",()=>mostrarDetalle(lugar));marcadores.set(lugar.id,marcador);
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

    // Buscador unificado de lugares con autocompletado (prueba)
    (function inicializarBuscadorLugares() {
        const input = document.getElementById("tr-buscar");
        const lista = document.getElementById("tr-buscar-lista");

        if (!input || !lista) {
            return;
        }

        const MAX_RESULTADOS = 8;
        let resultados = [];
        let indiceActivo = -1;

        function normalizar(texto) {
            return String(texto || "")
                .normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "")
                .toLowerCase()
                .trim();
        }

        function buscarLugares(consulta) {
            const q = normalizar(consulta);
            if (!q) {
                return [];
            }

            const tokens = q.split(/\s+/);

            return lugares
                .map(function (lugar) {
                    const nombre = normalizar(`${lugar.nombre} ${nombreLugar(lugar)}`);
                    const contexto = normalizar(
                        `${lugar.direccion || ""} ${tipoEtiqueta(lugar.tipo)} ${infoTipo(lugar.tipo)[0]} ${lugar.zona || ""} ${lugar.barrio || ""}`
                    );

                    const cumple = tokens.every(function (t) {
                        return nombre.includes(t) || contexto.includes(t);
                    });
                    if (!cumple) {
                        return null;
                    }

                    let puntuacion = 0;
                    if (nombre.startsWith(q)) {
                        puntuacion += 3;
                    } else if (nombre.includes(q)) {
                        puntuacion += 2;
                    }
                    if (contexto.includes(q)) {
                        puntuacion += 1;
                    }

                    return { lugar: lugar, puntuacion: puntuacion };
                })
                .filter(Boolean)
                .sort(function (a, b) {
                    return b.puntuacion - a.puntuacion ||
                        nombreLugar(a.lugar).localeCompare(nombreLugar(b.lugar), idiomaActual());
                })
                .slice(0, MAX_RESULTADOS)
                .map(function (r) { return r.lugar; });
        }

        function cerrarLista() {
            lista.hidden = true;
            input.setAttribute("aria-expanded", "false");
            input.removeAttribute("aria-activedescendant");
            indiceActivo = -1;
        }

        function marcarActivo(i) {
            const items = lista.querySelectorAll(".tr-buscar-item");
            items.forEach(function (el, idx) {
                const activo = idx === i;
                el.setAttribute("aria-selected", String(activo));
                if (activo) {
                    input.setAttribute("aria-activedescendant", el.id);
                    if (typeof el.scrollIntoView === "function") {
                        el.scrollIntoView({ block: "nearest" });
                    }
                }
            });
            indiceActivo = i;
        }

        function seleccionar(idx) {
            const lugar = resultados[idx];
            if (!lugar) {
                return;
            }

            input.value = lugar.nombre;
            cerrarLista();

            // Si los filtros ocultaban el marcador, lo volvemos a añadir al mapa
            const marcador = marcadores.get(lugar.id);
            if (marcador && !grupoLugares.hasLayer(marcador)) {
                grupoLugares.addLayer(marcador);
            }

            // mostrarDetalle ya centra el mapa, abre el popup y muestra la ficha
            mostrarDetalle(lugar);
        }

        function renderizar(consulta) {
            lista.replaceChildren();
            resultados = buscarLugares(consulta);

            if (!consulta.trim()) {
                cerrarLista();
                return;
            }

            if (resultados.length === 0) {
                const vacio = document.createElement("li");
                vacio.className = "tr-buscar-vacio";
                vacio.textContent = t("busqueda_vacia");
                lista.appendChild(vacio);
            } else {
                resultados.forEach(function (lugar, idx) {
                    const info = infoTipo(lugar.tipo);

                    const li = document.createElement("li");
                    li.id = `tr-buscar-op-${lugar.id}`;
                    li.className = "tr-buscar-item";
                    li.setAttribute("role", "option");
                    li.setAttribute("aria-selected", "false");

                    const nombre = document.createElement("strong");
                    nombre.textContent = nombreLugar(lugar);

                    const detalleTxt = document.createElement("small");
                    detalleTxt.textContent = `${info[1]} ${info[0]} · ${lugar.direccion || lugar.zona || ""}`;

                    li.append(nombre, detalleTxt);

                    li.addEventListener("mousedown", function (e) {
                        e.preventDefault();
                        seleccionar(idx);
                    });

                    lista.appendChild(li);
                });
            }

            lista.hidden = false;
            input.setAttribute("aria-expanded", "true");
            indiceActivo = -1;
        }

        input.addEventListener("input", function () {
            renderizar(this.value);
        });

        input.addEventListener("focus", function () {
            if (this.value.trim()) {
                renderizar(this.value);
            }
        });

        input.addEventListener("blur", cerrarLista);

        input.addEventListener("keydown", function (e) {
            const abierta = !lista.hidden && resultados.length > 0;

            if (e.key === "ArrowDown" && abierta) {
                e.preventDefault();
                marcarActivo((indiceActivo + 1) % resultados.length);
            } else if (e.key === "ArrowUp" && abierta) {
                e.preventDefault();
                marcarActivo((indiceActivo - 1 + resultados.length) % resultados.length);
            } else if (e.key === "Enter" && abierta) {
                e.preventDefault();
                seleccionar(indiceActivo >= 0 ? indiceActivo : 0);
            } else if (e.key === "Escape") {
                cerrarLista();
            }
        });
    })();

    // ===== Cálculo de ruta desde el origen elegido (o GPS) =====
    function modoRecalcOrigen() {
        const selector = document.getElementById("tr-recalc-origen");
        return selector ? selector.value : "origen";
    }

    function obtenerOrigenRuta(alListo, alFallar) {
        const usarPlanificador =
            modoRecalcOrigen() === "origen" &&
            puntoOrigen &&
            puntoOrigen.tipo !== "gps";

        if (usarPlanificador) {
            alListo(puntoOrigen);
            return;
        }

        navigator.geolocation.getCurrentPosition(
            function (pos) {
                alListo({
                    tipo: "gps",
                    nombre: t("guia_origen_gps"),
                    lat: pos.coords.latitude,
                    lng: pos.coords.longitude
                });
            },
            function (err) {
                alFallar(t("guia_error_ubicacion", { msg: err.message }));
            },
            { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
        );
    }

    function calcularRuta(alTerminar, alFallar) {
        obtenerOrigenRuta(function (origen) {
            puntoOrigen = origen;

            if (selectOrigen && origen.tipo === "gps") {
                selectOrigen.value = "gps";
            }

            trazarRuta();

            if (!controlRuta) {
                alFallar(t("guia_error_ruta"));
                return;
            }

            controlRuta.once("routesfound", function (e) {
                const ruta = e.routes && e.routes[0];
                if (ruta) {
                    alTerminar(ruta);
                } else {
                    alFallar(t("guia_error_ruta"));
                }
            });

            controlRuta.once("routingerror", function (err) {
                const detalle = err && err.error
                    ? " [HTTP " + (err.error.status || "sin respuesta") + (err.error.message ? ": " + err.error.message : "") + "]"
                    : "";
                alFallar(t("guia_error_ruta") + detalle);
            });
        }, alFallar);
    }

    // ===== Seguimiento GPS con recálculo automático (sin voz) =====
    (function inicializarSeguimiento() {
        const btnGuia = document.getElementById("tr-btn-navegar");
        // RECÁLCULO DESACTIVADO (pendiente para otro sprint): el botón ya no está en el HTML,
        // se usa un botón fuera del DOM para que el resto del seguimiento no cambie.
        const btnRecalcular = document.getElementById("tr-btn-recalcular") || document.createElement("button");
        const estado = document.getElementById("tr-nav-estado");
        const checkAuto = document.getElementById("tr-recalc-auto");

        if (!btnGuia || !btnRecalcular || !estado) {
            return;
        }

        const DESVIO_AVISO_M = 60;
        const LECTURAS_DESVIO = 3;
        const ESPERA_RECALCULO_MS = 12000;
        const RADIO_LLEGADA_M = 25;
        const PRECISION_MAX_M = 100;
        const R_TIERRA = 6371000;

        let activa = false;
        let watchId = null;
        let wakeLock = null;
        let destinoGuia = null;
        let rutaGuia = null;
        let recalculando = false;
        let ultimoRecalculo = 0;
        let lecturasFuera = 0;
        let fueraDeRuta = false;
        let marcadorUsuario = null;

        // ===== Navegación tipo Google Maps: progreso, próxima maniobra y seguimiento del mapa =====
        let followMode = false;
        let acumulado = [];
        let distanciaTotalRuta = 0;
        let duracionTotalRuta = 0;
        let indiceManiobras = [];

        const FLECHAS = {
            Straight: "⬆", Continue: "⬆", Head: "⬆",
            SlightRight: "↗", Right: "➡", SharpRight: "↘",
            SlightLeft: "↖", Left: "⬅", SharpLeft: "↙",
            TurnAround: "⤾", Roundabout: "⟳",
            WaypointReached: "📍", DestinationReached: "🏁"
        };

        const bannerNav = document.getElementById("tr-nav-banner");
        const bannerFlecha = document.getElementById("tr-nav-flecha");
        const bannerInstruccion = document.getElementById("tr-nav-instruccion");
        const bannerResumen = document.getElementById("tr-nav-resumen");
        const btnRecentrar = document.getElementById("tr-nav-recentrar");
        const btnVerRuta = document.getElementById("tr-nav-ruta");

        const formateadorNav = new L.Routing.Formatter({ language: "es", units: "metric" });

        function dIst(a, b) {
            return distanciaMetros(a, b);
        }

        // Distancia acumulada a lo largo de la ruta, en cada vértice
        function prepararRuta(ruta) {
            const c = ruta.coordinates;
            acumulado = [0];
            for (let i = 1; i < c.length; i++) {
                acumulado[i] = acumulado[i - 1] + dIst(c[i - 1], c[i]);
            }
            distanciaTotalRuta = acumulado[acumulado.length - 1] || 0;
            duracionTotalRuta = ruta.summary.totalTime || 0;
            indiceManiobras = (ruta.instructions || []).filter(function (ins) {
                return c[ins.index];
            });
        }

        function formatoMetros(m) {
            return m >= 1000 ? (m / 1000).toFixed(1) + " km" : Math.max(10, Math.round(m / 10) * 10) + " m";
        }

        function formatoTiempo(seg) {
            const min = Math.max(1, Math.round(seg / 60));
            return min >= 60 ? Math.floor(min / 60) + " h " + (min % 60) + " min" : min + " min";
        }

        // Posición de la ruta más cercana al usuario (índice de vértice)
        function indiceMasCercano(actual) {
            const c = rutaGuia.coordinates;
            let mejor = 0;
            let mejorDist = Infinity;
            for (let i = 0; i < c.length; i++) {
                const d = dIst(actual, c[i]);
                if (d < mejorDist) {
                    mejorDist = d;
                    mejor = i;
                }
            }
            return mejor;
        }

        // Distancia del usuario al vértice i siguiendo la ruta
        function distanciaHastaVertice(actual, idx, i) {
            return Math.max(0, acumulado[i] - acumulado[idx]) + dIst(actual, rutaGuia.coordinates[idx]);
        }

        function actualizarNavegacion(actual) {
            if (!rutaGuia || !acumulado.length) {
                return;
            }

            const idx = indiceMasCercano(actual);
            const restante = Math.max(0, distanciaTotalRuta - acumulado[idx]) + dIst(actual, rutaGuia.coordinates[idx]);
            const fraccion = distanciaTotalRuta > 0 ? restante / distanciaTotalRuta : 0;
            const tiempoRestante = duracionTotalRuta * fraccion;

            const siguiente = indiceManiobras.find(function (ins) {
                return ins.index >= idx;
            });

            if (siguiente) {
                const aManiobra = distanciaHastaVertice(actual, idx, siguiente.index);
                bannerFlecha.textContent = FLECHAS[siguiente.type] || "➡";
                bannerInstruccion.textContent = formateadorNav.formatInstruction(siguiente, 0);
                bannerResumen.textContent = "En " + formatoMetros(aManiobra) + " · Restan " + formatoMetros(restante) + " · " + formatoTiempo(tiempoRestante);
            } else {
                bannerFlecha.textContent = "🏁";
                bannerInstruccion.textContent = "Llegando a tu destino";
                bannerResumen.textContent = "Restan " + formatoMetros(restante) + " · " + formatoTiempo(tiempoRestante);
            }
        }

        function mostrarBanner() {
            if (bannerNav) {
                bannerNav.hidden = false;
            }
            followMode = true;
            if (btnRecentrar) {
                btnRecentrar.hidden = true;
            }
        }

        function ocultarBanner() {
            if (bannerNav) {
                bannerNav.hidden = true;
            }
            followMode = false;
        }

        if (mapa) {
            mapa.on("dragstart", function () {
                if (activa && followMode) {
                    followMode = false;
                    if (btnRecentrar) {
                        btnRecentrar.hidden = false;
                    }
                }
            });
        }

        if (btnRecentrar) {
            btnRecentrar.addEventListener("click", function () {
                followMode = true;
                btnRecentrar.hidden = true;
                if (marcadorUsuario) {
                    mapa.panTo(marcadorUsuario.getLatLng());
                }
            });
        }

        if (btnVerRuta) {
            btnVerRuta.addEventListener("click", function () {
                if (rutaGuia) {
                    followMode = false;
                    if (btnRecentrar) {
                        btnRecentrar.hidden = false;
                    }
                    mapa.fitBounds(L.latLngBounds(rutaGuia.coordinates), { padding: [40, 40] });
                }
            });
        }

        function recalcAutoActivo() {
            // RECÁLCULO AUTOMÁTICO DESACTIVADO (otro sprint). Para reactivarlo:
            // devolver Boolean(checkAuto && checkAuto.checked) y restaurar el checkbox en el PHP.
            return false;
        }

        function mostrarEstado(texto, esAlerta = false) {
            estado.textContent = texto;
            estado.style.display = "block";
            estado.classList.toggle("tr-nav-alerta", Boolean(esAlerta));
        }

        function distanciaMetros(a, b) {
            const toRad = (x) => x * Math.PI / 180;
            const dLat = toRad(b.lat - a.lat);
            const dLng = toRad(b.lng - a.lng);
            const h = Math.sin(dLat / 2) ** 2 +
                Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
            return 2 * R_TIERRA * Math.asin(Math.sqrt(h));
        }

        function distanciaPuntoSegmento(p, a, b) {
            const kx = (Math.PI / 180) * R_TIERRA * Math.cos((p.lat * Math.PI) / 180);
            const ky = (Math.PI / 180) * R_TIERRA;
            const ax = (a.lng - p.lng) * kx;
            const ay = (a.lat - p.lat) * ky;
            const bx = (b.lng - p.lng) * kx;
            const by = (b.lat - p.lat) * ky;
            const dx = bx - ax;
            const dy = by - ay;
            const longitud2 = dx * dx + dy * dy;
            let r = longitud2 === 0 ? 0 : -(ax * dx + ay * dy) / longitud2;
            r = Math.max(0, Math.min(1, r));
            const cx = ax + r * dx;
            const cy = ay + r * dy;
            return Math.sqrt(cx * cx + cy * cy);
        }

        function distanciaARuta(punto, coordenadas) {
            let minima = Infinity;
            for (let i = 0; i < coordenadas.length - 1; i++) {
                const d = distanciaPuntoSegmento(punto, coordenadas[i], coordenadas[i + 1]);
                if (d < minima) {
                    minima = d;
                }
            }
            return minima;
        }

        async function activarWakeLock() {
            try {
                if ("wakeLock" in navigator) {
                    wakeLock = await navigator.wakeLock.request("screen");
                }
            } catch (err) {
                console.warn("Wake Lock no disponible:", err);
            }
        }

        function liberarWakeLock() {
            if (wakeLock) {
                wakeLock.release().catch(function () {});
                wakeLock = null;
            }
        }

        function actualizarMarcadorUsuario(pos) {
            if (!marcadorUsuario) {
                marcadorUsuario = L.circleMarker(pos, {
                    radius: 8,
                    color: "#ffffff",
                    weight: 2,
                    fillColor: "#2563eb",
                    fillOpacity: 1
                }).addTo(mapa);
            } else {
                marcadorUsuario.setLatLng(pos);
            }
        }

        function quitarMarcadorUsuario() {
            if (marcadorUsuario) {
                mapa.removeLayer(marcadorUsuario);
                marcadorUsuario = null;
            }
        }

        function anunciarRuta(ruta, clave) {
            const km = (ruta.summary.totalDistance / 1000).toFixed(1);
            const min = Math.round(ruta.summary.totalTime / 60);
            mostrarEstado(t(clave, { km: km, min: min }));
        }

        // Recalcula la ruta desde el origen elegido (o GPS), según el selector
        function recalcularRuta(automatico = false) {
            if (!activa || !destinoGuia || recalculando) {
                return;
            }

            recalculando = true;
            ultimoRecalculo = Date.now();
            btnRecalcular.disabled = true;
            mostrarEstado(t(automatico ? "guia_desvio" : "guia_recalculando"), true);
            console.info("[recálculo] Origen: " + (modoRecalcOrigen() === "origen" && puntoOrigen && puntoOrigen.tipo !== "gps" ? "planificador" : "GPS") + " | Destino: " + (puntoDestino && puntoDestino.nombre));

            calcularRuta(
                function (ruta) {
                    recalculando = false;
                    if (!activa) {
                        return;
                    }
                    rutaGuia = ruta;
                    prepararRuta(ruta);
                    console.info("[recálculo] Ruta nueva: " + (ruta.summary.totalDistance / 1000).toFixed(2) + " km");
                    lecturasFuera = 0;
                    fueraDeRuta = false;
                    btnRecalcular.disabled = false;
                    anunciarRuta(ruta, "guia_ruta_nueva");
                },
                function (mensaje) {
                    recalculando = false;
                    if (!activa) {
                        return;
                    }
                    btnRecalcular.disabled = false;
                    mostrarEstado(mensaje, true);
                }
            );
        }

        function comprobarDesvio(actual) {
            const distancia = distanciaARuta(actual, rutaGuia.coordinates);

            if (distancia > DESVIO_AVISO_M) {
                lecturasFuera++;

                if (lecturasFuera >= LECTURAS_DESVIO && !fueraDeRuta) {
                    fueraDeRuta = true;

                    const puedeRecalcular =
                        recalcAutoActivo() &&
                        !recalculando &&
                        Date.now() - ultimoRecalculo > ESPERA_RECALCULO_MS;

                    if (puedeRecalcular) {
                        console.info("[recálculo] Desvío de " + Math.round(distancia) + " m respecto a la ruta. Recalculando.");
                        recalcularRuta(true);
                    } else {
                        mostrarEstado(t("guia_alejado"), true);
                    }
                }
            } else {
                lecturasFuera = 0;
                if (fueraDeRuta) {
                    fueraDeRuta = false;
                    mostrarEstado(t("guia_vuelta"));
                }
            }
        }

        function onPosicion(pos) {
            const actual = { lat: pos.coords.latitude, lng: pos.coords.longitude };

            if (!puntoDestino || puntoDestino !== destinoGuia) {
                detenerSeguimiento(t("guia_destino_cambiado"), true);
                return;
            }

            if (pos.coords.accuracy > PRECISION_MAX_M) {
                mostrarEstado(t("guia_gps_debil", { m: Math.round(pos.coords.accuracy) }), true);
                return;
            }

            actualizarMarcadorUsuario(actual);

            if (distanciaMetros(actual, destinoGuia) <= RADIO_LLEGADA_M) {
                detenerSeguimiento(t("guia_llegada"));
                return;
            }

            if (followMode && marcadorUsuario) {
                mapa.panTo([actual.lat, actual.lng]);
            }

            if (!rutaGuia || recalculando) {
                return;
            }

            actualizarNavegacion(actual);
            comprobarDesvio(actual);
        }

        function onErrorGeo(err) {
            mostrarEstado(t("guia_error_ubicacion", { msg: err.message }), true);
            if (err.code === 1) {
                detenerSeguimiento(t("guia_permiso"), true);
            }
        }

        function iniciarSeguimiento() {
            if (!navigator.geolocation) {
                mostrarEstado(t("guia_sin_geo"), true);
                return;
            }
            if (!puntoDestino) {
                mostrarEstado(t("guia_sin_destino"), true);
                return;
            }

            activa = true;
            destinoGuia = puntoDestino;
            rutaGuia = null;
            recalculando = true;
            ultimoRecalculo = Date.now();
            lecturasFuera = 0;
            fueraDeRuta = false;

            btnGuia.textContent = t("guia_detener");
            btnGuia.setAttribute("aria-pressed", "true");
            btnRecalcular.disabled = true;

            mostrarEstado(t("guia_calculando"));
            activarWakeLock();

            calcularRuta(
                function (ruta) {
                    recalculando = false;
                    if (!activa) {
                        return;
                    }
                    rutaGuia = ruta;
                    prepararRuta(ruta);
                    mostrarBanner();
                    btnRecalcular.disabled = false;
                    anunciarRuta(ruta, "guia_ruta_lista");

                    if (watchId === null) {
                        watchId = navigator.geolocation.watchPosition(onPosicion, onErrorGeo, {
                            enableHighAccuracy: true,
                            maximumAge: 0,
                            timeout: 15000
                        });
                    }
                },
                function (mensaje) {
                    recalculando = false;
                    if (!activa) {
                        return;
                    }
                    detenerSeguimiento(mensaje, true);
                }
            );
        }

        function detenerSeguimiento(mensaje = t("guia_detenida"), esAlerta = false) {
            if (watchId !== null) {
                navigator.geolocation.clearWatch(watchId);
                watchId = null;
            }

            activa = false;
            destinoGuia = null;
            rutaGuia = null;
            recalculando = false;

            liberarWakeLock();
            quitarMarcadorUsuario();
            ocultarBanner();

            btnGuia.textContent = t("guia_iniciar");
            btnGuia.setAttribute("aria-pressed", "false");
            btnRecalcular.disabled = true;
            mostrarEstado(mensaje, esAlerta);
        }

        btnGuia.addEventListener("click", function () {
            if (activa) {
                detenerSeguimiento(t("guia_detenida"));
            } else {
                iniciarSeguimiento();
            }
        });

        btnRecalcular.addEventListener("click", function () {
            recalcularRuta(false);
        });

        btnGuia.textContent = t("guia_iniciar");
        btnRecalcular.textContent = t("guia_recalcular");
    })();

    // ===== Simulador de GPS para pruebas (solo con ?simular_gps=1 en la URL) =====
    (function inicializarSimuladorGPS() {
        const params = new URLSearchParams(window.location.search);

        if (!params.has("simular_gps") || !navigator.geolocation) {
            return;
        }

        const RECORRIDO = [
            [39.87322, -4.03108],
            [39.86580, -4.02750],
            [39.85890, -4.02260],
            [39.85764, -4.02447]
        ];
        const PUNTOS_POR_TRAMO = 20;
        const INTERVALO_MS = 2000;
        const PRECISION_SIMULADA_M = 8;

        const pasos = [];
        for (let s = 0; s < RECORRIDO.length - 1; s++) {
            const [lat1, lng1] = RECORRIDO[s];
            const [lat2, lng2] = RECORRIDO[s + 1];
            for (let i = 0; i < PUNTOS_POR_TRAMO; i++) {
                const k = i / PUNTOS_POR_TRAMO;
                pasos.push([lat1 + (lat2 - lat1) * k, lng1 + (lng2 - lng1) * k]);
            }
        }
        pasos.push(RECORRIDO[RECORRIDO.length - 1]);

        let timer = null;
        let indice = 0;
        let posicionSimulada = pasos[0];

        function crearLectura(punto) {
            return {
                coords: {
                    latitude: punto[0],
                    longitude: punto[1],
                    accuracy: PRECISION_SIMULADA_M,
                    altitude: null,
                    altitudeAccuracy: null,
                    heading: null,
                    speed: null
                },
                timestamp: Date.now()
            };
        }

        navigator.geolocation.watchPosition = function (ok) {
            clearInterval(timer);
            indice = 0;

            function emitir() {
                if (indice >= pasos.length) {
                    clearInterval(timer);
                    timer = null;
                    return;
                }
                posicionSimulada = pasos[indice++];
                ok(crearLectura(posicionSimulada));
            }

            emitir();
            timer = setInterval(emitir, INTERVALO_MS);
            return timer;
        };

        navigator.geolocation.getCurrentPosition = function (ok) {
            ok(crearLectura(posicionSimulada));
        };

        navigator.geolocation.clearWatch = function (id) {
            clearInterval(id);
        };
    })();

        // Idioma de la página: se actualizan textos si cambia (plugin de traducción o enlace /en/ /zh/)
        let ultimoIdioma = idiomaActual();
        function comprobarCambioIdioma() {
            const nuevo = idiomaActual();
            if (nuevo === ultimoIdioma) return;
            ultimoIdioma = nuevo;
            aplicarIdioma();
        }
        aplicarIdioma();
        setInterval(comprobarCambioIdioma, 1000);
        window.addEventListener("popstate", comprobarCambioIdioma);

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