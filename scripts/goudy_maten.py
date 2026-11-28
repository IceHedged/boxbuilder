"""Plan 0.7.1, W0/WP3: tekenbreedtes van Sorts Mill Goudy (regular en italic) in 1/1000 em, voor het passend maken
van de teksten op de wikkel zonder DOM. Eén keer gedraaid; schrijft src/gedeeld/fonts/goudy-maten.json."""
import json, os
from fontTools.ttLib import TTFont

HIER = os.path.dirname(os.path.abspath(__file__))
MAP = os.path.join(HIER, "..", "src", "gedeeld", "fonts")
uit = {}
for naam, bestand in [("regulier", "SortsMillGoudy-Regular.ttf"), ("cursief", "SortsMillGoudy-Italic.ttf")]:
    f = TTFont(os.path.join(MAP, bestand))
    em = f["head"].unitsPerEm
    cmap = f.getBestCmap()
    hmtx = f["hmtx"]
    breedtes = {str(k): round(hmtx[g][0] * 1000 / em, 2) for k, g in sorted(cmap.items())}
    h = f["hhea"]
    uit[naam] = {"ascent": round(h.ascent * 1000 / em, 2), "descent": round(-h.descent * 1000 / em, 2), "standaard": round(hmtx[".notdef"][0] * 1000 / em, 2), "breedtes": breedtes}
with open(os.path.join(MAP, "goudy-maten.json"), "w", encoding="utf-8", newline="\n") as fh:
    json.dump(uit, fh, separators=(",", ":"))
print("ok", {k: len(v["breedtes"]) for k, v in uit.items()})
