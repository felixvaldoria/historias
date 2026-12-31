/* NovelaYa — configuración editable desde admin.html (config.json).
   Sin librerías. Si config.json no carga, se usa el respaldo guardado
   en el teléfono y, si tampoco hay, el aspecto actual de la página
   (Navidad activa y Noya visible). Nunca bloquea la carga. */
(function(){
'use strict';
var RESPALDO='ny_config_respaldo';
var DEFECTO={
  temporada:{tema:'navidad',efectosNavidad:true,
    lema:'🎄 Historias completas para esta Navidad',
    etiquetaDestacada:'✦ DESTACADA DE NAVIDAD'},
  mascota:{visible:true,frases:[]},
  aviso:{id:'aviso-general',activo:false,texto:'',desde:'',hasta:''},
  calendario:[],
  contacto:{correo:'megabayt1999@gmail.com',youtube:'@NovelaYaHistorias',
    youtubeUrl:'https://www.youtube.com/@NovelaYaHistorias'}
};
function mezclar(base,extra){
  var out={},k;
  for(k in base)out[k]=base[k];
  if(extra&&typeof extra==='object'){
    for(k in extra){
      if(extra[k]&&typeof extra[k]==='object'&&!Array.isArray(extra[k])
        &&base[k]&&typeof base[k]==='object'&&!Array.isArray(base[k])){
        out[k]=mezclar(base[k],extra[k]);
      }else if(extra[k]!==undefined&&extra[k]!==null&&extra[k]!==''){
        out[k]=extra[k];
      }else if(typeof extra[k]==='boolean'){
        out[k]=extra[k];
      }
    }
  }
  return out;
}
/* Rango anual MM-DD, incluido el que cruza el año (12-28 a 01-03). */
function enRangoAnual(hoy,desde,hasta){
  if(!/^\d{2}-\d{2}$/.test(desde||'')||!/^\d{2}-\d{2}$/.test(hasta||''))return false;
  if(desde<=hasta)return hoy>=desde&&hoy<=hasta;
  return hoy>=desde||hoy<=hasta;
}
function mmdd(fecha){
  var m=('0'+(fecha.getMonth()+1)).slice(-2),d=('0'+fecha.getDate()).slice(-2);
  return m+'-'+d;
}
function eventoDeHoy(cfg,fecha){
  var hoy=mmdd(fecha||new Date()),lista=cfg.calendario||[];
  for(var i=0;i<lista.length;i++){
    var e=lista[i];
    if(e&&e.activo!==false&&enRangoAnual(hoy,e.desde,e.hasta))return e;
  }
  return null;
}
function avisoVigente(cfg,fecha){
  var a=cfg.aviso||{};
  if(!a.activo||!String(a.texto||'').trim())return false;
  var f=fecha||new Date();
  var iso=f.getFullYear()+'-'+mmdd(f);
  function dentro(valor,esDesde){
    if(!valor)return true;
    if(/^\d{4}-\d{2}-\d{2}$/.test(valor))return esDesde?iso>=valor:iso<=valor;
    if(/^\d{2}-\d{2}$/.test(valor)){
      /* Con un solo extremo anual no se puede acotar bien: se exige
         el rango completo para aplicar el aviso por días del año. */
      return true;
    }
    return true;
  }
  if(/^\d{2}-\d{2}$/.test(a.desde||'')&&/^\d{2}-\d{2}$/.test(a.hasta||'')){
    return enRangoAnual(mmdd(f),a.desde,a.hasta);
  }
  return dentro(a.desde,true)&&dentro(a.hasta,false);
}
function efectiva(cruda,fecha){
  var cfg=mezclar(DEFECTO,cruda||{});
  var ev=eventoDeHoy(cfg,fecha);
  var ef={
    cruda:cfg,evento:ev,
    tema:(ev&&ev.tema)||cfg.temporada.tema||'normal',
    efectosNavidad:cfg.temporada.efectosNavidad!==false,
    lema:(ev&&ev.mensaje)||cfg.temporada.lema,
    etiquetaDestacada:(ev&&ev.etiquetaDestacada)||cfg.temporada.etiquetaDestacada,
    mascota:{visible:cfg.mascota.visible!==false,
      frases:Array.isArray(cfg.mascota.frases)?cfg.mascota.frases:[],
      fraseEvento:(ev&&ev.fraseMascota)||''},
    aviso:cfg.aviso,avisoActivo:avisoVigente(cfg,fecha),
    contacto:cfg.contacto
  };
  return ef;
}
function aplicar(ef){
  window.NY_CONFIG=ef;
  var b=document.body;if(!b)return;
  ['navidad','sanvalentin','halloween','anonuevo','madres','padres','normal']
    .forEach(function(t){b.classList.remove('tema-'+t);});
  b.classList.add('tema-'+(ef.tema||'normal'));
  var efectos=ef.tema==='navidad'&&ef.efectosNavidad;
  b.classList.toggle('efectos-navidad',!!efectos);
  b.classList.toggle('sin-efectos',!efectos);
  aplicarContacto(ef.contacto||{});
  pintarAviso(ef);
  try{document.dispatchEvent(new CustomEvent('ny-config',{detail:ef}));}catch(e){}
}
function aplicarContacto(c){
  if(c.correo){
    document.querySelectorAll('.cCorreo').forEach(function(el){
      el.textContent=c.correo;});
    document.querySelectorAll('a[href^="mailto:"]').forEach(function(a){
      a.href='mailto:'+c.correo+'?subject=Contacto%20NovelaYa';});
  }
  if(c.youtubeUrl){
    document.querySelectorAll('a[href*="youtube.com/@"]').forEach(function(a){
      a.href=c.youtubeUrl;
      if(c.youtube)a.textContent=a.textContent.replace(/@[\w.-]+/,c.youtube);
    });
  }
}
function pintarAviso(ef){
  var viejo=document.getElementById('nyAviso');
  if(viejo)viejo.remove();
  if(!ef.avisoActivo)return;
  var a=ef.aviso||{};
  var clave='ny_aviso_descartado_'+(a.id||'aviso-general');
  try{if(localStorage.getItem(clave)===(a.texto||''))return;}catch(e){}
  var div=document.createElement('div');
  div.id='nyAviso';div.className='nyAviso';div.setAttribute('role','status');
  var span=document.createElement('span');span.textContent=a.texto;
  var btn=document.createElement('button');
  btn.type='button';btn.textContent='×';btn.setAttribute('aria-label','Cerrar aviso');
  btn.addEventListener('click',function(){
    try{localStorage.setItem(clave,a.texto||'');}catch(e){}
    div.remove();
  });
  div.appendChild(span);div.appendChild(btn);
  document.body.appendChild(div);
}
/* Aspecto actual enseguida; luego manda config.json fresco. */
aplicar(efectiva(null));
window.NY_CONFIG_LISTO=(function(){
  var opciones={};
  if('AbortController' in window){
    var c=new AbortController();opciones.signal=c.signal;
    setTimeout(function(){c.abort();},8000);
  }
  return fetch('config.json',opciones);
})()
  .then(function(r){if(!r.ok)throw new Error('config');return r.json();})
  .then(function(cruda){
    try{localStorage.setItem(RESPALDO,JSON.stringify(cruda));}catch(e){}
    var ef=efectiva(cruda);aplicar(ef);return ef;
  })
  .catch(function(){
    var cruda=null;
    try{cruda=JSON.parse(localStorage.getItem(RESPALDO));}catch(e){}
    var ef=efectiva(cruda);aplicar(ef);return ef;
  });
/* Para pruebas y para admin.html. */
window.NY_CONFIG_UTIL={enRangoAnual:enRangoAnual,eventoDeHoy:eventoDeHoy,
  avisoVigente:avisoVigente,efectiva:efectiva};
})();
