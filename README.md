# NovelaYa — historias

Repo independiente de NovelaYa (separado de felixvaldoria.github.io el 2026-12-26).
Se publica con GitHub Pages en https://felixvaldoria.github.io/historias/ (misma dirección de siempre).
Contenido en la raíz: index.html, historias.json (catálogo), portadas/, portadas-hd/, portadas-mini/, portadas-reel/, visitas.json, generar-portadas-reel.py.
Las 4 actualizaciones diarias (8:00, 12:00, 17:00, 22:00 America/Havana) publican aquí, en este clon ~/workspace/historias-site.

## Ranking honesto
`python3 actualizar-ranking.py` trae vistas y duración REALES de YouTube a historias.json (`vistasYT`, `duracionSeg`). Correrlo junto a las actualizaciones diarias. Nunca inventar vistas.

## Telegram
Bot existente: @AldeaEnObrasBot. La comunidad (canal/grupo) aún no existe: cuando Felix la cree, pegar su enlace en `TELEGRAM.comunidad` dentro de index.html y el botón «Comunidad en Telegram» llevará directo ahí. Mientras tanto el botón abre el bot real, sin enlace inventado.
