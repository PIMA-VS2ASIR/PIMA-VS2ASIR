/* TuRutaToledo: puente automático, sin modificar app.js ni el proxy OSRM. */
(function () {
    'use strict';
    if (window.trDatos && window.trDatos.catalogoVersion === '2.0.0') return;
    if (window.trtAutoBridgeReady || !window.L || !L.Routing || typeof L.Routing.control !== 'function') return;
    const originalMap = L.map, originalControl = L.Routing.control;
    let map = null, active = null, replaying = null;
    const get = id => document.getElementById(id);
    const modes = ['driving', 'bicycle', 'foot'];
    L.map = function (element, ...args) {
        const result = originalMap.call(this, element, ...args);
        if (element === 'tr-mapa' || (element && element.id === 'tr-mapa')) map = result;
        return result;
    };
    function point(wp, which) {
        const p = wp && (wp.latLng || wp);
        if (!p || !Number.isFinite(p.lat) || !Number.isFinite(p.lng)) return null;
        const sel = get('tr-ruta-' + which);
        const places = (window.trDatos && Array.isArray(window.trDatos.lugares)) ? window.trDatos.lugares : [];
        const place = sel && places.find(x => String(x.id) === sel.value && Math.abs(Number(x.lat)-p.lat)<0.00005 && Math.abs(Number(x.lng)-p.lng)<0.00005);
        const remembered = replaying && replaying[which === 'origen' ? 'origin' : 'destination'];
        const name = place ? place.nombre : remembered && Math.abs(remembered.lat-p.lat)<0.00005 && Math.abs(remembered.lng-p.lng)<0.00005 ? remembered.name : sel && sel.value === 'gps' ? 'Mi ubicación actual' : (wp.name || `Punto en mapa (${p.lat.toFixed(5)}, ${p.lng.toFixed(5)})`);
        return {name:String(name),lat:p.lat,lng:p.lng};
    }
    L.Routing.control = function (options) {
        const control = originalControl.call(this, options);
        const selected = get('tr-ruta-modo') || get('tr-ruta-perfil');
        const mode = (options && options.router && options.router.options && options.router.options.profile) || (selected && selected.value) || 'driving';
        if (!modes.includes(mode)) return control;
        active = control;
        control.on('routesfound', function (e) {
            if (active !== control) return;
            const routeMap = control._map || map;
            if (!routeMap || (typeof routeMap.getContainer === 'function' && routeMap.getContainer().id !== 'tr-mapa')) return;
            map = routeMap;
            const route = e.routes && e.routes[0];
            const points = (route && route.inputWaypoints && route.inputWaypoints.length >= 2) ? route.inputWaypoints : (e.waypoints && e.waypoints.length >= 2) ? e.waypoints : control.getWaypoints();
            if (!route || !route.summary || !points || points.length < 2) return;
            const origin = point(points[0], 'origen'), destination = point(points[points.length-1], 'destino');
            if (!origin || !destination) return;
            const km = Math.round(route.summary.totalDistance/100)/10;
            const minutes = Math.round(route.summary.totalTime/60);
            if (!Number.isFinite(km) || !Number.isFinite(minutes) || km<0 || minutes<0) return;
            window.dispatchEvent(new CustomEvent('trt:route-calculated', {detail:{mode, origin, destination, km, minutes, autoBridge:true}}));
            replaying = null;
        });
        return control;
    };
    window.addEventListener('trt:auto-replay', function (e) {
        const r = e.detail;
        const origin = get('tr-ruta-origen'), destination = get('tr-ruta-destino'), mode = get('tr-ruta-modo') || get('tr-ruta-perfil'), clear = get('tr-btn-limpiar');
        if (!map || !origin || !destination || !mode || !clear || !r || !r.origin || !r.destination || !modes.includes(r.mode) || !Array.from(mode.options).some(o=>o.value===r.mode)) {
            window.dispatchEvent(new CustomEvent('trt:bridge-error',{detail:'No se pudo recuperar la ruta: comprueba que el mapa y el modo de transporte están disponibles.'}));
            return;
        }
        clear.click();
        active = null;
        replaying = r;
        mode.value = r.mode;
        origin.value = 'mapa'; origin.dispatchEvent(new Event('change', {bubbles:true}));
        map.fire('click', {latlng:L.latLng(r.origin.lat,r.origin.lng)});
        destination.value = 'mapa'; destination.dispatchEvent(new Event('change', {bubbles:true}));
        map.fire('click', {latlng:L.latLng(r.destination.lat,r.destination.lng)});
    });
    window.trtAutoBridgeReady = true;
})();
