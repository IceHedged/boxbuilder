# Ronde 0.9.4 (versie 0.9.5), stap B: de schetsen in docs/0.9.5/schets (stijl van scripts/schets-094.py).
# Gebruik: python3 scripts/schets-095.py docs/0.9.5/schets && node scripts/svg-naar-png.cjs docs/0.9.5/schets docs/0.9.5/schets/png
# De getallen zijn die van de voorbeelden in 27.29 (tests/h27-095.test.ts rekent ze na).
import sys, os, math
UIT = sys.argv[1]
os.makedirs(UIT, exist_ok=True)
KARTON, RAND, PAPIER, ROOD, GRIJS, ZWART, LINNEN, BLAUW = "#cfc6b4", "#3d3a35", "#efe9dc", "#d2462b", "#8a8478", "#222", "#9fb3c8", "#5b7590"
def n(x):
    s = f"{x:.1f}".rstrip("0").rstrip(".")
    return s.replace(".", ",").replace("-", "−")
class S:
    def __init__(s, titel, w=1188, h=840):
        s.w, s.h, s.d = w, h, []
        s.d.append(f'<text x="20" y="30" font-size="17" font-weight="bold">{titel}</text>')
    def rect(s, x, y, w, h, fill=KARTON, stroke=RAND, extra=""):
        if w < 0: x, w = x + w, -w
        if h < 0: y, h = y + h, -h
        s.d.append(f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" fill="{fill}" stroke="{stroke}" stroke-width="1"{extra}/>')
    def poly(s, pts, fill=KARTON, stroke=RAND, extra=""):
        s.d.append(f'<polygon points="{" ".join(f"{a:.1f},{b:.1f}" for a,b in pts)}" fill="{fill}" stroke="{stroke}" stroke-width="1"{extra}/>')
    def pad(s, pts, kleur=ZWART, extra=""):
        s.d.append(f'<polyline points="{" ".join(f"{a:.1f},{b:.1f}" for a,b in pts)}" fill="none" stroke="{kleur}"{extra}/>')
    def lijn(s, x1, y1, x2, y2, kleur=ZWART, extra=""):
        s.d.append(f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{kleur}"{extra}/>')
    def cirkel(s, x, y, r, fill=ZWART, stroke="none", extra=""):
        s.d.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="{fill}" stroke="{stroke}"{extra}/>')
    def tekst(s, x, y, t, anker="middle", kleur=ZWART, grootte=12, extra=""):
        s.d.append(f'<text x="{x:.1f}" y="{y:.1f}" font-size="{grootte}" text-anchor="{anker}" fill="{kleur}"{extra}>{t}</text>')
    def kop(s, x, y, t, anker="middle"):
        s.tekst(x, y, t, anker, grootte=13, extra=' font-weight="bold"')
    def maat(s, x1, y1, x2, y2, t, kant="boven", kleur=ZWART):
        s.lijn(x1, y1, x2, y2, kleur, ' marker-start="url(#pijl)" marker-end="url(#pijl)"')
        if y1 == y2: s.tekst((x1 + x2) / 2, y1 - 4 if kant == "boven" else y1 + 14, t, kleur=kleur)
        else: s.tekst(x1 - 4 if kant == "links" else x1 + 4, (y1 + y2) / 2 + 4, t, "end" if kant == "links" else "start", kleur)
    def wijzer(s, x, y, dx, dy, t, kleur=ZWART):
        s.lijn(x, y, x + dx, y + dy, GRIJS); s.cirkel(x, y, 1.8, GRIJS)
        s.tekst(x + dx + (3 if dx >= 0 else -3), y + dy + 4, t, "start" if dx >= 0 else "end", kleur)
    def lint(s, pts, breed=3.5, kleur=LINNEN):
        s.pad(pts, kleur, f' stroke-width="{breed}" stroke-linecap="round" stroke-linejoin="round"')
    def voet(s, regels):
        for i, r in enumerate(regels): s.tekst(20, s.h - 31 + 17 * i - 17 * (len(regels) - 2), r, "start", GRIJS)
    def schrijf(s, naam):
        kop = f'<svg xmlns="http://www.w3.org/2000/svg" width="{s.w}" height="{s.h}" viewBox="0 0 {s.w} {s.h}" font-family="DejaVu Sans, Libron, sans-serif"><rect width="{s.w}" height="{s.h}" fill="#fff"/><defs><marker id="pijl" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9" fill="none" stroke="#222" stroke-width="1.4"/></marker><marker id="loop" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 Z" fill="#222"/></marker><pattern id="kras" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#8a8478" stroke-width="1"/></pattern><pattern id="linnen" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="#9fb3c8"/><path d="M0,2 H4 M2,0 V4" stroke="#7f95ad" stroke-width="0.6"/></pattern><pattern id="acryl" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)"><rect width="10" height="10" fill="#dfe8ef"/><line x1="0" y1="2" x2="10" y2="2" stroke="#ffffff" stroke-width="1.6"/><line x1="0" y1="5" x2="10" y2="5" stroke="#ffffff" stroke-width="0.7"/></pattern></defs>'
        open(os.path.join(UIT, naam), "w", encoding="utf8").write(kop + "".join(s.d) + "</svg>\n")

ACRYL = "url(#acryl)"
SNEDE = ROOD

def veelhoek_cirkel(cx, cy, r, n):
    return [(cx + r * math.cos(2 * math.pi * i / n), cy + r * math.sin(2 * math.pi * i / n)) for i in range(n)]
def zijden(r):
    return max(36, math.ceil(math.pi / math.asin(1.5 / r)))

# 1. De acrylspiegel in een klep: doorsnede, detail en open/dicht (SPI1–SPI3) ----------------------------------
s = S("SPI1–SPI3: KL1 (Doos met luikjes) met een acrylspiegel 35,5 × 45 × 1: doorsnede dicht, detail en open")
k = 6.0; x0, y0 = 70, 150
Lk = 75.5  # dwars op het scharnier: 85; in de doorsnede de lengte 75,5

GLEUF = "#f6f3ec"

# 1. Lade in een losse bak (LN1–LN3): de Naaidoos, vak 1, de bak met een lade rechts ----------------------------
s = S("LN1–LN3: de Naaidoos, de losse bak van vak 1 (binnen 112 × 143 × 48,5) met 2 niveaus en een lade rechts op niveau 1")
k = 2.6
# a. bovenaanzicht van de bak (x = lengte 116 karton buiten, y = breedte 147)
ax, ay = 60, 110
s.kop(ax + 58 * k, ay - 40, "bovenaanzicht van de bak (zonder het dek)")
s.rect(ax, ay, 116 * k, 147 * k)
s.rect(ax + 2 * k, ay + 2 * k, 112 * k, 143 * k, "#fff")
for yy in (ay + 2 * k, ay + (145 - 2.4) * k):  # steunen tegen de korte wanden B (LC2: langs de schuifrichting)
    s.rect(ax + 2.2 * k, yy, 111.6 * k, 2.4 * k, PAPIER)
s.rect(ax + 2.2 * k + 0, ay + (2 + 2.4 + 0.9) * k, 112 * k, 136 * k, "#e8e0cf", RAND, ' stroke-dasharray="5 3"')
s.tekst(ax + 58 * k, ay + 75 * k, "lade 136 × 19,5 × 112", kleur=RAND)
for yy in (ay - 1, ay + 147 * k + 1):  # de lussen in het midden van de korte wanden B
    s.lint([(ax + 50 * k, yy), (ax + 66 * k, yy)], 4.0)
s.wijzer(ax + 58 * k, ay + 147 * k, 40, 8, "lus (MR20) in de korte wand B: daar geen lade (`ladeGreepwand`)")
s.lijn(ax + 116 * k + 6, ay + 73 * k, ax + 116 * k + 50, ay + 73 * k, ZWART, ' marker-end="url(#loop)"')
s.tekst(ax + 116 * k + 54, ay + 73 * k + 4, "112", "start")
s.maat(ax, ay - 12, ax + 116 * k, ay - 12, "116 (MB1)")
s.maat(ax - 14, ay, ax - 14, ay + 147 * k, "147", "links")
s.wijzer(ax + 116 * k, ay + 120 * k, 40, 0, "wand C: de opening (LN1)")
s.wijzer(ax + 30 * k, ay + 145 * k, 0, 75, "steun tegen B (2,4): het ladevak 142,6 − 2 × 2,4 = 137,8")
# b. doorsnede langs de schuifrichting (x), in de doos
bx, by, kb = 560, 150, 3.2
s.kop(bx + 60 * kb, by - 50, "doorsnede langs de lade (de wand C rechts)")
H = 50.5
s.rect(bx, by, 2 * kb, H * kb); s.rect(bx + 114 * kb, by + (H - 23.5) * kb, 2 * kb, 0, KARTON)
s.rect(bx + 114 * kb, by, 2 * kb, 27 * kb)  # strook boven van C
s.rect(bx, by + H * kb, 116 * kb, 2 * kb)  # bodem van de bak (getekend onder de wanden)
yv = by + H * kb  # beklede vloer ~ hier
s.rect(bx + 2.2 * kb, yv - 23.6 * kb, 111.6 * kb, 2.4 * kb, PAPIER)  # tussenbodem 21,2 … 23,6
s.rect(bx + 2.4 * kb, yv - 23.4 * kb, 111.2 * kb, 2 * kb)
lade_y = yv - (0.85 + 19.5) * kb
s.rect(bx + 2.4 * kb, lade_y, 112 * kb, 19.5 * kb, "#e8e0cf")
s.rect(bx + 2.4 * kb, lade_y, 2 * kb, 19.5 * kb); s.rect(bx + 112.4 * kb, lade_y, 2 * kb, 19.5 * kb)
s.maat(bx + 132 * kb, yv, bx + 132 * kb, yv - 21.2 * kb, "21,2", "rechts")
s.maat(bx + 140 * kb, yv - 23.5 * kb, bx + 140 * kb, by, "strook 27", "rechts")
s.maat(bx + 148 * kb, yv, bx + 148 * kb, yv - 23.5 * kb, "opening 23,5", "rechts")
s.maat(bx + 2.4 * kb, yv + 14, bx + 114.4 * kb, yv + 14, "lade 112 diep (D 114)", "onder")
s.wijzer(bx + 20 * kb, yv - 22.4 * kb, 20, 110, "tussenbodem: bovenkant 23,6; 24,7 onder de rand (≥ 15, LN3)")
s.wijzer(bx + 20 * kb, yv - 40 * kb, 0, -20, "niveau 2: 24,2 hoog, vrij")
# c. de volgorde (LN2): drie kleine beelden
cx0, cy0, kc = 470, 560, 1.0
titels = ["1  de bak in de doos", "2  de bak omhoog: 99,8 − 47,7 + 12 = 64,1", "3  de lade 112 naar rechts"]
for i, tt in enumerate(titels):
    x = cx0 + i * 230
    s.tekst(x + 60, cy0 - 12, tt, grootte=11)
    s.rect(x, cy0 + 70, 4, 99.8 * kc, "url(#kras)", GRIJS); s.rect(x + 124 * kc, cy0 + 70, 4, 99.8 * kc, "url(#kras)", GRIJS)
    s.lijn(x, cy0 + 70 + 99.8 * kc, x + 124 * kc + 4, cy0 + 70 + 99.8 * kc, GRIJS)
    til = 64.1 * kc if i > 0 else 0
    by0 = cy0 + 70 + (99.8 - 47.7 - 50.5) * kc - til
    s.rect(x + 6, by0, 116 * kc, 50.5 * kc, "none", RAND)
    open_ = 112 * kc if i == 2 else 0
    s.rect(x + 6 + 2 * kc + open_, by0 + (50.5 - 22) * kc, 112 * kc, 19.5 * kc, "#e8e0cf"); s.lijn(x + 6, by0 + (50.5 - 23.6) * kc, x + 6 + 116 * kc, by0 + (50.5 - 23.6) * kc, RAND)
    if i == 1: s.lijn(x + 70, by0 + 50.5 * kc + til - 4, x + 70, by0 + 50.5 * kc + 6, ZWART, ' marker-end="url(#loop)"')
s.voet(["LN1: een lade in een cel van een losse bak (geen schuifbak, geen bak in een bak, niet bij een losse wand); de opening in de wand van de bak, de doos krijgt geen opening.",
        "LN2: eerst de bak omhoog (12 boven de rand, zoals Uit elkaar), dan de lade (volgorde 2; INV5 rekent beide). LN3: lussen of duim; het dek ≥ 15 onder de rand; geen knop.",
        "Met één niveau in de bak (dichte bovenkant, 0,7 onder de rand) raakt het dek de lussen: geweigerd (`ladeBakDek`)."])
s.schrijf("lade-in-bak.svg")

# 2. Ruimte in een lade (LR1–LR3): de lade van de Sieradendoos --------------------------------------------------
s = S("LR1–LR3: de lade van de Sieradendoos (253 × 37,5 × 160) met een eigen ruimte: netto 248,6 × 155,6, Hr = 35,3")
k = 2.0
ax, ay = 60, 110
s.kop(ax + 126 * k, ay - 44, "(a) twee vakken met een bakje, bovenaanzicht")
s.rect(ax, ay, 253 * k, 160 * k)
s.rect(ax + 2 * k, ay + 2 * k, 249 * k, 156 * k, "#fff")
mid = ax + (2.2 + 123.1) * k
s.rect(mid, ay + 2.2 * k, 2.4 * k, 155.6 * k, PAPIER)
for x0 in (ax + 2.2 * k, mid + 2.4 * k):
    s.rect(x0 + 1.1 * k, ay + 2.2 * k + 1.1 * k, 120.9 * k, 153.4 * k, "#e8e0cf")
    s.rect(x0 + 3.3 * k, ay + 5.5 * k, 116.5 * k, 149 * k, "#fff", GRIJS)
    s.tekst(x0 + 61.5 * k, ay + 80 * k, "bakje 116,5 × 149 × 32", kleur=RAND)
    s.poly([(x0 + 51.5 * k, ay + 3.3 * k), (x0 + 71.5 * k, ay + 3.3 * k), (x0 + 61.5 * k, ay + 13 * k)], GLEUF, GRIJS)
s.wijzer(mid + 1.2 * k, ay + 150 * k, 20, 40, "schot LS1 155,5 × 34 (LD4)")
s.wijzer(ax + 64 * k, ay + 8 * k, 40, -24, "duimuitsparing (standaard; geen lussen: het dek boven de lade)")
s.maat(ax + 2.2 * k, ay + 160 * k + 18, mid, ay + 160 * k + 18, "123,1", "onder")
s.maat(ax, ay + 160 * k + 44, ax + 253 * k, ay + 160 * k + 44, "lade 253 (LV1)", "onder")
s.tekst(ax + 126 * k, ay + 160 * k + 80, "speling 1,1 rondom (MS1); paden 0.0.0/0.0.0 en 0.0.0/0.1.0 (LR3)", kleur=GRIJS)
# (b) twee niveaus: doorsnede
bx, by, kb = 680, 130, 4.2
s.kop(bx + 60, by - 24, "(b) twee niveaus, doorsnede")
def lade_doorsnede(x, y, H, steun, vloer, tekst, ok):
    s.rect(x, y, 2 * kb, H * kb); s.rect(x + 40 * kb, y, 2 * kb, H * kb); s.rect(x, y + H * kb, 42 * kb, 2 * kb)
    vy = y + (H - 0.2) * kb
    s.rect(x + 2.2 * kb, vy - vloer * kb, 2.4 * kb, (steun) * kb, PAPIER)
    s.rect(x + 37.4 * kb, vy - vloer * kb, 2.4 * kb, (steun) * kb, PAPIER)
    s.lijn(x + 2 * kb, vy - vloer * kb, x + 40 * kb, vy - vloer * kb, ROOD if not ok else BLAUW, ' stroke-dasharray="4 3"')
    s.maat(x + 46 * kb, vy, x + 46 * kb, vy - vloer * kb, n(vloer), "rechts", ROOD if not ok else ZWART)
    s.tekst(x + 21 * kb, y + H * kb + 26, tekst, kleur=ROOD if not ok else ZWART, grootte=11)
lade_doorsnede(bx, by, 37.5, 16.5, 16.7, "H 37,5: niveau 1 16,7 < 18,2 → `ladeInhoud`", False)
lade_doorsnede(bx, by + 260, 45.5, 20.5, 20.7, "niveau van de doos op 50: H 45,5; bakje 242 × 149 × 19", True)
s.voet(["LR1: een ruimte in een lade: vakken, niveaus (ten hoogste 2), schotten en bakjes (geen schuifbak, geen lussen); netto = lade binnen − 2p, Hr = H − t − p.",
        "LR2: één melding `ladeInhoud` met de remedie \"Maak de lade hoger: maak het niveau van de lade in de doos hoger\". Eén bakje vanaf H 20,5; twee niveaus vanaf H 40,5.",
        "LR3: de lade blijft een segment; een ruimte en een vakindeling van LC5 samen: geweigerd (`ladeVakindeling`)."])
s.schrijf("ruimte-in-lade.svg")

# 3. Frontplaat (FP1–FP3) ----------------------------------------------------------------------------------------
s = S("FP1–FP3: de frontplaat ligt óp de wand: de opening + 2 × 3; de lade houdt haar diepte")
k = 3.6
ax, ay = 60, 110
s.kop(ax + 102 * k, ay - 14, "de Lege basisdoos, wand B 204 × 72, lades voor in vak 2 en 3 (vooraanzicht)")
s.rect(ax, ay, 204 * k, 72 * k)
yb = ay + 72 * k
for (x0, x1) in ((71.5, 130.5), (141, 196)):
    s.rect(ax + x0 * k, yb - 29.5 * k, (x1 - x0) * k, 29.5 * k, "#fff", RAND, ' stroke-dasharray="4 3"')
for (x0, x1, naam) in ((68.5, 133.5, "LF1 65 × 32"), (138, 199, "LF2 61 × 32")):
    s.rect(ax + x0 * k, yb - 32.5 * k, (x1 - x0) * k, 32 * k, "#d9d1bf", RAND, ' fill-opacity="0.85"')
    s.tekst(ax + (x0 + x1) / 2 * k, yb - 14 * k, naam)
    s.cirkel(ax + (x0 + x1) / 2 * k, yb - 24 * k, 4, LINNEN, RAND)
s.maat(ax + 133.5 * k, yb + 16, ax + 138 * k, yb + 16, "4,5", "onder")
s.maat(ax + 199 * k, yb + 16, ax + 204 * k, yb + 16, "5", "onder")
s.wijzer(ax + 199 * k, yb - 0.25 * k, 40, 30, "0,5 boven de onderkant (FP2)")
s.wijzer(ax + 100 * k, yb - 31 * k, 0, -70, "gestreept: de opening 59 × 29,5; de frontplaat rondom 3 erover")
s.wijzer(ax + 101 * k, yb - 24 * k, -60, -95, "lusje door een gleuf in plaat en front (LT4)")
# doorsnede (zijaanzicht): de wand met de opening, de lade erachter, de frontplaat ervoor
bx, by, kb = 345, 470, 2.6
vloer = by + 72 * kb
s.kop(bx + 60 * kb, by - 20, "doorsnede: de lade dicht (zijaanzicht)")
s.rect(bx, by, 2 * kb, (72 - 29.5) * kb)  # de wand boven de opening
s.rect(bx, vloer, 140 * kb, 2 * kb)  # de bodem van de doos (schematisch)
s.rect(bx - 3.4 * kb, vloer - 32.5 * kb, 3.4 * kb, 32 * kb, "#d9d1bf")  # frontplaat 0,5 … 32,5
s.rect(bx, vloer - (2.2 + 0.85 + 25.5) * kb, 130 * kb, 25.5 * kb, "#e8e0cf")  # lade 130 diep
s.rect(bx, vloer - (2.2 + 0.85 + 25.5) * kb, 2 * kb, 25.5 * kb)
s.maat(bx - 3.4 * kb, vloer - 36 * kb, bx, vloer - 36 * kb, "3,4")
s.maat(bx, vloer - 48 * kb, bx + 130 * kb, vloer - 48 * kb, "lade 130 diep, zoals zonder frontplaat (tf = 0)")
s.wijzer(bx - 1.7 * kb, vloer - 0.2 * kb, -20, 10, "0,5 boven de onderkant")
s.wijzer(bx - 1.7 * kb, vloer - 28 * kb, -20, -60, "frontplaat 3 + 2p, rondom 3 over de opening")
# BK2-vel
vx, vy, kv = 760, 520, 2.4
s.kop(vx + 44 * kv, vy - 14, "FP3: vel 89 × 56, omslag 12, k = 18 (BK2)")
B, Hh, kk2 = 89, 56, 18
s.poly([(vx + kk2 * kv, vy), (vx + (B - kk2) * kv, vy), (vx + B * kv, vy + kk2 * kv), (vx + B * kv, vy + (Hh - kk2) * kv), (vx + (B - kk2) * kv, vy + Hh * kv), (vx + kk2 * kv, vy + Hh * kv), (vx, vy + (Hh - kk2) * kv), (vx, vy + kk2 * kv)], PAPIER)
s.rect(vx + 12 * kv, vy + 12 * kv, 65 * kv, 32 * kv, KARTON)
s.tekst(vx + 44.5 * kv, vy + 30 * kv, "LF1 65 × 32 × 3")
s.voet(["FP1: standaard 3 dik (een eigen dikte); de frontplaat kost geen diepte; greep lusje of knop; een halve maan met een frontplaat: geweigerd (voorstel, V449).",
        "FP2: binnen de wand en 0,5 boven de onderkant; ten minste 2 tot een andere frontplaat of opening. De Sieradendoos: 264 × 44 (de hele wand).",
        "FP3: \"Controleer de maat van de frontplaat tegen de opening: rondom 3 over de opening.\" Daarna lijmen op het front, met de lade dicht."])
s.schrijf("frontplaat.svg")

# 4. Lades boven elkaar (LK1–LK3) en de Ladekast (O5) -----------------------------------------------------------
s = S("LK1–LK3: één vak, 3 lades voor (binnen 160 × 123 × 132): ladeplanken zonder drager, één opening, geen wandstrook")
k = 2.6
ax, ay = 60, 120
s.kop(ax + 82 * k, ay - 14, "vooraanzicht (de wand voor is helemaal opening)")
s.rect(ax, ay, 2 * k, 134 * k); s.rect(ax + 162 * k, ay, 2 * k, 134 * k)
bodem = ay + 134 * k
vl = [0, 43.9, 87.8]
vakken = [41.5, 41.5, 41.8]
for i, (v, h) in enumerate(zip(vl, vakken)):
    yv = bodem - (2.2 + v) * k
    ly = yv - (h + (h - 40.4)) / 2 * k - 40.4 * k / 2 - 0.0
    s.rect(ax + 2.8 * k, yv - (h / 2 + 20.2) * k, 158.4 * k, 40.4 * k, "#e8e0cf")
    s.tekst(ax + 82 * k, yv - h / 2 * k + 4, f"lade {i + 1}: 158 × 40 × 123 (ladevak {n(h)})")
    s.lint([(ax + 76 * k, yv - (h / 2 + 12) * k), (ax + 88 * k, yv - (h / 2 + 12) * k)], 3.0)
    plank_y = yv - (h + 2.4) * k
    s.rect(ax + 2 * k, plank_y, 160 * k, 2.4 * k, PAPIER)
    s.tekst(ax + 164 * k + 8, plank_y + 2 * k, "bovenplaat LG" if i == 2 else "ladeplank LG", "start", grootte=11)
s.rect(ax, bodem, 164 * k, 2 * k)
s.maat(ax - 14, bodem, ax - 14, ay, "134", "links")
s.maat(ax, bodem + 20, ax + 164 * k, bodem + 20, "164", "onder")
# doorsnede met de mal
bx, by, kb = 640, 120, 2.6
s.kop(bx + 64 * kb, by - 14, "doorsnede: de ladeplank 159,5 × 124,5 op de mal 157,5 × 41,5")
s.rect(bx, by, 2 * kb, 134 * kb)  # achterwand B
s.rect(bx, by + 134 * kb, 127 * kb, 2 * kb)
for i, v in enumerate([43.9, 87.8]):
    yy = by + (134 - 2.2 - v) * kb
    s.rect(bx + 2.2 * kb, yy, 124.8 * kb, 2.4 * kb, PAPIER)
s.rect(bx + 2.2 * kb, by + (134 - 2.2 - 129.6) * kb - 2.4 * kb, 124.8 * kb, 2.4 * kb, PAPIER)
s.rect(bx + 20 * kb, by + (134 - 2.2 - 41.5) * kb, 80 * kb, 41.5 * kb, "none", BLAUW, ' stroke-dasharray="5 3"')
s.tekst(bx + 60 * kb, by + (134 - 2.2 - 20) * kb, "mal 41,5 (GV3)", kleur=BLAUW)
s.maat(bx + 2.2 * kb, by + 142 * kb, bx + 127 * kb, by + 142 * kb, "124,5 + p: tot de buitenkant van de wand", "onder")
s.wijzer(bx + 126 * kb, by + 44 * kb, 30, -30, "voorrand bekleed, in het zicht")
s.voet(["LK1: 2 of 3 lades boven elkaar aan dezelfde kant, volle opening; een ladeplank (LG) zonder drager, gelijmd tussen de beklede wanden op een mal; boven een bovenplaat gelijk met de rand.",
        "LK2 (V453): de lades zijn gelijk aan de Ladekast (LB 154 × 119, LV 158 × 40, LZ 119 × 40; 164 × 127 × 134); de platen niet (P 160 × 125 tegen LG 159,5 × 124,5).",
        "LK3: `// BL1` wordt `// LK1–LK3 (bouwplan 0.9, 6.4; was BL1)` in stap C; de rij van BL1 blijft (MT49)."])
s.schrijf("lades-boven-elkaar.svg")
print("4 schetsen in", UIT)
