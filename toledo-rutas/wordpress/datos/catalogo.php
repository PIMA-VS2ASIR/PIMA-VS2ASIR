<?php
if (!defined('ABSPATH')) exit;
function tr_catalogo_tipos() {
    return array('todos'=>'Todos los lugares','famosas'=>'Las más famosas','turismo'=>'Rutas turísticas','monumento'=>'Monumentos históricos','museo'=>'Museos','iglesia'=>'Iglesias y catedrales','sinagoga'=>'Sinagogas','mezquita'=>'Mezquitas','convento'=>'Conventos y monasterios','muralla'=>'Puertas y murallas','puente'=>'Puentes históricos','mirador'=>'Miradores','parque'=>'Parques y jardines','naturaleza'=>'Espacios naturales','arqueologia'=>'Yacimientos arqueológicos','restaurante'=>'Restaurantes','bar'=>'Bares y tabernas','copas'=>'Bares de copas y ocio nocturno','cafe'=>'Cafeterías','dulce'=>'Heladerías y pastelerías','cocteleria'=>'Coctelerías','pub'=>'Pubs','discoteca'=>'Discotecas','comercial'=>'Centros comerciales','ocio'=>'Actividades de ocio','cultura'=>'Lugares de interés cultural','turismo_info'=>'Oficinas de turismo','transporte'=>'Estaciones de transporte','parking'=>'Aparcamientos públicos','hotel'=>'Hoteles');
}
function tr_catalogo_lugares() {
    static $result = null;
    if ($result !== null) return $result;
    $result=array(); $ids=array(); $tipos=tr_catalogo_tipos();
    // Las fichas verificadas prevalecen frente a coincidencias del importador.
    foreach (array('catalogo-base.json','catalogo-osm.json') as $filename) {
        $file=__DIR__.'/'.$filename;
        if (!is_readable($file) || filesize($file)>20*1024*1024) continue;
        $data=json_decode(file_get_contents($file),true);
        if (!is_array($data)) continue;
        foreach ($data as $r) {
            if (!is_array($r) || !isset($r['id'],$r['nombre'],$r['tipo'],$r['lat'],$r['lng']) || !is_int($r['id']) || $r['id']<1 || isset($ids[$r['id']]) || !is_string($r['nombre']) || trim($r['nombre'])==='' || !isset($tipos[$r['tipo']]) || in_array($r['tipo'],array('todos','famosas','turismo'),true)) continue;
            if (!is_numeric($r['lat']) || !is_numeric($r['lng']) || !is_finite((float)$r['lat']) || !is_finite((float)$r['lng']) || abs((float)$r['lat'])>90 || abs((float)$r['lng'])>180) continue;
            $r['lat']=(float)$r['lat']; $r['lng']=(float)$r['lng'];
            // Null nunca se convierte en cero. Las puntuaciones solo se admiten con fuente.
            foreach (array('precio','precio_max','valoracion','resenas','popularidad') as $k) $r[$k]=isset($r[$k])&&is_numeric($r[$k])&&is_finite((float)$r[$k])&&(float)$r[$k]>=0?(float)$r[$k]:null;
            if ($r['valoracion']!==null && ($r['valoracion']>5 || empty($r['fuente_valoracion']))) $r['valoracion']=null;
            $r['destacado']=($r['destacado']??false)===true&&!empty($r['fuente_popularidad']);
            $r['zona']=!empty($r['zona'])?(string)$r['zona']:'Sin zona verificada';
            $r['fuente']=array_values(array_filter((array)($r['fuente']??array()),'is_string'));
            $ids[$r['id']]=true; $result[]=$r;
        }
    }
    return $result;
}
function tr_catalogo_zonas() {
    $nombres=array('Casco Histórico','Judería','Zona de Zocodover','Zona de la Catedral','Zona del Alcázar','Zona del Valle','Reconquista','Avenida de Europa','Palomarejos','Santa Teresa','Buenavista','Santa Bárbara','Santa María de Benquerencia (Polígono)','Azucaica','Valparaíso','La Legua','San Bernardo','Montesión','Los Cigarrales','Otras zonas del municipio','Sin zona verificada');
    foreach (tr_catalogo_lugares() as $l) { $nombres[]=$l['zona']; if (!empty($l['barrio'])) $nombres[]=$l['barrio']; }
    $out=array('todas'=>'Todas las zonas'); foreach(array_unique($nombres) as $n) $out[$n]=$n;
    return $out;
}
