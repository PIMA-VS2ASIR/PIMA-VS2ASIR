(() => {
    'use strict';
    const cfg = window.trtConfig; 
    if (!cfg) return;
    const key = 'turutatoledo.history.v1';
    let history = [];
    try { history = cfg.logged ? cfg.history : JSON.parse(localStorage.getItem(key) || '[]'); } catch (_) {}
    if (!Array.isArray(history)) history = [];
    let sort = 'recent';
    let queue = Promise.resolve();
    let lastCapture = null;
    let pending = 0;
    const replayKey = 'turutatoledo.replay.v1';
    window.trtHistoryDiagnostic = {version:'1.0.7', events:0, saved:0, lastError:null};
    const get = id => document.getElementById(id);
    const t = text => window.trtI18n ? window.trtI18n.t(text) : text;
    const mode = m => ({driving:'Coche',bicycle:'Bicicleta',foot:'A pie'}[m] || 'Ruta');
    const status = text => { if (get('trt-history-status')) get('trt-history-status').textContent = text; };
    const validPoint=p=>p&&typeof p.name==='string'&&Number.isFinite(p.lat)&&Number.isFinite(p.lng)&&Math.abs(p.lat)<=90&&Math.abs(p.lng)<=180;
    const validStops=r=>r.stops===undefined||(Array.isArray(r.stops)&&r.stops.length<=23&&r.stops.every(validPoint));
    const stopKey=r=>(r.stops||[]).map(p=>p.lat.toFixed(5)+','+p.lng.toFixed(5)).join(';');
    const valid = r => validStops(r||{}) && r && ['driving','bicycle','foot'].includes(r.mode) && ['origin','destination'].every(k => r[k] && typeof r[k].name === 'string' && Number.isFinite(r[k].lat) && Number.isFinite(r[k].lng) && Math.abs(r[k].lat)<=90 && Math.abs(r[k].lng)<=180) && Number.isFinite(r.km) && Number.isFinite(r.minutes) && r.km>=0 && r.minutes>=0;
    function replay(r) {
        if (!valid(r)) return;
        if (cfg.section !== 'mapas') {
            try {
                sessionStorage.setItem(replayKey, JSON.stringify(r));
                window.location.assign(cfg.urls.mapas);
            } catch (_) { status('No se puede abrir la ruta: el navegador no permite guardar los puntos temporalmente.'); }
            return;
        }
        if (window.trtMapBridgeReady) window.dispatchEvent(new CustomEvent('trt:replay',{detail:r}));
        else if (window.trtAutoBridgeReady) window.dispatchEvent(new CustomEvent('trt:auto-replay',{detail:r}));
        else status('El mapa todavía no tiene instalado el conector de historial.');
    }
    function render() {
        const box=get('trt-history');
        history=history.filter(valid);
        const rows=[...history].sort((a,b)=>sort==='recent'?b.last-a.last:b.count-a.count || b.last-a.last);
        if (box) {
        box.replaceChildren();
        if (!rows.length) { const div=document.createElement('div'); div.className='trt-empty'; div.textContent='Todavía no hay rutas. ¡Haz más rutas para rellenar este apartado!'; box.append(div); }
        rows.slice(0,9).forEach(r=>{
            const card=document.createElement('article'); card.className='trt-card';
            const category=document.createElement('div'); category.className='trt-kicker'; category.textContent=mode(r.mode);
            const title=document.createElement('h3'); title.setAttribute('translate','no'); title.textContent=[r.origin,...(r.stops||[]),r.destination].map(p=>p.name).join(' → ');
            const p=document.createElement('p'); p.textContent=`${r.km} km · ${r.minutes} min estimados · ${r.count} veces calculada`;
            const button=document.createElement('button'); button.className='trt-text-btn'; button.type='button'; button.textContent='Volver a calcular ↗'; button.addEventListener('click',()=>replay(r));
            card.append(category,title,p,button); box.append(card);
        });
        }
        const select=get('trt-share-route');
        if (select) { const previous=select.value; select.replaceChildren(new Option(rows.length?'Selecciona una ruta':'Calcula primero una ruta','')); rows.forEach(r=>select.add(new Option(`${[r.origin,...(r.stops||[]),r.destination].map(p=>p.name).join(' → ')} (${t(mode(r.mode))})`,r.id))); if(rows.some(r=>r.id===previous))select.value=previous; }
    }
    async function request(operation,route) {
        const body=new URLSearchParams({action:'trt_history',nonce:cfg.nonce,operation});
        if(route)body.set('route',JSON.stringify(route));
        const res=await fetch(cfg.ajax,{method:'POST',credentials:'same-origin',keepalive:true,body});
        let json; try { json=await res.json(); } catch (_) { throw new Error('WordPress devolvió una respuesta no válida (HTTP '+res.status+'). Recarga la página.'); }
        if(!res.ok||!json.success||!Array.isArray(json.data))throw new Error(typeof json?.data==='string'?json.data:'No se pudo guardar el historial (HTTP '+res.status+').');
        history=json.data;
    }
    function localSave(r) {
        const now=Math.floor(Date.now()/1000);
        r.id=[r.mode,r.origin.lat.toFixed(5),r.origin.lng.toFixed(5),r.destination.lat.toFixed(5),r.destination.lng.toFixed(5)].join(':')+(r.stops?.length?':'+stopKey(r):'');
        const prev=history.find(x=>x.id===r.id);
        r.count=prev?prev.count+(now-prev.last>30?1:0):1; r.last=now;
        history=[r,...history.filter(x=>x.id!==r.id)].slice(0,30);
        try { localStorage.setItem(key,JSON.stringify(history)); return true; } catch (_) { return false; }
    }
    window.addEventListener('trt:route-calculated',e=>{
        const r=e.detail;
        const diag=window.trtHistoryDiagnostic;
        diag.events++;
        if(!valid(r)){diag.lastError='Datos de ruta no válidos';status('La ruta calculada contiene datos no válidos y no se ha guardado.');return;}
        // Ambos conectores pueden notificar la misma ruta. No descartar el manual
        // solo porque se haya instalado el automático.
        const now=Date.now();
        if(lastCapture && lastCapture.auto!==Boolean(r.autoBridge) && now-lastCapture.time<1500 && lastCapture.mode===r.mode && lastCapture.stops===stopKey(r) && ['origin','destination'].every(k=>Math.abs(lastCapture[k].lat-r[k].lat)<0.00005 && Math.abs(lastCapture[k].lng-r[k].lng)<0.00005)) return;
        lastCapture={stops:stopKey(r),mode:r.mode,origin:{...r.origin},destination:{...r.destination},auto:Boolean(r.autoBridge),time:now};
        status('Guardando ruta en el historial…');
        pending++;
        queue=queue.then(async()=>{try{let stored=true;if(cfg.logged)await request('save',r);else stored=localSave(r);render();diag.saved++;diag.lastError=stored?null:'Almacenamiento local no disponible';status(stored?'Ruta guardada en tu historial.':'Ruta disponible durante esta visita. El navegador no permite guardarla de forma permanente.');}catch(error){render();diag.lastError=error.message||'No se pudo guardar';status(error.message||'No se pudo guardar la ruta. Comprueba la sesión.');}finally{pending--;}});
    });
    window.addEventListener('trt:bridge-error',e=>status(String(e.detail)));
    function init(){
        render();
        const recent=get('trt-recent'), frequent=get('trt-frequent');
        function change(s){sort=s;recent?.setAttribute('aria-pressed',String(s==='recent'));frequent?.setAttribute('aria-pressed',String(s==='frequent'));render();}
        recent?.addEventListener('click',()=>change('recent')); frequent?.addEventListener('click',()=>change('frequent'));
        get('trt-clear')?.addEventListener('click',()=>{if(!confirm(t('¿Borrar todo tu historial de rutas?')))return;queue=queue.then(async()=>{try{if(cfg.logged)await request('clear');else{localStorage.removeItem(key);history=[];}render();status('Historial eliminado.');}catch(_){status('No se pudo borrar el historial.');}});});
        document.querySelectorAll('.trt-replay').forEach(button=>button.addEventListener('click',()=>{try{replay(JSON.parse(button.dataset.route));}catch(_){status('Ruta no disponible.');}}));
        const toggle=document.querySelector('.trt-menu-toggle'),menu=get('trt-menu');
        toggle?.addEventListener('click',()=>{const open=menu.classList.toggle('trt-open');toggle.setAttribute('aria-expanded',String(open));});
        menu?.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{menu.classList.remove('trt-open');toggle?.setAttribute('aria-expanded','false');}));
        // Evita abandonar la página mientras una ruta se está guardando.
        document.addEventListener('click', e=>{
            const link=e.target.closest?.('a[href]');
            if(cfg.section!=='mapas'||!pending||!link||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||link.target==='_blank')return;
            const target=link.href;
            if(!Object.values(cfg.urls).includes(target))return;
            e.preventDefault();
            queue.then(()=>{if(!window.trtHistoryDiagnostic.lastError)window.location.assign(target);});
        });
        if (cfg.section === 'mapas') setTimeout(()=>{
            if(!window.trtAutoBridgeReady&&!window.trtMapBridgeReady){status('No se ha podido conectar el historial al mapa. Comprueba que Toledo Rutas y Leaflet Routing Machine estén activos.');return;}
            try {
                const raw=sessionStorage.getItem(replayKey);
                if(raw){sessionStorage.removeItem(replayKey);replay(JSON.parse(raw));}
            } catch (_) { status('No se pudo recuperar la ruta guardada.'); }
        },500);
        // Compatibilidad con enlaces antiguos de la portada (#mapas, #login, etc.).
        if(cfg.section==='bienvenido'){
            const target=location.hash.slice(1);
            if(target && target!=='bienvenido' && Object.prototype.hasOwnProperty.call(cfg.urls,target))location.replace(cfg.urls[target]);
        }
        window.addEventListener('pageshow',e=>{if(e.persisted && ['rutas-comunes','comunidad'].includes(cfg.section))location.reload();});
    }
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
