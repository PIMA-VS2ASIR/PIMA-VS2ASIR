/* TuRutaToledo: traducción local de la interfaz, sin enviar datos a terceros. */
(() => {
    'use strict';
    const KEY='turutatoledo.language.v1';
    const allowed=['es','en','zh-Hans'];
    let language='es';
    try {const saved=sessionStorage.getItem(KEY);if(allowed.includes(saved))language=saved;} catch(_) {}
    try {const saved=localStorage.getItem(KEY);if(allowed.includes(saved))language=saved;} catch(_) {}
    const dictionary=window.trtLanguageDictionary || {};
    const index=language==='en'?0:1;
    const pair=(en,zh)=>index===0?en:zh;
    const modes={'en coche':['by car','驾车'],'en bicicleta':['by bike','骑行'],'caminando':['on foot','步行']};
    const units={entrada:['ticket','门票'],persona:['person','人'],consumicion:['drink','杯'],consumición:['drink','杯'],hora:['hour','小时'],noche:['night','晚'],acceso:['admission','入场']};
    const own=(object,key)=>Object.prototype.hasOwnProperty.call(object,key);
    function t(value) {
        if(typeof value!=='string'||language==='es')return value;
        const s=value.trim();if(!s)return value;
        const normalized=s.replace(/\s+/gu,' ');
        let out=own(dictionary,normalized)?dictionary[normalized][index]:null,m;
        if(out===null){
            if((m=normalized.match(/^Hasta (\d+) €$/)))out=pair(`Up to €${m[1]}`,`最高 ${m[1]} 欧元`);
            else if((m=normalized.match(/^(\d(?:[,.]\d)?) estrellas?( o más)?$/)))out=pair(`${m[1].replace(',','.')} star${m[1]==='1'?'':'s'}${m[2]?' or more':''}`,`${m[1].replace(',','.')} 星${m[2]?'及以上':''}`);
            else if((m=normalized.match(/^(\d+) lugares encontrados$/)))out=pair(`${m[1]} places found`,`找到 ${m[1]} 个地点`);
            else if((m=normalized.match(/^Fuente (\d+)$/)))out=pair(`Source ${m[1]}`,`来源 ${m[1]}`);
            else if((m=normalized.match(/^(\d+(?:[.,]\d+)?(?:–\d+(?:[.,]\d+)?)?) € \/ (\S+)$/))&&own(units,m[2]))out=`${m[1]} € / ${units[m[2]][index]}`;
            else if(normalized.endsWith(':')&&own(dictionary,normalized.slice(0,-1)))out=dictionary[normalized.slice(0,-1)][index]+pair(':','：');
            else if((m=normalized.match(/^★ Destacado · (.+)$/)))out=t('★ Destacado')+' · '+t(m[1]);
            else if((m=normalized.match(/^(\d+(?:[.,]\d+)?) km · (\d+) min estimados(?: · (\d+) veces calculada)?$/)))out=pair(`${m[1]} km · ${m[2]} min estimated${m[3]?` · calculated ${m[3]} time${m[3]==='1'?'':'s'}`:''}`,`${m[1]} 公里 · 预计 ${m[2]} 分钟${m[3]?` · 已计算 ${m[3]} 次`:''}`);
            else if((m=normalized.match(/^(\d+(?:[.,]\d+)?) \/ 5 · (\d+) votos$/)))out=pair(`${m[1].replace(',','.')} / 5 · ${m[2]} votes`,`${m[1].replace(',','.')} / 5 · ${m[2]} 票`);
            else if((m=normalized.match(/^Tienes (\d+) ruta\(s\) antiguas pendientes de aprobación por el administrador\.$/)))out=pair(`You have ${m[1]} older route(s) awaiting admin approval.`,`你有 ${m[1]} 条旧路线等待管理员批准。`);
            else if((m=normalized.match(/^Proyecto ASIR · (\d{4})$/)))out=pair(`ASIR project · ${m[1]}`,`ASIR 项目 · ${m[1]}`);
            else if((m=normalized.match(/^Valoración (.+) de cinco$/)))out=pair(`Rating ${m[1]} out of five`,`评分 ${m[1]}（满分 5）`);
            else if((m=normalized.match(/^Calculando mejor ruta (en coche|en bicicleta|caminando) con OSRM\.\.\.$/)))out=pair(`Calculating the best route ${modes[m[1]][0]} with OSRM...`,`正在使用 OSRM 计算最佳${modes[m[1]][1]}路线…`);
            else if((m=normalized.match(/^✓ Ruta trazada: (.+) km \(~(\d+) min (en coche|en bicicleta|caminando)\)\.$/)))out=pair(`✓ Route calculated: ${m[1]} km (~${m[2]} min ${modes[m[3]][0]}).`,`✓ 路线已计算：${m[1]} 公里（${modes[m[3]][1]}约 ${m[2]} 分钟）。`);
            else if((m=normalized.match(/^🟢 Origen fijado: "(.*)"\. Ahora elige un destino\.$/)))out=pair(`🟢 Start set: "${m[1]}". Now choose a destination.`,`🟢 起点已设为“${m[1]}”。现在请选择终点。`);
            else if((m=normalized.match(/^🏁 Destino fijado: "(.*)"\. Ahora elige un origen\.$/)))out=pair(`🏁 Destination set: "${m[1]}". Now choose a start.`,`🏁 终点已设为“${m[1]}”。现在请选择起点。`);
            else if((m=normalized.match(/^(Origen|Destino|Parada \d+): (.+)$/)))out=(m[1].startsWith('Parada ')?pair(`Stop ${m[1].slice(7)}`,`停靠点 ${m[1].slice(7)}`):t(m[1]))+pair(': ','：')+m[2];
            else if((m=normalized.match(/^([^·]+) · (.+)$/))&&own(dictionary,m[1].trim()))out=t(m[1].trim())+' · '+t(m[2]);
            else if((m=normalized.match(/^WordPress devolvió una respuesta no válida \(HTTP (\d+)\)\. Recarga la página\.$/)))out=pair(`WordPress returned an invalid response (HTTP ${m[1]}). Reload the page.`,`WordPress 返回无效响应（HTTP ${m[1]}）。请重新加载页面。`);
            else if((m=normalized.match(/^No se pudo guardar el historial \(HTTP (\d+)\)\.$/)))out=pair(`Could not save history (HTTP ${m[1]}).`,`无法保存历史记录（HTTP ${m[1]}）。`);
        }
        if(out===null||out===normalized)return value;
        return value.match(/^\s*/u)[0]+out+value.match(/\s*$/u)[0];
    }
    // Language only; preserve service URL, OSRM profile, waypoints, and routing options.
    let routingConfigured=false;
    function configureRouting(){
        if(language==='es'||routingConfigured||!window.L?.Routing)return;
        const routing=window.L.Routing;
        if(typeof routing.osrmv1!=='function'||typeof routing.Formatter!=='function')return;
        const factory=routing.osrmv1, Original=routing.Formatter;
        routing.osrmv1=function(options){return factory.call(this,{...options,language});};
        // OSRM text instructions accept zh-Hans, but LRM 3.2.12 Formatter does not.
    // Keep Chinese maneuver text from OSRM and use a supported Formatter locale with Chinese units.
    function Formatter(options){
        const formatterLanguage=language==='zh-Hans'?'en':language;
        return new Original({...options,language:formatterLanguage,...(language==='zh-Hans'?{unitNames:{meters:'米',kilometers:'公里',yards:'码',miles:'英里',hours:'小时',minutes:'分钟',seconds:'秒'}}:{})});
    }
        Formatter.prototype=Original.prototype;Object.setPrototypeOf(Formatter,Original);routing.Formatter=Formatter;
        routingConfigured=true;
    }
    window.trtI18n={language,t,configureRouting};
    document.documentElement.lang=language;
    function excluded(el){return !el||!!el.closest('[translate="no"],script,style,textarea,code,pre,.leaflet-tile-pane,.leaflet-overlay-pane,.leaflet-shadow-pane,.leaflet-marker-pane');}
    function translateText(node){
        const el=node.parentElement;if(excluded(el))return;
        if(el.matches('option')){
            if(!el.hasAttribute('value'))return;
            const select=el.closest('select');
            if(select?.matches('#tr-ruta-origen,#tr-ruta-destino')&&!['','gps','mapa'].includes(el.value))return;
            if(select?.id==='trt-share-route'&&el.value)return;
        }
        if(el.matches('#tr-detalle h2')&&node.nodeValue.trim()!=='Selecciona un lugar')return;
        if(el.matches('#tr-paradas li span,.leaflet-popup-content strong')&&node.nodeValue.trim()!=='Punto en el mapa')return;
        const next=t(node.nodeValue);if(next!==node.nodeValue)node.nodeValue=next;
    }
    function attributes(el){
        if(excluded(el))return;
        for(const key of ['aria-label','title','placeholder']){
            if(!el.hasAttribute(key))continue;
            const before=el.getAttribute(key),after=t(before);if(before!==after)el.setAttribute(key,after);
        }
    }
    function scan(node){
        if(node.nodeType===Node.TEXT_NODE){translateText(node);return;}
        if(node.nodeType!==Node.ELEMENT_NODE||excluded(node))return;
        attributes(node);
        const walker=document.createTreeWalker(node,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT,{acceptNode(n){return n.nodeType===Node.ELEMENT_NODE&&excluded(n)?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT;}});
        while(walker.nextNode()){const n=walker.currentNode;if(n.nodeType===Node.TEXT_NODE)translateText(n);else attributes(n);}
    }
    function init(){
        const root=document.getElementById('trt-top');if(!root)return;
        const select=document.getElementById('trt-language-select');
        if(select){select.value=language;select.addEventListener('change',()=>{
            const next=select.value;if(!allowed.includes(next)||next===language)return;
            let saved=false;
            try{localStorage.setItem(KEY,next);saved=true;}catch(_){try{sessionStorage.setItem(KEY,next);saved=true;}catch(_){}}
            if(saved)location.reload();else{select.value=language;alert(language==='es'?'No se ha podido guardar el idioma.':pair('Language preference could not be saved.','无法保存语言设置。'));}
        });}
        if(language==='es')return;
        document.title=document.title.split(' · ').map(t).join(' · ');
        scan(root);
        const options={childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['aria-label','title','placeholder']};
        const observer=new MutationObserver(records=>{
            observer.disconnect();
            try{for(const r of records){if(r.type==='characterData')translateText(r.target);else if(r.type==='attributes')attributes(r.target);else for(const n of r.addedNodes)scan(n);}}
            finally{observer.observe(root,options);}
        });
        observer.observe(root,options);
    }
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
