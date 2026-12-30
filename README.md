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

## Cuenta real (Supabase, 2026-12-27)
Registro e inicio de sesión con correo y contraseña vía Supabase Auth
(proyecto de Felix, cuenta del canal), directo por API sin SDK. En
index.html van solo la URL del proyecto y la clave publishable (pública
por diseño); la clave secreta nunca va en el repo. La sesión se guarda en
localStorage `ny_sesion`; gustos/vistas/lista/progreso locales no se tocan
y ver historias sigue gratis sin cuenta. Ojo: el plan gratuito de Supabase
puede pausar el proyecto tras una semana de poca actividad (el login deja
de responder hasta reactivarlo; la página y las historias siguen).

## SEO (Google)
`python3 generar-seo.py` regenera `robots.txt`, `sitemap.xml` y los bloques
indexables de `index.html` (JSON-LD + catálogo noscript) desde historias.json.
Correrlo tras cada actualización del catálogo y publicar junto a la tanda.
Las eróticas (18+) quedan fuera del sitemap y del índice.

## Panel de administrador (admin.html + config.json)
`admin.html` es el panel privado de Felix, solo para él y para nadie más:
no se comparte su enlace, no tiene enlace público desde la página, no va
en el sitemap y lleva `noindex, nofollow`. Al abrirlo solo se ve una
pantalla de bloqueo («Panel privado de Felix»): sin su llave fina de
GitHub no se muestra ni se carga nada del panel, ni la configuración ni
el catálogo. Al entrar, la llave se comprueba con la API de GitHub
(cuenta `felixvaldoria` con permiso de escritura en este repo) y solo
entonces se abre el panel; si hay una llave guardada en su teléfono se
comprueba igual antes de mostrar nada, y si ya no sirve se borra. El
botón «Bloquear» vuelve a la pantalla de bloqueo sin borrar la llave.
Límite honesto de una página estática: el código del panel es
descargable por quien conozca la dirección, pero sin la llave de Felix
no se ve el panel ni se puede publicar; la llave nunca sale de su
teléfono salvo hacia `api.github.com`. Es el panel de Felix para seguir
sin Muse. Desde ahí apaga los efectos
navideños y la mascota Noya, cambia tema, lema, etiqueta de destacada y
frases de Noya, pone el aviso de la página, edita el calendario del año
(eventos por días específicos, con fechas MM-DD que pueden cruzar el año;
el primer evento activo que coincide con hoy manda sobre tema, lema,
etiqueta y frase), añade/edita/borra historias (solo completas, con aviso
de duplicado) y lecturas, y publica los archivos cambiados
(`config.json`, `historias.json`, `lecturas.json`) en este repo.
`config.js` carga `config.json` en la página con respaldo en localStorage;
si falla, la página se ve como siempre (Navidad y Noya).

### La llave fina de GitHub
Para publicar desde el panel, Felix crea en GitHub una llave fina
(fine-grained personal access token): Settings → Developer settings →
Personal access tokens → Fine-grained tokens → Generate new token, con
acceso SOLO al repositorio `felixvaldoria/historias`, permiso
**Contents: Read and write** y fecha de vencimiento. La pega una vez en el
panel y queda guardada solo en localStorage de su teléfono: nunca va en el
repo, ni en la página, ni se comparte por chat. Se puede borrar del
teléfono desde el propio panel (al borrarla, el panel se bloquea) y
revocar en GitHub en cualquier momento. Ya dentro del panel, también
puede descargar los archivos cambiados para subirlos a mano y
exportar/importar un respaldo JSON de la configuración.
