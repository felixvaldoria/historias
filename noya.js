/* Noya, hada monarca viva de NovelaYa.
   Solo aparece en catálogo/búsqueda: se posa sobre carteles visibles,
   señala con la mano y recomienda historias reales. Al ver o leer se
   oculta para no estorbar. Sin librerías, ligera para Cuba. */
(function(){
'use strict';
if(document.getElementById('noya'))return;
var wrap=document.createElement('div');
wrap.id='noya';
wrap.innerHTML='<div class="noyaBocadillo" id="noyaBocadillo" role="status" aria-live="polite"></div>'
+'<button type="button" class="noyaBtn" id="noyaBtn" aria-label="Noya recomienda otra historia">'
+'<img src="noya-hada.webp" alt="Noya, hada monarca de NovelaYa" '
+'onerror="this.onerror=null;this.src=\'noya.svg\'"></button>'
+'<button type="button" class="noyaOcultar" id="noyaOcultar" aria-label="Ocultar a Noya">×</button>';
document.body.appendChild(wrap);
var bocadillo=document.getElementById('noyaBocadillo');
var recomendada=null,indice=0,temporizador=null,saludoHecho=false,ultimaTarjeta=null;

function esc(s){return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;');}
function catalogo(){try{return Array.isArray(historias)?historias:[];}catch(e){return[];}}
function esAdulta(h){return h&&h.tags&&h.tags[0]==='eroticas';}
function candidatas(){
  return catalogo().filter(function(h){return !esAdulta(h);})
    .sort(function(a,b){
      var pa=(a.nueva?2:0)+Math.min(3,(a.vistasYT||0)/4000000);
      var pb=(b.nueva?2:0)+Math.min(3,(b.vistasYT||0)/4000000);
      return pb-pa;
    }).slice(0,60);
}
function razon(h){
  if(h.nueva)return 'recién llegada y completa ✨';
  if(h.vistasYT>=1000000)return 'de las más vistas, completa y gratis 🔥';
  return 'completa, gratis y sin monedas ✨';
}
function decir(html,ms){
  bocadillo.innerHTML=html;bocadillo.classList.add('visible');
  clearTimeout(temporizador);
  temporizador=setTimeout(function(){bocadillo.classList.remove('visible');},ms||8000);
  var ver=document.getElementById('noyaVer');
  if(ver)ver.addEventListener('click',abrirRecomendada);
}
function recomendar(){
  var lista=candidatas();
  if(!lista.length){decir('Hola, soy <b>Noya</b> 🦋 ¿Qué historia vemos hoy?');return;}
  indice=(indice+1)%lista.length;
  recomendada=lista[(indice*7)%lista.length];
  var titulo=recomendada.titulo.length>64
    ?recomendada.titulo.slice(0,61)+'…':recomendada.titulo;
  decir('Te recomiendo esta 👉<br><b>«'+esc(titulo)+'»</b><br>'+razon(recomendada)
    +'<br><button type="button" class="noyaVer" id="noyaVer">Ver ficha</button>');
  posarse();
}
function abrirRecomendada(){
  if(!recomendada)return;
  var el=document.querySelector('[data-ny-ficha="'+recomendada.id+'"],'
    +'[data-cuadrito="'+recomendada.id+'"]');
  if(el){el.click();return;}
  /* Sin tarjeta visible: reutiliza el clic de ficha de profesional.js */
  var b=document.createElement('button');
  b.setAttribute('data-ny-ficha',recomendada.id);b.style.display='none';
  document.body.appendChild(b);b.click();b.remove();
}
function enCatalogo(){
  var panel=document.querySelector('#panelBuscar.abierto,#panelLeer.abierto');
  var viendo=document.querySelector('#reproductor.abierto,#lector.abierto,'
    +'#nyFichaFondo.visible');
  return !!panel&&!viendo;
}
function tarjetasVisibles(){
  var sel='.nyTarjeta,[data-cuadrito],.tarjetaLeer,.tarjetaCat,.nyHero';
  return [].filter.call(document.querySelectorAll(sel),function(el){
    var r=el.getBoundingClientRect();
    return r.width>70&&r.height>70&&r.bottom>130&&r.top<innerHeight-150
      &&r.right>40&&r.left<innerWidth-40&&el.offsetParent!==null;
  });
}
function posarse(){
  if(!enCatalogo())return;
  var tarjetas=tarjetasVisibles(),destino=null;
  if(recomendada){
    destino=tarjetas.filter(function(el){
      return el.dataset.nyFicha===recomendada.id
        ||el.dataset.cuadrito===recomendada.id;
    })[0]||null;
  }
  if(!destino&&tarjetas.length){
    destino=tarjetas[Math.floor(Math.random()*tarjetas.length)];
  }
  var w=wrap.offsetWidth||118,h=wrap.offsetHeight||137,x,y;
  if(destino){
    ultimaTarjeta=destino;
    var r=destino.getBoundingClientRect();
    /* Sentada sobre la esquina superior derecha del cartel; su mano
       extendida señala hacia la historia. */
    x=Math.min(Math.max(r.right-w*0.72,4),innerWidth-w-4);
    y=Math.min(Math.max(r.top-h*0.62,64),innerHeight-h-96);
  }else{
    x=innerWidth-w-14;y=innerHeight-h-110;
  }
  wrap.style.transform='translate('+x+'px,'+y+'px)';
}
function actualizar(){
  var mostrar=enCatalogo()&&!wrap.classList.contains('oculta');
  var estaba=wrap.classList.contains('visible');
  wrap.classList.toggle('visible',mostrar);
  var mostrarBtn=document.getElementById('noyaMostrar');
  if(mostrarBtn)mostrarBtn.style.display=mostrar||wrap.classList.contains('oculta')?'':'none';
  if(mostrar&&!estaba){
    posarse();
    if(!saludoHecho){
      saludoHecho=true;
      setTimeout(function(){
        decir('Hola, soy <b>Noya</b> 🦋 Busca tranquila: te recomiendo desde los carteles.');
        setTimeout(recomendar,4200);
      },500);
    }
  }
}
function mostrarBoton(){
  if(document.getElementById('noyaMostrar'))return;
  var b=document.createElement('button');
  b.id='noyaMostrar';b.type='button';b.textContent='🦋';
  b.setAttribute('aria-label','Mostrar a Noya');
  b.addEventListener('click',function(){
    wrap.classList.remove('oculta');b.remove();
    try{sessionStorage.removeItem('noyaOculta');}catch(e){}
    actualizar();recomendar();
  });
  document.body.appendChild(b);
}
document.getElementById('noyaBtn').addEventListener('click',function(){
  wrap.classList.remove('aletea');void wrap.offsetWidth;wrap.classList.add('aletea');
  recomendar();
});
document.getElementById('noyaOcultar').addEventListener('click',function(){
  wrap.classList.add('oculta');wrap.classList.remove('visible');
  try{sessionStorage.setItem('noyaOculta','1');}catch(e){}
  mostrarBoton();
});
var scrollT=null;
document.addEventListener('scroll',function(){
  if(!wrap.classList.contains('visible'))return;
  clearTimeout(scrollT);
  scrollT=setTimeout(function(){
    if(ultimaTarjeta&&document.contains(ultimaTarjeta)){
      var r=ultimaTarjeta.getBoundingClientRect();
      if(r.bottom>130&&r.top<innerHeight-150){posarse();return;}
    }
    posarse();
  },220);
},true);
addEventListener('resize',function(){posarse();});
new MutationObserver(actualizar).observe(document.body,
  {attributes:true,subtree:true,attributeFilter:['class']});
setInterval(actualizar,900);
try{
  if(sessionStorage.getItem('noyaOculta')==='1'){
    wrap.classList.add('oculta');mostrarBoton();
  }
}catch(e){}
actualizar();
})();
