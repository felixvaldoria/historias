// Noya, hada animada. Uso: const noya = Noya.crear(elemento); noya.hacer('pensar')
const Noya = {
 crear(caja, o = {}) {
  const ruta = o.ruta ?? '', W = 870, H = 1494;
  const poses = { manos: null, saludo: null, ...o.poses }; // dibujos extra opcionales (mismo tamaño y encuadre)
  caja.style.position = 'relative';
  const cv = document.createElement('canvas'), tx = document.createElement('canvas'), fx = document.createElement('div');
  cv.width = 580; cv.height = 996; tx.width = W; tx.height = H;
  cv.style.cssText = 'width:100%;display:block;touch-action:manipulation;cursor:pointer;transform-origin:50% 40%';
  cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Noya, el hada de las historias');
  fx.style.cssText = 'position:absolute;left:58%;top:4%;font:600 28px system-ui;color:#e9d5ff;text-shadow:0 0 10px #7c3aed;pointer-events:none';
  caja.append(cv, fx);
  const g = cv.getContext('webgl', { premultipliedAlpha: true }), c = tx.getContext('2d');
  const sh = (t, s) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); return x; };
  const p = g.createProgram();
  g.attachShader(p, sh(g.VERTEX_SHADER, `attribute vec2 a; uniform float f,t,s; varying vec2 v;
   void main(){ v=a; vec2 q=a;
    float w=smoothstep(.12,.46,abs(a.x-.5));
    w*=smoothstep(.07,.2,distance(a,vec2(.84,.49)));   // protege la mano derecha
    w*=smoothstep(.08,.2,distance(a,vec2(.30,.39)));   // protege el libro
    q.x=.5+(q.x-.5)*(1.-.17*w*f); q.y-=.04*w*f;
    q.x+=sin(t*2.+a.y*9.)*.006*smoothstep(.55,1.,a.y); // falda y alas bajas
    q=(q-.5)*(.93+s)+.5;
    gl_Position=vec4(q.x*2.-1.,1.-q.y*2.,0,1); }`));
  g.attachShader(p, sh(g.FRAGMENT_SHADER, `precision mediump float; uniform sampler2D i; varying vec2 v;
   void main(){ gl_FragColor=texture2D(i,v); }`));
  g.linkProgram(p); g.useProgram(p);
  const pts = [], N = 30;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++)
   for (const [i, j] of [[0,0],[1,0],[0,1],[0,1],[1,0],[1,1]]) pts.push((x+i)/N, (y+j)/N);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
  g.bufferData(g.ARRAY_BUFFER, new Float32Array(pts), g.STATIC_DRAW);
  g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  g.bindTexture(g.TEXTURE_2D, g.createTexture());
  for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE);
  g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR);
  g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const U = n => g.getUniformLocation(p, n), uf = U('f'), ut = U('t'), us = U('s');

  const img = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
  let base, ojo, extra = {}, estado = 'normal', cara = '', fin = 0, toque = performance.now(), lista = false;
  function pintar(nueva) {
   if (nueva === cara) return; cara = nueva;
   c.clearRect(0, 0, W, H);
   if (extra[nueva]) c.drawImage(extra[nueva], 0, 0, W, H);
   else {
    c.drawImage(base, 0, 0);
    if (nueva !== 'guino' && nueva !== 'dormir') c.drawImage(ojo, 385, 250);
    if (nueva === 'dormir' || nueva === 'parpadeo') {
     cerrar(346, 289, -.36);
     if (nueva === 'parpadeo') cerrar(404, 266, -.36);
    }
   }
   g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, tx);
  }
  function cerrar(x, y, giro) {
   c.save(); c.translate(x, y); c.rotate(giro);
   c.filter = 'blur(2px)'; c.fillStyle = '#eeb29c'; c.beginPath(); c.ellipse(0, 0, 17, 11, 0, 0, 7); c.fill();
   c.filter = 'none'; c.strokeStyle = '#3b1538'; c.lineWidth = 3.5; c.lineCap = 'round';
   c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(0, 9, 14, 0); c.stroke(); c.restore();
  }
  const DURA = { guino: 900, pensar: 4000, dormir: 1e9, feliz: 2500, manos: 3000, saludo: 3000, normal: 0 };
  function hacer(n) {
   if (!(n in DURA)) return;
   estado = n; fin = performance.now() + DURA[n];
   fx.textContent = { pensar: '💭 …', dormir: 'z z Z', feliz: '✨💜✨', manos: '✨', saludo: '👋' }[n] ?? '';
  }
  const calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let fase = 0, antes = 0, parp = 3000;
  function cuadro(ms) {
   const dt = Math.min(ms - antes, 50) / 1000; antes = ms;
   if (estado !== 'normal' && ms > fin) hacer('normal');
   if (estado === 'normal' && ms - toque > 45000) hacer('dormir');
   const vel = { dormir: 1.2, feliz: 9, manos: 6, pensar: 2 }[estado] ?? 3.2;
   fase += dt * vel;
   if (ms > parp + 140) parp = ms + 2500 + Math.random() * 3500;
   pintar(estado === 'normal' ? (ms > parp ? 'parpadeo' : 'normal') : estado);
   const t = ms / 1000, m = calma ? 0 : 1;
   const sube = Math.sin(t * (estado === 'dormir' ? .9 : 1.8)) * 9 + (estado === 'feliz' || estado === 'manos' ? -Math.abs(Math.sin(t * 6)) * 14 : 0);
   const giro = estado === 'pensar' ? -4 : estado === 'dormir' ? 6 : Math.sin(t * .7) * 1.2;
   cv.style.transform = `translateY(${m * sube}px) rotate(${giro}deg)`;
   fx.style.transform = `translateY(${m * Math.sin(t * 2) * 6}px)`;
   g.uniform1f(uf, m * (1 - Math.cos(fase)) / 2 * (estado === 'dormir' ? .35 : 1));
   g.uniform1f(ut, m * t); g.uniform1f(us, m * Math.sin(t * 1.8) * .004);
   g.clear(g.COLOR_BUFFER_BIT); g.drawArrays(g.TRIANGLES, 0, pts.length / 2);
   requestAnimationFrame(cuadro);
  }
  const orden = ['guino', 'feliz', 'pensar', 'manos', 'saludo', 'dormir']; let k = 0;
  cv.onclick = () => { if (!lista) return; toque = performance.now(); hacer(estado === 'dormir' ? 'feliz' : orden[k++ % orden.length]); };
  Promise.all([img(o.imagen), img(o.ojo)]).then(async r => {
   [base, ojo] = r;
   for (const n in poses) if (poses[n]) extra[n] = await img(poses[n]).catch(() => null);
   lista = true; requestAnimationFrame(cuadro);
  });
  return { hacer: n => { toque = performance.now(); hacer(n); } };
 }
};

/* Primera Noya del agente de Felix, sola: malla viva, parpadeo y
   reacciones. Solo en el catálogo, sin tapar historias. */
addEventListener('load',function(){
  var caja=document.createElement('div');
  caja.id='noyaPrimera';
  caja.style.cssText='position:fixed;right:0;bottom:90px;width:118px;height:154px;z-index:9000;display:none';
  document.body.appendChild(caja);
  function urlTexto(nombre){
    return fetch(nombre+'?v=morada27').then(function(r){return r.text();})
    .then(function(t){var bin=atob(t.trim()),bytes=new Uint8Array(bin.length);
      for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
      return URL.createObjectURL(new Blob([bytes],{type:'image/webp'}));});
  }
  Promise.all([urlTexto('noya-agente.webp'),urlTexto('noya-ojo.webp')])
  .then(function(urls){Noya.crear(caja,{imagen:urls[0],ojo:urls[1]});})
  .catch(function(){});
  setInterval(function(){
    var catalogo=!!document.querySelector('#panelBuscar.abierto,#panelLeer.abierto');
    var viendo=!!document.querySelector('#reproductor.abierto,#lector.abierto,#nyFichaFondo.visible');
    caja.style.display=(catalogo&&!viendo)?'block':'none';
  },900);
});
