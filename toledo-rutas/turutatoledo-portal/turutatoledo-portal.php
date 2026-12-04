<?php
/**
 * Plugin Name: TuRutaToledo - Portal
 * Description: Portada, cuentas, historial, comunidad y administración para Toledo Rutas.
 * Version: 1.0.7
 */
if (!defined('ABSPATH')) exit;

// Cada sección tiene su propia página de WordPress. Conservamos el ID de la portada original.
function trt_sections() {
    return array('bienvenido'=>array('TuRutaToledo','turutatoledo'), 'quienes-somos'=>array('¿Quiénes somos?','quienes-somos'), 'mapas'=>array('Mapas','mapas'), 'rutas-comunes'=>array('Rutas comunes','rutas-comunes'), 'comunidad'=>array('Comunidad','comunidad'), 'admin'=>array('Panel de administración','panel-admin'), 'login'=>array('Iniciar sesión','iniciar-sesion'), 'registro'=>array('Registro','registro'));
}
function trt_pages() {
    $pages = get_option('trt_portal_pages', array());
    if (!is_array($pages)) $pages = array();
    $home = (int)get_option('trt_portal_page');
    if ($home) $pages['bienvenido'] = $home;
    return $pages;
}
function trt_section() {
    if (!is_page()) return '';
    $id = (int)get_queried_object_id();
    foreach (trt_pages() as $key=>$page) if ($id && $id === (int)$page && isset(trt_sections()[$key])) return $key;
    return '';
}
function trt_url($section = 'bienvenido') {
    $pages = trt_pages();
    $section = $section ?: 'bienvenido';
    $id = (int)($pages[$section] ?? 0);
    $url = $id ? get_permalink($id) : false;
    return $url ?: home_url('/');
}
function trt_activate() {
    $pages = trt_pages();
    $complete = true;
    foreach (trt_sections() as $key=>$spec) {
        $id = (int)($pages[$key] ?? 0);
        $post = $id ? get_post($id) : null;
        if (!$post || $post->post_type !== 'page' || $post->post_status === 'trash') {
            $id = wp_insert_post(array('post_type'=>'page','post_status'=>'publish','post_title'=>$spec[0],'post_name'=>$spec[1],'post_content'=>'[turutatoledo_portal]'), true);
            if (is_wp_error($id) || !$id) { $complete = false; continue; }
            $pages[$key] = $id;
        }
        if ($key === 'bienvenido') update_option('trt_portal_page', $id);
    }
    update_option('trt_portal_pages', $pages);
    if ($complete) update_option('trt_pages_schema', '1.0.4');
}
register_activation_hook(__FILE__, 'trt_activate');
// También migra instalaciones actualizadas copiando archivos, sin reactivar el plugin.
add_action('admin_init', function () {
    if (current_user_can('manage_options') && get_option('trt_pages_schema') !== '1.0.4') trt_activate();
});
add_action('init', function () {
    $caps = array();
    foreach (array('edit_post','read_post','delete_post','edit_posts','edit_others_posts','publish_posts','read_private_posts','delete_posts','delete_private_posts','delete_published_posts','delete_others_posts','edit_private_posts','edit_published_posts','create_posts') as $cap) $caps[$cap] = 'manage_options';
    register_post_type('trt_ruta', array('labels'=>array('name'=>'Rutas de comunidad','singular_name'=>'Ruta de comunidad','add_new_item'=>'Añadir ruta','edit_item'=>'Moderar ruta'), 'public'=>false,'show_ui'=>true,'show_in_menu'=>true,'supports'=>array('title','editor','author'),'capabilities'=>$caps,'map_meta_cap'=>false,'menu_icon'=>'dashicons-location-alt'));
});
add_action('template_redirect', function () {
    $section = trt_section();
    if (!$section) return;
    nocache_headers();
    if ($section === 'admin' && !current_user_can('manage_options')) {
        wp_safe_redirect(trt_url(is_user_logged_in() ? 'bienvenido' : 'login')); exit;
    }
    if (in_array($section,array('login','registro'),true) && is_user_logged_in()) {
        wp_safe_redirect(trt_url()); exit;
    }
});
add_filter('template_include', function ($template) {
    return trt_section() ? __DIR__ . '/template.php' : $template;
});
add_action('wp_enqueue_scripts', function () {
    $section = trt_section();
    if (!$section) return;
    wp_enqueue_script('trt-language-dictionary', plugins_url('language-dictionary.js', __FILE__), array(), '1.0.7', false);
    wp_enqueue_script('trt-language', plugins_url('language.js', __FILE__), array('trt-language-dictionary'), '1.0.7', false);
    wp_enqueue_style('trt-portal', plugins_url('portal.css', __FILE__), array(), '1.0.7');
    wp_enqueue_script('trt-portal', plugins_url('portal.js', __FILE__), array(), '1.0.7', true);
    $urls = array(); foreach (trt_sections() as $key=>$spec) { if ($key !== 'admin' || current_user_can('manage_options')) $urls[$key] = trt_url($key); }
    wp_add_inline_script('trt-portal','window.trtConfig = '.wp_json_encode(array('ajax'=>wp_make_link_relative(admin_url('admin-ajax.php')),'nonce'=>wp_create_nonce('trt_history'),'logged'=>is_user_logged_in(),'history'=>is_user_logged_in()?trt_history(get_current_user_id()):array(),'section'=>$section,'urls'=>$urls), JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT).';','before');
});
add_action('wp_enqueue_scripts', function () {
    $section = trt_section();
    if (!$section) return;
    if ($section !== 'mapas') { wp_dequeue_script('tr-app'); wp_dequeue_style('tr-app'); wp_dequeue_style('tr-catalogo'); return; }
    if (wp_script_is('tr-app','enqueued')) {
        $bridge = file_get_contents(__DIR__.'/map-bridge.js');
        if ($bridge !== false) wp_add_inline_script('tr-app',$bridge,'before');
        wp_add_inline_script('tr-app', 'if (window.trtI18n) window.trtI18n.configureRouting();', 'before');
    }
}, 100);
function trt_history($uid) { $h=get_user_meta($uid,'trt_history',true); return is_array($h)?array_values($h):array(); }
function trt_mode($m) { return array('driving'=>'Coche','bicycle'=>'Bicicleta','foot'=>'A pie')[$m] ?? 'Ruta'; }
function trt_route($raw) {
    if (!is_array($raw) || !in_array($raw['mode']??'',array('driving','bicycle','foot'),true)) return false;
    $out=array('mode'=>$raw['mode']);
    foreach (array('origin','destination') as $key) {
        $p=$raw[$key]??null;
        if (!is_array($p) || !is_numeric($p['lat']??null) || !is_numeric($p['lng']??null)) return false;
        $lat=(float)$p['lat']; $lng=(float)$p['lng'];
        if (!is_finite($lat)||!is_finite($lng)||abs($lat)>90||abs($lng)>180) return false;
        $out[$key]=array('name'=>sanitize_text_field(substr((string)($p['name']??'Punto en el mapa'),0,160)), 'lat'=>round($lat,5),'lng'=>round($lng,5));
    }
    $stops=$raw['stops']??array();
    if (!is_array($stops) || count($stops)>23) return false;
    $out['stops']=array();
    foreach ($stops as $p) {
        if (!is_array($p) || !is_numeric($p['lat']??null) || !is_numeric($p['lng']??null)) return false;
        $lat=(float)$p['lat']; $lng=(float)$p['lng'];
        if (!is_finite($lat)||!is_finite($lng)||abs($lat)>90||abs($lng)>180) return false;
        $out['stops'][]=array('name'=>sanitize_text_field(substr((string)($p['name']??'Parada'),0,160)), 'lat'=>round($lat,5),'lng'=>round($lng,5));
    }
    foreach (array('km','minutes') as $key) {
        if (!is_numeric($raw[$key]??null) || !is_finite((float)$raw[$key]) || $raw[$key]<0 || $raw[$key]>1000000) return false;
        $out[$key]=round((float)$raw[$key],$key==='km'?1:0);
    }
    $key=array($out['mode'],$out['origin']['lat'],$out['origin']['lng'],$out['destination']['lat'],$out['destination']['lng']);
    if ($out['stops']) $key[]=array_map(function($p){return array($p['lat'],$p['lng']);},$out['stops']);
    $out['id']=hash('sha256',wp_json_encode($key));
    return $out;
}
add_action('wp_ajax_trt_history', function () {
    if (!check_ajax_referer('trt_history','nonce',false)) wp_send_json_error('Sesión caducada. Recarga la página e inicia sesión de nuevo.',403);
    $uid=get_current_user_id(); if (!$uid) wp_send_json_error(null,403);
    if (($_POST['operation']??'')==='clear') { delete_user_meta($uid,'trt_history'); if (trt_history($uid)) wp_send_json_error('No se pudo borrar el historial.',500); wp_send_json_success(array()); }
    if (($_POST['operation']??'')!=='save') wp_send_json_error('Operación no válida.',400);
    $raw=json_decode(wp_unslash($_POST['route']??''),true); $r=trt_route($raw);
    if (!$r) wp_send_json_error('Ruta no válida',400);
    $h=trt_history($uid); $count=1; $now=time();
    foreach ($h as $i=>$old) if ($old['id']===$r['id']) { $count=(int)$old['count']+($now-(int)$old['last']>30?1:0); unset($h[$i]); break; }
    $r['count']=$count; $r['last']=$now; array_unshift($h,$r); $h=array_slice(array_values($h),0,30);
    update_user_meta($uid,'trt_history',$h);
    if (trt_history($uid)!==$h) wp_send_json_error('No se pudo escribir el historial en la base de datos.',500);
    wp_send_json_success($h);
});
add_action('wp_ajax_nopriv_trt_history',function(){ wp_send_json_error('La sesión ha caducado. Inicia sesión de nuevo.',401); });
function trt_redirect($code,$anchor) { wp_safe_redirect(add_query_arg('trt_notice',$code,trt_url($anchor))); exit; }
function trt_nonce($action) { if (!isset($_POST['_wpnonce']) || !wp_verify_nonce(sanitize_text_field(wp_unslash($_POST['_wpnonce'])),$action)) wp_die('Petición no válida.', '', array('response'=>403)); }
function trt_post($name) { return sanitize_text_field(wp_unslash($_POST[$name]??'')); }
function trt_throttle($action,$limit) {
    $key='trt_'.$action.'_'.substr(hash_hmac('sha256',$_SERVER['REMOTE_ADDR']??'unknown',wp_salt('nonce')),0,32);
    $n=(int)get_transient($key); if ($n >= $limit) return false;
    set_transient($key,$n+1,15*MINUTE_IN_SECONDS); return true;
}
add_action('admin_post_nopriv_trt_login', function () {
    trt_nonce('trt_login'); if (!trt_throttle('login',15)) trt_redirect('limit','login');
    $u=wp_signon(array('user_login'=>trt_post('username'),'user_password'=>wp_unslash($_POST['password']??''),'remember'=>!empty($_POST['remember'])),is_ssl());
    if (is_wp_error($u)) trt_redirect('login_error','login'); trt_redirect('welcome','bienvenido');
});
function trt_valid_dni($dni) { return preg_match('/^[0-9]{8}[A-Z]$/D',$dni) && substr('TRWAGMYFPDXBNJZSQVHLCKE',((int)substr($dni,0,8))%23,1)===substr($dni,-1); }
// Devuelve el campo que falla, sin publicar los datos introducidos.
function trt_registration_error($name, $email, $phone, $dni, $pass, $privacy) {
    if (!validate_username($name) || strlen($name)<3 || strlen($name)>60) return 'invalid_username';
    if (!is_email($email)) return 'invalid_email';
    if (!preg_match('/^\+?[0-9 ()-]{7,20}$/D',$phone)) return 'invalid_phone';
    if (!trt_valid_dni($dni)) return 'invalid_dni';
    if (strlen($pass)<12 || strlen($pass)>4096) return 'invalid_password';
    if (!$privacy) return 'invalid_privacy';
    return '';
}
add_action('admin_post_nopriv_trt_register', function () {
    trt_nonce('trt_register'); if (!trt_throttle('register',8)) trt_redirect('limit','registro');
    $name=trt_post('username'); $email=sanitize_email(wp_unslash($_POST['email']??'')); $phone=trt_post('phone'); $dni=strtoupper(preg_replace('/[\s-]/','',trt_post('dni'))); $pass=wp_unslash($_POST['password']??'');
    $validation = trt_registration_error($name, $email, $phone, $dni, $pass, !empty($_POST['privacy']));
    if ($validation) trt_redirect($validation,'registro');
    $uid=wp_insert_user(array('user_login'=>$name,'display_name'=>$name,'user_email'=>$email,'user_pass'=>$pass,'role'=>'subscriber'));
    if (is_wp_error($uid)) {
        $errors=array('existing_user_login'=>'duplicate_username','existing_user_email'=>'duplicate_email');
        trt_redirect($errors[$uid->get_error_code()]??'register_error','registro');
    }
    update_user_meta($uid,'trt_phone',$phone); // DNI validado, nunca almacenado.
    trt_redirect('registered','login');
});
add_action('admin_post_trt_share', function () {
    trt_nonce('trt_share'); if (!is_user_logged_in()) wp_die('Inicia sesión.', '', array('response'=>403));
    $id=trt_post('route_id'); $route=null; foreach(trt_history(get_current_user_id()) as $r) if ($r['id']===$id) { $route=$r; break; }
    $title=trt_post('title'); $description=sanitize_textarea_field(wp_unslash($_POST['description']??''));
    if (!$route||!$title||!$description||empty($_POST['public_points'])||strlen($title)>160||strlen($description)>3000) trt_redirect('share_error','comunidad');
    if (!trt_throttle('share',10)) trt_redirect('limit','comunidad');
    $post=wp_insert_post(array('post_type'=>'trt_ruta','post_status'=>'publish','post_title'=>$title,'post_content'=>$description,'post_author'=>get_current_user_id()),true);
    if (is_wp_error($post)) trt_redirect('share_error','comunidad');
    unset($route['count'],$route['last']);
    if (!update_post_meta($post,'_trt_route',$route)) { wp_delete_post($post,true); trt_redirect('share_error','comunidad'); }
    trt_redirect('shared','comunidad');
});
function trt_ratings($pid) {
    $sum=0; $count=0; foreach(get_post_meta($pid) as $key=>$values) if (preg_match('/^_trt_vote_[0-9]+$/D',$key)) { $v=(int)$values[0]; if ($v>=1&&$v<=5) { $sum+=$v; $count++; } }
    return array($count?$sum/$count:0,$count);
}
add_action('admin_post_trt_vote', function () {
    trt_nonce('trt_vote'); $pid=absint($_POST['route_id']??0); $vote=absint($_POST['stars']??0); $p=get_post($pid);
    if (!$p||$p->post_type!=='trt_ruta'||$p->post_status!=='publish'||$vote<1||$vote>5||!is_user_logged_in()) wp_die('Voto no válido.', '',array('response'=>400));
    $key='_trt_vote_'.get_current_user_id(); update_post_meta($pid,$key,$vote);
    if ((int)get_post_meta($pid,$key,true)!==$vote) trt_redirect('vote_error','comunidad');
    trt_redirect('voted','comunidad');
});
add_action('admin_menu', function(){ add_options_page('TuRutaToledo','TuRutaToledo','manage_options','trt-settings','trt_settings_page'); });
add_action('admin_init', function(){ foreach(array('trt_team','trt_phone','trt_email') as $key) register_setting('trt_settings',$key,array('type'=>'string','sanitize_callback'=>$key==='trt_email'?'sanitize_email':($key==='trt_team'?'sanitize_textarea_field':'sanitize_text_field'))); });
function trt_settings_page(){ if (!current_user_can('manage_options')) return; ?>
<div class="wrap"><h1>TuRutaToledo · Equipo y contacto</h1><form action="options.php" method="post"><?php settings_fields('trt_settings'); ?>
<table class="form-table"><tr><th><label for="trt_team">Presentación / miembros del equipo</label></th><td><textarea class="large-text" rows="5" id="trt_team" name="trt_team"><?php echo esc_textarea(get_option('trt_team','')); ?></textarea></td></tr><tr><th><label for="trt_phone">Teléfono público</label></th><td><input id="trt_phone" name="trt_phone" value="<?php echo esc_attr(get_option('trt_phone','')); ?>"></td></tr><tr><th><label for="trt_email">Correo público</label></th><td><input type="email" id="trt_email" name="trt_email" value="<?php echo esc_attr(get_option('trt_email','')); ?>"></td></tr></table><?php submit_button(); ?></form></div><?php }
add_shortcode('turutatoledo_portal',function(){ ob_start(); include __DIR__.'/portal-view.php'; return ob_get_clean(); });
