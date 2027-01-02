/* NovelaYa — paquete profesional 2026-12-29.
   Se carga después del script principal y reutiliza su catálogo,
   progreso, Mi lista y abrirDesdeCuadricula. Sin librerías externas.
   Las historias de YouTube usan su miniatura; no se generan portadas. */
(function(){
'use strict';
var $=function(s){return document.querySelector(s);};
var esc=function(s){return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;')
  .replace(/"/g,'&quot;');};
var norm=function(s){return String(s||'').toLowerCase().normalize('NFD')
  .replace(/[\u0300-\u036f]/g,'');};
var leer=function(k,d){try{return JSON.parse(localStorage.getItem(k))||d;}catch(e){return d;}};
var NOMBRES={fantasia:'Fantasía',ficcion:'Ficción',terror:'Terror',crimen:'Crimen y mafia',
  comedia:'Comedia',amor:'Amor',venganza:'Venganza',millonario:'Millonario',
  eroticas:'Eróticas 18+',secreto:'Secreto',epoca:'Época',herencia:'Herencia',
  familia:'Familia',anime:'Anime',donghua:'Donghua',munequitos:'Muñequitos'};
var FILAS=[
  {tema:'venganza',titulo:'Venganza y justicia'},
  {tema:'amor',titulo:'Amor para enamorarse'},
  {tema:'fantasia',titulo:'Fantasía y magia'},
  {tema:'terror',titulo:'Terror y suspenso'},
  {tema:'familia',titulo:'Familia y herencia'},
  {tema:'comedia',titulo:'Para reírse un rato'}
];
function cfg(){
  var c=window.NY_CONFIG||{};
  return {lema:c.lema||'🎄 Historias completas para esta Navidad',
    etiqueta:c.etiquetaDestacada||'✦ DESTACADA DE NAVIDAD',
    correo:(c.contacto&&c.contacto.correo)||'megabayt1999@gmail.com',
    youtube:(c.contacto&&c.contacto.youtube)||'@NovelaYaHistorias',
    youtubeUrl:(c.contacto&&c.contacto.youtubeUrl)
      ||'https://www.youtube.com/@NovelaYaHistorias'};
}
function catalogo(){
  try{return Array.isArray(historias)?historias:[];}catch(e){return[];}
}
function esAdulta(h){return h&&h.tags&&h.tags[0]==='eroticas';}
function publicas(){return catalogo().filter(function(h){return !esAdulta(h);});}
function miniatura(h){
  var yt=h.partes&&h.partes[0]&&h.partes[0].yt;
  return yt?'https://i.ytimg.com/vi/'+yt+'/hqdefault.jpg':'compartir.jpg';
}
function portada(h,grande){
  /* Miniatura de YouTube para historias de video. La portada local solo
     queda como respaldo si YouTube no responde; nunca se genera otra. */
  return '<img loading="lazy" decoding="async" data-ny-src="'+esc(miniatura(h))+'" '
    +'data-ny-respaldo="portadas-mini/'+esc(h.id)+'.jpg" '
    +'alt="'+(grande?'Portada de '+esc(h.titulo):'')+'">';
}
function duracion(h){
  if(!h.duracionSeg)return '';
  var min=Math.max(1,Math.round(h.duracionSeg/60));
  return min<60?min+' min':Math.floor(min/60)+' h '+(min%60?min%60+' min':'').trim();
}
function vistas(h){
  if(!h.vistasYT)return '';
  return new Intl.NumberFormat('es',{notation:'compact',maximumFractionDigits:1})
    .format(h.vistasYT)+' vistas en YouTube';
}
function insignias(h,puesto){
  var out='';
  if(puesto==null&&h.nueva)out+='<span class="nyInsignia nueva">Nueva</span>';
  if(esAdulta(h))out+='<span class="nyInsignia adulta">18+</span>';
  out+='<span class="nyInsignia">Completa</span>';
  return '<span class="nyInsignias">'+out+'</span>';
}
function progresoDe(h){
  var p=leer('ny_progreso',{})[h.id];
  if(!p||!h.partes||!h.partes.length)return null;
  var parte=Math.min(Math.max(p.parte||0,0),h.partes.length-1);
  return {parte:parte,pct:Math.round((parte+1)/h.partes.length*100)};
}
function tarjeta(h,puesto){
  var p=progresoDe(h);
  var meta=[NOMBRES[h.tags[0]]||h.tags[0],duracion(h),
    h.partes&&h.partes.length>1?h.partes.length+' partes':''].filter(Boolean).join(' · ');
  return '<button class="nyTarjeta'+(puesto!=null?' nyTarjetaTop':'')+'" data-ny-ficha="'+esc(h.id)+'" '
    +'aria-label="Ver ficha de '+esc(h.titulo)+'">'
    +(puesto!=null?'<span class="nyRank" aria-hidden="true">'+(puesto+1)+'</span>':'')
    +'<span class="nyPoster">'+portada(h)+insignias(h,puesto)
    +(p?'<span class="nyProgreso"><i style="width:'+p.pct+'%"></i></span>':'')
    +'</span><span class="nyTarjetaTitulo">'+esc(h.titulo)+'</span>'
    +'<span class="nyTarjetaMeta">'+esc(meta)+'</span></button>';
}
function seccion(titulo,lista,verTodo){
  if(!lista.length)return '';
  return '<section class="nySeccion"><div class="nySeccionCab"><h3>'+esc(titulo)+'</h3>'
    +(verTodo?'<button class="nyVerTodo" data-ny-ver-todo="'+esc(verTodo)+'">Ver todo ›</button>':'')
    +'</div><div class="nyFila">'
    +lista.map(function(h,i){return tarjeta(h,verTodo==='ranking'?i:null);}).join('')
    +'</div></section>';
}
function destacada(){
  var candidatas=publicas().filter(function(h){return h.vistasYT;})
    .sort(function(a,b){return b.vistasYT-a.vistasYT;}).slice(0,60);
  if(!candidatas.length)candidatas=publicas().slice(0,1);
  if(!candidatas.length)return null;
  var dia=Math.floor(Date.now()/86400000);
  return candidatas[dia%candidatas.length];
}
function pintarPortada(){
  var vista=$('#vistaCategorias');
  if(!vista||!catalogo().length||$('#nyPaquete'))return;
  var h=destacada();if(!h)return;
  var progreso=leer('ny_progreso',{});
  var seguir=Object.keys(progreso).map(function(id){
      return catalogo().find(function(x){return x.id===id;});
    }).filter(Boolean).slice(0,8);
  var guardadas=leer('ny_lista',[]).map(function(id){
      return catalogo().find(function(x){return x.id===id;});
    }).filter(Boolean).slice(0,8);
  var top=publicas().filter(function(x){return x.vistasYT;})
    .sort(function(a,b){return b.vistasYT-a.vistasYT;}).slice(0,10);
  var nuevas=publicas().filter(function(x){return x.nueva;}).slice(0,8);
  /* Chips de categorías visibles enseguida, como en ReelShort/DramaBox:
     reutilizan el mismo toque que las tarjetas de categoría. */
  var chips='';
  try{
    if(typeof TARJETAS_CAT!=='undefined'){
      chips='<nav class="nyChips" aria-label="Categorías">'
        +TARJETAS_CAT.map(function(c,i){
          return '<button type="button" class="nyChip" data-tarjeta="'+i+'">'
            +esc(c.nombre)+'</button>';
        }).join('')+'</nav>';
    }
  }catch(e){}
  var html='<div id="nyPaquete">'
    +'<div class="nyMarca"><span class="nyLogo" aria-hidden="true">N</span>'
    +'<span><b>Novela<i>Ya</i></b><small>'+esc(cfg().lema)+'</small></span></div>'
    +chips
    +'<button class="nyHero" data-ny-ficha="'+esc(h.id)+'" aria-label="Destacada: '+esc(h.titulo)+'">'
    +portada(h,true)
    +'<span class="nyHeroTexto"><span class="nyHeroEtiqueta">'+esc(cfg().etiqueta)+'</span>'
    +'<span class="nyHeroTitulo">'+esc(h.titulo)+'</span>'
    +'<span class="nyHeroMeta">'+esc([vistas(h),duracion(h),'Completa · Gratis']
      .filter(Boolean).join(' · '))+'</span>'
    +'<span class="nyHeroAcciones"><span class="nyHeroVer">▶ Ver ahora</span>'
    +'<span class="nyHeroGuardar" data-ny-guardar="'+esc(h.id)+'">＋ Mi lista</span></span></span></button></div>';
  var resto='<div id="nyPaqueteFilas">'
    +seccion('▶ Seguir viendo',seguir,'')
    +seccion('🔖 Mi lista',guardadas,'')
    +seccion('Top 10 de la semana',top,'ranking')
    +seccion('Tendencias hoy',nuevas,'nuevas');
  FILAS.forEach(function(fila){
    var lista=publicas().filter(function(x){return x.tags.includes(fila.tema);})
      .sort(function(a,b){return (b.vistasYT||0)-(a.vistasYT||0);}).slice(0,8);
    resto+=seccion(fila.titulo,lista,fila.tema);
  });
  resto+='<section class="nyConfianza" aria-label="Quiénes somos">'
    +'<h3>Quiénes somos</h3>'
    +'<p>Somos NovelaYa: reunimos y escribimos historias para que puedas '
    +'verlas y leerlas enteras, sin pagar monedas ni quedarte a mitad.</p>'
    +'<ul class="nyReglas"><li>✓ Historias completas</li><li>✓ Gratis</li>'
    +'<li>✓ Sin monedas</li><li>✓ Eróticas separadas 18+</li></ul>'
    +'<p>Contacto: <a href="mailto:'+esc(cfg().correo)+'">'+esc(cfg().correo)+'</a><br>'
    +'YouTube: <a href="'+esc(cfg().youtubeUrl)+'" target="_blank" '
    +'rel="noopener">'+esc(cfg().youtube)+'</a></p></section></div>';
  /* Categorías pronto: marca y destacada arriba, tarjetas de categoría
     enseguida y las filas después, para no enterrar las categorías. */
  vista.insertAdjacentHTML('afterbegin',html);
  observarImagenes(vista);
  var tarjetas=$('#tarjetasCat');
  if(tarjetas)tarjetas.insertAdjacentHTML('afterend',resto);
  else vista.insertAdjacentHTML('beforeend',resto);
  observarImagenes(vista);
}
var observadorImagenes=null;
function observarImagenes(raiz){
  var imgs=raiz.querySelectorAll('img[data-ny-src]');
  if(!('IntersectionObserver' in window)){
    imgs.forEach(function(img){cargarImagen(img);});return;
  }
  if(!observadorImagenes){
    observadorImagenes=new IntersectionObserver(function(entradas){
      entradas.forEach(function(en){
        if(en.isIntersecting){cargarImagen(en.target);observadorImagenes.unobserve(en.target);}
      });
    },{root:$('#vistaCategorias'),rootMargin:'600px 0px'});
  }
  imgs.forEach(function(img){observadorImagenes.observe(img);});
}
function cargarImagen(img){
  if(!img||!img.dataset.nySrc)return;
  img.onerror=function(){img.onerror=null;img.src=img.dataset.nyRespaldo||'compartir.jpg';};
  img.src=img.dataset.nySrc;delete img.dataset.nySrc;
}
/* Ficha profesional antes de reproducir */
function cerrarFicha(){
  var f=$('#nyFichaFondo');if(f)f.classList.remove('visible');
  document.body.style.overflow='';
}
function abrirFicha(id){
  var h=catalogo().find(function(x){return x.id===id;});if(!h)return;
  if(esAdulta(h)&&typeof confirmarAdulto==='function'&&!confirmarAdulto())return;
  var fondo=$('#nyFichaFondo');
  if(!fondo){
    document.body.insertAdjacentHTML('beforeend',
      '<div class="nyFichaFondo" id="nyFichaFondo" role="dialog" aria-modal="true" '
      +'aria-label="Ficha de la historia"><div class="nyFicha" id="nyFicha"></div></div>');
    fondo=$('#nyFichaFondo');
    fondo.addEventListener('click',function(e){if(e.target===fondo)cerrarFicha();});
  }
  var guardada=leer('ny_lista',[]).includes(h.id);
  var p=progresoDe(h);
  var meta=[NOMBRES[h.tags[0]]||h.tags[0],
    h.partes&&h.partes.length?h.partes.length+(h.partes.length===1?' parte':' partes'):'',
    duracion(h),vistas(h),esAdulta(h)?'18+':'','Completa · gratis']
    .filter(Boolean);
  $('#nyFicha').innerHTML='<div class="nyFichaPortada">'+portada(h,true)
    +'<button class="nyFichaCerrar" data-ny-cerrar aria-label="Cerrar ficha">✕</button></div>'
    +'<div class="nyFichaCuerpo"><h2>'+esc(h.titulo)+'</h2>'
    +'<div class="nyFichaMeta">'+meta.map(function(m){return '<span>'+esc(m)+'</span>';}).join('')+'</div>'
    +(h.resumen?'<p class="nyFichaResumen">'+esc(h.resumen)+'</p>':'')
    +'<div class="nyFichaAcciones">'
    +'<button class="nyFichaVer" data-ny-ver="'+esc(h.id)+'">▶ '
    +(p?'Seguir viendo':'Ver completa')+'</button>'
    +'<button class="nyFichaGuardar'+(guardada?' marcado':'')+'" data-ny-guardar="'+esc(h.id)+'" '
    +'aria-label="'+(guardada?'Quitar de Mi lista':'Guardar en Mi lista')+'">🔖</button>'
    +'</div></div>';
  fondo.querySelectorAll('img[data-ny-src]').forEach(cargarImagen);
  fondo.classList.add('visible');
  document.body.style.overflow='hidden';
}
document.addEventListener('click',function(e){
  var guardarHero=e.target.closest('.nyHeroGuardar[data-ny-guardar]');
  if(guardarHero){
    e.preventDefault();e.stopPropagation();
    var listaH=leer('ny_lista',[]),idH=guardarHero.dataset.nyGuardar;
    if(!listaH.includes(idH)){
      listaH=listaH.concat(idH);
      try{localStorage.setItem('ny_lista',JSON.stringify(listaH));}catch(_){}
      if(typeof miLista!=='undefined')miLista=listaH;
    }
    guardarHero.textContent='✓ En Mi lista';
    return;
  }
  var ficha=e.target.closest('[data-ny-ficha]');
  if(ficha){abrirFicha(ficha.dataset.nyFicha);return;}
  if(e.target.closest('[data-ny-cerrar]')){cerrarFicha();return;}
  var ver=e.target.closest('[data-ny-ver]');
  if(ver){cerrarFicha();
    if(typeof abrirDesdeCuadricula==='function')abrirDesdeCuadricula(ver.dataset.nyVer);
    return;}
  var guardarBtn=e.target.closest('[data-ny-guardar]');
  if(guardarBtn){
    var lista=leer('ny_lista',[]),id=guardarBtn.dataset.nyGuardar;
    lista=lista.includes(id)?lista.filter(function(x){return x!==id;}):lista.concat(id);
    try{localStorage.setItem('ny_lista',JSON.stringify(lista));}catch(_){}
    if(typeof miLista!=='undefined')miLista=lista;
    guardarBtn.classList.toggle('marcado',lista.includes(id));
    return;
  }
  var todo=e.target.closest('[data-ny-ver-todo]');
  if(todo){
    var destino=todo.dataset.nyVerTodo;
    var indice=[].findIndex.call(document.querySelectorAll('[data-tarjeta]'),function(){return false;});
    /* Reutiliza las tarjetas de categoría existentes cuando coinciden. */
    var tarjetas=typeof TARJETAS_CAT!=='undefined'?TARJETAS_CAT:[];
    indice=tarjetas.findIndex(function(c){
      return c.tema===destino||c.filtro===destino;});
    if(indice>=0){
      var btn=document.querySelector('[data-tarjeta="'+indice+'"]');
      if(btn){btn.click();return;}
    }
  }
  /* Las tarjetas existentes también abren primero la ficha. */
  var cuadrito=e.target.closest('[data-cuadrito]');
  if(cuadrito&&!e.target.closest('[data-quitar-lista],[data-quitar-seguir]')){
    e.preventDefault();e.stopPropagation();
    abrirFicha(cuadrito.dataset.cuadrito);
  }
},true);
document.addEventListener('keydown',function(e){
  if(e.key==='Escape')cerrarFicha();
});
/* Buscador con sugerencias reales del catálogo */
function pintarSugerencias(){
  var input=$('#buscador'),wrap=$('#buscadorWrap');
  if(!input||!wrap)return;
  var caja=$('#nySugerencias');
  if(!caja){
    wrap.insertAdjacentHTML('beforeend','<div class="nySugerencias" id="nySugerencias" '
      +'role="listbox" aria-label="Sugerencias de búsqueda"></div>');
    caja=$('#nySugerencias');
  }
  var q=norm(input.value.trim());
  if(q.length<2){caja.classList.remove('visible');caja.innerHTML='';return;}
  var lista=publicas().filter(function(h){
      return norm(h.titulo+' '+(h.resumen||'')+' '+h.tags.join(' ')).includes(q);
    }).sort(function(a,b){return (b.vistasYT||0)-(a.vistasYT||0);}).slice(0,6);
  if(!lista.length){caja.classList.remove('visible');caja.innerHTML='';return;}
  caja.innerHTML=lista.map(function(h){
    return '<button type="button" role="option" data-ny-ficha="'+esc(h.id)+'">'
      +portada(h)+'<span><span class="nySugTitulo">'+esc(h.titulo)+'</span>'
      +'<span class="nySugMeta">'+esc([NOMBRES[h.tags[0]]||h.tags[0],duracion(h)]
        .filter(Boolean).join(' · '))+'</span></span></button>';
  }).join('');
  caja.querySelectorAll('img[data-ny-src]').forEach(cargarImagen);
  caja.classList.add('visible');
}
function conectarBuscador(){
  var input=$('#buscador');if(!input||input.dataset.nyConectado)return;
  input.dataset.nyConectado='1';
  input.setAttribute('autocomplete','off');
  input.addEventListener('input',pintarSugerencias);
  input.addEventListener('focus',pintarSugerencias);
  document.addEventListener('click',function(e){
    if(!e.target.closest('#buscadorWrap')){
      var caja=$('#nySugerencias');if(caja)caja.classList.remove('visible');
    }
  });
}
/* Espera al catálogo sin bloquear la carga: la portada se pinta en
   cuanto historias.json ya está en memoria. */
var intentos=0,configLista=!window.NY_CONFIG_LISTO;
if(window.NY_CONFIG_LISTO){
  window.NY_CONFIG_LISTO.then(function(){configLista=true;});
  setTimeout(function(){configLista=true;},2500);
}
function intentarPintar(){
  conectarBuscador();
  if(catalogo().length&&configLista){pintarPortada();clearInterval(reloj);return true;}
  return false;
}
document.addEventListener('ny-catalogo',intentarPintar);
document.addEventListener('ny-config',function(){configLista=true;intentarPintar();});
var reloj=setInterval(function(){
  intentos++;
  if(intentarPintar())return;
  if(intentos>20){pintarPortada();clearInterval(reloj);}
},1000);
})();
