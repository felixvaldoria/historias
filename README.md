# NovelaYa — historias

Repo independiente de NovelaYa (separado de felixvaldoria.github.io el 2026-12-26).
Se publica con GitHub Pages en https://felixvaldoria.github.io/historias/ (misma dirección de siempre).
Contenido en la raíz: index.html, historias.json (catálogo), portadas-mini/ (200x433, cuadritos), portadas-reel/ (420x910, pantalla completa), compartir.jpg (imagen al compartir el enlace), visitas.json, generar-portadas-reel.py.

## Portadas ligeras (2026-12-26)
Las copias HD/antiguas (`portadas-hd/`, `portadas/`) ya NO se publican: eran el 71% del peso y nadie las veía. Solo se publican mini + reel, misma calidad visible en el teléfono. La portada fuente de cada historia nueva se descarga FUERA del repo (p. ej. `~/workspace/historias-fuentes/<id>.jpg`) y se genera con `python3 generar-portadas-reel.py --fuente ~/workspace/historias-fuentes <id>`. Nunca commitear la fuente HD.
Las 4 actualizaciones diarias (8:00, 12:00, 17:00, 22:00 America/Havana) publican aquí, en este clon ~/workspace/historias-site.

## Ranking honesto
`python3 actualizar-ranking.py` trae vistas y duración REALES de YouTube a historias.json (`vistasYT`, `duracionSeg`). Correrlo junto a las actualizaciones diarias. Nunca inventar vistas.

## Telegram
Bot existente: @AldeaEnObrasBot. La comunidad (canal/grupo) aún no existe: cuando Felix la cree, pegar su enlace en `TELEGRAM.comunidad` dentro de index.html y el botón «Comunidad en Telegram» llevará directo ahí. Mientras tanto el botón abre el bot real, sin enlace inventado.

## SEO (Google)
`python3 generar-seo.py` regenera `robots.txt`, `sitemap.xml` y los bloques
indexables de `index.html` (JSON-LD + catálogo noscript) desde historias.json.
Correrlo tras cada actualización del catálogo y publicar junto a la tanda.
Las eróticas (18+) quedan fuera del sitemap y del índice.
