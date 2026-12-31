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
  fetch(nombre+'?v=morada31').then(function(r){return r.text();}).then(function(t){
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
/* Aleteo vivo por fase, como los profesionales: una sola fase manda
   en alas, estela y subida del cuerpo. Bajada rápida, subida suave.
   No depende de animaciones que el teléfono pueda apagar. */
(function aleteoVivo(){
  var alaI=btn.querySelector('.noyaAlaIzq'),alaD=btn.querySelector('.noyaAlaDer');
  if(!alaI||!alaD)return;
  /* estela: copia tenue de cada ala, atrasada como el smear del cine */
  [alaI,alaD].forEach(function(original){
    var fantasma=document.createElement('img');
    fantasma.className=original.className+' noyaFantasma';
    fantasma.alt='';fantasma.setAttribute('aria-hidden','true');
    btn.insertBefore(fantasma,original);
    var vigia=setInterval(function(){
      if(original.src){fantasma.src=original.src;clearInterval(vigia);}
    },150);
    setTimeout(function(){clearInterval(vigia);},8000);
  });
  function curva(f){
    var puntos=[[0,16],[.18,6],[.36,-10],[.5,-20],[.64,-15],[.82,-2],[.93,9],[1,16]];
    for(var i=1;i<puntos.length;i++){
      if(f<=puntos[i][0]){
        var a=puntos[i-1],b=puntos[i],t=(f-a[0])/(b[0]-a[0]);
        t=t*t*(3-2*t);return a[1]+(b[1]-a[1])*t;
      }
    }
    return 16;
  }
  function poner(el,izquierda,giro){
    var cierre=Math.max(0,-giro)/20;
    el.style.transform=izquierda
      ?'translateY(-7px) rotateY('+(2+cierre*72)+'deg) rotateZ('+giro+'deg) scale('+(1.16-cierre*.14)+')'
      :'translateY(-7px) rotateY('+(-2-cierre*72)+'deg) rotateZ('+(-giro)+'deg) scale('+(1.16-cierre*.14)+')';
  }
  function cuadro(ahora){
    if(document.hidden||!wrap.classList.contains('visible')){
      requestAnimationFrame(cuadro);return;}
    var giro=curva((ahora%520)/520);
    poner(alaI,true,giro);poner(alaD,false,giro);
    var giroEstela=curva(((ahora-70)%520+520)%520/520);
    btn.querySelectorAll('.noyaFantasma').forEach(function(g){
      poner(g,g.classList.contains('noyaAlaIzq'),giroEstela);
    });
    var fb=((ahora-60)%1040)/1040;
    btn.style.marginTop=(-Math.sin(fb*Math.PI*2)*5-3)+'px';
    requestAnimationFrame(cuadro);
  }
  requestAnimationFrame(cuadro);
})();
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
  poner(GESTOS[cualGesto],cualGesto);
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

/* Corazoncitos morados y estrellitas al tocarla; se aparta al
   deslizar y vuelve al parar; en lectura se vuelve ayudita de voz. */
(function(){
  var estilo=document.createElement('style');
  estilo.textContent=
   '.noyaCorazon{position:fixed;z-index:9999;pointer-events:none;font-size:18px;'
  +'animation:noyaSube 1.4s ease-out forwards}'
  +'@keyframes noyaSube{to{transform:translate(var(--dx),-90px) scale(1.3) rotate(var(--giro));opacity:0}}'
  +'#noya.deslizando{opacity:0;pointer-events:none;transition:opacity .25s}'
  +'#noya{transition:opacity .35s}'
  +'#noyaVoz{position:fixed;right:10px;bottom:96px;z-index:9998;display:none;gap:6px}'
  +'#noyaVoz button{border:1px solid rgba(196,181,253,.6);background:rgba(76,29,149,.92);'
  +'color:#fff;border-radius:999px;padding:9px 13px;font:600 13px system-ui;cursor:pointer}';
  document.head.appendChild(estilo);
  function corazones(x,y){
    var simbolos=['💜','✨','💜','⭐','💜','✨'];
    simbolos.forEach(function(s,i){
      var c=document.createElement('span');
      c.className='noyaCorazon';c.textContent=s;
      c.style.left=(x-10+i*7)+'px';c.style.top=(y-14)+'px';
      c.style.setProperty('--dx',((i-2.5)*22)+'px');
      c.style.setProperty('--giro',((i-2.5)*18)+'deg');
      document.body.appendChild(c);
      setTimeout(function(){c.remove();},1450);
    });
  }
  document.addEventListener('pointerup',function(e){
    var btn=document.getElementById('noyaBtn');
    if(btn&&btn.contains(e.target))corazones(e.clientX,e.clientY);
  },true);
  var temporizador=null;
  function deslizando(){
    var wrap=document.getElementById('noya');
    if(!wrap)return;
    wrap.classList.add('deslizando');
    clearTimeout(temporizador);
    temporizador=setTimeout(function(){wrap.classList.remove('deslizando');},650);
  }
  addEventListener('scroll',deslizando,{passive:true,capture:true});
  addEventListener('touchmove',deslizando,{passive:true});
  /* Modo lectura: Noya se vuelve dos botoncitos que no estorban,
     escuchar por voz y marcar dónde vas. */
  var voz=document.createElement('div');voz.id='noyaVoz';
  voz.innerHTML='<button type="button" id="noyaEscuchar">🦋 Escuchar</button>'
    +'<button type="button" id="noyaMarcar">🔖 Marcar</button>';
  document.body.appendChild(voz);
  var hablando=false,audioIA=null;
  function pararAudio(boton){
    if(audioIA){audioIA.pause();audioIA=null;}
    if('speechSynthesis' in window)speechSynthesis.cancel();
    hablando=false;if(boton)boton.textContent='🦋 Escuchar';
  }
  voz.querySelector('#noyaEscuchar').addEventListener('click',function(){
    var boton=this;
    if(hablando){pararAudio(boton);return;}
    var id=window.NY_LECTURA_ACTUAL;
    function vozTelefono(){
      var cuerpo=document.getElementById('lectorCuerpo');
      if(!cuerpo||!('speechSynthesis' in window))return;
      var frase=new SpeechSynthesisUtterance(cuerpo.innerText.slice(0,6000));
      frase.lang='es-ES';frase.rate=.95;
      frase.onend=function(){pararAudio(boton);};
      speechSynthesis.cancel();speechSynthesis.speak(frase);
      hablando=true;boton.textContent='⏸ Detener';
    }
    if(!id){vozTelefono();return;}
    boton.textContent='⏳ Cargando voz…';
    fetch('audios-lecturas/'+id+'.mp3?v=morada34')
    .then(function(r){if(!r.ok)throw new Error('sin audio');return r.text();})
    .then(function(t){
      var bin=atob(t.trim()),bytes=new Uint8Array(bin.length);
      for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
      audioIA=new Audio(URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'})));
      audioIA.onended=function(){pararAudio(boton);};
      audioIA.onerror=function(){pararAudio(boton);vozTelefono();};
      return audioIA.play();
    }).then(function(){
      hablando=true;boton.textContent='⏸ Detener';
    }).catch(function(){pararAudio(boton);vozTelefono();});
  });
  voz.querySelector('#noyaMarcar').addEventListener('click',function(){
    var scroll=document.getElementById('lectorScroll');
    var titulo=document.querySelector('#lectorCuerpo h1,#lectorCuerpo h2');
    try{localStorage.setItem('noyaMarcaLectura',JSON.stringify({
      titulo:titulo?titulo.textContent:'',posicion:scroll?scroll.scrollTop:0,
      cuando:Date.now()}));}catch(e){}
    this.textContent='💜 Marcado';
    var boton=this;setTimeout(function(){boton.textContent='🔖 Marcar';},1800);
  });
  setInterval(function(){
    var lector=document.getElementById('lector');
    var abierto=lector&&lector.classList.contains('abierto');
    voz.style.display=abierto?'flex':'none';
    if(!abierto&&hablando){if(audioIA)audioIA.pause();speechSynthesis.cancel();hablando=false;}
  },800);
})();
