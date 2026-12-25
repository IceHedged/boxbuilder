# Ronde 0.9.1 (versie 0.9.2), stap B: de schetsen in docs/0.9.2/schets (stijl van scripts/schets-086.cjs).
# Gebruik: python3 scripts/schets-092.py docs/0.9.2/schets && node scripts/svg-naar-png.cjs docs/0.9.2/schets
import sys, os
UIT = sys.argv[1]
KARTON, RAND, PAPIER, ROOD, GRIJS, ZWART, LINNEN, KRAFT = "#cfc6b4", "#3d3a35", "#efe9dc", "#d2462b", "#8a8478", "#222", "#9fb3c8", "#c9a36b"
def n(x):
    s = f"{x:.1f}".rstrip("0").rstrip(".")
    return s.replace(".", ",").replace("-", "−")
class S:
    def __init__(s, titel, w=1188, h=840):
        s.w, s.h, s.d = w, h, []
        s.d.append(f'<text x="20" y="30" font-size="17" font-weight="bold">{titel}</text>')
    def rect(s, x, y, w, h, fill=KARTON, stroke=RAND, extra=""):
        s.d.append(f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" fill="{fill}" stroke="{stroke}" stroke-width="1"{extra}/>')
    def poly(s, pts, fill=KARTON, stroke=RAND, extra=""):
        s.d.append(f'<polygon points="{" ".join(f"{a:.1f},{b:.1f}" for a,b in pts)}" fill="{fill}" stroke="{stroke}" stroke-width="1"{extra}/>')
    def lijn(s, x1, y1, x2, y2, kleur=ZWART, extra=""):
        s.d.append(f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{kleur}"{extra}/>')
    def tekst(s, x, y, t, anker="middle", kleur=ZWART, grootte=12, extra=""):
        s.d.append(f'<text x="{x:.1f}" y="{y:.1f}" font-size="{grootte}" text-anchor="{anker}" fill="{kleur}"{extra}>{t}</text>')
    def maat(s, x1, y1, x2, y2, t, kant="boven", kleur=ZWART):
        s.lijn(x1, y1, x2, y2, kleur, ' marker-start="url(#pijl)" marker-end="url(#pijl)"')
        if y1 == y2: s.tekst((x1 + x2) / 2, y1 - 4 if kant == "boven" else y1 + 14, t, kleur=kleur)
        else: s.tekst(x1 - 4 if kant == "links" else x1 + 4, (y1 + y2) / 2 + 4, t, "end" if kant == "links" else "start", kleur)
    def wijzer(s, x, y, dx, dy, t, kleur=ZWART):
        s.lijn(x, y, x + dx, y + dy, GRIJS); s.d.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="1.8" fill="{GRIJS}"/>')
        s.tekst(x + dx + (3 if dx >= 0 else -3), y + dy + 4, t, "start" if dx >= 0 else "end", kleur)
    def voet(s, regels):
        for i, r in enumerate(regels): s.tekst(20, s.h - 31 + 17 * i - 17 * (len(regels) - 2), r, "start", GRIJS)
    def schrijf(s, naam):
        kop = f'<svg xmlns="http://www.w3.org/2000/svg" width="{s.w}" height="{s.h}" viewBox="0 0 {s.w} {s.h}" font-family="DejaVu Sans, Libron, sans-serif"><rect width="{s.w}" height="{s.h}" fill="#fff"/><defs><marker id="pijl" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9" fill="none" stroke="#222" stroke-width="1.4"/></marker><marker id="loop" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 Z" fill="#222"/></marker><pattern id="kras" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#8a8478" stroke-width="1"/></pattern></defs>'
        open(os.path.join(UIT, naam), "w", encoding="utf8").write(kop + "".join(s.d) + "</svg>\n")

# 1. Losse bak: 2 tegen 1,5 (DI2, DI3) ---------------------------------------------------------------
def bak(s, x0, y0, k, t, Li, Hi, titel):
    p, cel, celh = 0.2, 118.6, 52.1
    buiten = Li + 2 * t; hk = Hi + t
    spel = (cel - (buiten + 2 * p)) / 2
    # de cel (wanden van de doos, grijs gestreept)
    s.rect(x0 - 8, y0, 8, celh * k, f"url(#kras)", GRIJS); s.rect(x0 + cel * k, y0, 8, celh * k, f"url(#kras)", GRIJS)
    s.lijn(x0 - 8, y0 + celh * k, x0 + cel * k + 8, y0 + celh * k, GRIJS)
    bx = x0 + (spel + p) * k; by = y0 + (celh - hk - p) * k
    s.rect(bx - p * k, by - p * k, (buiten + 2 * p) * k, (hk + 2 * p) * k, PAPIER)
    s.rect(bx, by, t * k, hk * k); s.rect(bx + (buiten - t) * k, by, t * k, hk * k)
    s.rect(bx + t * k, by + Hi * k, Li * k, t * k)
    s.rect(bx + t * k, by - p * k, Li * k, Hi * k + p * k, "#fff")
    s.tekst(x0 + cel * k / 2, y0 - 12, titel, grootte=13, extra=' font-weight="bold"')
    s.maat(bx + t * k, by + Hi * k * 0.45, bx + (t + Li) * k, by + Hi * k * 0.45, f"binnen {n(Li)}")
    s.maat(bx - p * k, y0 + celh * k + 28, bx + (buiten + p) * k, y0 + celh * k + 28, f"buiten bekleed {n(buiten + 2 * p)}", "onder")
    s.maat(x0, y0 + celh * k + 62, x0 + cel * k, y0 + celh * k + 62, f"cel {n(cel)}", "onder")
    s.wijzer(bx + t * k / 2, by + 4, 30, -30, f"wand {n(t)}", ROOD)
    s.maat(bx + t * k + 26, by + Hi * k, bx + t * k + 26, by, f"Hi {n(Hi)}", "rechts")
    # detail: de rechter onderhoek, 12×
    K = 12; dx0 = x0 + cel * k / 2 - 6 * K; dy0 = y0 + celh * k + 110
    s.tekst(dx0 + 6 * K, dy0 - 10, "detail rechter onderhoek (12:1)", kleur=GRIJS)
    s.rect(dx0 + 12 * K - 2, dy0, 10, 10 * K, "url(#kras)", GRIJS)  # wand van de doos (cel)
    wx = dx0 + (12 - spel - p - t) * K  # buitenkant van het karton min de breedte
    s.rect(wx - p * K + t * K - t * K, dy0, (t + 2 * p) * K, 10 * K - (p) * K, PAPIER)
    s.rect(wx, dy0, t * K, 10 * K - (p + t) * K + t * K - p * K)
    s.rect(dx0, dy0 + (10 - p - t) * K, 12 * K - (spel + p) * K - t * K, t * K)
    s.rect(dx0, dy0 + (10 - p) * K, 12 * K - spel * K, p * K, PAPIER)
    s.lijn(dx0, dy0 + 10 * K, dx0 + 12 * K + 8, dy0 + 10 * K, GRIJS)
    s.maat(wx, dy0 + 10 * K + 18, wx + t * K, dy0 + 10 * K + 18, f"{n(t)}", "onder", ROOD)
    s.maat(dx0 + (12 - spel) * K, dy0 + 3 * K, dx0 + 12 * K, dy0 + 3 * K, "")
    s.wijzer(dx0 + (12 - spel / 2) * K, dy0 + 3 * K, 30, 30, f"speling {n(spel)}")
    s.wijzer(wx - p * K / 2, dy0 + 2 * K, -40, -14, "papier 0,2")
s = S("DI2, DI3: de losse bak van de Naaidoos, vak 1, met dikte 2 en 1,5 (doorsnede langs de lengte)")
bak(s, 70, 110, 4.0, 2, 112, 48.5, "t = 2 (zoals het ontwerp)")
bak(s, 640, 110, 4.0, 1.5, 113, 49, "dikte 1,5")
s.voet(["De buitenmaat volgt de cel en de pasregel (MR4, MS1): bekleed 116,4 × 147,4 × 50,7 in beide gevallen, speling 1,1 per zijde.",
        "De dikte gaat naar binnen (V297): binnen 112 × 143 × 48,5 met t = 2, 113 × 144 × 49 met 1,5. MA1 113 × 144, MB1 116 × 50,5, MC1 144 × 50,5."])
s.schrijf("losse-bak-dikte.svg")

# 2. Steun 3: de cel smaller (DI2, dikteCel) ---------------------------------------------------------
def steun(s, x0, y0, k, ts, titel, rood=False):
    vak, h = 149.6, 47.5
    s.rect(x0 - 8, y0, 8, (h + 30) * k, "url(#kras)", GRIJS); s.rect(x0 + vak * k, y0, 8, (h + 30) * k, "url(#kras)", GRIJS)
    s.lijn(x0 - 8, y0 + (h + 30) * k, x0 + vak * k + 8, y0 + (h + 30) * k, GRIJS)
    y = y0 + 30 * k
    s.rect(x0, y, ts * k, h * k, KARTON if not rood else "#e7b3a6"); s.rect(x0 + (vak - ts) * k, y, ts * k, h * k, KARTON if not rood else "#e7b3a6")
    s.tekst(x0 + vak * k / 2, y0 - 10, titel, grootte=13, extra=' font-weight="bold"')
    cel = vak - 2 * ts
    s.maat(x0 + ts * k, y + h * k * 0.55, x0 + (vak - ts) * k, y + h * k * 0.55, f"cel niveau 1: {n(cel)}", kleur=ROOD if rood else ZWART)
    s.maat(x0, y0 + (h + 30) * k + 24, x0 + vak * k, y0 + (h + 30) * k + 24, f"vak {n(vak)}", "onder")
    s.wijzer(x0 + ts * k / 2, y + 30, 40, 40, f"steun {n(ts)} bekleed", ROOD if rood else ZWART)
    s.lijn(x0, y, x0 + vak * k, y, ROOD, ' stroke-dasharray="5 3"'); s.tekst(x0 + vak * k / 2, y - 6, "vloer van niveau 2", "middle", ROOD)
s = S("DI2: de steunen van niveau 2 met dikte 3 (Naaidoos, vak 1; doorsnede van achter naar voor)")
steun(s, 50, 130, 3.4, 2.4, "t = 2: ts = 2,4")
steun(s, 620, 130, 3.4, 3.4, "dikte 3: ts = 3,4", True)
s.voet(["De steun staat tegen de wand; de dikte groeit naar de cel toe. De cel van niveau 1 wordt 149,6 − 2 × 3,4 = 142,8 breed in plaats van 144,8:",
        "2 mm smaller. De app meldt dat (melding dikteCel, V303). Papier van de steun 134,5 × 98; draagvlak 3,4 − 1,1 = 2,3."])
s.schrijf("steun-dikte.svg")

# 3. Tussenbodem en dek van 3 (DK3, DK5) ------------------------------------------------------------
s = S("DK3, DK5: tussenbodem en dichte bovenkant met dikte 3 (doorsnede; de bovenkant blijft, de dikte groeit naar beneden)")
k = 3.6
def kolom(x0, y0, titel, boven, h, stuk, plaat, label, onder):
    s.tekst(x0 + 60, y0 - 34, titel, grootte=13, extra=' font-weight="bold"')
    s.rect(x0 - 10, y0, 10, h * k, "url(#kras)", GRIJS)
    yb = y0 + (h - boven) * k  # bovenkant van het dek/vloer
    s.rect(x0, yb + plaat * k + 0.2 * k, 14, (boven - plaat - 0.2) * k)  # steun
    s.rect(x0, yb, 130, plaat * k, PAPIER); s.rect(x0, yb + 0.2 * k, 130, (plaat - 0.4) * k)
    s.lijn(x0 - 10, y0 + h * k, x0 + 150, y0 + h * k, GRIJS)
    s.maat(x0 + 160, y0 + h * k, x0 + 160, yb + plaat * k + 0.2 * k, f"steun {n(stuk)}", "rechts")
    s.wijzer(x0 + 100, yb + plaat * k / 2, 50, -26, label)
    s.tekst(x0 + 60, y0 + h * k + 20, onder, kleur=GRIJS)
kolom(60, 170, "tussenbodem, t = 2", 47.6, 60, 45, 2.4, "vloer 47,6", "48 − 0,2 − 2,4 = 45,4 → 45")
kolom(330, 170, "tussenbodem 3", 47.6, 60, 44, 3.4, "vloer 47,6", "48 − 0,2 − 3,4 = 44,4 → 44")
def dek(x0, y0, titel, st, plaat, onder):
    h = 99.8; kk = 3.6
    s.tekst(x0 + 60, y0 - 34, titel, grootte=13, extra=' font-weight="bold"')
    s.rect(x0 - 10, y0, 10, h * kk, "url(#kras)", GRIJS)
    s.lijn(x0 - 10, y0 + h * kk, x0 + 150, y0 + h * kk, GRIJS)
    yb = y0 + (h - st - 0.2 - plaat) * kk
    s.rect(x0, yb + plaat * kk + 0.2 * kk, 14, st * kk)
    s.rect(x0, yb, 130, plaat * kk, PAPIER); s.rect(x0, yb + 0.2 * kk, 130, (plaat - 0.4) * kk)
    s.lijn(x0 - 10, y0, x0 + 150, y0, ROOD, ' stroke-dasharray="5 3"'); s.tekst(x0 - 12, y0 + 4, "wandrand 99,8", "end", ROOD)
    s.maat(x0 + 160, y0 + h * kk, x0 + 160, yb + plaat * kk + 0.2 * kk, f"deksteun {n(st)}", "rechts")
    s.wijzer(x0 + 90, yb + plaat * kk / 2, 20, 40, f"dek {n(st + 0.2)} – {n(st + 0.2 + plaat)}")
    s.tekst(x0 + 60, y0 + h * kk + 20, onder, kleur=GRIJS)
dek(640, 140, "dek, t = 2", 96.5, 2.4, "99,8 − 0,5 − 2,4 − 0,2 = 96,7 → 96,5")
dek(900, 140, "dek 3", 95.5, 3.4, "99,8 − 0,5 − 3,4 − 0,2 = 95,7 → 95,5")
s.voet(["Tussenbodem (DK3, DK4): de vloer erboven blijft 47,6; de steun wordt 1 mm korter. Dek (DK5, MS6): de bovenkant blijft 0,5 onder de wandrand",
        "op 99,1 (0,7 onder de rand: 0,5 plus de afronding van de deksteun); de deksteun wordt 95,5. Een bekleed dek van 3 is 3 + 2 × 0,2 = 3,4 dik (DK9). Naaidoos, vak 2 (cel 99,8 hoog)."])
s.schrijf("tussenbodem-en-dek-dikte.svg")

# 4. Klep 3: spleet g = 4, open en dicht (KP3, KP4, V298) -------------------------------------------
s = S("KP3, KP4: een klep van 3 in de Doos met luikjes, vak 1: de spleet g = 3 + 1 = 4 (V298), dicht en open")
k = 4.2
def klepdoorsnede(x0, y0, open_):
    # wand achter (links), scharniersteun, klep
    s.rect(x0, y0, 2.4 * k, 70 * k * 0.9, PAPIER); s.rect(x0 + 0.2 * k, y0, 2 * k, 70 * k * 0.9)
    yb = y0 + 0.5 * k
    s.rect(x0 + 2.4 * k, yb + 3.6 * k, 3.4 * k, 40 * k, KARTON)  # scharniersteun (bekleed 3,4)
    g = 4
    kx = x0 + (2.4 + g) * k
    if not open_:
        s.rect(kx, yb, 75 * k * 0.6, 3.4 * k, PAPIER); s.rect(kx, yb + 0.2 * k, 75 * k * 0.6, 3 * k)
        s.maat(x0 + 2.4 * k, yb - 16, kx, yb - 16, "g = 4")
        s.d.append(f'<path d="M{x0 + 2.4 * k - 10 * k * 0.4:.1f},{yb - 1:.1f} L{x0 + 2.4 * k:.1f},{yb - 1:.1f} Q{x0 + 2.4 * k + g * k / 2:.1f},{yb + 2:.1f} {kx:.1f},{yb - 1:.1f} L{kx + 10 * k * 0.6:.1f},{yb - 1:.1f}" fill="none" stroke="{LINNEN}" stroke-width="3"/>')
        s.wijzer(kx + 30, yb - 1, 90, -56, "linnen 21,6 × 71,5 ((4 − 2,4) + 2 × 10)")
        s.wijzer(kx + 120, yb + 1.7 * k, 30, 30, "klep 3, bekleed 3,4: 75,5 × 84")
        s.wijzer(x0 + 2.4 * k + 1.7 * k, yb + 30 * k, 40, 0, "scharniersteun")
    else:
        import math
        a = math.radians(100); L = 75 * k * 0.6
        px, py = kx, yb
        ux, uy = math.cos(a), -math.sin(a)
        vx, vy = math.sin(a), math.cos(a)
        T = 3.4 * k
        pts = [(px, py), (px + ux * L, py + uy * L), (px + ux * L + vx * T, py + uy * L + vy * T), (px + vx * T, py + vy * T)]
        s.poly(pts, PAPIER)
        s.d.append(f'<path d="M{x0 + 2.4 * k - 4:.1f},{yb - 1:.1f} Q{x0 + 2.4 * k + 2:.1f},{yb - 8:.1f} {px:.1f},{py - 1:.1f}" fill="none" stroke="{LINNEN}" stroke-width="3"/>')
        s.wijzer(px + ux * L * 0.6, py + uy * L * 0.6, 50, 0, "klep open (100°)")
        s.tekst(x0 + 90, yb + 26 * k, "De spleet g = 4 laat de klep", "start", GRIJS); s.tekst(x0 + 90, yb + 26 * k + 16, "met haar dikte 3,4 vrij draaien.", "start", GRIJS)
klepdoorsnede(90, 170, False)
klepdoorsnede(700, 420, True)
s.tekst(90, 90, "dicht", "start", grootte=13, extra=' font-weight="bold"'); s.tekst(700, 90, "open", "start", grootte=13, extra=' font-weight="bold"')
s.voet(["g = de grootste dikte van klep en scharniersteun + 1 (V298). 89,6 − 4 − 1,0 − 0,4 = 84,2 → 84: klep 75,5 × 84 (met t = 2: 75,5 × 85).",
        "Deksteun 69,8 − 0,5 − 3,4 − 0,2 = 65,7 → 65,5. Linnen (4 − 2,4) + 2 × 10 = 21,6 breed, 75,5 − 4 = 71,5 lang."])
s.schrijf("klep-dikte.svg")

# 5. Deurtje 3 (DT3, DT4, V299) ---------------------------------------------------------------------
s = S("DT3, DT4: een deurtje van 3 in de Doos met luikjes, vak 3 (vooraanzicht): g = 3 + 1 = 4 (V299)")
k = 5.2; x0, y0 = 260, 120
s.rect(x0 - 30, y0 - 30, 70 * k + 60, 56 * k + 60, KARTON)
s.rect(x0, y0, 70 * k, 56 * k, "#fff")
s.tekst(x0 + 35 * k, y0 - 38, "opening 70 × 56 (bekleed)", kleur=GRIJS)
dx = x0 + (0.4 + 1.0) * k; dy = y0 + 1.4 * k
s.rect(dx, dy, 64 * k, 53 * k, PAPIER)
s.tekst(dx + 32 * k, dy + 26 * k, "deurtje 64 × 53", grootte=14)
gx = dx + 64 * k
s.rect(gx + 0.2 * k, y0 + 3.5 * k, 4 * k + 20 * k * 0.0, 49 * k, LINNEN, extra=' opacity="0.8"')
s.rect(gx - 10 * k, y0 + 3.5 * k, 24 * k, 49 * k, "none", "#5b7590", ' stroke-dasharray="4 3"')
s.maat(gx, y0 + 56 * k + 40, gx + 4 * k, y0 + 56 * k + 40, "g = 4", "onder")
s.maat(dx, y0 + 56 * k + 72, dx + 64 * k, y0 + 56 * k + 72, "deurtje 64", "onder")
s.wijzer(gx + 12 * k, y0 + 10 * k, 60, -30, "linnen 24 × 49 ((4 + 2 × 10) × (53 − 4))")
s.wijzer(dx - 0.5 * k, y0 + 40 * k, -70, 20, "speling 1,0 (MS5)")
s.tekst(gx + 2 * k, y0 + 56 * k + 112, "scharnierzijde", kleur=GRIJS)
s.voet(["De buitenkant van het deurtje blijft vlak met de buitenkant van de wand (DT3, K4); de dikte groeit naar binnen.",
        "70 − 0,4 − 1,0 − 4 − 0,4 = 64,2 → 64: deurtje 64 × 53 (met t = 2: 65 × 53). Linnen (4 + 2 × 10) × (53 − 4) = 24 × 49."])
s.schrijf("deurtje-dikte.svg")

# 6. Looprichting: de pijl met ≋ (LP2, V306) -- nieuw teken, W17 -------------------------------------
s = S("LP2: het teken voor de looprichting: een pijl met ≋ (V306; nieuw teken, akkoord bij STOP 1, W17)")
mm = 3.0  # px per mm op papier (A4-vel op schaal)
# links: P1 van de Lege basisdoos, kruis 382 × 312 op schaal 1:2,5 voor de schets
def kruis(x0, y0, sc):
    L, W, H, h = 200, 130, 91, 0  # ruwe kruisvorm: bodem 200 × 130, armen
    a, b = 382, 312
    ax, ay = (a - 200) / 2, (b - 130) / 2
    pts = [(ax, 0), (ax + 200, 0), (ax + 200, ay), (a, ay), (a, ay + 130), (ax + 200, ay + 130), (ax + 200, b), (ax, b), (ax, ay + 130), (0, ay + 130), (0, ay), (ax, ay)]
    s.poly([(x0 + p * sc, y0 + q * sc) for p, q in pts], PAPIER)
    s.rect(x0 + ax * sc, y0 + ay * sc, 200 * sc, 130 * sc, "none", GRIJS, ' stroke-dasharray="4 3"')
    return x0 + a * sc / 2, y0 + b * sc / 2
cx, cy = kruis(40, 90, 1.15)
def pijl(cx, cy, lengte_px, richting="y"):
    h = lengte_px / 2
    if richting == "y":
        s.lijn(cx, cy - h, cx, cy - 9, ZWART, ' stroke-width="1.6" marker-start="url(#loop)"'); s.lijn(cx, cy + 9, cx, cy + h, ZWART, ' stroke-width="1.6" marker-end="url(#loop)"')
        s.tekst(cx, cy + 6, "≋", grootte=3 * mm * 1.6)
    else:
        s.lijn(cx - h, cy, cx - 9, cy, ZWART, ' stroke-width="1.6" marker-start="url(#loop)"'); s.lijn(cx + 9, cy, cx + h, cy, ZWART, ' stroke-width="1.6" marker-end="url(#loop)"')
        s.tekst(cx, cy + 6, "≋", grootte=3 * mm * 1.6)
pijl(cx, cy + 22, 12 * mm * 1.6)
s.tekst(cx, cy - 22, "P1", grootte=14, extra=' font-weight="bold"')
s.tekst(cx, 90 + 312 * 1.15 + 22, "P1 buitenpapier, kruis 382 × 312: looprichting y (H5)", kleur=GRIJS)
# rechts: de maten van het teken, vergroot
X = 680
s.tekst(X + 150, 90, "het teken, vergroot (2:1)", grootte=13, extra=' font-weight="bold"')
pijl(X + 60, 230, 12 * mm * 2 * 1.0 * 2.0 / 2, "y")
s.maat(X + 20, 230 + 36, X + 20, 230 - 36, "12 mm", "links")
s.maat(X + 110, 230 + 9, X + 110, 230 - 9, "≋ 3 mm", "rechts")
s.tekst(X + 210, 140, "punt aan beide einden", "start", GRIJS); s.tekst(X + 210, 158, "≋ in het midden van de pijl", "start", GRIJS)
s.tekst(X + 210, 176, "langs de looprichting", "start", GRIJS); s.tekst(X + 210, 194, "raakt geen label en geen maat (BC39)", "start", GRIJS)
# vrij deel: geen pijl
s.rect(X + 10, 330, 140, 90, KARTON); s.tekst(X + 80, 380, "A 200 × 130", grootte=12)
s.tekst(X + 80, 440, "vrij: geen pijl", kleur=GRIJS)
# klein deel: pijl naast het label
s.rect(X + 200, 360, 40, 30, PAPIER); s.tekst(X + 220, 380, "P7", grootte=11)
pijl(X + 290, 375, 12 * mm, "x")
s.tekst(X + 260, 440, "kleiner dan 20 mm: pijl naast het label", kleur=GRIJS)
s.voet(["De aftekentekening en de indeling tonen de looprichting x of y van elk deel met deze pijl in het midden van het deel (LP2).",
        "12 mm op papier, ≋ 3 mm hoog; alleen op de kaarten van herzien (G22, V309). Het snijoverzicht noemt x of y in de kolom Looprichting."])
s.schrijf("looprichting.svg")

# 7. Tegenkasjeren (TG2, V308) -- nieuw staal kraftpapier ---------------------------------------------
s = S("TG1, TG2: tegenkasjeren van de dichte bovenkant 198 × 128 (doorsnede; nieuw staal kraftpapier, W17)")
k = 2.6; x0 = 80
def plaat(y, kraft, papier, gewicht=False, titel=""):
    s.tekst(x0, y - (70 if gewicht else 24), titel, "start", grootte=13, extra=' font-weight="bold"')
    s.rect(x0, y, 198 * k, 2 * k * 2.5)
    if kraft: s.rect(x0 + 2 * k, y + 2 * k * 2.5, 194 * k, 3, KRAFT, "#7a5c2e")
    if papier: s.rect(x0 - 3, y - 3, 198 * k + 6, 3, PAPIER)
    if gewicht:
        s.rect(x0 + 40, y - 3 - 50, 198 * k - 80, 50, "#888", "#444"); s.tekst(x0 + 198 * k / 2, y - 22, "gewicht", kleur="#fff")
dy = 130
plaat(dy, False, False, titel="1. de plaat, kaal (aan één kant bekleed: 253,44 cm² > 100: melding, TG1)")
plaat(dy + 190, True, False, True, titel="2. kraftpapier 194 × 124 op de kale kant, drogen onder gewicht")
plaat(dy + 330, True, True, titel="3. daarna de andere kant bekleden")
s.maat(x0 + 2 * k, dy + 190 + 2 * k * 2.5 + 22, x0 + 196 * k, dy + 190 + 2 * k * 2.5 + 22, "kraft 194 = 198 − 2 × 2", "onder")
s.maat(x0, dy + 2 * k * 2.5 + 22, x0 + 198 * k, dy + 2 * k * 2.5 + 22, "karton 198", "onder")
# staal kraftpapier
s.rect(820, 120, 90, 60, KRAFT, "#7a5c2e"); s.tekst(865, 200, "staal kraftpapier", kleur=GRIJS)
s.tekst(865, 216, "(nieuw, onder Hulpmiddelen)", kleur=GRIJS)
# drogen-symbool (bestaand: klokje)
s.d.append('<circle cx="865" cy="290" r="18" fill="none" stroke="#222" stroke-width="1.6"/><line x1="865" y1="290" x2="865" y2="278" stroke="#222" stroke-width="1.6"/><line x1="865" y1="290" x2="874" y2="294" stroke="#222" stroke-width="1.6"/>')
s.tekst(865, 326, "drogen", kleur=GRIJS)
s.voet(["Kiest de gebruiker \"Tegenkasjeren\" (TG2), dan krijgt de stuklijst kraftpapier van de plaat min 2 rondom: (198 − 2 × 2) × (128 − 2 × 2) = 194 × 124 (V308).",
        "De stap \"Tegenkasjeren\" komt vóór \"dichte bovenkant bekleden\", met drogen en een gewicht. Beide kanten trekken dan even hard: de plaat blijft vlak."])
s.schrijf("tegenkasjeren.svg")
