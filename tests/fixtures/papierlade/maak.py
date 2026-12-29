# Plan 0.9.10, stap A: maakt de proefbeelden van de proeflade uit papierlade.js (2 px per mm; tegels van 200 px).
#   python3 tests/fixtures/papierlade/maak.py
# Elk beeld heeft vier kleuren: linksboven rood, rechtsboven groen, linksonder blauw, rechtsonder geel, om het midden van de
# uitsnede van de tegel. Een zwart vierkantje staat in de hoek linksboven van het beeld.
import json, os
from PIL import Image, ImageDraw

HIER = os.path.dirname(os.path.abspath(__file__))
LADE = os.path.join(HIER, "Papierlade")
KLEUREN = [(200, 40, 40), (40, 150, 60), (40, 70, 190), (230, 200, 50)]
S = 2


def main():
    tekst = open(os.path.join(LADE, "papierlade.js"), encoding="utf8").read()
    for m in json.loads(tekst.split("window.PAPIERLADE = ", 1)[1])["materialen"]:
        for i, b in enumerate(m["beelden"]):
            w, h = round(b["breedte"] * S), round(b["hoogte"] * S)
            u = m["uitsnede"]
            cx, cy = ((u["x"] + u["zijde"] / 2) * S, (u["y"] + u["zijde"] / 2) * S) if i == 0 else (w / 2, h / 2)
            im = Image.new("RGB", (w, h), KLEUREN[3])
            d = ImageDraw.Draw(im)
            d.rectangle([0, 0, cx, cy], fill=KLEUREN[0])
            d.rectangle([cx, 0, w, cy], fill=KLEUREN[1])
            d.rectangle([0, cy, cx, h], fill=KLEUREN[2])
            d.rectangle([0, 0, 20, 20], fill=(0, 0, 0))
            pad = os.path.normpath(os.path.join(LADE, b["bestand"]))
            os.makedirs(os.path.dirname(pad), exist_ok=True)
            im.save(pad, quality=85)
            if i == 0:
                t = im.crop([round(v * S) for v in (u["x"], u["y"], u["x"] + u["zijde"], u["y"] + u["zijde"])]).resize((200, 200))
                t = t.rotate(-m.get("draai", 0), expand=True)  # met de klok mee
                os.makedirs(os.path.join(LADE, "tegels"), exist_ok=True)
                t.save(os.path.join(LADE, "tegels", m["id"] + ".jpg"), quality=90)


main()
