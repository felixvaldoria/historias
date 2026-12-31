/* NovelaYa — caché para que nunca se quede a medias con red lenta.
   Felix (2026-12-30): en Cuba la página se quedaba a mitad de cargar.

   Reglas:
   - Fotos ya vistas: salen de la caché al instante, sin gastar datos.
     Solo se guardan las que el usuario ya vio.
   - Página y catálogo: se intenta la red, pero con límite de espera.
     Si la red tarda más que el límite y hay copia guardada, se pinta
     con la copia y la red sigue actualizando la caché en segundo
     plano: la próxima entrada ya trae lo nuevo. Sin copia, se espera
     a la red (primera visita) y la página muestra su estado de carga.
   - CSS/JS propios: copia inmediata + actualización en segundo plano.
   - YouTube, Supabase y el contador: no se tocan, pasan directos.

   Si hay que vaciar copias viejas, sube el número de versión. */
const CACHE_FOTOS = 'novelaya-fotos-v3';
const CACHE_PAGINA = 'novelaya-pagina-v3';
const MAX_FOTOS = 700;

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const nombres = await caches.keys();
    await Promise.all(nombres
      .filter(n => n.startsWith('novelaya-') && n !== CACHE_FOTOS && n !== CACHE_PAGINA)
      .map(n => caches.delete(n)));
    await self.clients.claim();
  })());
});

const ES_FOTO = /\/(portadas-mini|portadas-reel|portadas-lecturas)\/[^/]+\.(jpe?g|png|webp)$/i;
const ES_ASSET_PROPIO = /\/(profesional|noya|config)\.(css|js)$|\/(noya-[^/]+|compartir)\.(webp|jpe?g|png)$/i;

async function recortarFotos(cache) {
  const claves = await cache.keys();
  if (claves.length <= MAX_FOTOS) return;
  await Promise.all(claves.slice(0, claves.length - MAX_FOTOS).map(k => cache.delete(k)));
}

async function fotoDesdeCache(request) {
  const cache = await caches.open(CACHE_FOTOS);
  const guardada = await cache.match(request);
  if (guardada) return guardada;
  const respuesta = await fetch(request);
  if (respuesta.ok) {
    cache.put(request, respuesta.clone()).then(() => recortarFotos(cache)).catch(() => {});
  }
  return respuesta;
}

/* Red con límite: si tarda y hay copia, manda la copia y la red
   termina de actualizar la caché para la próxima entrada. */
async function frescoConLimite(request, url, limiteMs) {
  const cache = await caches.open(CACHE_PAGINA);
  const clave = url.pathname; // sin ?v= ni ?ver=: el respaldo sirve igual
  const guardada = await cache.match(clave);
  const red = fetch(request.url, { credentials: 'same-origin' })
    .then(respuesta => {
      if (respuesta.ok) cache.put(clave, respuesta.clone()).catch(() => {});
      return respuesta;
    });
  if (!guardada) return red; // primera visita: no hay copia que pintar
  red.catch(() => {}); // la actualización en segundo plano no rompe nada
  const limite = new Promise(resolve => setTimeout(() => resolve(null), limiteMs));
  const respuesta = await Promise.race([red.catch(() => null), limite]);
  return respuesta && respuesta.ok ? respuesta : guardada;
}

/* CSS/JS propios: copia inmediata si existe, red actualizando detrás. */
async function copiaYActualiza(request, url) {
  const cache = await caches.open(CACHE_PAGINA);
  const clave = url.pathname;
  const guardada = await cache.match(clave);
  const red = fetch(request.url, { credentials: 'same-origin' })
    .then(respuesta => {
      if (respuesta.ok) cache.put(clave, respuesta.clone()).catch(() => {});
      return respuesta;
    });
  if (guardada) {
    red.catch(() => {});
    return guardada;
  }
  return red;
}

self.addEventListener('fetch', (e) => {
  const request = e.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (ES_FOTO.test(url.pathname)) {
    e.respondWith(fotoDesdeCache(request));
    return;
  }
  const esNavegacion = request.mode === 'navigate'
    || url.pathname.endsWith('/')
    || url.pathname.endsWith('.html');
  if (esNavegacion) {
    e.respondWith(frescoConLimite(request, url, 2500));
    return;
  }
  if (url.pathname.endsWith('.json')) {
    e.respondWith(frescoConLimite(request, url, 3000));
    return;
  }
  if (ES_ASSET_PROPIO.test(url.pathname)) {
    e.respondWith(copiaYActualiza(request, url));
  }
  // Lo demás (sw.js incluido) lo maneja el navegador como siempre.
});
