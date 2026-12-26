#!/usr/bin/env python3
"""Genera portadas-reel/<id>.jpg (420x910) y portadas-mini/<id>.jpg
(200x433): recorte VERTICAL a pantalla completa (9:19.5, como un reel
de Facebook) de la portada horizontal, centrado en las caras (campo
foco). Se corta por el 86% de la altura para dejar fuera la franja
inferior donde suele ir el texto gigante.

IMPORTANTE (2026-12-26, Felix autorizó aligerar): las portadas fuente
HD YA NO se publican en el repo (ocupaban el 63% del sitio). La fuente
se descarga a una carpeta FUERA del sitio publicado y solo se
commitean mini + reel, que son las que se ven en el teléfono con la
misma calidad visible.

Uso:
  NOVELAYA_FUENTE=/ruta/a/fuentes python3 generar-portadas-reel.py [id ...]
  python3 generar-portadas-reel.py --fuente /ruta/a/fuentes [id ...]

La carpeta fuente contiene <id>.jpg horizontales (p. ej. la miniatura
HD de YouTube). Sin ids procesa todo el catálogo; las historias sin
fuente pero con mini+reel ya generados se saltan sin error."""
import json, os, sys
from PIL import Image, ImageFilter

base = os.path.dirname(os.path.abspath(__file__))
args = sys.argv[1:]
fuente = os.environ.get('NOVELAYA_FUENTE', os.path.expanduser('~/workspace/historias-fuentes'))
if '--fuente' in args:
    i = args.index('--fuente')
    fuente = args[i + 1]
    del args[i:i + 2]
solo = set(args)

data = json.load(open(os.path.join(base, 'historias.json')))
os.makedirs(os.path.join(base, 'portadas-reel'), exist_ok=True)
os.makedirs(os.path.join(base, 'portadas-mini'), exist_ok=True)
hechas = saltadas = 0
for h in data['historias']:
    if solo and h['id'] not in solo:
        continue
    src = os.path.join(fuente, h['id'] + '.jpg')
    if not os.path.exists(src):
        # Sin fuente: si ya tiene mini+reel publicados no pasa nada.
        if os.path.exists(os.path.join(base, 'portadas-reel', h['id'] + '.jpg')):
            saltadas += 1
        else:
            print('sin fuente ni portada', h['id'])
        continue
    im = Image.open(src).convert('RGB')
    w, hh = im.size
    ch = int(hh * 0.86)               # fuera la franja del texto gigante
    cw = int(ch * 9 / 19.5)           # vertical de pantalla de teléfono
    foco = h.get('foco', 50)
    cx = foco / 100 * (w - 340) + 170  # centro estimado de las caras
    x = max(0, min(w - cw, int(cx - cw / 2)))
    crop = im.crop((x, 0, x + cw, ch)).resize((420, 910), Image.LANCZOS)
    crop = crop.filter(ImageFilter.UnsharpMask(radius=2, percent=65, threshold=2))
    crop.save(os.path.join(base, 'portadas-reel', h['id'] + '.jpg'), quality=68, optimize=True, progressive=True)
    crop.resize((200, 433), Image.LANCZOS).save(os.path.join(base, 'portadas-mini', h['id'] + '.jpg'), quality=68, optimize=True, progressive=True)
    hechas += 1
print('portadas-reel 420x910 y portadas-mini 200x433 generadas:', hechas, '| ya hechas sin fuente:', saltadas)
