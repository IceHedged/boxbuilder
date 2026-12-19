# Ronde 0.9.3 (versie 0.9.4), stap B: de schetsen in docs/0.9.4/schets (stijl van scripts/schets-093.py).
# Gebruik: python3 scripts/schets-094.py docs/0.9.4/schets && node scripts/svg-naar-png.cjs docs/0.9.4/schets docs/0.9.4/schets/png
# De getallen zijn die van de voorbeelden in 27.27 (tests/h27-094.test.ts rekent ze na).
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
s.kop(x0 + Lk * k / 2, y0 - 40, "doorsnede dicht (de rand rust op de deksteunen; DK5 blijft)")
# deksteunen links en rechts (66,5), getekend als de bovenkant
for xs in (x0 - 3 * k, x0 + (Lk + 0.6) * k):
    s.rect(xs, y0 + 2.6 * k, 2.4 * k, 22 * k, PAPIER); s.rect(xs + 0.2 * k, y0 + 2.8 * k, 2 * k, 21.8 * k)
# klep: bovenvel, karton, binnenvel (2 van de rand), acrylspiegel 20 van de rand
s.rect(x0, y0, Lk * k, 0.2 * k, PAPIER)
s.rect(x0, y0 + 0.2 * k, Lk * k, 2 * k)
ax0, ax1 = x0 + 20 * k, x0 + (Lk - 20) * k
s.rect(ax0, y0 + 2.2 * k, ax1 - ax0, 1 * k, ACRYL, BLAUW)
# binnenvel: van 2 tot (20 + 3) en van (Lk − 23) tot (Lk − 2); over de rand van de acrylspiegel omhoog
for a, b in ((2, 23), (Lk - 23, Lk - 2)):
    s.rect(x0 + a * k, y0 + 2.2 * k + (1 * k if (a > 20 or b > 20) and False else 0), (b - a) * k, 0.2 * k, PAPIER)
s.pad([(x0 + 2 * k, y0 + 2.4 * k), (x0 + 19.6 * k, y0 + 2.4 * k), (x0 + 20 * k, y0 + 3.2 * k), (x0 + 23 * k, y0 + 3.4 * k)], RAND)
s.pad([(x0 + (Lk - 2) * k, y0 + 2.4 * k), (x0 + (Lk - 19.6) * k, y0 + 2.4 * k), (x0 + (Lk - 20) * k, y0 + 3.2 * k), (x0 + (Lk - 23) * k, y0 + 3.4 * k)], RAND)
s.maat(x0, y0 - 14, x0 + Lk * k, y0 - 14, "KL1 75,5 (× 85)")
s.maat(x0, y0 + 9 * k, ax0, y0 + 9 * k, "20", "onder")
s.maat(ax0, y0 + 9 * k, ax1, y0 + 9 * k, "acrylspiegel 35,5 (× 45) × 1", "onder", BLAUW)
s.maat(ax0, y0 + 13 * k, x0 + 23 * k, y0 + 13 * k, "3", "onder")
s.wijzer(x0 + 10 * k, y0 + 2.3 * k, 20, 110, "binnenvel 71,5 × 81 met een venster 29,5 × 39 (SPI2)")
s.wijzer(x0 + Lk * k / 2, y0 + 3.2 * k, 30, 75, "laagste punt 66,7 − 1 = 65,7 (SPI3)", BLAUW)
s.wijzer(x0 - 1.8 * k, y0 + 12 * k, 30, 150, "deksteun 66,5: blijft (V370)")
# detail 12:1 van de rand van de acrylspiegel
K = 22; dx, dy = 700, 120
s.kop(dx + 6 * K, dy - 14, "detail: de rand van de acrylspiegel (22:1)")
s.rect(dx, dy, 12 * K, 0.2 * K, PAPIER); s.rect(dx, dy + 0.2 * K, 12 * K, 2 * K)
s.rect(dx + 6 * K, dy + 2.2 * K, 6 * K, 1 * K, ACRYL, BLAUW)
s.poly([(dx, dy + 2.2 * K), (dx + 6 * K, dy + 2.2 * K), (dx + 6 * K, dy + 3.2 * K), (dx + 9 * K, dy + 3.2 * K), (dx + 9 * K, dy + 3.4 * K), (dx + 5.8 * K, dy + 3.4 * K), (dx + 5.8 * K, dy + 2.4 * K), (dx, dy + 2.4 * K)], PAPIER)
s.maat(dx + 6 * K, dy + 5 * K, dx + 9 * K, dy + 5 * K, "3", "onder")
s.maat(dx + 12 * K + 16, dy + 2.2 * K, dx + 12 * K + 16, dy + 3.2 * K, "d = 1", "rechts", BLAUW)
s.maat(dx - 16, dy, dx - 16, dy + 2.4 * K, "2,4", "links")
s.tekst(dx + 6 * K, dy + 7 * K, "de rand blijft t + 2p = 2,4; de acrylspiegel hangt d onder de beklede onderkant", kleur=GRIJS)
s.tekst(dx + 6 * K, dy + 7 * K + 17, "(p van het karton en p van het binnenvel vallen tegen elkaar weg)", kleur=GRIJS)
# open en dicht (zijaanzicht), 100°
ox, oy, kk = 760, 560, 2.2
s.kop(ox + 40 * kk, oy - 215, "open (100°) en dicht; de klepstop verandert niet (V371)")
s.rect(ox - 2.4 * kk, oy + 0.2 * kk, 92 * kk, 60 * kk, "#f6f3ec", GRIJS, ' stroke-dasharray="3 3"')
for hoek, kleur in ((0, GRIJS), (100, RAND)):
    r = math.radians(hoek); ux, uy = math.cos(r), -math.sin(r); vx, vy = math.sin(r), math.cos(r)
    T = 2.4 * kk; L = 85 * kk
    s.poly([(ox, oy), (ox + ux * L, oy + uy * L), (ox + ux * L - vx * T, oy + uy * L - vy * T), (ox - vx * T, oy - vy * T)], PAPIER if hoek else "none", kleur)
    a0, a1 = 20 * kk, 65 * kk
    s.poly([(ox + ux * a0, oy + uy * a0), (ox + ux * a1, oy + uy * a1), (ox + ux * a1 + vx * 1 * kk, oy + uy * a1 + vy * 1 * kk), (ox + ux * a0 + vx * 1 * kk, oy + uy * a0 + vy * 1 * kk)], ACRYL, BLAUW)
    px, py = ox + ux * 30 * kk, oy + uy * 30 * kk
    if hoek: s.lint([(px, py), (ox + 30 * kk, oy + 30 * kk)], 3.0)
s.cirkel(ox, oy, 4, ROOD); s.wijzer(ox, oy, -30, -20, "as", ROOD)
s.tekst(ox + 46 * kk, oy + 75 * kk, "het lint ligt 0–8 van de zijrand, de acrylspiegel ≥ 15: geen raking", kleur=GRIJS)
# Naaidoos: K3 met een acrylspiegel, het dekseltje d lager
nx, ny, nk = 70, 560, 3.0
s.kop(nx, ny - 40, "de Naaidoos: acrylspiegel onder K3 (SPI3 b): het dekseltje in vak 2 ligt d lager", "start")
s.rect(nx - 3 * nk, ny - 2 * nk, 3 * nk, 40 * nk, "url(#kras)", GRIJS)
s.rect(nx + 118.6 * nk, ny - 2 * nk, 3 * nk, 40 * nk, "url(#kras)", GRIJS)
s.rect(nx - 3 * nk, ny - 2.6 * nk, 124.6 * nk, 2.4 * nk, PAPIER)
s.rect(nx + 20 * nk, ny - 0.2 * nk, 78.6 * nk, 1 * nk, ACRYL, BLAUW)
dek_y = ny + 1.7 * nk
s.rect(nx + 1.1 * nk, dek_y, 116.4 * nk, 2.4 * nk, PAPIER); s.rect(nx + 1.3 * nk, dek_y + 0.2 * nk, 116 * nk, 2 * nk)
s.rect(nx + 1.1 * nk, ny + 0.7 * nk, 116.4 * nk, 2.4 * nk, "none", GRIJS, ' stroke-dasharray="4 3"')
s.wijzer(nx + 60 * nk, ny + 0.3 * nk, 40, -30, "acrylspiegel onder K3: 1 onder de rand", BLAUW)
s.wijzer(nx + 100 * nk, dek_y + 1.2 * nk, 30, 40, "dekseltje: deksteun 95,7 → 95,5 (was 96,5)")
s.wijzer(nx + 10 * nk, ny + 1.9 * nk, 20, 90, "gestreept: zonder acrylspiegel", GRIJS)
s.voet(["SPI1: op een klep, een dekseltje, het deksel F of K3; niet op een schuifdeksel, vaste bovenkant, valse bodem of tussenbodem; niet met een venster.",
        "SPI3 (V370): de rand blijft 2,4, de deksteun blijft; eronder (DK8) en onder het deksel van de basisdoos (zoals KP8) rekent de app met d.",
        "Dekseltje in de Naaidoos: deksteun 99,8 − 0,5 − 2,4 − 0,2 − 1 = 95,7 → 95,5 (naar beneden op 0,5, H1.1)."])
s.schrijf("acrylspiegel.svg")

# 2. Het plateau van grijsbord: bed en door, doorsnede (BE1–BE5) ----------------------------------------------
s = S("BE1–BE5: het plateau van grijsbord in de Naaidoos, vak 2 (doorsnede, 3 lagen) met het flesje 120 × 40 × 24")
def plateau(x0, y0, k, P, steun, gat_l, bed, titel):
    vak, H = 149.6, 99.8
    s.kop(x0 + vak * k / 2, y0 - 16, titel)
    vloer = y0 + H * k
    s.rect(x0 - 8, y0, 8, H * k, "url(#kras)", GRIJS); s.rect(x0 + vak * k, y0, 8, H * k, "url(#kras)", GRIJS)
    s.lijn(x0 - 8, vloer, x0 + vak * k + 8, vloer, GRIJS)
    for xs in (x0, x0 + (vak - 2.4) * k):
        s.rect(xs, vloer - (steun + 0.2) * k, 2.4 * k, (steun + 0.2) * k, PAPIER); s.rect(xs + 0.2 * k, vloer - steun * k, 2 * k, steun * k)
    pl, plx = 147.4, x0 + 1.1 * k
    top = vloer - P * k
    gx0 = plx + (pl - gat_l) / 2 * k; gx1 = gx0 + gat_l * k
    for laag in range(3):
        ly = top + (0.2 + 2 * laag) * k
        heeft_gat = (laag < 2) or not bed
        if heeft_gat:
            s.rect(plx + 0.2 * k, ly, gx0 - plx - 0.2 * k, 2 * k); s.rect(gx1, ly, plx + (pl - 0.2) * k - gx1, 2 * k)
        else:
            s.rect(plx + 0.2 * k, ly, (pl - 0.4) * k, 2 * k)
    s.rect(plx, top, gx0 - plx, 0.2 * k, PAPIER); s.rect(gx1, top, plx + pl * k - gx1, 0.2 * k, PAPIER)
    if bed: s.rect(plx, top + 6.2 * k, pl * k, 0.2 * k, PAPIER)
    else: s.rect(plx, top + 6.2 * k, gx0 - plx, 0.2 * k, PAPIER); s.rect(gx1, top + 6.2 * k, plx + pl * k - gx1, 0.2 * k, PAPIER)
    diep = (4 if bed else 6.4)
    s.rect(gx0, top, 0.2 * k, (diep + 0.2) * k, PAPIER); s.rect(gx1 - 0.2 * k, top, 0.2 * k, (diep + 0.2) * k, PAPIER)
    vy = (top + 4 * k) if bed else vloer
    fl = 120
    fx0 = plx + (pl - fl) / 2 * k
    s.rect(fx0, vy - 24 * k, fl * k, 24 * k, "#e9eef2", BLAUW, ' rx="6"')
    s.tekst(fx0 + fl * k / 2, vy - 10 * k, "flesje 120 × 40 × 24", kleur=BLAUW)
    if bed: s.rect(gx0 + 1 * k, top + 4 * k - 0.2 * k, (gat_l - 2) * k, 0.2 * k, ROOD)
    s.maat(x0 + vak * k + 30, vloer, x0 + vak * k + 30, vloer - steun * k, f"steun {n(steun)}", "rechts")
    s.maat(x0 + vak * k + 100, vloer, x0 + vak * k + 100, top, f"P = {n(P)}", "rechts")
    s.maat(x0 + vak * k + 100, top, x0 + vak * k + 100, y0, f"{n(H - P)}", "rechts")
    s.maat(gx0, top + 12 * k, gx1, top + 12 * k, f"gat {n(gat_l)}", "onder") if bed else s.maat(gx0, top - 10, gx1, top - 10, f"gat {n(gat_l)}")
    return vloer
plateau(90, 120, 2.2, 76.6, 70, 122.5, True, "bed (2 lagen met gat, diepte 4): steun 70, P = 76,6")
plateau(90, 470, 2.2 * 0 + 2.2, 26.6, 20, 122.5, False, "door (3 lagen met gat): steun 20, P = 26,6")
# rechts: bovenaanzicht van het plateau met het gat
bx, by, bk = 760, 150, 2.2
s.kop(bx + 147 * bk / 2, by - 16, "bovenaanzicht: plateau 116 × 147, gat 122,5 × 42,5 (afgerond)")
s.rect(bx, by, 147 * bk, 116 * bk)
gx, gy = bx + 12.25 * bk, by + 36.75 * bk
s.rect(gx, gy, 122.5 * bk, 42.5 * bk, "#fff", RAND, ' rx="11"')
s.maat(bx, by + 116 * bk + 18, gx, by + 116 * bk + 18, "12,25", "onder")
s.maat(bx + 147 * bk + 18, by, bx + 147 * bk + 18, gy, "36,75", "rechts")
for (a, b) in (((gx, gy), (gx + 122.5 * bk, gy + 42.5 * bk)), ((gx + 122.5 * bk, gy), (gx, gy + 42.5 * bk))):
    s.lijn(a[0], a[1], b[0], b[1], SNEDE, ' stroke-dasharray="6 3"')
s.tekst(bx + 147 * bk / 2, by + 116 * bk + 50, "X-snede van het midden uit (BE4); bed: flap 19, bedvel 120 × 40; door: flap 17,25", kleur=SNEDE)
s.voet(["BE3: gat = flesje + 2 × 1,0 + 2p → 122,5 × 42,5. Door: het flesje staat op de vloer, P = 24 + 3 → steun 20, P = 26,6 (2,6 boven het flesje).",
        "Bed: P = 99,8 − 3 − 24 + 4 = 76,8 → steun 70, P = 76,6; het flesje tot 96,6 (3,2 onder de bovenkant). BE5: lijmen → drogen → bekleden → steunen → plateau."])
s.schrijf("plateau-bed-door.svg")

# 3. Een vrije opening bekleden: de lijnen van het papier (VV3, VV6) --------------------------------------------
s = S("VV3: een vrije opening bekleden: de flappen, de inkepingen om de 5 en de hoeken (het papier van boven)")
def gat_cirkel(cx, cy, r, k, flap, titel, onder):
    nz = zijden(r)
    pts = veelhoek_cirkel(cx, cy, r * k, nz)
    s.rect(cx - (r + 15) * k, cy - (r + 15) * k, 2 * (r + 15) * k, 2 * (r + 15) * k, PAPIER, GRIJS)
    s.kop(cx, cy - (r + 15) * k - 14, titel)
    s.poly(pts, "#fff", RAND, ' stroke-dasharray="7 3 2 3"')
    omtrek = nz * 2 * r * math.sin(math.pi / nz); ni = math.ceil(omtrek / 5)
    for i in range(ni):
        a = 2 * math.pi * i / ni
        s.lijn(cx, cy, cx + (r - 1) * k * math.cos(a), cy + (r - 1) * k * math.sin(a), SNEDE)
    s.tekst(cx, cy + (r + 15) * k + 20, onder, kleur=GRIJS)
    return ni
gat_cirkel(220, 330, 15, 5.0, 15, "cirkelgat Ø 30 (VV5): 36 zijden, flap 15", "19 inkepingen, 4,95 uit elkaar")
# ovaal venster in KL1
ox, oy, ok = 620, 330, 4.0
s.rect(ox - 42.5 * ok, oy - 37.75 * ok, 85 * ok, 75.5 * ok, PAPIER, GRIJS)
s.kop(ox, oy - 37.75 * ok - 14, "ovaal venster 35,5 × 45 in KL1 (VV6): flap 17")
a, b = 22.5, 17.75; nz = 48
pts = [(ox + a * ok * math.cos(2 * math.pi * i / nz), oy + b * ok * math.sin(2 * math.pi * i / nz)) for i in range(nz)]
s.poly(pts, "#fff", RAND, ' stroke-dasharray="7 3 2 3"')
kern = [(ox + (a - 17) * ok * math.cos(2 * math.pi * i / nz), oy + max(b - 17, 0.75) * ok * math.sin(2 * math.pi * i / nz)) for i in range(nz)]
s.poly(kern, "#ddd", GRIJS)
for i in range(26):
    t_ = 2 * math.pi * i / 26
    ex, ey = a * math.cos(t_), b * math.sin(t_)
    nx_, ny_ = math.cos(t_) / a, math.sin(t_) / b; ln = math.hypot(nx_, ny_); nx_, ny_ = nx_ / ln, ny_ / ln
    s.lijn(ox + (ex - 1 * nx_) * ok, oy + (ey - 1 * ny_) * ok, ox + (ex - 17 * nx_) * ok, oy + (ey - 17 * ny_) * ok, SNEDE)
s.tekst(ox, oy + 37.75 * ok + 22, "26 inkepingen, 4,88 uit elkaar, loodrecht op de rand", kleur=GRIJS)
s.tekst(ox, oy + 37.75 * ok + 39, "folie 55,5 × 65; gat binnenvel: ovaal 37,5 × 47", kleur=GRIJS)
# hoeken: < 180° en > 180°
hx, hy, hk = 900, 250, 4.0
s.kop(hx + 25 * hk / 2, hy - 30, "hoeken van een veelhoek")
vh = [(0, 0), (40, 0), (40, 40), (20, 20), (0, 40)]
pts = [(hx + x * hk * 0.8, hy + y * hk * 0.8) for x, y in vh]
s.poly(pts, "#fff", RAND, ' stroke-dasharray="7 3 2 3"')
m = (hx + 20 * hk * 0.8, hy + 12 * hk * 0.8)
for q in (pts[0], pts[1]): s.lijn(m[0], m[1], q[0], q[1], SNEDE)
s.lijn(pts[2][0], pts[2][1], m[0] + 5, m[1] + 5, SNEDE)
s.lijn(pts[4][0], pts[4][1], m[0] - 5, m[1] + 5, SNEDE)
r3 = pts[3]
s.poly([(r3[0], r3[1]), (r3[0] - 6, r3[1] + 14), (r3[0] + 6, r3[1] + 14)], "#fff", SNEDE)
s.tekst(hx + 16 * hk, hy + 40 * hk * 0.8 + 28, "boven: hoeken < 180°, één snede tot de hoek", kleur=SNEDE)
s.tekst(hx + 16 * hk, hy + 40 * hk * 0.8 + 45, "midden: > 180°, inkeping op de bissectrice (H19.4)", kleur=SNEDE)
s.voet(["VV3: een eigen recept: één beeld insnijden, één beeld omvouwen. Flap = t + o, ten hoogste de halve kleinste zijde (V33) en t + afstand tot de rand − 1 (V44).",
        "Een rechthoek blijft OP6; de halve maan en de duimuitsparing blijven BK4 (om de 10°, tot t; V365). Streep-punt: de vouwlijn van het papier."])
s.schrijf("vrije-opening.svg")

# 4. De maat van het voorwerp: de doos groeit (VM1–VM4), bovenaanzicht ------------------------------------------------
s = S("VM1–VM4: de cel neemt de maat van het voorwerp; de doos groeit (bovenaanzicht)")
k = 2.0; x0, y0 = 70, 120
s.kop(x0 + 115 * k, y0 - 40, "VM2: de Lege basisdoos met een voorwerp 220 × 60 × 80")
s.rect(x0, y0, 200 * k, 130 * k, "none", GRIJS, ' stroke-dasharray="5 4"')
s.tekst(x0 + 100 * k, y0 + 130 * k + 16, "invoer 200 × 130 × 70 (gestreept)", kleur=GRIJS)
s.rect(x0, y0, 222.5 * k, 130 * k, "none", RAND)
s.rect(x0 + 1.4 * k, y0 + 34 * k, 222 * k, 62 * k, "#f3f6f9", BLAUW)
s.rect(x0 + 2.4 * k, y0 + 35 * k, 220 * k, 60 * k, "#e9eef2", BLAUW)
s.tekst(x0 + 112 * k, y0 + 68 * k, "voorwerp 220 × 60; vak 222 × 62 (VM1)", kleur=BLAUW)
s.maat(x0, y0 - 6, x0 + 222.5 * k, y0 - 6, "Li = 222 + 0,4 = 222,4 → 222,5")
s.tekst(x0 + 112 * k, y0 + 130 * k + 34, "Wi blijft 130 (62 past); Hi = 80 + 3 + 0,2 = 83,2 → 83,5.")
s.tekst(x0 + 112 * k, y0 + 130 * k + 52, "De doos groeit, maar krimpt niet (V375).")
# VM3: twee voorwerpen in een rij
x3, y3 = 640, 120
s.kop(x3 + 100 * k, y3 - 16, "VM3: twee voorwerpen in rij 1")
s.rect(x3, y3, 200 * k, 130 * k, "none", RAND)
s.lijn(x3, y3 + 42 * k, x3 + 200 * k, y3 + 42 * k, RAND)
s.lijn(x3 + 122 * k, y3, x3 + 122 * k, y3 + 42 * k, RAND)
s.rect(x3 + 1 * k, y3 + 1 * k, 120 * k, 40 * k, "#e9eef2", BLAUW, ' rx="8"'); s.tekst(x3 + 61 * k, y3 + 24 * k, "flesje (42)", kleur=BLAUW)
s.rect(x3 + 125 * k, y3 + 15 * k, 70 * k, 12 * k, "#e9eef2", BLAUW); s.tekst(x3 + 160 * k, y3 + 12 * k, "pen (14)", kleur=BLAUW)
s.maat(x3 + 200 * k + 14, y3, x3 + 200 * k + 14, y3 + 42 * k, "rij 1: 42", "rechts")
s.tekst(x3 + 100 * k, y3 + 130 * k + 18, "melding: „De voorwerpen in rij 1 vragen een andere maat.”", kleur=ROOD)
s.tekst(x3 + 100 * k, y3 + 130 * k + 36, "remedie: „Zet de voorwerpen in een andere rij.”", kleur=ROOD)
# VM4: keten naar boven
x4, y4 = 70, 560
s.kop(x4 + 260, y4 - 16, "VM4: een losse bak met het voorwerp: de keten naar boven", "start")
st = [("voorwerp", "220 × 60 × 80"), ("vak in de bak", "222 × 62"), ("bak Li", "222,4 → 222,5"), ("cel van de bak", "222,5 + 4 + 0,4 + 2 = 228,9"), ("doos Li", "228,9 + 0,4 = 229,3 → 229,5")]
for i, (a_, b_) in enumerate(st):
    xx = x4 + i * 210
    s.rect(xx, y4, 180, 60, "#f6f3ec", RAND)
    s.tekst(xx + 90, y4 + 24, a_, grootte=13, extra=' font-weight="bold"'); s.tekst(xx + 90, y4 + 44, b_)
    if i: s.lijn(xx - 30, y4 + 30, xx - 2, y4 + 30, ZWART, ' marker-end="url(#loop)"')
s.tekst(x4 + 500, y4 + 90, "hoogte: bak Hi 83,5 → cel 83,5 + 2 + 0,2 + 1,0 = 86,7 → doos Hi 86,9 → 87")
s.voet(["VM1: de netto maat van het vak = het voorwerp + 2 × 1,0 + de marge van de inhoud (leeg 0; inzet 13; plateau 20,8), naar boven op 0,5.",
        "Het flesje: 122 × 42; met inzet 135 × 55; met plateau 141 × 61.",
        "VM2 (V375): het voorwerp schrijft de vaste maat van zijn vak en zijn rij; Li, Wi, Hi blijven de invoer en groeien alleen als het moet. Niet in een vak naast een losse wand (V374)."])
s.schrijf("voorwerp-maat.svg")

# 5. Nieuwe tekens (W17): acrylspiegel, lagen van het plateau, een vrije vorm in de aftekentekening ---------------------
s = S("Nieuwe tekens (W17): de acrylspiegel, de lagen van het plateau en een vrije vorm in de aftekentekening")
x0, y0 = 80, 120
s.kop(x0 + 120, y0 - 14, "acrylspiegel (3D, beelden, stuklijst)")
s.rect(x0, y0, 240, 150, ACRYL, BLAUW)
s.tekst(x0 + 120, y0 + 180, "lichtblauw met schuine glansstrepen; rand blauw", kleur=GRIJS)
s.tekst(x0 + 120, y0 + 198, "in de stuklijst: Acrylspiegel (rechthoek) 35,5 × 45 × 1", kleur=GRIJS)
x1 = 460
s.kop(x1 + 120, y0 - 14, "lagen van het plateau (doorsnede)")
for i in range(3):
    s.rect(x1, y0 + 30 + i * 26, 240, 24, KARTON if i < 2 else "#d9d1bf")
    s.tekst(x1 + 250, y0 + 47 + i * 26, f"laag {i + 1}" + (" (met gat)" if i < 2 else " (vol)"), "start", GRIJS, 11)
s.tekst(x1 + 120, y0 + 180, "elke laag een eigen kader; dezelfde kleur als karton", kleur=GRIJS)
x2 = 840
s.kop(x2 + 120, y0 - 14, "vrije vorm in de aftekentekening")
s.rect(x2, y0, 240, 150)
cx, cy, r = x2 + 150, y0 + 70, 40
s.rect(cx - r, cy - r, 2 * r, 2 * r, "none", GRIJS, ' stroke-dasharray="4 3"')
s.poly(veelhoek_cirkel(cx, cy, r, 36), "#fff", RAND)
s.maat(x2, y0 + 165, cx - r, y0 + 165, "87", "onder")
s.maat(x2 + 260, y0 + 150, x2 + 260, cy + r, "21", "rechts")
s.tekst(x2 + 120, y0 + 200, "plaatsmaten van de omvattende rechthoek (gestreept, OP5)", kleur=GRIJS)
s.voet(["Voorstel voor de tekens (W17: pas na het akkoord van STOP 1 in de code). De kaarten van herzien krijgen ze; de oude kaarten veranderen niet (G22).",
        "Het venster en het gat hebben geen nieuw teken: de omtrek is een vouwlijn (streep-punt, VT1) en de sneden zijn rood, zoals nu."])
s.schrijf("nieuwe-tekens.svg")
print("5 schetsen in", UIT)
