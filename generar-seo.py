#!/usr/bin/env python3
"""Genera el SEO de NovelaYa desde historias.json.

Escribe robots.txt y sitemap.xml, y refresca en index.html los bloques
entre marcadores SEO-DATOS (JSON-LD) y SEO-CATALOGO (texto indexable
para quien entra sin JavaScript y para los buscadores).

Las historias de adultos (eróticas) quedan fuera del sitemap y del
catálogo indexable: su categoría es separada y con aviso 18+.

Uso: python3 generar-seo.py   (tras cada actualización del catálogo)
"""
import html
import json
import re
from pathlib import Path
from urllib.parse import quote

BASE = "https://felixvaldoria.github.io/historias/"
RAIZ = Path(__file__).resolve().parent

datos = json.loads((RAIZ / "historias.json").read_text(encoding="utf-8"))
historias = datos["historias"]
actualizado = str(datos.get("actualizado", ""))[:10]
publicas = [h for h in historias
            if not h.get("adulto") and (h.get("tags") or [""])[0] != "eroticas"]
# Para leer: lecturas originales públicas (las eróticas 18+ quedan fuera)
try:
    lecturas = [l for l in json.loads((RAIZ / "lecturas.json").read_text(encoding="utf-8"))["lecturas"]
                if not l.get("adulto") and l.get("categoria") != "eroticas"]
except Exception:
    lecturas = []

# --- robots.txt -------------------------------------------------------
(RAIZ / "robots.txt").write_text(
    "# NovelaYa — historias completas en español, gratis y sin monedas\n"
    "User-agent: *\n"
    "Allow: /historias/\n"
    "\n"
    f"Sitemap: {BASE}sitemap.xml\n",
    encoding="utf-8")

# --- sitemap.xml ------------------------------------------------------
lineas = ['<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
          "  <url>",
          f"    <loc>{BASE}</loc>"]
if actualizado:
    lineas.append(f"    <lastmod>{actualizado}</lastmod>")
lineas += ["    <changefreq>daily</changefreq>",
           "    <priority>1.0</priority>",
           "  </url>"]
for h in publicas:
    loc = html.escape(f"{BASE}?ver={quote(h['id'])}", quote=True)
    lineas += ["  <url>", f"    <loc>{loc}</loc>"]
    if actualizado:
        lineas.append(f"    <lastmod>{actualizado}</lastmod>")
    lineas += ["    <changefreq>weekly</changefreq>",
               "    <priority>0.7</priority>", "  </url>"]
for l in lecturas:
    loc = html.escape(f"{BASE}?leer={quote(l['id'])}", quote=True)
    lineas += ["  <url>", f"    <loc>{loc}</loc>",
               "    <changefreq>weekly</changefreq>",
               "    <priority>0.7</priority>", "  </url>"]
lineas.append("</urlset>")
(RAIZ / "sitemap.xml").write_text("\n".join(lineas) + "\n", encoding="utf-8")

# --- JSON-LD: WebSite + ItemList --------------------------------------
schema = {
    "@context": "https://schema.org",
    "@graph": [
        {"@type": "WebSite",
         "name": "NovelaYa",
         "alternateName": "NovelaYa — Historias completas",
         "url": BASE,
         "inLanguage": "es",
         "description": ("Historias completas en español, gratis y sin "
                         "monedas: drama, fantasía, amor, venganza, "
                         "terror, ficción, crimen, comedia, anime y donghua."),
         "publisher": {"@type": "Organization", "name": "NovelaYa",
                       "url": BASE,
                       "sameAs": ["https://www.youtube.com/@NovelaYaHistorias",
                                  "https://www.instagram.com/yisyahmed/"]}},
        {"@type": "ItemList",
         "name": "Historias completas en NovelaYa",
         "numberOfItems": len(publicas),
         "itemListElement": [
             {"@type": "ListItem", "position": i + 1,
              "name": h["titulo"],
              "url": f"{BASE}?ver={quote(h['id'])}"}
             for i, h in enumerate(publicas[:100])]},
    ],
}
bloque_datos = ('<script type="application/ld+json">\n'
                + json.dumps(schema, ensure_ascii=False, indent=1)
                + "\n</script>")

# --- Texto indexable (noscript): catálogo real con enlaces -------------
items = "\n".join(
    f'<li><a href="?ver={quote(h["id"])}">{html.escape(h["titulo"])}</a></li>'
    for h in publicas)
items += "\n" + "\n".join(
    f'<li><a href="?leer={quote(l["id"])}">{html.escape(l["titulo"])} (para leer)</a></li>'
    for l in lecturas)
bloque_catalogo = f"""<noscript>
<section>
<h1>NovelaYa — Historias completas en español, gratis y sin monedas</h1>
<p>En NovelaYa las historias están completas, con todos sus capítulos en
orden, gratis y sin pagar monedas: drama, fantasía con vampiros, lobos,
aventuras y magia, amor, venganza, millonario, suegra, madre, época,
terror, ficción y robots, crimen y mafia, comedia, anime, donghua y
muñequitos. Hay {len(historias)} historias completas y se añaden nuevas
todos los días. Activa JavaScript para verlas deslizando como en Facebook,
o entra directo a una historia:</p>
<ul>
{items}
</ul>
</section>
</noscript>"""


# --- Entrada en texto (carga con conexión mala) -----------------------
# Títulos iniciales dentro del HTML: se navega en letras mientras llegan
# el catálogo y las fotos. Se refresca con cada ciclo vía este script.
nuevas = [h for h in publicas if h.get("nueva")]
elegidas, cats = [], set()
for h in nuevas + publicas:
    c = (h.get("tags") or [""])[0]
    if c in cats and len(elegidas) < 12:
        continue
    cats.add(c)
    elegidas.append(h)
    if len(elegidas) >= 18:
        break
bloque_entrada = '<ul class="etLista">\n' + "\n".join(
    '      <li><button type="button" data-entrada-ver="'
    + html.escape(h["id"], quote=True) + '"><span>'
    + html.escape(h["titulo"]) + "</span>"
    + "<small>Historia completa · gratis</small></button></li>"
    for h in elegidas) + "\n    </ul>"

# --- Insertar/actualizar bloques en index.html ------------------------
pagina = (RAIZ / "index.html").read_text(encoding="utf-8")


def reemplazar(texto, marca, bloque):
    patron = re.compile(
        rf"(<!-- {marca}-INICIO -->).*?(<!-- {marca}-FIN -->)", re.S)
    nuevo, n = patron.subn(rf"\g<1>\n{bloque}\n\g<2>", texto)
    if n != 1:
        raise SystemExit(f"Marcadores {marca} no encontrados en index.html")
    return nuevo


pagina = reemplazar(pagina, "SEO-DATOS", bloque_datos)
pagina = reemplazar(pagina, "SEO-CATALOGO", bloque_catalogo)
pagina = reemplazar(pagina, "ENTRADA-TEXTO", bloque_entrada)
(RAIZ / "index.html").write_text(pagina, encoding="utf-8")

print(f"SEO generado: {len(publicas)} historias públicas en sitemap "
      f"(de {len(historias)}; adultas fuera), robots.txt y bloques en index.html")
