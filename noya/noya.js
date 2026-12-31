// Noya de NovelaYa. Uso: const noya = Noya.crear({ ruta:'/noya/' }); noya.catalogo(true|false)
const Noya = { crear(o = {}) {
 const ruta = o.ruta ?? '', correo = 'megabayt1999@gmail.com';
 const d = new Date(), navidad = d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6);
 const frases = [
  'Hola, soy Noya 🦋, el hada de NovelaYa. Aquí cada historia está completa, para que la disfrutes sin quedarte a medias.',
  'En NovelaYa no hay monedas ni trampas: historias gratis y completas, hechas con cariño para que te sientas bien. ✨',
  '¿Buscas llorar, reír o enamorarte? Explora las categorías; yo te acompaño desde la orilla, sin taparte nada. 🧚',
  'Somos una familia que ama las historias. Si una te gusta, compártela: así NovelaYa llega a más corazones. 💛',
  'En Para leer tengo relatos originales nuestros, cortitos y completos, para leer o escuchar sin gastar datos en video. 📖',
  'Puedes moverme arrastrándome: me pego al lado que prefieras y desde ahí te acompaño. 🦋',
  ...(navidad ? ['🎄 Esta Navidad, regálate un rato de historias completas. Sin monedas, sin prisas, solo tú y un buen final.'] : []),
  `Pídela en Pide tu historia o escríbenos a ${correo}. Te leemos nosotros. 💌`];
 const el = (t, css, txt = '') => { const e = document.createElement(t); e.style.cssText = css; e.textContent = txt; return e; };
 const boton = 'position:absolute;border:0;border-radius:50%;background:#5b21b6;color:#fff;cursor:pointer;';
 const caja = el('div', 'position:fixed;z-index:9000;width:118px;height:154px;bottom:90px;right:0;touch-action:none;user-select:none');
 const cv = el('canvas', 'width:100%;height:100%;cursor:pointer'); cv.width = 354; cv.height = 462;
 cv.tabIndex = 0; cv.setAttribute('role', 'button'); cv.setAttribute('aria-label', 'Noya, el hada de NovelaYa');
 const globo = el('div', 'position:absolute;bottom:100%;width:min(230px,70vw);padding:10px 12px;border-radius:14px;background:rgba(91,33,182,.9);color:#fff;font:14px/1.4 system-ui,sans-serif;right:4px;display:none');
 globo.setAttribute('aria-live', 'polite');
 const x = el('button', boton + 'top:0;right:0;width:26px;height:26px', '×'); x.setAttribute('aria-label', 'Ocultar a Noya');
 const volver = el('button', boton + 'position:fixed;z-index:9000;right:8px;bottom:90px;width:44px;height:44px;font-size:22px;display:none', '🦋');
 volver.setAttribute('aria-label', 'Mostrar a Noya');
 caja.append(globo, cv, x); document.body.append(caja, volver);
 const g = cv.getContext('2d'), imgs = {};
 const cargar = n => fetch(ruta + n + '.webp?v=morada28').then(r => r.text()).then(t => {
  const bin = atob(t.trim()), bytes = new Uint8Array(bin.length);
  for (let j = 0; j < bin.length; j++) bytes[j] = bin.charCodeAt(j);
  return new Promise(ok => { const i = new Image();
    i.onload = () => { imgs[n] = i; ok(); }; i.onerror = ok;
    i.src = URL.createObjectURL(new Blob([bytes], { type: 'image/webp' })); });
 }).catch(() => {});
 const seq = n => [1, 2, 3, 4].map(i => `${n}-${i}`);
 // cada reacción: [cuadros, milisegundos en total]
 const R = { saludo: [[...seq('saludo'), ...seq('saludo').reverse()], 2400], beso: [seq('beso'), 2400],
  celebra: [seq('celebra'), 2400], pensar: [['pensar'], 2600], feliz: [['feliz'], 2200],
  manos: [['manos'], 2200], guino: [['guino'], 900], dormir: [['dormir'], 1e9] };
 const turno = ['saludo', 'beso', 'celebra', 'pensar', 'feliz', 'manos'];
 const calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
 let k = 0, f = 0, accion = null, inicio = 0, toque = 0, parp = 0, guino = 12000, reloj, oculto = false, enCatalogo = true, raf = 0;
 let actual = 'noya', previo = 'noya', cambio = 0;
 function hacer(n) { if (R[n]) { accion = n; inicio = performance.now(); } }
 function hablar() {
  globo.textContent = frases[f++ % frases.length]; globo.style.display = 'block';
  clearTimeout(reloj); reloj = setTimeout(() => globo.style.display = 'none', 9000);
 }
 function cuadro(ms) {
  raf = requestAnimationFrame(cuadro);
  if (!imgs.noya) return;
  if (accion && ms - inicio > R[accion][1]) accion = null;
  if (!accion && ms - toque > 45000) hacer('dormir');
  if (!accion && ms > guino) { hacer('guino'); guino = ms + 14000 + Math.random() * 10000; }
  let n = 'noya';
  // aleteo: baja rápido (35 %), sube suave (65 %)
  const ciclo = calma ? 0 : (ms % 1200) / 1200;
  if (accion) { const [l, t] = R[accion]; n = l[Math.min(l.length - 1, (ms - inicio) / t * l.length | 0)]; }
  else if (!calma) n = 'aleteo-' + (ciclo < .12 ? 1 : ciclo < .24 ? 2 : ciclo < .35 ? 3 : ciclo < .5 ? 4 : ciclo < .72 ? 3 : 2);
  if (!imgs[n]) n = 'noya';
  if (n !== actual) { previo = actual; actual = n; cambio = ms; }
  const m = Math.min(1, (ms - cambio) / (accion ? 180 : 70));
  g.clearRect(0, 0, 354, 462);
  const sube = calma ? 0 : Math.cos((ciclo - .47) * Math.PI * 2) * (accion === 'dormir' ? 3 : 8);
  const pon = (i, a) => { g.globalAlpha = a; g.drawImage(i, 43, 10 - sube, 268, 460); };
  g.globalCompositeOperation = 'lighter';
  if (m < 1) pon(imgs[previo], 1 - m);
  pon(imgs[actual], m);
  g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  if (ms > parp + 130) parp = ms + 2500 + Math.random() * 3500;
  else if (ms > parp && imgs.ojo && (actual === 'noya' || actual.startsWith('aleteo'))) {
   const s = 268 / 870; g.drawImage(imgs.ojo, 43 + OJO[0] * s, 10 - sube + OJO[1] * s, imgs.ojo.width * s, imgs.ojo.height * s);
  }
  if (accion === 'dormir') { g.fillStyle = '#c4b5fd'; g.font = '600 40px system-ui'; g.fillText('z z', 250, 60); }
 }
 const OJO = [364, 328];
 function ver() {
  caja.style.display = enCatalogo && !oculto ? 'block' : 'none';
  volver.style.display = enCatalogo && oculto ? 'block' : 'none';
  cancelAnimationFrame(raf);
  if (enCatalogo && !oculto) { toque = performance.now(); accion = null; raf = requestAnimationFrame(cuadro); }
 }
 let y0 = 0, x0 = 0, caja0 = null, movido = false;
 cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); x0 = e.clientX; y0 = e.clientY; caja0 = caja.getBoundingClientRect(); movido = false; };
 cv.onpointermove = e => {
  if (!caja0) return;
  const dx = e.clientX - x0, dy = e.clientY - y0;
  if (!movido && Math.hypot(dx, dy) < 8) return;
  movido = true; globo.style.display = 'none';
  caja.style.bottom = 'auto'; caja.style.right = 'auto';
  caja.style.left = caja0.left + dx + 'px';
  caja.style.top = Math.max(0, Math.min(innerHeight - 154, caja0.top + dy)) + 'px';
 };
 cv.onpointerup = cv.onpointercancel = () => {
  if (!caja0) return; caja0 = null;
  if (!movido) return tocar();
  const izq = caja.getBoundingClientRect().left + 59 < innerWidth / 2;
  caja.style.left = izq ? '0' : 'auto'; caja.style.right = izq ? 'auto' : '0';
  globo.style.left = izq ? '4px' : 'auto'; globo.style.right = izq ? 'auto' : '4px';
  // si está muy arriba, el bocadillo sale debajo
  const arriba = caja.getBoundingClientRect().top < 200;
  globo.style.top = arriba ? '100%' : 'auto'; globo.style.bottom = arriba ? 'auto' : '100%';
 };
 function tocar() { toque = performance.now(); hacer(accion === 'dormir' ? 'saludo' : turno[k++ % turno.length]); hablar(); }
 cv.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tocar(); } };
 x.onclick = () => { oculto = true; ver(); }; volver.onclick = () => { oculto = false; ver(); };
 const empezar = async () => {
  await Promise.all(['noya', 'ojo'].map(cargar)); ver();
  await Promise.all([...seq('aleteo')].map(cargar));
  await Promise.all(['saludo', 'beso', 'celebra'].flatMap(seq).concat('manos', 'guino', 'feliz', 'pensar', 'dormir').map(cargar));
 };
 document.readyState === 'complete' ? empezar() : addEventListener('load', empezar);
 caja.style.display = 'none';
 return { hacer: n => { toque = performance.now(); hacer(n); }, hablar,
  catalogo: si => { enCatalogo = si; ver(); } };
}};
