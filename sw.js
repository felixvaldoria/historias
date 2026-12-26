/* NovelaYa — caché de fotos para que al volver a entrar sea fluido.
   Felix (2026-12-26): la página demora en cargar; guardar las fotos
   miniaturas para que la segunda entrada no las baje otra vez.

   Reglas:
   - Fotos (miniaturas de cuadritos y portadas del reel): se guardan en
     el teléfono la primera vez que se ven y después salen de la caché,
     sin gastar datos. Solo se guardan las que el usuario ya vio: nada
     de bajar el catálogo entero de fotos por adelantado.
   - HTML y catálogo (historias.json, pedidos-estados.json, visitas.json):
     SIEMPRE frescos, revalidando contra el servidor en cada entrada,
     para que las historias nuevas de las 4 actualizaciones diarias
     aparezcan al momento. La copia guardada solo se usa si no hay
     conexión.
   - YouTube y el contador de visitas: no se tocan, pasan directos.
   - Los gustos/vistas viven en localStorage: esto no los toca.

   Si un día hay que vaciar las fotos guardadas (p. ej. portadas
   regeneradas con el mismo nombre), sube el número de versión. */
const CACHE_FOTOS = 'novelaya-fotos-v1';
const CACHE_PAGINA = 'novelaya-pagina-v1';
const MAX_FOTOS = 700; // mini + reel de todo el catálogo caben de sobra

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

const ES_FOTO = /\/(portadas-mini|portadas-reel|portadas-hd|portadas)\/[^/]+\.(jpe?g|png|webp)$/i;

async function recortarFotos(cache) {
  const claves = await cache.keys();
  if (claves.length <= MAX_FOTOS) return;
  // Las claves van en orden de guardado: fuera las más viejas.
  await Promise.all(claves.slice(0, claves.length - MAX_FOTOS).map(k => cache.delete(k)));
}

async function fotoDesdeCache(request) {
  const cache = await caches.open(CACHE_FOTOS);
  const guardada = await cache.match(request);
  if (guardada) return guardada; // segunda vez: instantánea, sin datos
  const respuesta = await fetch(request);
  if (respuesta.ok) {
    cache.put(request, respuesta.clone()).then(() => recortarFotos(cache)).catch(() => {});
  }
  return respuesta;
}

async function frescoRevalidando(request, url) {
  const cache = await caches.open(CACHE_PAGINA);
  // Clave sin ?v= ni ?ver= para que el respaldo sin conexión sirva igual.
  const clave = url.pathname;
  try {
    const respuesta = await fetch(url.href, { cache: 'no-cache', credentials: 'same-origin' });
    if (respuesta.ok) cache.put(clave, respuesta.clone()).catch(() => {});
    return respuesta;
  } catch (err) {
    const guardada = await cache.match(clave);
    if (guardada) return guardada; // sin conexión: última copia conocida
    throw err;
  }
}

self.addEventListener('fetch', (e) => {
  const request = e.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // YouTube/contador: directos

  if (ES_FOTO.test(url.pathname)) {
    e.respondWith(fotoDesdeCache(request));
    return;
  }
  const esPagina = request.mode === 'navigate'
    || url.pathname.endsWith('/')
    || url.pathname.endsWith('.html')
    || url.pathname.endsWith('.json');
  if (esPagina) {
    e.respondWith(frescoRevalidando(request, url));
  }
  // Lo demás (sw.js incluido) lo maneja el navegador como siempre.
});
