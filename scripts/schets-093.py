# Ronde 0.9.2 (versie 0.9.3), stap B: de schetsen in docs/0.9.3/schets (stijl van scripts/schets-092.py).
# Gebruik: python3 scripts/schets-093.py docs/0.9.3/schets && node scripts/svg-naar-png.cjs docs/0.9.3/schets docs/0.9.3/schets/png
# De getallen zijn die van de voorbeelden in 27.25 (tests/h27-093.test.ts rekent ze na).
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
        kop = f'<svg xmlns="http://www.w3.org/2000/svg" width="{s.w}" height="{s.h}" viewBox="0 0 {s.w} {s.h}" font-family="DejaVu Sans, Libron, sans-serif"><rect width="{s.w}" height="{s.h}" fill="#fff"/><defs><marker id="pijl" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9" fill="none" stroke="#222" stroke-width="1.4"/></marker><marker id="loop" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 Z" fill="#222"/></marker><pattern id="kras" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#8a8478" stroke-width="1"/></pattern><pattern id="linnen" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="#9fb3c8"/><path d="M0,2 H4 M2,0 V4" stroke="#7f95ad" stroke-width="0.6"/></pattern></defs>'
        open(os.path.join(UIT, naam), "w", encoding="utf8").write(kop + "".join(s.d) + "</svg>\n")

def afstand(a, b, c, graden):
    r = math.radians(graden)
    return math.sqrt(a * a + b * b + c * c - 2 * a * c * math.cos(r) + 2 * a * b * math.sin(r))
def spant(a, b, c, L):
    lo, hi = 0.0, 180 - math.degrees(math.atan2(b, c))
    for _ in range(60):
        m = (lo + hi) / 2
        if afstand(a, b, c, m) < L: lo = m
        else: hi = m
    return lo

# 1. De klepstop: de formule van het bouwplan naast het voorstel (KT2, V316) ----------------------------
s = S("KT2: de klepstop van KL1 (Doos met luikjes), a = b = 30, α = 100°: bouwplan (c = 0) en voorstel (c = a, V316)")
k = 2.6
def klepstop(ox, oy, c, titel, L):
    """Zijaanzicht: de as in (ox, oy); de klep dicht naar rechts; de zijkant van de cel als achtergrond."""
    a, b = 30, 30
    s.kop(ox + 44 * k, oy + 66.5 * k + 70, titel)
    s.rect(ox - 2.4 * k, oy + 0.2 * k, 92 * k, 66.5 * k, "#f6f3ec", GRIJS, ' stroke-dasharray="3 3"')
    s.tekst(ox + 60 * k, oy + 60 * k, "zijkant van de cel", kleur=GRIJS)
    s.rect(ox - 2.4 * k, oy - 2 * k, 2.4 * k, 70 * k, "url(#kras)", GRIJS)
    stop = spant(a, b, c, L)
    for hoek, stijl, kleur in [(0, ' stroke-dasharray="5 3"', GRIJS), (stop, "", RAND)]:
        r = math.radians(hoek)
        ux, uy = math.cos(r), -math.sin(r)
        vx, vy = math.sin(r), math.cos(r)
        T = 2.4 * k; Lk = 85 * k
        s.poly([(ox, oy), (ox + ux * Lk, oy + uy * Lk), (ox + ux * Lk - vx * T, oy + uy * Lk - vy * T), (ox - vx * T, oy - vy * T)], PAPIER if hoek else "none", kleur, stijl)
        px, py = ox + ux * a * k, oy + uy * a * k
        s.lint([(px, py), (ox + c * k, oy + b * k)], 3.0 if hoek else 1.6, LINNEN if hoek else "#c8d3df")
        s.cirkel(px, py, 3, BLAUW)
    s.cirkel(ox + c * k, oy + b * k, 3.4, BLAUW)
    s.cirkel(ox, oy, 4, ROOD)
    s.wijzer(ox, oy, -30, -24, "as", ROOD)
    s.maat(ox + 104 * k, oy, ox + 104 * k, oy + b * k, f"b = {b}", "rechts")
    if c: s.maat(ox, oy + b * k + 22, ox + c * k, oy + b * k + 22, f"c = {c}", "onder")
    else: s.tekst(ox + 6, oy + b * k + 16, "c = 0: recht onder de as", "start", GRIJS)
    s.maat(ox, oy - 2.4 * k - 14, ox + a * k, oy - 2.4 * k - 14, f"a = {a}")
    r = math.radians(stop)
    s.tekst(ox + math.cos(r) * 90 * k - 6, oy - math.sin(r) * 90 * k - 8, f"stopt op {n(stop)}°", "end" if stop > 90 else "start", ROOD, 13)
    s.tekst(ox + 44 * k, oy + 66.5 * k + 94, "L = 69,18 → 69" if c else "L = 59,77", kleur=BLAUW, grootte=13)
klepstop(100, 330, 0, "bouwplan: L = √(a² + b² + 2ab·sin α)", afstand(30, 30, 0, 100))
klepstop(480, 330, 30, "voorstel: L = √(a² + b² + c² − 2ac·cos α + 2ab·sin α)", 69)
# rechts: de afstand als functie van de hoek
gx, gy, gw, gh = 880, 250, 280, 300
s.kop(gx + gw / 2, gy - 18, "afstand tussen de twee punten")
s.rect(gx, gy, gw, gh, "#fff", GRIJS)
def X(h): return gx + h / 180 * gw
def Y(d): return gy + gh - (d - 30) / 50 * gh
for h in (0, 45, 90, 135, 180):
    s.lijn(X(h), gy + gh, X(h), gy + gh + 4, GRIJS); s.tekst(X(h), gy + gh + 16, f"{h}°", kleur=GRIJS, grootte=10)
for d in (30, 40, 50, 60, 70, 80):
    s.lijn(gx - 4, Y(d), gx, Y(d), GRIJS); s.tekst(gx - 6, Y(d) + 4, str(d), "end", GRIJS, 10)
s.pad([(X(h), Y(afstand(30, 30, 0, h))) for h in range(0, 181, 2)], GRIJS, ' stroke-width="2"')
s.pad([(X(h), Y(afstand(30, 30, 30, h))) for h in range(0, 136, 2)], BLAUW, ' stroke-width="2"')
s.pad([(X(h), Y(afstand(30, 30, 30, h))) for h in range(134, 181, 2)], BLAUW, ' stroke-width="2" stroke-dasharray="4 3"')
s.lijn(X(100), gy, X(100), gy + gh, ROOD, ' stroke-dasharray="3 3"'); s.tekst(X(100) + 3, gy + 14, "α = 100°", "start", ROOD, 11)
s.tekst(X(90), Y(44), "c = 0: grootst bij 90°", kleur=GRIJS, grootte=11)
s.tekst(X(140), Y(afstand(30, 30, 30, 135)) - 8, "c = a: grootst bij 135°", kleur=BLAUW, grootte=11)
s.tekst(gx + gw / 2, gy + gh + 34, "hoek van de klep", kleur=GRIJS, grootte=11)
s.voet(["Met het punt recht onder de as (c = 0) is de afstand het grootst bij 90°: een lint van 59,77 spant al bij 80° en de klep komt nooit op 100°.",
        "Ligt het punt recht onder het punt op de klep (c = a), dan groeit de afstand tot 135°: L = 69,18 → 69 (naar beneden, H1.1); de klep stopt op 99,1°. Lint 8 × 109 (LI1)."])
s.schrijf("klepstop.svg")

# 2. De valse bodem in doorsnede (VZ1–VZ3) -------------------------------------------------------------
s = S("VZ1–VZ3: de valse bodem in de Naaidoos, vak 2 (doorsnede van achter naar voor; de plaat ligt los op de steunen)")
k = 4.0; x0, y0 = 90, 130
vak, H = 149.6, 99.8
spel = (vak - 147.4) / 2  # 1,1 aan elke kant
s.rect(x0 - 10, y0, 10, H * k, "url(#kras)", GRIJS); s.rect(x0 + vak * k, y0, 10, H * k, "url(#kras)", GRIJS)
s.lijn(x0 - 10, y0 + H * k, x0 + vak * k + 10, y0 + H * k, GRIJS)
vloer = y0 + H * k
for xs in (x0, x0 + (vak - 2.4) * k):
    s.rect(xs, vloer - 12.2 * k, 2.4 * k, 12.2 * k, PAPIER); s.rect(xs + 0.2 * k, vloer - 12 * k, 2 * k, 12 * k)
px = x0 + spel * k; py = vloer - 14.6 * k
s.rect(px, py, 147.4 * k, 2.4 * k, PAPIER); s.rect(px + 0.2 * k, py + 0.2 * k, 147 * k, 2 * k)
# het lusje aan de voorrand (rechts = voor)
lx = px + 147.4 * k
s.lint([(lx - 10 * k, py - 0.2), (lx - 1 * k, py - 0.2), (lx - 3 * k, py - 7 * k), (lx - 6 * k, py - 7 * k), (lx - 5 * k, py - 0.2)], 3.2)
s.wijzer(lx - 4.5 * k, py - 7 * k, -40, -60, "lusje 8 × 40: 10 steekt uit, 10 gelijmd (LI2)")
s.maat(x0 + vak * k + 34, vloer, x0 + vak * k + 34, vloer - 12 * k, "steun 12", "rechts")
s.maat(x0 + vak * k + 120, vloer, x0 + vak * k + 120, py, "vloer niveau 2: 14,6", "rechts")
s.maat(x0 + vak * k + 120, py, x0 + vak * k + 120, y0, "niveau 2: 85,2", "rechts")
s.maat(px, py - 120, px + 147.4 * k, py - 120, "plaat 147 (bekleed 147,4 × 2,4; dwars 116)")
s.maat(x0, vloer + 26, x0 + vak * k, vloer + 26, "vak 149,6", "onder")
s.kop(x0 + vak * k / 2, vloer - 5 * k, "geheim vak 113,8 × 144,8 × 12,2")
s.wijzer(x0 + 1.2 * k, vloer - 9 * k, 40, -40, "steun rondom")
s.wijzer(px + 50 * k, py + 1.2 * k, 0, -60, "valse bodem: los (VZ1, VZ3)")
# detail: de rechter steun, 12:1
K = 12; dx0, dy0 = 980, 560
s.tekst(dx0 + 2 * K, dy0 - 16, "detail rechts (12:1)", kleur=GRIJS)
s.rect(dx0 + 6 * K, dy0, 10, 16 * K, "url(#kras)", GRIJS)
s.rect(dx0 + 3.6 * K, dy0 + 5.2 * K, 2.4 * K, 10.8 * K, PAPIER); s.rect(dx0 + 3.8 * K, dy0 + 5.4 * K, 2 * K, 10.6 * K)
s.rect(dx0 - 4 * K, dy0 + 2.8 * K, (4 + 6 - spel) * K, 2.4 * K, PAPIER); s.rect(dx0 - 4 * K, dy0 + 3 * K, (4 + 6 - spel - 0.2) * K, 2 * K)
s.maat(dx0 + (6 - spel) * K, dy0 + 1.2 * K, dx0 + 6 * K, dy0 + 1.2 * K, "1,1")
s.maat(dx0 + 3.6 * K, dy0 + 6.4 * K, dx0 + (6 - spel) * K, dy0 + 6.4 * K, "", "onder", ROOD); s.tekst(dx0 + 3.4 * K, dy0 + 6.4 * K + 5, "1,3", "end", ROOD)
s.tekst(dx0 + 2 * K, dy0 + 16 * K + 22, "draagvlak 2,4 − 1,1 = 1,3", kleur=ROOD)
s.tekst(dx0 + 2 * K, dy0 + 16 * K + 40, "(DR12)", kleur=ROOD)
s.voet(["Niveau 1 = 15 met de dekvorm vals (VZ1): de steunen 15 − 0,2 − 2,4 = 12,4 → 12 (2 × 118,5 × 12 en 2 × 144,5 × 12), zoals een tussenbodem.",
        "De plaat ligt los: 118,6 − 2,4 → 116 en 149,6 − 2,4 → 147. Optillen aan het lusje; bekleden: bovenzijde → lusje → onderzijde (VZ3)."])
s.schrijf("valse-bodem.svg")

# 3. Het schuifdeksel in doorsnede (SF1–SF4, GL1) -------------------------------------------------------
s = S("SF1–SF4: het schuifdeksel van de Lege basisdoos: geleiders, sleuf en de lagere wand C (doorsneden)")
k = 3.2
# links: dwars (van achter naar voor), met de beide geleiders
x0, y0, br, H = 70, 150, 129.6, 69.8
s.kop(x0 + br * k / 2, y0 - 40, "dwars (vooraanzicht)")
s.rect(x0 - 2.4 * k, y0, 2.4 * k, (H + 2.4) * k, "url(#kras)", GRIJS); s.rect(x0 + br * k, y0, 2.4 * k, (H + 2.4) * k, "url(#kras)", GRIJS)
vl = y0 + H * k
s.lijn(x0 - 2.4 * k, vl, x0 + (br + 2.4) * k, vl, GRIJS)
for xs in (x0, x0 + (br - 2.4) * k):
    s.rect(xs, y0 + 0.2 * k, 2.4 * k, 5.4 * k, PAPIER); s.rect(xs + 0.2 * k, y0 + 0.4 * k, 2 * k, 5 * k)
    s.rect(xs, vl - 61.4 * k, 2.4 * k, 61.4 * k, PAPIER); s.rect(xs + 0.2 * k, vl - 61.2 * k, 2 * k, 61 * k)
spel = (br - 127.4) / 2
s.rect(x0 + spel * k, vl - 64 * k, 127.4 * k, 2.4 * k, PAPIER); s.rect(x0 + (spel + 0.2) * k, vl - 63.8 * k, 127 * k, 2 * k)
s.wijzer(x0 + 1.2 * k, y0 + 3 * k, 30, 40, "geleider 5 hoog (GL1)")
s.wijzer(x0 + 1.2 * k, vl - 30 * k, 26, 0, "deksteun 61")
s.wijzer(x0 + 60 * k, vl - 62.8 * k, 10, 60, "schuifdeksel 127 (bekleed 127,4 × 2,4)")
s.maat(x0, vl + 24, x0 + br * k, vl + 24, "129,6", "onder")
# detail van de sleuf
K = 14; dx0, dy0 = 560, 120
s.tekst(dx0 + 5 * K, dy0 - 12, "detail: de sleuf links (14:1)", kleur=GRIJS)
s.rect(dx0 - 1 * K, dy0, 1 * K, 12 * K, "url(#kras)", GRIJS)
s.rect(dx0, dy0 + 0.2 * K, 2.4 * K, 5.4 * K, PAPIER); s.rect(dx0 + 0.2 * K, dy0 + 0.4 * K, 2 * K, 5 * K)
s.rect(dx0, dy0 + 8.8 * K, 2.4 * K, 3.2 * K, PAPIER); s.rect(dx0 + 0.2 * K, dy0 + 9 * K, 2 * K, 3 * K)
s.rect(dx0 + spel * K, dy0 + 5.8 * K + 0.4 * K, 8 * K, 2.4 * K, PAPIER); s.rect(dx0 + spel * K, dy0 + 6.4 * K, 8 * K, 2 * K)
s.lijn(dx0 - 1 * K, dy0, dx0 + 10 * K, dy0, ROOD, ' stroke-dasharray="4 3"'); s.tekst(dx0 + 10 * K + 4, dy0 + 4, "rand 69,8", "start", ROOD)
s.maat(dx0 + 9.6 * K, dy0 + 5.6 * K, dx0 + 9.6 * K, dy0 + 8.8 * K, "sleuf 3,2", "rechts", ROOD)
s.maat(dx0 + 12.6 * K, dy0, dx0 + 12.6 * K, dy0 + 5.6 * K, "5,4", "rechts")
s.maat(dx0 + spel * K, dy0 + 12 * K + 14, dx0 + 2.4 * K, dy0 + 12 * K + 14, "1,3 onder de geleider", "onder")
s.tekst(dx0 + 5 * K, dy0 + 12 * K + 60, "onderkant geleider 64,4; deksteun tot 61,2", kleur=GRIJS)
# onder: lang (zijaanzicht), met de lagere wand C rechts en de schuifweg
x1, y1, ln = 120, 500, 199.6; kk = 2.6
s.kop(x1 + ln * kk / 2, y1 - 50, "lang (zijaanzicht): de wand C rechts is 63 hoog, het deksel schuift eruit (SF4)")
s.rect(x1 - 2.4 * kk, y1, 2.4 * kk, (H + 2.4) * kk, "url(#kras)", GRIJS)
s.rect(x1 + ln * kk, y1 + (H - 61.2) * kk, 2.4 * kk, (61.2 + 2.4) * kk, KARTON)
s.lijn(x1 - 2.4 * kk, y1 + H * kk, x1 + (ln + 2.4) * kk, y1 + H * kk, GRIJS)
s.rect(x1, y1 + 0.2 * kk, ln * kk, 5.4 * kk, "none", GRIJS, ' stroke-dasharray="4 3"')
s.rect(x1 + 0.5 * kk, y1 + (H - 63.6) * kk, 200.9 * kk, 2.4 * kk, PAPIER)
s.rect(x1 + 0.5 * kk + 200.9 * kk * 0.3, y1 + (H - 63.6) * kk, 200.9 * kk, 2.4 * kk, "none", BLAUW, ' stroke-dasharray="5 3"')
s.lijn(x1 + ln * kk * 0.9, y1 + (H - 63.6) * kk - 10, x1 + ln * kk * 0.9 + 90, y1 + (H - 63.6) * kk - 10, BLAUW, ' marker-end="url(#loop)"'); s.tekst(x1 + ln * kk * 0.9 + 96, y1 + (H - 63.6) * kk - 6, "schuifweg 200,5 (SF4)", "start", BLAUW)
s.wijzer(x1 + ln * kk + 1.2 * kk, y1 + 30 * kk, 40, 0, "wand C 130 × 63 (was 130 × 72)")
s.maat(x1 + 0.5 * kk, y1 + H * kk + 24, x1 + 201.4 * kk, y1 + H * kk + 24, "deksel 200,5 (bekleed 200,9)", "onder")
s.wijzer(x1 + 80 * kk, y1 + 3 * kk, 20, 50, "geleider op de lange wand B, over de hele lengte")
s.voet(["Geleider boven 5 hoog (V323), sleuf 2,4 + 0,5 = 2,9 → deksteun 61 (2 × 199,5 × 61); de sleuf wordt dan 3,2. Wand C 61,2 + 2 = 63,2 → 63.",
        "Deksel dwars 129,6 − 2,0 − 0,4 → 127, lang 199,6 − 1,0 + 2,4 − 0,4 → 200,5: het rust 1,3 onder elke geleider en sluit vlak met C af."])
s.schrijf("schuifdeksel.svg")

# 4. De valklep, scharnier onder en boven (VL1–VL3) ------------------------------------------------------
s = S("VL1–VL3: de valklep in de Doos met luikjes, vak 3 (opening in de voorwand): scharnier boven en scharnier onder")
k = 4.0
def valklep(ox, titel, onder):
    vy = 640  # vloer
    y_open0, y_open1 = (10.5, 64) if onder else (8, 64)
    hk = 48.5 if onder else 51
    s.kop(ox + 60, 110, titel)
    # zijdoorsnede van de voorwand: buiten = rechts
    wx = ox + 60
    s.rect(wx, vy - 70 * k, 2.4 * k, (70 - y_open1) * k, PAPIER)
    s.rect(wx, vy - y_open0 * k, 2.4 * k, y_open0 * k, PAPIER)
    s.lijn(ox - 60, vy, ox + 300, vy, GRIJS)
    s.tekst(wx - 50, vy - 80 * k, "binnen", kleur=GRIJS); s.tekst(wx + 60, vy - 80 * k, "buiten", kleur=GRIJS)
    if onder:
        asy = vy - y_open0 * k; asx = wx + 2.4 * k
        s.rect(asx - 2.4 * k, asy - (hk + 1.4) * k, 2.4 * k, hk * k, "none", GRIJS, ' stroke-dasharray="4 3"')
        s.poly([(asx, asy), (asx + hk * k, asy), (asx + hk * k, asy - 2.4 * k), (asx, asy - 2.4 * k)], PAPIER)
        s.cirkel(asx, asy, 4, ROOD)
        a = 28.5
        s.lint([(asx + a * k, asy - 2.4 * k), (wx + 2.4 * k - a * k, asy - a * k)], 3)
        s.wijzer(asx + hk * k * 0.6, asy - 2.4 * k, 40, -50, "valklep 67 × 48,5, open op 89°")
        s.wijzer((asx + a * k + wx + 2.4 * k - a * k) / 2 - 20 * k, asy - 2.4 * k - (a * k - 2.4 * k) * (0.5 + 20 / 57), -20, -120, "2 linten 8 × 103,5 (L = 63,5, op de zijkanten)")
        s.maat(wx - 80, vy, wx - 80, vy - y_open0 * k, "10,5", "links")
        s.tekst(wx + 30, vy + 30, "a = b = c = 28,5; lipje boven in het midden", kleur=GRIJS)
    else:
        asy = vy - y_open1 * k; asx = wx + 2.4 * k
        s.rect(wx, asy + 1.4 * k, 2.4 * k, hk * k, "none", GRIJS, ' stroke-dasharray="4 3"')
        r = math.radians(110); L = hk * k; T = 2.4 * k
        ux, uy = math.sin(r), math.cos(r)  # dicht wijst de klep naar beneden; open draait hij naar buiten
        nx, ny = -math.cos(r), math.sin(r)  # de dikte ligt aan de binnenkant
        ex, ey = asx + ux * L, asy + uy * L
        s.poly([(asx, asy), (ex, ey), (ex + nx * T, ey + ny * T), (asx + nx * T, asy + ny * T)], PAPIER)
        s.cirkel(asx, asy, 4, ROOD)
        s.lint([(wx - 10 * k * 0.3, asy - 1), (asx + 2, asy - 1), (asx + 10 * k * 0.6, asy - 10 * k * 0.2)], 3)
        s.wijzer(ex - 20, ey - 6, 20, -50, "valklep 67 × 51, open tot 110°")
        s.wijzer(asx - 10, asy - 1, 10, -170, "linnen 23 × 63 (scharnier)")
        s.maat(wx - 80, vy - y_open0 * k, wx - 80, vy - y_open1 * k, "opening 56", "links")
        s.tekst(wx + 30, vy + 30, "lipje midden op de onderrand, op 33,5 (VL3)", kleur=GRIJS)
    s.maat(wx - 30, vy, wx - 30, vy - y_open1 * k, "64", "links")
valklep(140, "scharnier boven (VL1)", False)
valklep(680, "scharnier onder (VL2): met klepstop", True)
s.voet(["Boven: valklep 70 − 0,4 − 2,0 − 0,4 → 67 en 56 − 0,4 − 1,0 − 3 − 0,4 → 51; de klep valt dicht door haar gewicht.",
        "Onder: de opening begint op 2,2 + 8 → 10,5 (strook linnen 10 eronder, V325); valklep 67 × 48,5; 2 linten 63,5 + 2 × 20 = 103,5: stopt op 89,0°."])
s.schrijf("valklep.svg")

# 5. Het deurtje in een schot (DH1–DH4) --------------------------------------------------------------
s = S("DH1–DH4: het deurtje in het schot SK van de Lege basisdoos met 2 vakken (2 : 1): vooraanzicht en bovenaanzicht")
k = 2.8; x0, y0 = 220, 150
s.kop(x0 + 129.5 * k / 2, y0 - 14, "het schot SK 129,5 × 68,5 (uit vak 1 gezien)")
s.rect(x0, y0, 129.5 * k, 68.5 * k, KARTON)
s.rect(x0 + 8 * k, y0 + 8 * k, 113.5 * k, 52.5 * k, "#fff")
s.rect(x0 + 116.5 * k, y0 + 8 * k, 10 * k, 52.5 * k, "none", BLAUW, ' stroke-dasharray="3 2"')
dx = x0 + (8 + 3 + 0.2) * k; dy = y0 + (8 + 1.4) * k
s.rect(dx, dy, 108.5 * k, 49.5 * k, PAPIER)
s.kop(dx + 108.5 * k / 2, dy + 49.5 * k / 2 + 4, "deurtje 108,5 × 49,5")
s.rect(x0 + 8 * k + 0.2 * k, dy + 2 * k, 3 * k, 45.5 * k, "url(#linnen)", BLAUW)
s.rect(x0 + 8 * k + 0.2 * k - 10 * k * 0.5, dy + 2 * k, 23 * k, 45.5 * k, "none", BLAUW, ' stroke-dasharray="4 3"')
s.wijzer(x0 + 9 * k, dy + 10 * k, -60, -50, "linnen 23 × 45,5 (DH3)")
s.wijzer(x0 + 124 * k, y0 + 50 * k, -160, 150, "aanslag 10 × 52,5 (achter het schot, 5 vóór de opening)")
s.maat(x0 + 8 * k, y0 + 68.5 * k + 22, x0 + 121.5 * k, y0 + 68.5 * k + 22, "opening 113,5 × 52,5 (8 rondom)", "onder")
s.maat(x0, y0 + 68.5 * k + 52, x0 + 129.5 * k, y0 + 68.5 * k + 52, "129,5", "onder")
# rechts: bovenaanzicht, het deurtje draait in vak 1
gx, gy, kk = 620, 130, 2.5
v1, v2, d = 131.47, 65.73, 129.6
s.kop(gx + (v1 + v2) * kk / 2, gy - 14, "bovenaanzicht: het deurtje draait in vak 1")
s.rect(gx, gy, v1 * kk, d * kk, "#fff", GRIJS)
s.rect(gx + v1 * kk, gy, 2.4 * kk, d * kk, KARTON)
s.rect(gx + (v1 + 2.4) * kk, gy, v2 * kk, d * kk, "#f2efe8", GRIJS)
s.tekst(gx + v1 * kk / 2, gy + d * kk - 14, "vak 1: 131,47 diep", kleur=GRIJS)
s.tekst(gx + (v1 + 2.4 + v2 / 2) * kk, gy + d * kk / 2, "vak 2", kleur=GRIJS)
s.tekst(gx + (v1 + 2.4 + v2 / 2) * kk, gy + d * kk / 2 + 16, "dicht dek", kleur=GRIJS)
asx, asy = gx + v1 * kk, gy + (8 + 1.4) * kk
s.cirkel(asx, asy, 4, ROOD)
s.rect(asx - 2.4 * kk, asy, 2.4 * kk, 108.5 * kk, "none", GRIJS, ' stroke-dasharray="4 3"')
s.rect(asx - 108.5 * kk, asy - 2.4 * kk, 108.5 * kk, 2.4 * kk, PAPIER)
R = 116.5 * kk
s.d.append(f'<path d="M{asx:.1f},{asy + 108.5 * kk:.1f} A{108.5 * kk:.1f},{108.5 * kk:.1f} 0 0 1 {asx - 108.5 * kk:.1f},{asy:.1f}" fill="none" stroke="{BLAUW}" stroke-dasharray="5 3"/>')
s.lijn(asx - R, gy - 4, asx - R, gy + d * kk + 4, ROOD, ' stroke-dasharray="3 3"')
s.maat(asx - R, gy + d * kk + 24, asx, gy + d * kk + 24, "108,5 + 3 + 5 = 116,5 ≤ 131,47", "onder", ROOD)
s.wijzer(asx - 60 * kk, asy - 1.2 * kk, -10, 40, "deurtje open, 90° (V326)")
s.voet(["Een deurtje in een schot (F4a): de opening 8 van elke rand van het schot (hs = 70 − 0,2 − 1 → 68,5); deurtje 113,5 − 0,4 − 1,0 − 3 − 0,4 → 108,5 en",
        "52,5 − 0,4 − 2,0 − 0,4 → 49,5. Het draait tot 90° in het buurvak; dat moet 116,5 diep zijn (DH4). Met gelijke vakken (98,6 diep) weigert de app het."])
s.schrijf("deurtje-in-schot.svg")

# 6. De losse tussenwand met de geleiders, van boven (LW1–LW4) ----------------------------------------------
s = S("LW1–LW4: de losse tussenwand in de Lege basisdoos met 2 rijen (bovenaanzicht en vooraanzicht van de wand)")
k = 3.6; x0, y0 = 90, 110
ln, br = 199.6, 129.6
s.rect(x0 - 2.4 * k, y0 - 2.4 * k, (ln + 4.8) * k, (br + 4.8) * k, "url(#kras)", GRIJS)
s.rect(x0, y0, ln * k, br * k, "#fff", GRIJS)
my = y0 + 63.6 * k
for gxx in (x0, x0 + (ln - 2.4) * k):
    for yy in (my - 5 * k, my + 2.9 * k):
        s.rect(gxx, yy, 2.4 * k, 5 * k, PAPIER)
s.rect(x0 + 0.8 * k, my + 0.25 * k, 198.4 * k, 2.4 * k, PAPIER); s.rect(x0 + 1 * k, my + 0.45 * k, 198 * k, 2 * k)
s.lint([(x0 + 99.8 * k - 4 * k, my + 1.4 * k), (x0 + 99.8 * k + 4 * k, my + 1.4 * k)], 6)
s.tekst(x0 + ln * k / 2, y0 + 30 * k, "rij 1: 199,6 × 63,6", kleur=GRIJS)
s.tekst(x0 + ln * k / 2, y0 + 100 * k, "rij 2: 199,6 × 63,6", kleur=GRIJS)
s.wijzer(x0 + 1.2 * k, my - 1.5 * k, 40, -50, "2 geleiders op de wand C links (5 × 68)")
s.wijzer(x0 + (ln - 1.2) * k, my + 4 * k, -40, 50, "2 geleiders rechts; sleuf 2,9")
s.wijzer(x0 + 99.8 * k, my + 1.4 * k, 30, -50, "lusje op 99")
s.maat(x0 + 0.8 * k, y0 + br * k + 30, x0 + 199.2 * k, y0 + br * k + 30, "losse wand 198 (bekleed 198,4 × 2,4)", "onder")
s.maat(x0 + ln * k + 30, y0, x0 + ln * k + 30, my, "63,6", "rechts")
# rechts onder: vooraanzicht van de wand met het lusje, 68 + 15 omhoog
fx, fy, kk = 880, 560, 1.35
s.kop(fx + 99 * kk, fy - 160, "de wand, vooraanzicht")
s.rect(fx, fy - 68 * kk, 198 * kk, 68 * kk, PAPIER)
s.lint([(fx + 99 * kk - 4, fy - 68 * kk), (fx + 99 * kk - 4, fy - 68 * kk - 10), (fx + 99 * kk + 4, fy - 68 * kk - 10), (fx + 99 * kk + 4, fy - 68 * kk)], 3)
s.rect(fx, fy - 68 * kk - 15 * kk, 198 * kk, 68 * kk, "none", BLAUW, ' stroke-dasharray="4 3"')
s.lijn(fx + 198 * kk + 14, fy, fx + 198 * kk + 14, fy - 83 * kk, BLAUW, ' marker-end="url(#loop)"')
s.tekst(fx + 99 * kk, fy - 83 * kk - 8, "68 + 15 omhoog (LW3)", kleur=BLAUW)
s.maat(fx, fy + 22, fx + 198 * kk, fy + 22, "198 × 68", "onder")
s.voet(["De losse wand vervangt het vaste schot SL (199,5 × 68,5): 199,6 − 1,0 − 0,4 → 198 en 69,8 − 1,0 − 0,4 → 68 (V327: het lusje ligt plat onder een dek).",
        "Hij staat in 4 geleiders op de wanden C; de vakken blijven 199,6 × 63,6, een losse bak naast de wand rekent met 199,6 − 2 × 2,4 = 194,8 (LW4)."])
s.schrijf("losse-tussenwand.svg")

# 7. De nieuwe tekens: lint, lusje en geleider (LI1, LI2, GL1; W17) ------------------------------------------
s = S("LI1, LI2, GL1: de nieuwe tekens in de aftekentekening: lint, lusje en geleider (nieuw teken, akkoord bij STOP 1, W17)")
k = 4.0
# lint
x0, y0 = 80, 120
s.kop(x0 + 109 * k / 2, y0 - 10, "lint 8 × 109 (L = 69 + 2 × 20)")
s.rect(x0, y0 + 10, 109 * k, 8 * k, "url(#linnen)", BLAUW)
for xx in (x0, x0 + 89 * k):
    s.rect(xx, y0 + 10, 20 * k, 8 * k, "none", RAND, ' stroke-dasharray="3 2"')
s.tekst(x0 + 10 * k, y0 + 10 + 8 * k + 16, "20 lijm", kleur=GRIJS); s.tekst(x0 + 99 * k, y0 + 10 + 8 * k + 16, "20 lijm", kleur=GRIJS)
s.tekst(x0 + 54.5 * k, y0 + 10 + 8 * k + 16, "vrij 69", kleur=BLAUW)
s.tekst(x0 + 54.5 * k, y0 + 10 + 4 * k + 4, "lint", grootte=11)
s.tekst(x0, y0 + 10 + 8 * k + 40, "Op de klep en op de zijkant: een rechthoek 8 × 20 met linnenarcering en de letter van het lint (KT1).", "start", GRIJS)
# lusje
x1, y1 = 80, 380
s.kop(x1 + 140, y1 - 10, "lusje 8 × 40, dubbel gevouwen")
s.rect(x1, y1 + 10, 40 * k, 8 * k, "url(#linnen)", BLAUW)
s.lijn(x1 + 20 * k, y1 + 4, x1 + 20 * k, y1 + 16 + 8 * k, ROOD, ' stroke-dasharray="3 2"')
s.tekst(x1 + 20 * k, y1 + 32 + 8 * k, "vouw", kleur=ROOD)
ox = x1 + 40 * k + 80
s.rect(ox, y1 + 10, 30 * k, 3 * k, PAPIER)
s.lint([(ox + 30 * k - 10 * k, y1 + 10 + 1.5 * k), (ox + 30 * k + 6 * k, y1 + 10 + 1.5 * k), (ox + 30 * k + 9 * k, y1 + 10 - 2 * k), (ox + 30 * k + 6 * k, y1 + 10 - 4 * k), (ox + 30 * k - 10 * k, y1 + 10 - 0.5 * k)], 3)
s.tekst(ox + 15 * k, y1 + 10 + 3 * k + 18, "10 gelijmd, 10 steekt uit", kleur=GRIJS)
s.tekst(x1, y1 + 80, "In de aftekentekening: een driehoekje op de rand met de tekst \"lusje\" (LI2).", "start", GRIJS)
s.poly([(x1 + 260, y1 + 110), (x1 + 280, y1 + 110), (x1 + 270, y1 + 96)], "url(#linnen)", BLAUW)
s.lijn(x1 + 200, y1 + 110, x1 + 340, y1 + 110, RAND); s.tekst(x1 + 290, y1 + 106, "lusje", "start", ZWART, 11)
# geleider
x2, y2 = 700, 130
s.kop(x2 + 180, y2 - 20, "geleider (GL1): strook 5 breed, sleuf 2,9")
K = 12
s.rect(x2, y2, 1.2 * K, 20 * K, "url(#kras)", GRIJS)
s.rect(x2 + 1.2 * K, y2, 2.4 * K, 5.4 * K, PAPIER); s.rect(x2 + 1.4 * K, y2 + 0.2 * K, 2 * K, 5 * K)
s.rect(x2 + 1.2 * K, y2 + 8.3 * K, 2.4 * K, 5.4 * K, PAPIER); s.rect(x2 + 1.4 * K, y2 + 8.5 * K, 2 * K, 5 * K)
s.rect(x2 + 1.2 * K + 1.0 * K, y2 + 5.4 * K + 0.25 * K, 12 * K, 2.4 * K, PAPIER)
s.maat(x2 + 6.5 * K, y2 + 5.4 * K, x2 + 6.5 * K, y2 + 8.3 * K, "2,9", "rechts", ROOD)
s.maat(x2 + 4.2 * K, y2, x2 + 4.2 * K, y2 + 5.4 * K, "5", "rechts")
s.maat(x2 + 1.2 * K, y2 + 15 * K, x2 + 3.6 * K, y2 + 15 * K, "2,4", "onder")
s.tekst(x2 + 8 * K, y2 + 22 * K, "doorsnede; plaat 2 in de sleuf (bekleed 2,4)", kleur=GRIJS)
# geleider in de aftekentekening: twee lijnen met een pijl
ax, ay = 760, 520
s.rect(ax, ay, 260, 120, KARTON)
s.tekst(ax + 130, ay + 140, "wand C, binnenkant", kleur=GRIJS)
for xx in (ax + 100, ax + 147.4):
    s.rect(xx, ay, 30, 120, "#fff", RAND); s.tekst(xx + 15, ay + 64, "G", grootte=13)
s.lijn(ax + 130, ay + 20, ax + 147.4, ay + 20, ROOD, ' marker-start="url(#pijl)" marker-end="url(#pijl)"')
s.tekst(ax + 182, ay + 24, "sleuf 2,9", "start", ROOD, 11)
s.tekst(ax + 182, ay + 64, "G: geleider 5 × 68", "start", ZWART, 11)
s.kop(ax + 130, ay - 14, "in de aftekentekening")
s.voet(["Voorstel voor de tekens (W17: pas na het akkoord van STOP 1 in de code): het lint en het lusje als linnen (de arcering van het linnen van H8),",
        "de geleider als twee stroken met de sleuf ertussen. De kaarten van herzien krijgen ze; de oude kaarten veranderen niet (G22)."])
s.schrijf("nieuwe-tekens.svg")
print("7 schetsen in", UIT)
