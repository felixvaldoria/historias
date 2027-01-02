/* NovelaYa — caché para que nunca se quede a medias con red lenta.
   Felix (2026-12-30): en Cuba la página se quedaba a mitad de cargar.

   Reglas:
   - Portadas: caché propia y estable (novelaya-portadas-v1), que NO se
     borra al subir la versión del código. Cache-first: si la portada
     está guardada en el dispositivo se pinta al instante sin tocar la
     red; si no, se descarga una vez y queda guardada. Tope de 500
     entradas con poda de las menos recientes (cada acierto renueva su
     posición). La página precarga en tiempo libre un máximo de 72
     portadas mini probables (24 en 3G, ninguna con ahorro de datos).
   - Página y catálogo: se intenta la red, pero con límite de espera.
     Si la red tarda más que el límite y hay copia guardada, se pinta
     con la copia y la red sigue actualizando la caché en segundo
     plano: la próxima entrada ya trae lo nuevo. Sin copia, se espera
     a la red (primera visita) y la página muestra su estado de carga.
   - CSS/JS propios: copia inmediata + actualización en segundo plano.
   - YouTube, Supabase y el contador: no se tocan, pasan directos.

   Si hay que vaciar copias viejas de página, sube su versión; la de
   portadas se conserva y migra desde las cachés de fotos anteriores. */
const CACHE_PORTADAS = 'novelaya-portadas-v1';
const CACHE_PAGINA = 'novelaya-pagina-v7';
const MAX_PORTADAS = 500;

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const nombres = await caches.keys();
    /* Migrar portadas ya guardadas en cachés de fotos anteriores para
       no perderlas ni volver a bajarlas. */
    const destino = await caches.open(CACHE_PORTADAS);
    for (const nombre of nombres.filter(n => n.startsWith('novelaya-fotos-'))) {
      try {
        const vieja = await caches.open(nombre);
        for (const clave of await vieja.keys()) {
          if (!(await destino.match(clave))) {
            const respuesta = await vieja.match(clave);
            if (respuesta) await destino.put(clave, respuesta);
          }
        }
      } catch (err) { /* si una caché vieja falla, se sigue */ }
    }
    await recortarPortadas(destino);
    await Promise.all(nombres
      .filter(n => n.startsWith('novelaya-') && n !== CACHE_PORTADAS && n !== CACHE_PAGINA)
      .map(n => caches.delete(n)));
    await self.clients.claim();
  })());
});

const ES_FOTO = /\/(portadas-mini|portadas-reel|portadas-lecturas)\/[^/]+\.(jpe?g|png|webp)$/i;
const ES_ASSET_PROPIO = /\/(profesional|premium|rediseno|noya|config)\.(css|js)$|\/(noya-[^/]+|compartir)\.(webp|jpe?g|png)$/i;

/* Poda LRU: cache.keys() va de más vieja a más reciente porque cada
   acierto re-inserta su entrada al final (ver portadaDesdeCache). */
async function recortarPortadas(cache) {
  const claves = await cache.keys();
  if (claves.length <= MAX_PORTADAS) return;
  await Promise.all(claves.slice(0, claves.length - MAX_PORTADAS).map(k => cache.delete(k)));
}

/* Cache-first: guardada = pinta al instante, cero red. Nueva = se
   baja una vez y queda guardada para la próxima visita. */
async function portadaDesdeCache(event, request) {
  const cache = await caches.open(CACHE_PORTADAS);
  const guardada = await cache.match(request);
  if (guardada) {
    /* Renovar recencia sin frenar el pintado. */
    event.waitUntil(cache.put(request, guardada.clone()).catch(() => {}));
    return guardada;
  }
  const respuesta = await fetch(request);
  if (respuesta.ok) {
    event.waitUntil(cache.put(request, respuesta.clone())
      .then(() => recortarPortadas(cache)).catch(() => {}));
  }
  return respuesta;
}

/* Red con límite: si tarda y hay copia, manda la copia y la red
   termina de actualizar la caché para la próxima entrada. */
async function frescoConLimite(request, url, limiteMs) {
  const cache = await caches.open(CACHE_PAGINA);
  const clave = url.pathname + url.search; // ?v= manda: versión nueva, copia nueva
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
  /* Con ?v= en la clave: una versión nueva no hereda la copia vieja
     (así Noya morada no queda tapada por la Noya anterior). */
  const clave = url.pathname + url.search;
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
    e.respondWith(portadaDesdeCache(e, request));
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
  if (/\/noya\.(css|js)$/i.test(url.pathname)) {
    /* Noya: red primero con límite corto, para que un rediseño se
       vea en la misma entrada y no dos visitas después. */
    e.respondWith(frescoConLimite(request, url, 1800));
    return;
  }
  if (ES_ASSET_PROPIO.test(url.pathname)) {
    e.respondWith(copiaYActualiza(request, url));
  }
  // Lo demás (sw.js incluido) lo maneja el navegador como siempre.
});
