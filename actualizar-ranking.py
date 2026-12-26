#!/usr/bin/env python3
"""Ranking honesto de NovelaYa: vistas y duración REALES de YouTube.

Sin servidor ni clave de API: pregunta al reproductor de YouTube
(youtubei/v1/player) por cada video del catálogo y guarda en
historias.json `vistasYT` y `duracionSeg`. Esos números son de YouTube,
no de NovelaYa, y la página lo dice así («Más vistas en YouTube»).
Nunca se inventan vistas.

Uso:  python3 actualizar-ranking.py
Pensado para correr junto a las actualizaciones diarias del catálogo.
"""
import json
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

RAIZ = Path(__file__).parent
CATALOGO = RAIZ / "historias.json"


def datos_video(yt):
    cuerpo = json.dumps({
        "videoId": yt,
        "context": {"client": {"clientName": "WEB",
                               "clientVersion": "2.20241201.00.00"}},
    }).encode()
    req = urllib.request.Request(
        "https://www.youtube.com/youtubei/v1/player?prettyPrint=false",
        data=cuerpo,
        headers={"Content-Type": "application/json",
                 "User-Agent": "Mozilla/5.0"},
    )
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            d = json.load(r)
        v = d.get("videoDetails") or {}
        return yt, int(v.get("viewCount") or 0), int(v.get("lengthSeconds") or 0)
    except Exception:
        return yt, None, None


def main():
    datos = json.loads(CATALOGO.read_text(encoding="utf-8"))
    historias = datos["historias"]
    ids = sorted({p["yt"] for h in historias for p in h.get("partes", [])
                  if p.get("yt")})
    with ThreadPoolExecutor(max_workers=12) as pool:
        resultados = {yt: (vistas, dur) for yt, vistas, dur
                      in pool.map(datos_video, ids)}
    ok = 0
    for h in historias:
        partes = h.get("partes") or []
        if not partes:
            continue
        vistas, dur = resultados.get(partes[0]["yt"], (None, None))
        if vistas:
            h["vistasYT"] = vistas
            ok += 1
        if dur:
            h["duracionSeg"] = dur
    CATALOGO.write_text(
        json.dumps(datos, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"Ranking actualizado: {ok}/{len(historias)} historias con "
          f"vistas reales de YouTube.")


if __name__ == "__main__":
    main()
