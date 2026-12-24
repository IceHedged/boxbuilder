# Ronde 0.9.5 (versie 0.9.6), stap B: de schetsen in docs/0.9.6/schets (stijl van scripts/schets-095.py).
# Gebruik: python3 scripts/schets-096.py docs/0.9.6/schets && node scripts/svg-naar-png.cjs docs/0.9.6/schets docs/0.9.6/schets/png
# De getallen zijn die van de voorbeelden in 27.31 (tests/h27-096.test.ts rekent ze na).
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
VULLING = "#e9d7c0"
def draai(pts, cx, cy, graden):
    a = math.radians(graden); ca, sa = math.cos(a), math.sin(a)
    return [(cx + (x - cx) * ca - (y - cy) * sa, cy + (x - cx) * sa + (y - cy) * ca) for x, y in pts]
def rh(x, y, w, h):
    return [(x, y), (x + w, y), (x + w, y + h), (x, y + h)]
def boog(s, cx, cy, r, a0, a1, kleur=ROOD, pijl=True):
    pts = [(cx + r * math.cos(math.radians(a)), cy - r * math.sin(math.radians(a))) for a in [a0 + (a1 - a0) * i / 40 for i in range(41)]]
    s.pad(pts, kleur, ' stroke-width="1.4" stroke-dasharray="5 3"' + (' marker-end="url(#loop)"' if pijl else ""))

# 1. Toren (TO1–TO3): BT-e (Ab = Db = 124, n = 2, deksel, hb = 62) ------------------------------------------------
s = S("TO1–TO3: toren 124 × 124, 2 bakken van 62, met deksel: klep op de bovenste bak, lade onderin (dicht en open)")
k = 2.0
def toren_zij(x0, yb, open_):
    # doorsnede van voor naar achter: links = voor, rechts = achter (de scharnierhoek)
    Sx, H, hb, t = 129, 125, 62, 2
    s.rect(x0, yb - H * k, t * k, H * k); s.rect(x0 + (Sx - t) * k, yb - H * k, t * k, H * k)
    for i, y0 in enumerate([0, 63]):
        bx = x0 + (t + 0.5) * k if i == 1 else x0 + (Sx - t - 124) * k
        y = yb - (y0 + hb) * k
        s.rect(bx, y, 124 * k, hb * k, PAPIER)
        s.rect(bx, yb - (y0 + 2) * k, 124 * k, 2 * k); s.rect(bx + 122 * k, y, 2 * k, hb * k)
        if not (i == 0): s.rect(bx, y, 2 * k, hb * k)
        s.tekst(bx + 62 * k, y + hb * k / 2 + 30, f"bak {i + 1} (helft {'AB'[i]})", kleur=GRIJS)
    # lade in bak 1 (voor = links), onder een dichte bovenkant
    bx = x0 + (Sx - 2 - 124) * k; uit = 70 * k if open_ else 0
    s.rect(bx + 2 * k, yb - 59.5 * k, 120 * k, 2 * k)                      # dichte bovenkant (dek)
    s.rect(bx - uit, yb - (2.4 + 55) * k, 117 * k, 55 * k, "#e4dccb")       # lade
    s.tekst(bx - uit + 58 * k, yb - 25 * k, "lade 112,5 × 55 × 119,5")
    # klep op bak 2
    bx2 = x0 + 2.5 * k; yk = yb - (63 + 62 - 0.7) * k
    klep = rh(bx2 + 5 * k, yk, 114.5 * k, 2 * k)
    if open_: klep = draai(klep, bx2 + 119.5 * k, yk + 2 * k, 100)
    s.poly(klep, KARTON)
    if open_:
        boog(s, bx2 + 119.5 * k, yk + 2 * k, 70, 180, 82)
        s.tekst(bx2 + 60 * k, yk - 62, "klep 100°", kleur=ROOD)
        s.lijn(bx - 8, yb - 10 * k, bx - uit + 117 * k + 14, yb - 10 * k, ROOD, ' marker-start="url(#loop)" stroke-width="1.4"')
    # deksel
    dy = 150 if open_ else 0
    yd = yb - (125 + 2) * k - dy
    s.rect(x0 - 3 * k, yd, 135.5 * k, 2 * k); s.rect(x0 - 3 * k, yd, 2 * k, 58 * k); s.rect(x0 + 130.5 * k, yd, 2 * k, 58 * k)
    s.tekst(x0 + 64 * k, yd - 6, "deksel (hd = 56)" + (": eerst af" if open_ else ""))
    if open_: s.lijn(x0 + 64 * k, yb - 127 * k - 10, x0 + 64 * k, yd + 58 * k + 12, ROOD, ' marker-end="url(#loop)" stroke-width="1.4"')
s.kop(190, 62, "dicht (doorsnede van voor naar achter)"); toren_zij(60, 560, False)
s.kop(590, 62, "open: deksel af, klep open, lade uit"); toren_zij(500, 760, True)
# bovenaanzicht open
cx, cy, kk = 990, 330, 1.25
A = [(cx - 61 * kk, cy - 61 * kk), (cx + 61 * kk, cy - 61 * kk), (cx + 61 * kk, cy + 61 * kk)]
s.kop(cx, 62, "bovenaanzicht, helft B 120° open")
s.pad([A[0], A[1], A[2]], RAND, ' stroke-width="5"')
s.rect(cx - 59 * kk - 3, cy - 59 * kk + 3, 119 * kk, 119 * kk, PAPIER); s.tekst(cx, cy, "bak 1 (helft A)")
s.rect(cx - 56 * kk, cy + 20 * kk, 112.5 * kk, 119.5 * kk, "#e4dccb"); s.tekst(cx, cy + 110 * kk, "lade: naar voren", kleur=ROOD)
B = draai([(cx - 61 * kk, cy - 61 * kk), (cx - 61 * kk, cy + 61 * kk), (cx + 61 * kk, cy + 61 * kk)], cx - 61 * kk, cy - 61 * kk, 120)
s.pad(B, RAND, ' stroke-width="5"'); s.cirkel(cx - 61 * kk, cy - 61 * kk, 5, ROOD)
bb = draai(rh(cx - 59 * kk + 2, cy - 59 * kk - 2, 119 * kk, 119 * kk), cx - 61 * kk, cy - 61 * kk, 120)
s.poly(bb, PAPIER); s.tekst(sum(q[0] for q in bb) / 4, sum(q[1] for q in bb) / 4, "bak 2 (helft B)")
s.wijzer(cx - 61 * kk, cy - 61 * kk, 40, -40, "linnen scharnier")
s.tekst(cx, 560, "De lade gaat uit de wand tegenover de vaste lange wand.", kleur=GRIJS)
s.tekst(cx, 580, "Zij opent pas als helft B open is.", kleur=GRIJS)
s.voet(["TO1: elke bak is een ruimte (laag 1, laag 2 …). TO2: klep of dekseltje alleen op de bovenste bak en alleen met een deksel; een lade in de onderste bak, onder een dichte bovenkant.",
        "Volgorde van openen: deksel af → helft B open → klep en lade. Zonder modules is de toren gelijk aan de Bakkentoren (TO3)."])
s.schrijf("toren.svg")

# 2. Zwenkniveaus (ZN1–ZN4): doos 240 × 150 × 60, bakken 40 hoog ---------------------------------------------------
s = S("ZN1–ZN4: zwenkniveaus, doos 240 × 150 × 60 met twee bakken van 40: dicht, de baan en open (vooraanzicht)")
k = 2.05; Lo, Ho, bl, hb, r, v, D, d = 244.4, 62.2, 121.4, 40, 70.5, 40, 116.11, 28.5
phi0 = math.degrees(math.asin(v / r)); px = 12
def zwenk(x0, yb, hoek_l, hoek_r, spook=False):
    s.rect(x0, yb - Ho * k, Lo * k, Ho * k, KARTON)
    s.tekst(x0 + Lo * k / 2, yb - 12, "doos 244,4 × 154,4 × 62,2", kleur=GRIJS)
    for kant, hoek in (("l", hoek_l), ("r", hoek_r)):
        f = math.radians(hoek)
        dx = r * (math.cos(f) - math.cos(math.radians(phi0))); dz = r * (math.sin(f) - math.sin(math.radians(phi0)))
        bx = dx if kant == "l" else Lo - bl - dx
        s.rect(x0 + bx * k, yb - (Ho + dz + hb) * k, bl * k, hb * k, PAPIER)
        for pp in (px, px + d):
            ax = pp if kant == "l" else Lo - pp
            sgn = 1 if kant == "l" else -1
            x1, y1 = x0 + ax * k, yb - (Ho - 20) * k
            x2, y2 = x1 + sgn * r * math.cos(f) * k, y1 - r * math.sin(f) * k
            s.lijn(x1, y1, x2, y2, BLAUW, ' stroke-width="%.1f" stroke-linecap="round" opacity="0.85"' % (15 * k * 0.55))
            s.cirkel(x1, y1, 4, "#c9a227", RAND); s.cirkel(x2, y2, 4, "#c9a227", RAND)
s.kop(300, 66, "dicht: de bakken liggen op de rand van de doos"); zwenk(50, 330, phi0, phi0)
s.maat(50, 345, 50 + bl * k, 345, "bak 121,4", "onder"); s.maat(50 + bl * k, 345, 50 + (Lo - bl) * k, 345, "1,6", "onder")
s.wijzer(50 + (px + 20) * k, 330 - (Ho - 20 + 14) * k, 70, -108, "arm: 3 lagen, 15 breed, hart op hart 70,5")
s.wijzer(50 + px * k, 330 - (Ho - 20) * k, 60, 45, "splitpen, gat 4,5")
s.kop(960, 66, "de baan (links halverwege, 90°)"); zwenk(676, 330, 90, phi0)
cx0, cy0 = 676 + px * k, 330 - (Ho - 20) * k
boog(s, cx0, cy0, r * k, phi0, 180 - phi0)
s.tekst(676 + 40, 330 - (Ho + 30.5 + hb) * k - 8, "30,5 omhoog", kleur=ROOD)
s.kop(594, 420, "open: elke bak 116,1 opzij, op dezelfde hoogte; hij rust 5,3 op de rand van de doos (de eindstop)")
zwenk(345, 700, 180 - phi0, 180 - phi0)
s.maat(345 - D * k, 715, 345, 715, "116,1", "onder"); s.maat(345, 715, 345 + 5.29 * k, 715, "5,3", "onder")
s.tekst(594, 700 - Ho * k / 2, "de doos is nu open: vakken, niveaus en bakken", kleur=GRIJS)
s.voet(["ZN1: 4 armen per bak (2 voor, 2 achter), 8 in totaal, 16 splitpennen. ZN2: draaipunten 20 onder de rand van de doos en 20 boven de onderkant van de bak; arm 70,5; draai 110,9°.",
        "De bak blijft recht (parallellogram). De armen liggen buiten op de voor- en achterwand: de doos wordt per kant 7,9 dikker. Kleinste doos: 177,5 lang."])
s.schrijf("zwenkniveaus.svg")

# 3. Ladetoren (LO1–LO2): middendeel 168,5 × 60 × 134 met twee rompen 104 × 84 × 134, 5 lades elk ---------------------
s = S("LO1–LO3: ladetoren: een vast middendeel met twee rompen met lades als deuren")
k = 1.9; Mx, Dm, Xo, Zo, Mh = 168.9, 60.4, 104.4, 84.4, 134.2
def midden(x0, y0):
    s.rect(x0, y0, Mx * k, Dm * k, PAPIER); s.rect(x0, y0, Mx * k, 2 * k); s.rect(x0, y0, 2 * k, Dm * k); s.rect(x0 + (Mx - 2) * k, y0, 2 * k, Dm * k)
    s.tekst(x0 + Mx * k / 2, y0 + Dm * k / 2 + 4, "middendeel (nis)")
def romp(x0, y0, hoek, links, lade_uit=0):
    # dicht: romp vóór het middendeel, de fronten naar de naad; scharnier op de buitenhoek van het middendeel
    hx = x0 if links else x0 + Mx * k; hy = y0 + Dm * k + 1 * k
    rx = x0 if links else x0 + (Mx - Zo) * k
    lijf = rh(rx, hy, Zo * k, Xo * k)
    fx = rx + Zo * k - 3 - 1 * k if links else rx + 1 * k  # V623: het front ligt 1 terug
    front = rh(fx, hy + 3, 3, Xo * k - 6)
    lade = rh(rx + (Zo * k if links else -lade_uit * k), hy + 4 * k, lade_uit * k, (Xo - 8) * k) if lade_uit else None
    g = hoek if links else -hoek
    s.poly(draai(lijf, hx, hy, g), KARTON); s.poly(draai(front, hx, hy, g), ROOD, "none")
    if lade: s.poly(draai(lade, hx, hy, g), "#e4dccb")
    s.cirkel(hx, hy - 1 * k, 4.5, ROOD)
    m = draai([(rx + Zo * k / 2, hy + Xo * k / 2)], hx, hy, g)[0]
    s.tekst(m[0], m[1] + 4, "romp " + ("links" if links else "rechts"))
s.kop(210, 66, "dicht (van boven)"); midden(50, 90); romp(50, 90, 0, True); romp(50, 90, 0, False)
s.maat(50, 82, 50 + Mx * k, 82, "168,9"); s.maat(40, 90, 40, 90 + (Dm + 1 + Xo) * k, "165,6", "links")
s.wijzer(50 + Mx * k / 2, 90 + (Dm + 40) * k, 60, 150, "naad 0 (gebouwd 0,1; V623)")
s.wijzer(50, 90 + Dm * k, 20, 238, "scharnier (linnen), 2×")
s.kop(800, 66, "open (van boven): de rompen 90° gedraaid, lades naar voren"); midden(640, 90); romp(640, 90, 90, True, 40); romp(640, 90, 90, False)
s.maat(640 - (Xo + 1) * k, 82, 640 + (Mx + Xo + 1) * k, 82, "379,7")
# vooraanzicht open
y0 = 775; x0 = 300
s.kop(594, 492, "open (van voren)")
for i, xx in enumerate([x0, x0 + (Xo + 1 + Mx + 1) * k]):
    s.rect(xx, y0 - Mh * k, Xo * k, Mh * k, KARTON)
    for j in range(5): s.rect(xx + 3 * k, y0 - (2.2 + 26.2 * j + 22) * k, 98 * k, 22 * k, "#e4dccb"); s.cirkel(xx + 52 * k, y0 - (2.2 + 26.2 * j + 11) * k, 3, RAND)
s.rect(x0 + (Xo + 1) * k, y0 - Mh * k, Mx * k, Mh * k, PAPIER); s.rect(x0 + (Xo + 1) * k, y0 - Mh * k, Mx * k, Mh * k, "none")
s.rect(x0 + (Xo + 3) * k, y0 - 44 * k, (Mx - 4) * k, 40 * k, "#e4dccb"); s.tekst(x0 + (Xo + 1 + Mx / 2) * k, y0 - 22 * k, "lade onderin (keuze)")
s.tekst(x0 + (Xo + 1 + Mx / 2) * k, y0 - 95 * k, "nis")
s.maat(x0 - 12, y0 - Mh * k, x0 - 12, y0, "134,2", "links")
s.tekst(60, 560, "lades 98 × 22 × 79, 5 per romp (LO3)", "start", GRIJS)
s.voet(["LO1: het middendeel is een bak op zijn kant (168,5 × 60 × 134), open naar voren. Elke romp scharniert met linnen aan een voorrand van het middendeel (zoals de deuren van D2).",
        "V623: met lusjes of halve manen geen naad (een front met een lusje ligt 1 terug). LO2: de lades schuiven pas als de romp open is. Bron: docs/0.9.6/bron/ladetoren.jpg."])
s.schrijf("ladetoren.svg")

# 4. Sierkeuzes (SI1–SI3) ------------------------------------------------------------------------------------------
s = S("SI1–SI3: gevuld deksel (doorsnede), voetjes (onderkant) en etiketvak (vooraanzicht en doorsnede)")
k = 6.0; x0, y0 = 60, 210
s.kop(300, 70, "SI1: gevulde klep, vulling 3 (doorsnede)")
s.rect(x0, y0, 114.5 * 4, 2 * k); s.rect(x0 + 5 * 4, y0 - 3 * k, 99.5 * 4, 3 * k, VULLING)
s.pad([(x0 - 4, y0 + 2 * k + 14), (x0 - 4, y0 + 2 * k + 3), (x0 - 4, y0 - 2), (x0 + 5 * 4 - 3, y0 - 3 * k - 3), (x0 + 104.5 * 4 + 3, y0 - 3 * k - 3), (x0 + 114.5 * 4 + 4, y0 - 2)], BLAUW, ' stroke-width="2.2"')
s.tekst(x0 + 230, y0 - 3 * k - 10, "buitenpapier: vel 152,5 × 150,5 (zonder vulling 146,5 × 144,5)", kleur=BLAUW)
s.maat(x0 + 104.5 * 4, y0 + 30, x0 + 114.5 * 4, y0 + 30, "10 vrij (scharnier)", "onder"); s.maat(x0, y0 + 30, x0 + 5 * 4, y0 + 30, "5", "onder")
s.tekst(x0 + 230, y0 + 9, "klep (grijsbord 2)"); s.tekst(x0 + 230, y0 - 5, "vulling 106,5 × 99,5 × 3")
# voetjes
bx, by, kk = 640, 110, 1.6
s.kop(bx + 163, 70, "SI2: voetjes onder de Lege basisdoos (onderkant 204 × 134)")
s.rect(bx, by, 204 * kk, 134 * kk, PAPIER)
for vx in (10, 184):
    for vy in (10, 114): s.rect(bx + vx * kk, by + vy * kk, 10 * kk, 10 * kk)
s.maat(bx, by + 134 * kk + 14, bx + 10 * kk, by + 134 * kk + 14, "10", "onder"); s.maat(bx - 14, by + 124 * kk, bx - 14, by + 134 * kk, "10", "links")
s.tekst(bx + 163, by + 70 * kk, "4 voetjes 10 × 10, elk 3 lagen (6 hoog)"); s.tekst(bx + 163, by + 82 * kk, "de doos wordt 6 hoger", kleur=GRIJS)
# etiketvak
ex, ey, ek = 120, 480, 3.4
s.kop(ex + 204 * ek / 2, 400, "SI3: etiketvak op de voorwand van de Lege basisdoos (wand 204 × 72)")
s.rect(ex, ey, 204 * ek, 72 * ek, PAPIER)
s.rect(ex + 67 * ek, ey + 13.5 * ek, 70 * ek, 45 * ek, KARTON); s.rect(ex + 82 * ek, ey + 28.5 * ek, 40 * ek, 15 * ek, "#fff")
s.tekst(ex + 102 * ek, ey + 37.5 * ek, "etiket", kleur=GRIJS)
s.maat(ex + 67 * ek, ey + 62 * ek, ex + 137 * ek, ey + 62 * ek, "bord 70 × 45 × 1", "onder"); s.maat(ex + 82 * ek, ey + 24 * ek, ex + 122 * ek, ey + 24 * ek, "venster 40 × 15")
s.maat(ex + 122 * ek, ey + 49 * ek, ex + 137 * ek, ey + 49 * ek, "15", "onder")
dx, dy = 930, 470
s.kop(dx + 60, 400, "doorsnede")
s.rect(dx, dy, 2 * 9, 72 * 3.4); s.rect(dx + 2 * 9, dy + 13.5 * 3.4, 1 * 9, 15 * 3.4); s.rect(dx + 2 * 9, dy + 43.5 * 3.4, 1 * 9, 15 * 3.4)
s.lijn(dx + 2 * 9 + 3, dy + 10 * 3.4, dx + 2 * 9 + 3, dy + 46 * 3.4, ROOD, ' stroke-width="2"')
s.wijzer(dx + 2 * 9 + 3, dy + 11 * 3.4, 60, -20, "etiket, van boven")
s.wijzer(dx + 9, dy + 66 * 3.4, 60, 10, "wand"); s.wijzer(dx + 22, dy + 50 * 3.4, 60, 0, "bord, 3 randen gelijmd")
s.voet(["SI1: de vulling ligt onder het buitenpapier, 5 binnen de rand en 10 vrij van het scharnier; de omslag is 3 langer. SI2: 10 van elke hoek, na het bekleden van de buitenkant.",
        "SI3: een bord van 1 met een venster, rondom 15, bekleed; de bovenrand blijft open voor het etiket (voorstel)."])
s.schrijf("sierkeuzes.svg")
