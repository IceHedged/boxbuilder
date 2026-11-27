"""Plan 0.7, S3: breedtes van de Libron-letters zoals ReportLab ze meet (stringWidth = 0,001 × pt × som).

Eén keer gedraaid; schrijft src/gedeeld/lettertype/libron-maten.json. Zo meten de tekenaars van Bound
(zonder DOM) precies zoals StabApp, en vallen afbrekingen en plaatsingen gelijk uit.
"""
import json, os, sys
from reportlab.pdfbase.ttfonts import TTFontFile

HIER = os.path.dirname(os.path.abspath(__file__))
MAP = os.path.join(HIER, "..", "src", "gedeeld", "lettertype")
uit = {}
for naam, bestand in [("Libron", "Libron-Regular.ttf"), ("Libron-Bold", "Libron-Bold.ttf"),
                      ("Libron-Italic", "Libron-Italic.ttf"), ("Libron-BoldItalic", "Libron-BoldItalic.ttf")]:
    f = TTFontFile(os.path.join(MAP, bestand))
    uit[naam] = {"standaard": f.defaultWidth, "breedtes": {str(k): v for k, v in sorted(f.charWidths.items())}}
with open(os.path.join(MAP, "libron-maten.json"), "w", encoding="utf-8", newline="\n") as fh:
    json.dump(uit, fh, separators=(",", ":"))
print("ok", {k: len(v["breedtes"]) for k, v in uit.items()})
