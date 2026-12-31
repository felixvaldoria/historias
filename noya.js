/* Noya morada viva de NovelaYa: capas con aleteo natural (anticipación,
   easing y movimiento secundario) y lámina de gestos con las manos.
   Vive pegada a un lado del catálogo, aleteando; no tapa historias
   ni recomienda sobre carteles. El usuario puede arrastrarla y al
   soltarla se pega al lado más cercano. Al ver o leer se oculta. */
(function(){
'use strict';
if(document.getElementById('noya'))return;
var FRASES=[
 'Hola, soy <b>Noya</b> 🦋, el hada de <b>NovelaYa</b>. Aquí cada historia está <b>completa</b>, para que la disfrutes sin quedarte a medias.',
 'En NovelaYa no hay monedas ni trampas: historias <b>gratis y completas</b>, hechas con cariño para que te sientas bien. ✨',
 '¿Buscas llorar, reír o enamorarte? Explora las categorías; yo te acompaño desde la orilla, sin taparte nada. 🧚',
 'Somos una familia que ama las historias. Si una te gusta, compártela: así NovelaYa llega a más corazones. 💛',
 '🎄 Esta Navidad, regálate un rato de historias completas. Sin monedas, sin prisas, solo tú y un buen final.',
 '¿No encuentras tu historia? Pídela en <b>Pide tu historia</b> o escríbenos a <b>megabayt1999@gmail.com</b>. Te leemos nosotros. 💌',
 'También estamos en YouTube como <b>@NovelaYaHistorias</b> y en Facebook en la Página NovelaYa. ¡Ven a saludarnos! ▶️',
 'En <b>Para leer</b> tengo relatos originales nuestros, cortitos y completos, para leer o escuchar sin gastar datos en video. 📖',
 'Puedes moverme arrastrándome: me pego al lado que prefieras y desde ahí te acompaño. 🦋'
];
function iniciar(){
var wrap=document.createElement('div');
wrap.id='noya';wrap.className='lado-der';
wrap.innerHTML='<div class="noyaBocadillo" id="noyaBocadillo" role="status" aria-live="polite"></div>'
+'<button type="button" class="noyaBtn" id="noyaBtn" aria-label="Noya, hada de NovelaYa. Tócala para escucharla o arrástrala a un lado">'
+'<img class="noyaAlaIzq" data-capa="noya-ala-izq.webp" alt="" aria-hidden="true">'
+'<img class="noyaAlaDer" data-capa="noya-ala-der.webp" alt="" aria-hidden="true">'
+'<img class="noyaCuerpo" data-capa="noya-cuerpo.webp" alt="Noya, hada monarca de NovelaYa" '
+'onerror="this.onerror=null;this.src=\'noya-hada.webp\'">'
+'<img class="noyaGesto" alt="" aria-hidden="true"></button>'
+'<button type="button" class="noyaOcultar" id="noyaOcultar" aria-label="Ocultar a Noya">×</button>';
document.body.appendChild(wrap);

/* Las capas viajan como texto y aquí se convierten en imagen:
   el personaje recortado, sin cuadrado, con fondo transparente. */
var GESTOS=['noya-gesto-saluda.webp','noya-gesto-beso.webp',
  'noya-gesto-celebra.webp','noya-gesto-piensa.webp'];
var MEDIAS=['noya-media-saluda.webp','noya-media-beso.webp',
  'noya-media-celebra.webp','noya-media-piensa.webp'];
var gestoImg=wrap.querySelector('.noyaGesto'),gestosCargados={};
function cargarCapa(el,nombre){
  fetch(nombre+'?v=morada7').then(function(r){return r.text();}).then(function(t){
    var bin=atob(t.trim()),bytes=new Uint8Array(bin.length);
    for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
    el.src=URL.createObjectURL(new Blob([bytes],{type:'image/webp'}));
  }).catch(function(){});
}
wrap.querySelectorAll('[data-capa]').forEach(function(el){
  cargarCapa(el,el.dataset.capa);
});
var bocadillo=document.getElementById('noyaBocadillo');
var btn=document.getElementById('noyaBtn');
var indice=-1,temporizador=null,saludoHecho=false;

function decir(html,ms){
  bocadillo.innerHTML=html;bocadillo.classList.add('visible');
  clearTimeout(temporizador);
  temporizador=setTimeout(function(){bocadillo.classList.remove('visible');},ms||9000);
}
var gestoActual=-1,gestoTimer=null;
function gesticular(cual){
  /* Lámina de 4 gestos: saluda, beso, celebra, piensa. Se sostiene
     un momento (hold) y vuelve sola al aleteo, como en animación. */
  gestoActual=(typeof cual==='number')?cual:(gestoActual+1)%4;
  wrap.dataset.gesto=String(gestoActual);
  /* Fluido como los profesionales: pose intermedia, gesto sostenido
     y regreso por la intermedia, con fundido entre láminas. */
  var cualGesto=gestoActual;
  function poner(nombre,clave){
    if(gestosCargados[clave]){gestoImg.src=gestosCargados[clave];return;}
    var temporal=document.createElement('img');
    cargarCapa(temporal,nombre);
    var espera=setInterval(function(){
      if(temporal.src){clearInterval(espera);
        gestosCargados[clave]=temporal.src;
        if(wrap.classList.contains('gesticulando'))gestoImg.src=temporal.src;}
    },100);
    setTimeout(function(){clearInterval(espera);},4000);
  }
  poner(MEDIAS[cualGesto],'m'+cualGesto);
  setTimeout(function(){if(wrap.classList.contains('gesticulando'))
    poner(GESTOS[cualGesto],cualGesto);},420);
  setTimeout(function(){if(wrap.classList.contains('gesticulando'))
    poner(MEDIAS[cualGesto],'m'+cualGesto);},1500);
  wrap.classList.add('gesticulando');
  clearTimeout(gestoTimer);
  gestoTimer=setTimeout(function(){wrap.classList.remove('gesticulando');},2050);
}
function hablar(){
  indice=(indice+1)%FRASES.length;
  decir(FRASES[indice]);
  gesticular();
}
setInterval(function(){
  if(wrap.classList.contains('visible')&&!document.hidden)gesticular();
},11000);
function enCatalogo(){
  var panel=document.querySelector('#panelBuscar.abierto,#panelLeer.abierto');
  var viendo=document.querySelector('#reproductor.abierto,#lector.abierto,'
    +'#nyFichaFondo.visible');
  return !!panel&&!viendo;
}
function limitarY(y){
  var h=wrap.offsetHeight||118;
  return Math.min(Math.max(y,70),Math.max(70,innerHeight-h-104));
}
function guardar(){
  try{
    localStorage.setItem('noyaLado',wrap.classList.contains('lado-izq')?'izq':'der');
    localStorage.setItem('noyaY',String(parseInt(wrap.style.top,10)||0));
  }catch(e){}
}
function restaurar(){
  try{
    if(localStorage.getItem('noyaLado')==='izq'){
      wrap.classList.remove('lado-der');wrap.classList.add('lado-izq');
    }
    var y=parseInt(localStorage.getItem('noyaY'),10);
    if(y)wrap.style.top=limitarY(y)+'px';
  }catch(e){}
}
function actualizar(){
  var mostrar=enCatalogo()&&!wrap.classList.contains('oculta');
  var estaba=wrap.classList.contains('visible');
  wrap.classList.toggle('visible',mostrar);
  if(mostrar&&!estaba&&!saludoHecho){
    saludoHecho=true;
    setTimeout(function(){if(enCatalogo())hablar();},600);
  }
  if(!mostrar)bocadillo.classList.remove('visible');
}
function mostrarBoton(){
  if(document.getElementById('noyaMostrar'))return;
  var b=document.createElement('button');
  b.id='noyaMostrar';b.type='button';b.textContent='🦋';
  b.setAttribute('aria-label','Mostrar a Noya');
  b.addEventListener('click',function(){
    wrap.classList.remove('oculta');b.remove();
    try{sessionStorage.removeItem('noyaOculta');}catch(e){}
    actualizar();hablar();
  });
  document.body.appendChild(b);
}
/* Arrastre: sigue el dedo y al soltar se pega al lado más cercano. */
var arrastre=null;
btn.addEventListener('pointerdown',function(e){
  arrastre={x0:e.clientX,y0:e.clientY,top:wrap.getBoundingClientRect().top,
    movido:false};
  btn.setPointerCapture(e.pointerId);
});
btn.addEventListener('pointermove',function(e){
  if(!arrastre)return;
  var dx=e.clientX-arrastre.x0,dy=e.clientY-arrastre.y0;
  if(Math.abs(dx)+Math.abs(dy)>7){
    arrastre.movido=true;wrap.classList.add('arrastrando');
    bocadillo.classList.remove('visible');
  }
  if(arrastre.movido){
    wrap.style.top=limitarY(arrastre.top+dy)+'px';
    wrap.style.left=Math.min(Math.max(e.clientX-46,2),innerWidth-94)+'px';
    wrap.style.right='auto';
  }
});
function soltar(e){
  if(!arrastre)return;
  var fueArrastre=arrastre.movido;arrastre=null;
  wrap.classList.remove('arrastrando');
  wrap.style.left='';wrap.style.right='';
  if(fueArrastre){
    var izq=e.clientX<innerWidth/2;
    wrap.classList.toggle('lado-izq',izq);
    wrap.classList.toggle('lado-der',!izq);
    guardar();
  }else{
    hablar();
  }
}
btn.addEventListener('pointerup',soltar);
btn.addEventListener('pointercancel',function(){
  arrastre=null;wrap.classList.remove('arrastrando');
  wrap.style.left='';wrap.style.right='';
});
document.getElementById('noyaOcultar').addEventListener('click',function(){
  wrap.classList.add('oculta');wrap.classList.remove('visible');
  try{sessionStorage.setItem('noyaOculta','1');}catch(e){}
  mostrarBoton();
});
addEventListener('resize',function(){
  var y=parseInt(wrap.style.top,10);
  if(y)wrap.style.top=limitarY(y)+'px';
});
setInterval(actualizar,1200);
restaurar();
try{
  if(sessionStorage.getItem('noyaOculta')==='1'){
    wrap.classList.add('oculta');mostrarBoton();
  }
}catch(e){}
actualizar();
}
/* Configuración del panel: si la mascota está apagada en config.json
   ni siquiera se crea. Frases y frase del evento salen de config,
   con las de arriba como respaldo. */
var _arrancada=false;
function _arrancar(ef){
  if(_arrancada)return;_arrancada=true;
  var m=(ef&&ef.mascota)||{};
  if(m.visible===false)return;
  if(Array.isArray(m.frases)&&m.frases.length)FRASES=m.frases.slice();
  if(m.fraseEvento){
    FRASES=[m.fraseEvento].concat(FRASES.filter(function(f){
      return f!==m.fraseEvento;}));
  }
  iniciar();
}
if(window.NY_CONFIG_LISTO){
  window.NY_CONFIG_LISTO.then(_arrancar);
  setTimeout(function(){_arrancar(window.NY_CONFIG);},2500);
}else{
  _arrancar(window.NY_CONFIG);
}
})();
