/* NovelaYa premium: navegación flotante global sin tocar la lógica.
   Reutiliza las pestañas existentes; solo mueve la barra inferior al
   cuerpo para que viva en todas las vistas y enlaza Para leer. */
(function(){
'use strict';
function listo(fn){
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',fn);
  else fn();
}
listo(function(){
  document.body.classList.add('premium');
  var nav=document.querySelector('.barraInferior');
  if(nav&&nav.parentNode!==document.body)document.body.appendChild(nav);
  function marcar(p){
    document.querySelectorAll('[data-nav]').forEach(function(b){
      b.classList.toggle('activa',b.dataset.nav===p);
    });
  }
  document.addEventListener('click',function(e){
    var navBtn=e.target.closest('[data-nav]');
    if(navBtn&&navBtn.dataset.nav==='paraleer'){
      e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
      var tab=document.querySelector('[data-pestana="paraleer"]');
      if(tab)tab.click();
      marcar('paraleer');
      return;
    }
    var tabBtn=e.target.closest('[data-pestana]');
    if(tabBtn)marcar(tabBtn.dataset.pestana);
    else if(navBtn)marcar(navBtn.dataset.nav);
  },true);
  var activa=document.querySelector('[data-pestana].activa');
  if(activa)marcar(activa.dataset.pestana);
});
})();
