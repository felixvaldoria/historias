/* Noya, mariposa monarca viva de NovelaYa. SVG/CSS/JS ligero, sin librerías.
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
var svg='<svg viewBox="0 0 160 140" role="img" aria-label="Noya, mariposa monarca de NovelaYa"><defs><linearGradient id="noyaNaranja" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color'
+'="#ffb02e"/><stop offset=".48" stop-color="#f97316"/><stop offset="1" stop-color="#ea580c"/></linearGradient></defs><g class="alaIzq"><path d="M79 69 C54 63 28 70 21 89 C15 106 32 '
+'122 51 118 C68 114 78 95 80 78 Z" fill="#140d09"/><path d="M79 60 C60 24 31 5 14 16 C1 25 5 49 22 62 C39 75 63 73 79 68 Z" fill="#140d09"/><path d="M78 72 C57 68 36 74 30 89 C26 10'
+'1 37 111 50 108 C64 105 74 91 77 79 Z" fill="url(#noyaNaranja)"/><path d="M78 61 C61 31 37 16 22 24 C12 30 15 46 28 55 C42 66 63 65 78 64 Z" fill="url(#noyaNaranja)"/><path d="M14 '
+'16 C25 9 40 14 50 25 C38 27 25 34 17 45 C8 36 7 22 14 16 Z" fill="#140d09"/><path d="M77 62 Q55 17 22 25M77 62 Q55 32 17 40M77 62 Q55 46 25 54M77 62 Q55 54 42 62M77 76 Q55 76 31 82'
+'M77 76 Q55 92 33 98M77 76 Q55 102 48 108M77 76 Q55 95 63 101" fill="none" stroke="#1a1008" stroke-width="2.6" stroke-linecap="round"/><circle cx="13" cy="24" r="2.6" fill="#fff"/><'
+'circle cx="10" cy="36" r="2.8" fill="#fff"/><circle cx="14" cy="49" r="2.7" fill="#fff"/><circle cx="24" cy="59" r="2.5" fill="#fff"/><circle cx="38" cy="66" r="2.2" fill="#fff"/><'
+'circle cx="24" cy="80" r="2.5" fill="#fff"/><circle cx="22" cy="94" r="2.7" fill="#fff"/><circle cx="30" cy="108" r="2.6" fill="#fff"/><circle cx="44" cy="115" r="2.4" fill="#fff"/'
+'><circle cx="59" cy="110" r="2.1" fill="#fff"/></g><g class="alaDer"><path d="M81 69 C106 63 132 70 139 89 C145 106 128 122 109 118 C92 114 82 95 80 78 Z" fill="#140d09"/><path d="'
+'M81 60 C100 24 129 5 146 16 C159 25 155 49 138 62 C121 75 97 73 81 68 Z" fill="#140d09"/><path d="M82 72 C103 68 124 74 130 89 C134 101 123 111 110 108 C96 105 86 91 83 79 Z" fill='
+'"url(#noyaNaranja)"/><path d="M82 61 C99 31 123 16 138 24 C148 30 145 46 132 55 C118 66 97 65 82 64 Z" fill="url(#noyaNaranja)"/><path d="M146 16 C135 9 120 14 110 25 C122 27 135 3'
+'4 143 45 C152 36 153 22 146 16 Z" fill="#140d09"/><path d="M83 62 Q105 17 138 25M83 62 Q105 32 143 40M83 62 Q105 46 135 54M83 62 Q105 54 118 62M83 76 Q105 76 129 82M83 76 Q105 92 1'
+'27 98M83 76 Q105 102 112 108M83 76 Q105 95 97 101" fill="none" stroke="#1a1008" stroke-width="2.6" stroke-linecap="round"/><circle cx="147" cy="24" r="2.6" fill="#fff"/><circle cx='
+'"150" cy="36" r="2.8" fill="#fff"/><circle cx="146" cy="49" r="2.7" fill="#fff"/><circle cx="136" cy="59" r="2.5" fill="#fff"/><circle cx="122" cy="66" r="2.2" fill="#fff"/><circle'
+' cx="136" cy="80" r="2.5" fill="#fff"/><circle cx="138" cy="94" r="2.7" fill="#fff"/><circle cx="130" cy="108" r="2.6" fill="#fff"/><circle cx="116" cy="115" r="2.4" fill="#fff"/><'
+'circle cx="101" cy="110" r="2.1" fill="#fff"/></g><path d="M75 42C65 27 55 18 44 15M85 42c10-15 20-24 31-27" fill="none" stroke="#140d09" stroke-width="3" stroke-linecap="round"/><'
+'ellipse cx="42" cy="15" rx="5" ry="3.4" fill="#140d09" transform="rotate(-24 42 15)"/><ellipse cx="118" cy="15" rx="5" ry="3.4" fill="#140d09" transform="rotate(24 118 15)"/><ellip'
+'se cx="80" cy="86" rx="8" ry="34" fill="#17110d"/><path d="M73 76h14M72.5 88h15M74 100h12M76 111h8" stroke="#3a2a1c" stroke-width="2.4" stroke-linecap="round"/><circle cx="76" cy="'
+'70" r="1.5" fill="#fff"/><circle cx="84" cy="70" r="1.5" fill="#fff"/><circle cx="75" cy="83" r="1.4" fill="#fff"/><circle cx="85" cy="83" r="1.4" fill="#fff"/><circle cx="77" cy="'
+'96" r="1.3" fill="#fff"/><circle cx="83" cy="96" r="1.3" fill="#fff"/><ellipse cx="80" cy="61" rx="10" ry="15" fill="#21160f"/><circle cx="75" cy="55" r="1.6" fill="#fff"/><circle '
+'cx="85" cy="55" r="1.6" fill="#fff"/><circle cx="80" cy="45" r="13" fill="#17110d"/><circle cx="70" cy="39" r="1.5" fill="#fff"/><circle cx="90" cy="39" r="1.5" fill="#fff"/><circl'
+'e cx="75" cy="46" r="2.6" fill="#fff"/><circle cx="85" cy="46" r="2.6" fill="#fff"/><circle cx="75.6" cy="46.4" r="1.35" fill="#140d09"/><circle cx="85.6" cy="46.4" r="1.35" fill="'
+'#140d09"/><path d="M76 52c2.4 2.2 5.6 2.2 8 0" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/><circle cx="69" cy="51" r="2.6" fill="#fb923c" opacity=".55"/><cir'
+'cle cx="91" cy="51" r="2.6" fill="#fb923c" opacity=".55"/><g class="noyaGorrito"><path d="M68 37c2-13 14-20 26-15-7 2-11 7-12 13Z" fill="#d90429"/><rect x="66" y="34" width="29" he'
+'ight="7" rx="3.5" fill="#fff" transform="rotate(-4 80 37)"/><circle cx="96" cy="21" r="5.5" fill="#fff"/></g><path class="brillo" d="M18 122l1.8 4.5 4.5 1.8-4.5 1.8-1.8 4.5-1.8-4.5'
+'-4.5-1.8 4.5-1.8Z"/><path class="brillo brillo2" d="M142 120l1.5 3.8 3.8 1.5-3.8 1.5-1.5 3.8-1.5-3.8-3.8-1.5 3.8-1.5Z"/><path class="brillo brillo3" d="M80 128l1.4 3.5 3.5 1.4-3.5 '
+'1.4-1.4 3.5-1.4-3.5-3.5-1.4 3.5-1.4Z"/></svg>';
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
      wrap.style.setProperty('--noya-acento',TONOS[claves[i]][0]);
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
