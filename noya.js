/* Noya, mascota viva de NovelaYa. SVG/CSS/JS ligero, sin librerías.
   Toque navideño: clase noya-navidad; retirarla quita gorrito y brillo festivo. */
(function(){
'use strict';
if(document.getElementById('noya'))return;
var FRASES=[
  'Hola, ¿qué historia vemos hoy?',
  'Todas completas, gratis y sin monedas ✨',
  'Toca una categoría y te acompaño.',
  '¿Amor, venganza o un buen susto?',
  'En Para leer también tengo relatos cortitos.',
  'Guarda tus favoritas en Mi lista 🔖',
  'Historias completas para esta Navidad 🎄'
];
var TONOS={
  amor:['#ff2e63','#ffb3c1'],fantasia:['#8b5cf6','#ffd166'],
  terror:['#475569','#cbd5e1'],venganza:['#dc2626','#f59e0b'],
  comedia:['#f59e0b','#fde68a'],familia:['#ec4899','#fbcfe8'],
  herencia:['#b45309','#fde68a'],crimen:['#334155','#f43f5e'],
  ficcion:['#2563eb','#93c5fd'],millonario:['#ca8a04','#fef08a'],
  epoca:['#92400e','#fcd34d'],secreto:['#6d28d9','#c4b5fd'],
  anime:['#06b6d4','#f9a8d4'],donghua:['#059669','#fde68a'],
  munequitos:['#f97316','#fde047'],eroticas:['#be123c','#fb7185']
};
var svg='<svg viewBox="0 0 120 120" role="img" aria-label="Noya, mariposa de NovelaYa">'
+'<defs><linearGradient id="noyaBrillo" x1="0" y1="0" x2="1" y2="1">'
+'<stop offset="0" stop-color="#fff" stop-opacity=".85"/>'
+'<stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>'
+'<g class="alaIzq"><path class="alaA" d="M59 55C35 18 8 15 8 38c0 18 24 25 50 25Z"/>'
+'<path class="alaB" opacity=".88" d="M58 64C34 62 15 70 20 88c5 17 28 10 39-15Z"/>'
+'<path d="M52 55C39 39 25 31 14 34M52 61C38 56 25 55 14 60M53 69c-12 3-21 9-24 17" '
+'fill="none" stroke="rgba(255,255,255,.72)" stroke-width="2.4" stroke-linecap="round"/>'
+'<path d="M59 55C35 18 8 15 8 38c0 18 24 25 50 25Z" fill="url(#noyaBrillo)"/></g>'
+'<g class="alaDer"><path class="alaA" d="M61 55c24-37 51-40 51-17 0 18-24 25-50 25Z"/>'
+'<path class="alaB" opacity=".88" d="M62 64c24-2 43 6 38 24-5 17-28 10-39-15Z"/>'
+'<path d="M68 55c13-16 27-24 38-21M68 61c14-5 27-6 38-1M67 69c12 3 21 9 24 17" '
+'fill="none" stroke="rgba(255,255,255,.72)" stroke-width="2.4" stroke-linecap="round"/>'
+'<path d="M61 55c24-37 51-40 51-17 0 18-24 25-50 25Z" fill="url(#noyaBrillo)"/></g>'
+'<path d="M55 35C48 22 39 16 31 17M65 35c7-13 16-19 24-18" fill="none" '
+'stroke="#5b2333" stroke-width="3" stroke-linecap="round"/>'
+'<circle cx="30" cy="17" r="4" fill="#ffd166"/><circle cx="90" cy="17" r="4" fill="#ffd166"/>'
+'<ellipse cx="60" cy="69" rx="11" ry="25" fill="#5b2333"/>'
+'<circle cx="60" cy="43" r="17" fill="#ffe4e6"/>'
+'<g class="noyaGorrito"><path d="M45 34c4-16 18-24 31-18-8 3-12 8-13 15Z" fill="#d90429"/>'
+'<rect x="43" y="31" width="35" height="8" rx="4" fill="#fff"/>'
+'<circle cx="78" cy="15" r="6" fill="#fff"/></g>'
+'<circle cx="54" cy="43" r="2.7" fill="#2b1020"/><circle cx="66" cy="43" r="2.7" fill="#2b1020"/>'
+'<circle cx="55" cy="42" r=".9" fill="#fff"/><circle cx="67" cy="42" r=".9" fill="#fff"/>'
+'<path d="M54 50c3 3 9 3 12 0" fill="none" stroke="#9d174d" stroke-width="2.6" stroke-linecap="round"/>'
+'<circle cx="48" cy="49" r="3.4" fill="#fda4af" opacity=".8"/>'
+'<circle cx="72" cy="49" r="3.4" fill="#fda4af" opacity=".8"/>'
+'<path class="brillo" d="M18 96l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/>'
+'<path class="brillo brillo2" d="M101 94l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6Z"/>'
+'<path class="brillo brillo3" d="M60 103l1.5 3.8 3.8 1.5-3.8 1.5-1.5 3.8-1.5-3.8-3.8-1.5 3.8-1.5Z"/>'
+'</svg>';
var wrap=document.createElement('div');
wrap.id='noya';wrap.className='noya-navidad';
wrap.innerHTML='<div class="noyaBocadillo" id="noyaBocadillo" role="status" aria-live="polite"></div>'
+'<button type="button" class="noyaBtn" id="noyaBtn" aria-label="Hablar con Noya, mascota de NovelaYa">'
+svg+'</button>'
+'<button type="button" class="noyaOcultar" id="noyaOcultar" aria-label="Ocultar a Noya">×</button>';
document.body.appendChild(wrap);
var bocadillo=document.getElementById('noyaBocadillo');
var indice=0,temporizador=null;
function decir(texto){
  bocadillo.textContent=texto;bocadillo.classList.add('visible');
  clearTimeout(temporizador);
  temporizador=setTimeout(function(){bocadillo.classList.remove('visible');},5600);
}
function mostrarBoton(){
  if(document.getElementById('noyaMostrar'))return;
  var b=document.createElement('button');
  b.id='noyaMostrar';b.type='button';b.textContent='🦋';
  b.setAttribute('aria-label','Mostrar a Noya');
  b.addEventListener('click',function(){
    wrap.classList.remove('oculta');b.remove();
    try{sessionStorage.removeItem('noyaOculta');}catch(e){}
    decir(FRASES[indice%FRASES.length]);
  });
  document.body.appendChild(b);
}
document.getElementById('noyaBtn').addEventListener('click',function(){
  indice=(indice+1)%FRASES.length;
  wrap.classList.remove('aletea');void wrap.offsetWidth;wrap.classList.add('aletea');
  decir(FRASES[indice]);
});
document.getElementById('noyaOcultar').addEventListener('click',function(){
  wrap.classList.add('oculta');
  try{sessionStorage.setItem('noyaOculta','1');}catch(e){}
  mostrarBoton();
});
function tonoDesdeTexto(texto){
  var t=String(texto||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  var claves=Object.keys(TONOS);
  for(var i=0;i<claves.length;i++){
    if(t.indexOf(claves[i])>-1){
      wrap.style.setProperty('--noya-a',TONOS[claves[i]][0]);
      wrap.style.setProperty('--noya-b',TONOS[claves[i]][1]);
      return;
    }
  }
}
document.addEventListener('click',function(e){
  var chip=e.target.closest('.nyChip,.tarjetaCat,[data-tarjeta]');
  if(chip)tonoDesdeTexto(chip.textContent);
},true);
try{
  if(sessionStorage.getItem('noyaOculta')==='1'){
    wrap.classList.add('oculta');mostrarBoton();
  }else{
    setTimeout(function(){decir(FRASES[0]);},650);
  }
}catch(e){setTimeout(function(){decir(FRASES[0]);},650);}
})();
