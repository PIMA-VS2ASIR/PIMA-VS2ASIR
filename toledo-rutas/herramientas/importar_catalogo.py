#!/usr/bin/env python3
"""Importación manual, no consultas a Overpass por visitante. Python 3, sin dependencias."""
import argparse, csv, datetime, json, math, os, re, sys, tempfile, unicodedata, urllib.request, urllib.parse
from pathlib import Path
from collections import Counter
BASE=Path(__file__).resolve().parents[1]/'wordpress'/'datos'
API='https://overpass-api.de/api/interpreter'
QUERY='''[out:json][timeout:120];
rel["boundary"="administrative"]["admin_level"="8"]["ine:municipio"="45168"]->.limite;
.limite out tags;
.limite map_to_area ->.municipio;
(
 nwr(area.municipio)["name"]["historic"];
 nwr(area.municipio)["name"]["tourism"~"^(museum|gallery|attraction|viewpoint|theme_park|hotel|information)$"];
 nwr(area.municipio)["name"]["amenity"~"^(place_of_worship|monastery|restaurant|fast_food|bar|pub|cafe|ice_cream|nightclub|theatre|cinema|arts_centre|community_centre|library|bus_station|parking)$"];
 nwr(area.municipio)["name"]["shop"~"^(mall|confectionery|pastry|bakery)$"];
 nwr(area.municipio)["name"]["leisure"~"^(park|garden|nature_reserve|water_park|sports_centre|escape_game|amusement_arcade)$"];
 nwr(area.municipio)["name"]["natural"~"^(wood|peak|spring)$"];
 nwr(area.municipio)["name"]["railway"="station"];
 nwr(area.municipio)["name"]["public_transport"="station"];
);
out center meta;'''
# Do not assume names of districts based on nearest point; only explicit OSM address tags.
ZONES=['Casco Histórico','Judería','Zona de Zocodover','Zona de la Catedral','Zona del Alcázar','Zona del Valle','Reconquista','Avenida de Europa','Palomarejos','Santa Teresa','Buenavista','Santa Bárbara','Santa María de Benquerencia (Polígono)','Azucaica','Valparaíso','La Legua','San Bernardo','Montesión','Los Cigarrales']
def norm(s):return re.sub(r'[^a-z0-9]+',' ',''.join(c for c in unicodedata.normalize('NFKD',s.lower()) if not unicodedata.combining(c))).strip()
ZONE_MAP={norm(x):x for x in ZONES}; ZONE_MAP.update({'poligono':'Santa María de Benquerencia (Polígono)','santa maria de benquerencia':'Santa María de Benquerencia (Polígono)','casco historico de toledo':'Casco Histórico'})
def classify(t):
    n=norm(t.get('name','')); a=t.get('amenity'); h=t.get('historic'); b=t.get('building'); tr=t.get('tourism'); l=t.get('leisure'); s=t.get('shop'); rel=t.get('religion'); nat=t.get('natural')
    if h=='archaeological_site':return 'arqueologia',h
    if h in ('city_gate','citywalls','fortification','tower') and (h in ('city_gate','citywalls') or 'muralla' in n or 'puerta' in n):return 'muralla',h
    if h=='bridge' or ('puente' in n and h):return 'puente','Puente histórico'
    if 'sinagoga' in n or rel=='jewish' and a=='place_of_worship':return 'sinagoga','Sinagoga'
    if 'mezquita' in n or b=='mosque' or rel=='muslim' and a=='place_of_worship':return 'mezquita','Mezquita'
    if 'convento' in n or 'monasterio' in n or a=='monastery' or b=='monastery':return 'convento','Convento o monasterio'
    if a=='place_of_worship' or b in ('church','cathedral','chapel') or 'iglesia' in n or 'catedral' in n:return 'iglesia',b or 'Lugar de culto'
    if tr=='museum':return 'museo',None
    if tr=='viewpoint':return 'mirador',None
    if tr=='hotel':return 'hotel',None
    if tr=='information':return ('turismo_info',None) if t.get('information')=='office' else (None,None)
    if a=='bar' and ('coctel' in n or t.get('cocktails')=='yes'):return 'cocteleria',None
    cats={'restaurant':'restaurante','fast_food':'restaurante','bar':'bar','pub':'pub','cafe':'cafe','ice_cream':'dulce','nightclub':'discoteca','theatre':'cultura','cinema':'ocio','arts_centre':'cultura','library':'cultura','community_centre':'cultura','bus_station':'transporte','parking':'parking'}
    if a=='parking' and t.get('access') in ('private','customers','permit','no'):return None,None
    if a in cats:return cats[a],a
    if s in ('pastry','bakery','confectionery'):return 'dulce',s
    if s=='mall':return 'comercial',None
    if t.get('railway')=='station' or t.get('public_transport')=='station':return 'transporte',None
    if l in ('park','garden'):return 'parque',l
    if l=='nature_reserve' or nat in ('wood','peak','spring'):return 'naturaleza',l or nat
    if tr=='theme_park' or l in ('water_park','sports_centre','escape_game','amusement_arcade'):return 'ocio',l or tr
    if tr=='gallery':return 'cultura',None
    if h in ('monument','memorial','castle','ruins','building','manor','palace','yes'):return 'monumento',h
    if tr=='attraction':return 'cultura',None
    return None,None
UNITS={'iglesia':'entrada','sinagoga':'entrada','mezquita':'entrada','convento':'entrada','monumento':'entrada','museo':'entrada','arqueologia':'entrada','restaurante':'persona','bar':'consumicion','cafe':'consumicion','dulce':'consumicion','cocteleria':'consumicion','pub':'consumicion','discoteca':'entrada','ocio':'entrada','parking':'hora','hotel':'noche','mirador':'acceso','parque':'acceso','naturaleza':'acceso','muralla':'acceso','puente':'acceso'}
def get_url(t):
    u=t.get('contact:website') or t.get('website')
    return u if u and urllib.parse.urlparse(u).scheme in ('https','http') and urllib.parse.urlparse(u).netloc else None
def valid_point(e):
    p=e if e.get('type')=='node' else e.get('center',{}); lat=p.get('lat');lng=p.get('lon')
    return (lat,lng) if isinstance(lat,(int,float)) and isinstance(lng,(int,float)) and math.isfinite(lat) and math.isfinite(lng) and -90<=lat<=90 and -180<=lng<=180 else None
def distance(a,b):
    return math.hypot((a['lat']-b['lat'])*111320,(a['lng']-b['lng'])*111320*math.cos(math.radians(a['lat'])))
def namekey(s):
    n=norm(s); return re.sub(r'^(restaurante|hotel|iglesia|parque|museo|parking|aparcamiento|yacimiento arqueologico) (de |del |las |los )?','',n)
def duplicate(a,b):
    if a.get('osm_id') and a['osm_id']==b.get('osm_id'):return True
    if a.get('wikidata') and a['wikidata']==b.get('wikidata'):return True
    if distance(a,b)>180:return False
    an,bn=namekey(a['nombre']),namekey(b['nombre']);
    if an==bn:return True
    # known alternate names for shared venues; never combine separate businesses by proximity alone
    aliases=[{'alcazar de toledo museo del ejercito','alcazar de toledo','ejercito','museo del ejercito'}, {'sinagoga del transito museo sefardi','sinagoga del transito','sefardi','museo sefardi'}, {'la abadia cerveceria artesana','la abadia','cerveceria la abadia'}, {'catedral de toledo','catedral primada','catedral primada de toledo','catedral de santa maria de toledo'}, {'tres culturas','de las tres culturas','las tres culturas'}, {'cristo de la luz','mezquita del cristo de la luz','ermita del cristo de la luz'}]
    return any(an in g and bn in g for g in aliases)
def normalize(e,day):
    t=e.get('tags',{}); name=t.get('name:es') or t.get('name'); p=valid_point(e)
    if not name or not p or t.get('access')=='no' or t.get('disused')=='yes' or t.get('abandoned')=='yes' or t.get('opening_hours')=='closed' or t.get('closed')=='yes' or t.get('lifecycle') in ('disused','abandoned','demolished','razed','closed') or any(k.startswith(('disused:','abandoned:','demolished:','razed:','removed:','closed:')) for k in t):return None
    if t.get('access')=='private' and not t.get('historic'):return None
    if namekey(name) == 'locum': return None  # antiguo proyecto, cierre documentado; revisar si reabre
    cat,sub=classify(t)
    if not cat:return None
    lat,lng=p; osm=e['type']+'/'+str(e['id']); num=int(e['id'])*10+{'node':1,'way':2,'relation':3}[e['type']]+1000000
    if num>9007199254740991:return None
    barrio=t.get('addr:suburb') or t.get('addr:neighbourhood') or t.get('addr:quarter') or t.get('addr:district'); zone=ZONE_MAP.get(norm(barrio or ''),'Sin zona verificada')
    addr=' '.join(filter(None,[t.get('addr:street'),t.get('addr:housenumber')])) or t.get('addr:place') or None
    price=0 if t.get('fee')=='no' and cat in ('parking','museo','monumento','iglesia','sinagoga','mezquita','convento','arqueologia','mirador','parque','naturaleza','muralla','puente','ocio') else None
    return dict(id=num,nombre=name,tipo=cat,subcategoria=sub,zona=zone,barrio=None,zona_osm=barrio,direccion=addr,lat=lat,lng=lng,valoracion=None,resenas=None,fuente_valoracion=None,precio=price,precio_max=None,unidad_precio=UNITS.get(cat) if price is not None else None,descripcion=t.get('description:es') or t.get('description'),horario=t.get('opening_hours'),web=get_url(t),popularidad=None,destacado=False,criterio_popularidad=None,fuente_popularidad=None,fuente=['https://www.openstreetmap.org/'+osm],actualizado=day,fecha_edicion_osm=e.get('timestamp'),precision='Nodo OSM; entrada no comprobada' if e['type']=='node' else 'Centro de geometría OSM; entrada no comprobada',osm_id=osm,wikidata=t.get('wikidata'),estado='Registrado en OSM; apertura y acceso pendientes de comprobación individual')
def atomic_json(path,data):
    fd,tmp=tempfile.mkstemp(dir=path.parent,suffix='.tmp');
    try:
        with os.fdopen(fd,'w',encoding='utf-8') as f:json.dump(data,f,ensure_ascii=False,indent=2);f.write('\n')
        os.replace(tmp,path)
    finally:
        if os.path.exists(tmp):os.unlink(tmp)
def csv_value(v):
    if isinstance(v,list): v=" | ".join(v)
    return "'"+v if isinstance(v,str) and v.startswith(("=","+","-","@","\t","\r")) else v
def main():
    p=argparse.ArgumentParser();p.add_argument('--respuesta',type=Path,help='JSON de Overpass descargado previamente'); p.add_argument('--datos',type=Path,default=BASE);args=p.parse_args(); base=args.datos
    seeds=json.loads((base/'catalogo-base.json').read_text(encoding='utf-8'))
    if args.respuesta: payload=json.loads(args.respuesta.read_text(encoding='utf-8'))
    else:
        req=urllib.request.Request(API,data=urllib.parse.urlencode({'data':QUERY}).encode(),headers={'User-Agent':'TuRutaToledo-ASIR/2.0 (manual municipal catalog import)','Accept':'application/json'})
        with urllib.request.urlopen(req,timeout=180) as r:payload=json.load(r)
    if payload.get('remark'):raise RuntimeError('Overpass devolvió un aviso/error: '+str(payload['remark']))
    elements=payload.get('elements',[]); boundary=[e for e in elements if e.get('tags',{}).get('ine:municipio')=='45168' and e.get('tags',{}).get('boundary')=='administrative' and e.get('tags',{}).get('admin_level')=='8']
    if len(boundary)!=1:raise RuntimeError('No se confirmó exactamente un límite municipal (INE 45168). Se conserva el catálogo anterior.')
    result=[]; skipped=0; today=datetime.date.today().isoformat()
    for e in elements:
        if e in boundary:continue
        r=normalize(e,today)
        if not r or any(duplicate(r,x) for x in seeds+result):skipped+=1;continue
        result.append(r)
    if not result:raise RuntimeError('No se obtuvieron lugares nuevos; no se sustituye el catálogo anterior.')
    result.sort(key=lambda x:(x['tipo'],x['nombre'].casefold(),x['id']));atomic_json(base/'catalogo-osm.json',result)
    allrows=seeds+result;report={'base':len(seeds),'importados':len(result),'total':len(allrows),'omitidos':skipped,'categorias':dict(Counter(r['tipo'] for r in allrows)),'zonas':dict(Counter(r['zona'] for r in allrows)),'fecha':today,'osm_timestamp':payload.get('osm3s',{}).get('timestamp_osm_base'),'licencia':'ODbL https://www.openstreetmap.org/copyright'}
    atomic_json(base/'informe-importacion.json',report)
    with (base/'catalogo-completo.csv').open('w',encoding='utf-8-sig',newline='') as f:
        fields=list(dict.fromkeys(k for row in allrows for k in row));w=csv.DictWriter(f,fieldnames=fields);w.writeheader();w.writerows({k:csv_value(v) for k,v in row.items()} for row in allrows)
    print(json.dumps(report,ensure_ascii=False,indent=2))
if __name__=='__main__':
    try:main()
    except Exception as e:print('ERROR: '+str(e),file=sys.stderr);sys.exit(1)
