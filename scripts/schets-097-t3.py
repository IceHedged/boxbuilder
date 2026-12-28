# Ronde 0.9.6 (versie 0.9.7), stap C1, mechanisme T3: de schetsen voor STOP 2 (nieuwe regels in de legenda en het teken
# voor kantelen; W17). Gebruik: python3 scripts/schets-097-t3.py docs/0.9.7/schets
#   && SCHAAL=1 node scripts/svg-naar-png.cjs docs/0.9.7/schets docs/0.9.7/schets
# 1200 breed, geen letter kleiner dan 22 (zoals scripts/schets-097.py). Schetsen, niet op schaal; niet uit de tekencode.
import sys, os, textwrap
UIT = sys.argv[1]
os.makedirs(UIT, exist_ok=True)
B, M = 1200, 30
ROOD, GRIJS, ZWART, PAPIER, KARTON, BLAUW, BRUIN = "#d2462b", "#6f6a60", "#222", "#cfe0ee", "#cfc6b4", "#1f4e8c", "#8a4b12"
esc = lambda t: t.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
class S:
    def __init__(s, titel):
        s.d, s.y = [], 46
        s.alinea(M, titel, B - 2 * M, 28, vet=True); s.y += 6
    def tekst(s, x, y, t, g=22, kleur=ZWART, vet=False, anker="start"):
        s.d.append(f'<text x="{x}" y="{y:.1f}" font-size="{g}" fill="{kleur}" text-anchor="{anker}"{" font-weight=\"bold\"" if vet else ""}>{esc(t)}</text>')
    def alinea(s, x, t, breedte, g=22, kleur=ZWART, vet=False):
        for r in textwrap.wrap(t, int(breedte / (g * (0.63 if vet else 0.57)))):
            s.tekst(x, s.y, r, g, kleur, vet); s.y += g * 1.32
    def p(s, d, stroke=ZWART, dik=2, fill="none", extra=""):
        s.d.append(f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{dik}" stroke-linejoin="round" stroke-linecap="round"{extra}/>')
    def schrijf(s, naam):
        h = max(860, int(s.y + 20))
        open(os.path.join(UIT, naam), "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" width="{B}" height="{h}" viewBox="0 0 {B} {h}" font-family="DejaVu Sans, Libron, sans-serif"><rect width="{B}" height="{h}" fill="#fff"/>{"".join(s.d)}</svg>\n')

# 1. De nieuwe regels ---------------------------------------------------------------------------------------------------
s = S("Legenda: nieuwe regels (voorstel; een regel staat er alleen als de handleiding het teken gebruikt)")
def zigzag(x, y): s.p(f"M{x} {y-26} H{x+58} l8 9 l-14 9 l14 9 l-14 9 l6 8 H{x} Z", GRIJS, 1.5, PAPIER)
def geennr(x, y): s.p(f"M{x} {y} H{x+66}", ROOD, 5); s.p(f"M{x+88} {y} l-24 -11 v22 Z", ROOD, 1, ROOD)
def schaal(x, y): s.d.append(f'<rect x="{x}" y="{y-24}" width="136" height="44" fill="#fff" stroke="{GRIJS}"/>'); s.tekst(x + 68, y + 7, "Schaal 1:5", 22, anker="middle")
def kraft(x, y): s.p(f"M{x} {y-24} h110 v46 h-110 Z", ZWART, 1.5, "#b98a55")
def dun(x, y): s.p(f"M{x} {y} H{x+110}", ROOD, 2)
def streep(x, y): s.p(f"M{x} {y} H{x+110}", ROOD, 4, extra=' stroke-dasharray="14 10"')
def grijs(x, y): s.p(f"M{x} {y-26} h110 v52 h-110 Z", GRIJS, 1.5, PAPIER); s.tekst(x + 55, y + 8, "op B", 22, GRIJS, anker="middle")
def inkeping(x, y): s.p(f"M{x} {y-26} h110 v52 h-110 Z", ZWART, 1.5, KARTON); s.p(f"M{x+35} {y-14} h40 v28 h-40 Z", ZWART, 1.5, "#6d675c")
def kader(x, y): s.p(f"M{x} {y-26} h110 v52 h-110 Z", BRUIN, 3); s.p(f"M{x+20} {y+14} v-20 l18 -12 h50", BLAUW, 4)
def breekt(x, y): s.p(f"M{x} {y} H{x+48} M{x+64} {y} H{x+110}", BLAUW, 4); s.p(f"M{x+42} {y+14} l12 -28 M{x+56} {y+14} l12 -28", ZWART, 2)
def maatl(x, y): s.p(f"M{x} {y+8} H{x+110} M{x} {y} v16 M{x+110} {y} v16", BLAUW, 1.5); s.tekst(x + 55, y, "50,5", 22, BLAUW, anker="middle")
rijen = [
 ("In de handleiding (pagina \"Zo lees je de tekeningen\")", None, None, None),
 ("a", zigzag, "Zigzaglijn: het vel loopt door; hier is het korter getekend.", "Zigzag line: the sheet goes on; it is drawn shorter here."),
 ("b", geennr, "Een pijl zonder nummer: de volgorde is vrij.", "An arrow without a number: any order is fine."),
 ("c", schaal, "\"Schaal\" in een beeld: dit beeld heeft een eigen schaal. De andere beelden hebben de schaal onder aan de pagina.", "\"Scale\" in a picture: this picture has its own scale. The others have the scale at the bottom of the page."),
 ("d", kraft, "Kraftpapier: bruin", "Kraft paper: brown"),
 ("e", dun, "Dunne lijn in kleur: een dun deel, van opzij gezien.", "Thin line in colour: a thin part, seen from the side."),
 ("f", streep, "Streepjes in kleur: hier snijden of hier plaatsen. De zin onder het beeld zegt welke van de twee.", "Dashes in colour: cut here or place here. The sentence under the picture says which."),
 ("g", grijs, "Grijs woord op het papier: waar dat stuk komt. \"op B\": op wand B; \"omslag\": om de rand.", "Grey word on the paper: where that piece goes. \"on B\": on wall B; \"turn-in\": around the edge."),
 ("h", inkeping, "Donker vlak in het karton: een inkeping; niet door en door.", "Dark area in the board: a recess; not all the way through."),
 ("Boven het snijvel (alleen op een vel waar het teken staat)", None, None, None),
 ("i", kader, "bruin kader: detail van een hoek, groter", "brown frame: detail of a corner, enlarged"),
 ("j", breekt, "twee schuine streepjes: lijn ingekort", "two slanted strokes: line shortened"),
 ("k", maatl, "dunne blauwe lijn: maat, niet snijden", "thin blue line: size, do not cut"),
]
for nr, f, nl, en in rijen:
    if f is None:
        s.y += 14; s.alinea(M, nr, B - 2 * M, 24, BLAUW, True); s.y += 8; continue
    y0 = s.y; s.tekst(M, y0 + 14, nr, 24, ZWART, True); s.y = y0 + 8
    s.alinea(230, nl, B - 260); s.alinea(230, en, B - 260, kleur=GRIJS)
    f(76, y0 + 24); s.y = max(s.y, y0 + 62) + 8
s.y += 14
s.alinea(M, "f vervangt het begin van een regel die er al staat (\"Streepjes: richtlijn (hoek naar hoek) of snijlijn\"). De andere zijn nieuw.", B - 2 * M, 22, GRIJS)
s.alinea(M, "Vraag: a) alle regels (voorstel), b) alleen de regels die je noemt, of c) geen?", B - 2 * M, 24, ZWART, True)
s.schrijf("legenda-regels.svg")

# 2. Het teken voor kantelen (90 graden) --------------------------------------------------------------------------------
s = S("O-096-79 Het deel kantelen: de pijl van 90° zegt niet om welke rand en naar welke kant")
y = s.y
def kast(x, y, b, h, dun=False):
    # een kast in schuine projectie
    dx, dy, st = 60, -40, GRIJS if dun else ZWART
    ex, fl = (' stroke-dasharray="7 6"', "none") if dun else ("", KARTON)
    s.p(f"M{x} {y} h{b} v{-h} h{-b} Z", st, 2, fl, ex); s.p(f"M{x} {y-h} l{dx} {dy} h{b} l{-dx} {-dy} Z", st, 2, fl, ex)
    s.p(f"M{x+b} {y} l{dx} {dy} v{-h} l{-dx} {-dy} Z", st, 2, fl, ex)
for x, kop, kl in ((M, "NU", GRIJS), (615, "STRAKS (voorstel)", "#3f6a94")):
    s.p(f"M{x} {y} h555 v470 h-555 Z", kl, 2, "#f4f1ea" if kop == "NU" else "#eef4f9"); s.p(f"M{x} {y} h555 v44 h-555 Z", kl, 1, kl)
    s.tekst(x + 277, y + 31, kop, 24, "#fff", True, "middle")
def pijl(x, y): s.p(f"M{x} {y} C{x+20} {y-120} {x+150} {y-130} {x+190} {y-40}", ROOD, 5); s.p(f"M{x+197} {y-20} l-20 -18 l24 -8 Z", ROOD, 1, ROOD)
kast(130, y + 330, 170, 120); pijl(150, y + 190); s.tekst(255, y + 78, "90°", 26, ROOD, True, "middle")
s.tekst(50, y + 410, "Welke rand blijft staan? Welke kant op?")
# de kast kantelt naar rechts om haar rand rechts onder: 170 x 120 wordt 120 x 170
kast(715, y + 330, 170, 120); kast(885, y + 330, 120, 170, True); pijl(735, y + 190); s.tekst(840, y + 78, "90°", 26, ROOD, True, "middle")
s.p(f"M885 {y+330} l60 -40", ROOD, 7); s.p(f"M885 {y+365} V{y+342}", GRIJS, 2)
s.tekst(885, y + 388, "deze rand blijft op de tafel", 22, ZWART, False, "middle")
s.tekst(885, y + 424, "gestreept: zo staat het erna", 22, GRIJS, False, "middle")
s.y = y + 510
s.alinea(M, "Nieuw teken: de rand waarom het deel kantelt, dik in de actiekleur, en de stand erna in grijze streepjes. In de legenda (alleen als het voorkomt):", B - 2 * M)
s.alinea(M, "nl: \"Kantelen: om de dikke rand; gestreept: zo staat het erna.\"", B - 2 * M, 22, ZWART, True)
s.alinea(M, "en: \"Tip over: around the thick edge; dashed: how it stands after.\"", B - 2 * M, 22, ZWART, True)
s.y += 6
s.alinea(M, "Alleen de beelden met de pijl van 90°. Geen maat, geen vel en geen stuklijst verandert.", B - 2 * M, 22, GRIJS)
s.y += 6
s.alinea(M, "Vraag: a) de dikke rand en de stand erna (voorstel), b) alleen de dikke rand, of c) geen teken, wel een zin die de rand noemt?", B - 2 * M, 24, ZWART, True)
s.schrijf("kantelpijl.svg")
