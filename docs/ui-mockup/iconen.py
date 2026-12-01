# Iconen voor StabApp Studio (plan UI-vernieuwing, 6.3). Raster 24 x 24, lijn 2,5, rechte uiteinden.
# IR3: pijlpunt = gevulde gelijkbenige driehoek, breedte 6,5, lengte 4,5 (zoals repeat).
import math, os, sys

UIT = sys.argv[1]
os.makedirs(UIT, exist_ok=True)

LIJN = 2.5
PUNT_B = 6.5
PUNT_L = 4.5


def f(v):
    s = f"{v:.2f}".rstrip("0").rstrip(".")
    return "0" if s in ("-0", "") else s


def norm(dx, dy):
    n = math.hypot(dx, dy)
    return dx / n, dy / n


def kop(tip, richting):
    """Pijlpunt (IR3). Geeft (polygon, basis): de schacht eindigt in de basis."""
    dx, dy = norm(*richting)
    bx, by = tip[0] - PUNT_L * dx, tip[1] - PUNT_L * dy
    px, py = -dy, dx
    h = PUNT_B / 2
    pts = [tip, (bx + h * px, by + h * py), (bx - h * px, by - h * py)]
    poly = f'<path class="v" d="M{f(pts[0][0])} {f(pts[0][1])}L{f(pts[1][0])} {f(pts[1][1])}L{f(pts[2][0])} {f(pts[2][1])}Z"/>'
    # schacht loopt 0,6 in de punt door (geen naad)
    return poly, (bx + 0.6 * dx, by + 0.6 * dy)


def pijl(start, tip):
    poly, b = kop(tip, (tip[0] - start[0], tip[1] - start[1]))
    return f'<path d="M{f(start[0])} {f(start[1])}L{f(b[0])} {f(b[1])}"/>' + poly


def pad_pijl(d, tip, richting):
    """d = pad zonder het laatste stuk; het pad loopt recht door naar de basis van de punt."""
    poly, b = kop(tip, richting)
    return f'<path d="{d}L{f(b[0])} {f(b[1])}"/>' + poly


def boog_pijl(p0, c1, c2, tip):
    """Kubische boog die eindigt in een pijlpunt; richting = raaklijn aan het eind."""
    r = (tip[0] - c2[0], tip[1] - c2[1])
    poly, b = kop(tip, r)
    sx, sy = b[0] - tip[0], b[1] - tip[1]
    d = f"M{f(p0[0])} {f(p0[1])}C{f(c1[0])} {f(c1[1])} {f(c2[0]+sx)} {f(c2[1]+sy)} {f(b[0])} {f(b[1])}"
    return f'<path d="{d}"/>' + poly


def verbind(p, q, r):
    """Lijn tussen twee cirkels met straal r (lijn stopt aan de rand)."""
    dx, dy = norm(q[0] - p[0], q[1] - p[1])
    a = (p[0] + r * dx, p[1] + r * dy)
    b = (q[0] - r * dx, q[1] - r * dy)
    return f'<path d="M{f(a[0])} {f(a[1])}L{f(b[0])} {f(b[1])}"/>'


def cirkel(x, y, r, vol=False):
    return f'<circle {"class=\"v\" " if vol else ""}cx="{f(x)}" cy="{f(y)}" r="{f(r)}"/>'


def rect(x, y, w, h, vol=False):
    return f'<rect {"class=\"v\" " if vol else ""}x="{f(x)}" y="{f(y)}" width="{f(w)}" height="{f(h)}"/>'


def p(d, vol=False):
    return f'<path {"class=\"v\" " if vol else ""}d="{d}"/>'


def tandwiel():
    pts = []
    n = 8
    for i in range(n):
        a0 = 2 * math.pi * i / n
        for da, r in ((-0.22, 7.2), (-0.13, 9.5), (0.13, 9.5), (0.22, 7.2)):
            a = a0 + da
            pts.append((12 + r * math.cos(a), 12 + r * math.sin(a)))
    d = "M" + "L".join(f"{f(x)} {f(y)}" for x, y in pts) + "Z"
    return p(d) + cirkel(12, 12, 2.9)


def ster(vol):
    pts = []
    for i in range(10):
        a = -math.pi / 2 + i * math.pi / 5
        r = 9 if i % 2 == 0 else 4
        pts.append((12 + r * math.cos(a), 12.6 + r * math.sin(a)))
    return p("M" + "L".join(f"{f(x)} {f(y)}" for x, y in pts) + "Z", vol)


# ------------------------------------------------------------------ de set
I = {}

# --- omgezet uit de 34 PNG's (6.1)
I["selection"] = p("M15 3H3V15", False).replace("<path", '<path stroke-dasharray="3 2.5"') + p("M20 3V9M3 20H9") + p("M11 11L21 15L16.5 16.5L15 21Z", True)
I["move"] = (pijl((12, 12), (12, 2)) + pijl((12, 12), (12, 22)) + pijl((12, 12), (2, 12)) + pijl((12, 12), (22, 12)))
I["copy"] = p("M7 7V4H20V17H17") + rect(4, 7, 13, 13)
I["line"] = cirkel(6, 18, 2.6) + cirkel(18, 6, 2.6) + verbind((6, 18), (18, 6), 2.6)
I["hole"] = cirkel(12, 12, 8.5) + cirkel(12, 12, 3, True)
I["knot"] = p("M2 16H8C14 16 16.5 5.5 12 5.5C7.5 5.5 10 16 16 16H22")
I["tie-off"] = p("M2 15H8.5M15.5 15H22") + cirkel(12, 12.2, 3.7) + cirkel(12, 15, 1.6, True)
I["eraser"] = p("M14.5 4L20.5 10L11.5 19H7.5L3.5 15Z") + p("M9 9.5L15 15.5") + p("M11.5 19H21")
I["delete"] = p("M3.5 6H20.5M9 6V3.5H15V6M5.5 6L6.5 21H17.5L18.5 6M10 10V17M14 10V17")
I["undo"] = pad_pijl("M14 19H11", (2.5, 9), (-1, 0)).replace('d="M14 19H11L', 'd="M8 19H14.5C17.5 19 20 16.8 20 14C20 11.2 17.5 9 14.5 9L')
I["redo"] = pad_pijl("M10 19H13", (21.5, 9), (1, 0)).replace('d="M10 19H13L', 'd="M16 19H9.5C6.5 19 4 16.8 4 14C4 11.2 6.5 9 9.5 9L')
I["flip"] = p("M9.5 6.5L3 4V20L9.5 17.5Z") + p("M14.5 6.5L21 4V20L14.5 17.5Z", True) + '<path stroke-dasharray="2.5 2" d="M12 1.5V22.5"/>'
I["row_of_copies"] = p("M2 12L6 8L10 12L6 16Z") + p("M8.5 12L12.5 8L16.5 12L12.5 16Z").replace("M8.5", "M10.2") + p("M14 12L18 8L22 12L18 16Z", True)
I["row_of_copies"] = p("M2 12L5.5 8.5L9 12L5.5 15.5Z") + p("M8 12L11.5 8.5L15 12L11.5 15.5Z") + p("M14.5 12L18.25 8.25L22 12L18.25 15.75Z", True)
I["insert_motif"] = p("M10 4H4V20H20V14") + rect(14, 2.5, 7.5, 7.5, True) + pijl((15.5, 8.5), (7.5, 16.5))
I["resize"] = p("M3 11V3H21V21H13") + rect(3, 14, 7, 7) + pijl((11, 13), (19, 5))
I["ruler"] = rect(2.5, 7, 19, 10) + p("M6.5 7V10.5M10.5 7V12.5M14.5 7V10.5M18.5 7V12.5") + rect(2.5, 14.5, 19, 2.5, False).replace("<rect", '<rect class="v"').replace('height="2.5"', 'height="1.3"').replace('y="14.5"', 'y="15.7"').replace('width="19"', 'width="0"')
I["ruler"] = rect(2.5, 7, 19, 10) + p("M6.5 7V10.5M10.5 7V12.5M14.5 7V10.5M18.5 7V12.5")
I["achterkant"] = p("M10.5 6.5V3H19V15.5H16") + rect(6, 6.5, 9, 12, False) + boog_pijl((3, 12), (1.5, 20), (14, 22), (21.5, 16))
I["achterkant"] = p("M11 6V3H19.5V15.5H17") + rect(6.5, 6, 9.5, 12.5) + boog_pijl((3.5, 13.5), (2, 20.5), (14, 22.5), (22, 18))
I["turn_upright"] = pad_pijl("M7 21.5V11C7 9.3 8.3 8 10 8", (21.5, 8), (1, 0))
I["fit_to_frame"] = p("M3 8.5V3H8.5M15.5 3H21V8.5M21 15.5V21H15.5M8.5 21H3V15.5") + pijl((12, 12), (6.5, 6.5)) + pijl((12, 12), (17.5, 17.5))
I["calibrate"] = p("M3.5 3V20.5H21Z") + p("M8 20.5V16.5M12 20.5V17.5M16 20.5V16.5")
I["needle"] = p("M3 21L16.5 6.5C17.6 5.3 19.5 5.6 19.5 7.3C19.5 8 19.1 8.6 18.6 9Z") + p("M17.3 7.3L17.8 7.8", False) + p("M19.3 5.6C22.5 9 21 17 12 18.5")
I["needle"] = p("M3 21L16.3 6.3C17.5 5 19.6 5.3 19.6 7.2C19.6 8 19.2 8.6 18.5 9.2Z") + cirkel(17.8, 7.4, 0.7, True) + p("M20.5 6C23 11 19.5 18.5 11 19")
I["rope"] = p("M3 12C3 7.5 9.5 7.5 12 12C14.5 16.5 21 16.5 21 12C21 7.5 14.5 7.5 12 12C9.5 16.5 3 16.5 3 12Z")
I["diagram"] = p("M5 3H19V21H5Z") + p("M8.5 16.5L10.7 9.5L13.3 14.5L15.5 7.5") + cirkel(8.5, 16.5, 1.7, True) + cirkel(15.5, 7.5, 1.7, True)
I["check-export"] = cirkel(10, 10, 7) + p("M6.8 10.2L9 12.4L13.2 7.8") + p("M15 15L21 21")
I["export"] = p("M10 4H4V20H20V14") + boog_pijl((8.5, 16), (8.5, 10), (12, 7), (21.5, 7))
I["import"] = p("M3.5 14V20.5H20.5V14") + pijl((12, 2.5), (12, 17))
I["save"] = p("M3.5 3.5H16.5L20.5 7.5V20.5H3.5Z") + rect(8, 3.5, 6.5, 4.5, True) + p("M7 20.5V14H17V20.5")
I["new-document"] = p("M13.5 3H4.5V21H19.5V9M13.5 3V9H19.5M13.5 3L19.5 9") + p("M12 11.5V18.5M8.5 15H15.5")
I["rename"] = p("M9 7.5H3.5V16.5H9M15 7.5H20.5V16.5H15") + p("M12 4V20M9 4H15M9 20H15")
I["find_in_folder"] = p("M2.5 5H9L11 7.5H21.5V19.5H2.5Z") + cirkel(11.5, 13, 3.2) + p("M13.8 15.3L17 18.5")
I["library"] = rect(3, 4, 4.5, 16.5) + rect(10, 4, 4.5, 16.5) + p("M16.3 5.2L20.6 4.2L22.3 19.8L18 20.8Z")
I["library"] = rect(2.5, 4, 4.5, 16.5) + rect(9.5, 4, 4.5, 16.5, True) + p("M16 5.3L19.6 4.2L22 19.6L18.4 20.7Z")
I["studio"] = p("M4 20L5 15.5L15.5 5L19 8.5L8.5 19Z") + p("M4 20L5 15.5L8.5 19Z", True) + p("M13 7.5L16.5 11") + p("M13.5 20.5H21")
I["patterns"] = (cirkel(5.5, 18, 2.4) + cirkel(9.8, 6, 2.4) + cirkel(14.2, 18, 2.4) + cirkel(18.5, 6, 2.4, True)
                 + verbind((5.5, 18), (9.8, 6), 2.4) + verbind((9.8, 6), (14.2, 18), 2.4) + verbind((14.2, 18), (18.5, 6), 2.4))
I["box"] = rect(2.5, 4, 19, 5) + p("M4 9V20.5H20V9") + rect(9, 11.5, 6, 2.5, True)
I["repeat"] = pad_pijl("M3.5 12V10C3.5 8.3 4.8 7 6.5 7", (21.5, 7), (1, 0)) + pad_pijl("M20.5 12V14C20.5 15.7 19.2 17 17.5 17", (2.5, 17), (-1, 0))

# --- nieuw (6.4) en voor de bediening
I["paste"] = p("M8 5H5V21H19V5H16") + rect(8, 3, 8, 4, True) + p("M8.5 12H15.5M8.5 16H13")
I["nummers"] = p("M9.5 3.5L8 20.5M16 3.5L14.5 20.5M4 9H20.5M3.5 15H20")
I["raster"] = rect(3, 3, 18, 18) + p("M9 3V21M15 3V21M3 9H21M3 15H21")
I["hand"] = p("M7.5 13V6.5C7.5 4.5 10 4.5 10 6.5V11.5M10 11V4.5C10 2.5 12.5 2.5 12.5 4.5V11M12.5 11V5.5C12.5 3.5 15 3.5 15 5.5V11.5M15 11.5V8C15 6 17.5 6 17.5 8V15C17.5 19 15 21.5 11.5 21.5C9 21.5 7.5 20.5 6 18.5L3.5 14.5C2.5 13 4.5 11.5 5.8 12.8L7.5 14.5")
I["zoom"] = cirkel(10, 10, 7) + p("M15 15L21 21") + p("M10 6.8V13.2M6.8 10H13.2")
I["ware-grootte"] = p("M3 7.5L6 5V19.5") + cirkel(12, 9.5, 1.5, True) + cirkel(12, 15.5, 1.5, True) + p("M15.5 7.5L18.5 5V19.5")
I["foto"] = rect(2.5, 4.5, 19, 15) + p("M2.5 17L8.5 11L13 15.5L15.5 13L21.5 18.5") + cirkel(16, 9, 2, True)
I["versies"] = boog_pijl((12, 3), (7, 3), (3, 7), (3, 12)).replace("", "")
# klok met pijl: open boog (driekwart cirkel) eindigt in een pijlpunt, wijzers in het midden
_r = 8.5
_a0, _a1 = math.radians(-60), math.radians(200)
def _pt(a): return (12 + _r * math.cos(a), 12 + _r * math.sin(a))
_s, _e = _pt(_a0), _pt(_a1)
_tan = (-math.sin(_a1), math.cos(_a1))  # richting met de klok mee
_poly, _b = kop((_e[0] + 1.2 * _tan[0], _e[1] + 1.2 * _tan[1]), _tan)
I["versies"] = (f'<path d="M{f(_b[0])} {f(_b[1])}A{_r} {_r} 0 1 0 {f(_s[0])} {f(_s[1])}"/>' + _poly + p("M12 7.5V12.5L15 14.5"))
I["controles"] = p("M12 2.5L20 5.5V11.5C20 16 16.5 19.5 12 21.5C7.5 19.5 4 16 4 11.5V5.5Z") + p("M8.3 12L11 14.7L15.8 9.3")
I["reeks"] = p("M10.5 5H21M10.5 12H21M10.5 19H17") + pijl((5, 3), (5, 21.5))
I["modules"] = rect(2.5, 13, 8, 8) + rect(13.5, 13, 8, 8) + rect(8, 2.5, 8, 8, True)
I["notities"] = p("M4 3.5H20V15L14.5 20.5H4Z") + p("M14.5 20.5V15H20") + p("M7.5 8.5H16.5M7.5 12H13")
I["stap"] = rect(3, 3, 18, 18) + cirkel(8, 16, 1.9, True) + cirkel(16, 8, 1.9) + verbind((8, 16), (16, 8), 1.9)
I["motieven"] = (cirkel(12, 12, 2.6, True) + cirkel(12, 4.2, 2) + cirkel(19.8, 12, 2) + cirkel(12, 19.8, 2) + cirkel(4.2, 12, 2)
                 + verbind((12, 12), (12, 4.2), 2.6).replace("", "") )
I["motieven"] = (cirkel(12, 12, 2.4, True) + cirkel(12, 4.5, 2.2) + cirkel(19.5, 12, 2.2) + cirkel(12, 19.5, 2.2) + cirkel(4.5, 12, 2.2)
                 + p("M14.4 9.6L17.1 6.9M9.6 9.6L6.9 6.9M14.4 14.4L17.1 17.1M9.6 14.4L6.9 17.1").replace("M14.4 9.6L17.1 6.9M9.6 9.6L6.9 6.9M14.4 14.4L17.1 17.1M9.6 14.4L6.9 17.1", "M12 9.6V6.7M14.4 12H17.3M12 14.4V17.3M9.6 12H6.7"))
I["schaar"] = cirkel(6.5, 17, 3) + cirkel(17.5, 17, 3) + p("M8.5 14.8L18 2.5M15.5 14.8L6 2.5")
I["zoeken"] = cirkel(10, 10, 7) + p("M15 15L21 21")
I["filter"] = p("M3 4H21L14 12.5V20.5L10 18V12.5Z")
I["sorteren"] = pijl((7, 21), (7, 2.5)) + pijl((17, 3), (17, 21.5))
I["afdrukken"] = p("M6.5 9V3H17.5V9") + p("M6.5 17H3V9H21V17H17.5") + rect(6.5, 14, 11, 7.5) + cirkel(17.5, 12, 0.01)
I["afdrukken"] = p("M6.5 9V3H17.5V9") + p("M6.5 17H3V9H21V17H17.5") + rect(6.5, 13.5, 11, 7.5, False)
I["zip"] = p("M4 3H20V21H4Z") + p("M12 3V6M12 9V12", False).replace("<path", '<path stroke-width="2.5"') + rect(10, 12, 4, 5, True) + p("M9.5 5H12M12 7.5H14.5M9.5 10H12")
I["zip"] = p("M4 3H20V21H4Z") + p("M10 4.5H12.5M11.5 7.5H14M10 10.5H12.5") + rect(9.5, 13, 5, 5.5, True)
I["instellingen"] = tandwiel()
I["taal"] = cirkel(12, 12, 9) + p("M3 12H21") + p("M12 3C8 7.5 8 16.5 12 21C16 16.5 16 7.5 12 3Z")
I["naaiproef"] = p("M6 3H18M6 21H18") + p("M8 3V21M16 3V21") + p("M8 8L16 10M8 12L16 14M8 16L16 18").replace("M8 8L16 10M8 12L16 14M8 16L16 18", "M8 9L16 7M8 13L16 11M8 17L16 15")
I["afspelen"] = p("M6.5 3.5L20 12L6.5 20.5Z", True)
I["pauze"] = p("M8 4V20M16 4V20")
I["vorige"] = pijl((21, 12), (2.5, 12))
I["volgende"] = pijl((3, 12), (21.5, 12))
I["begin"] = p("M4.5 4V20") + p("M20 4.5V19.5L8 12Z", True)
I["eind"] = p("M19.5 4V20") + p("M4 4.5V19.5L16 12Z", True)
I["slot"] = rect(4.5, 10.5, 15, 10.5) + p("M8 10.5V7.5C8 2.5 16 2.5 16 7.5V10.5") + rect(10.75, 13.5, 2.5, 4.5, True)
I["help"] = cirkel(12, 12, 9) + p("M9 9.5C9 5.5 15 5.5 15 9.5C15 12 12 12 12 14.5") + cirkel(12, 17.6, 1.5, True)
I["terug"] = pijl((21, 12), (2.5, 12)).replace('d="M21 12', 'd="M21 12')
I["terug"] = pad_pijl("M21 18V14.5C21 13.1 19.9 12 18.5 12", (2.5, 12), (-1, 0))
I["omslag"] = p("M13 3V21", False).replace("<path", '<path stroke-dasharray="2.5 2"') + p("M3 6.5H17.5C19.5 6.5 21 8 21 10V14C21 16 19.5 17.5 17.5 17.5H8") + cirkel(6, 17.5, 2.4, True)
I["gereedschap"] = rect(3, 3, 18, 18) + p("M3 8H21") + rect(6, 11, 4.5, 4.5, True) + rect(13.5, 11, 4.5, 4.5)
I["sluiten"] = p("M5.5 5.5L18.5 18.5M18.5 5.5L5.5 18.5")
I["goed"] = p("M4 12.5L9.5 18L20 6.5")
I["fout"] = cirkel(12, 12, 8, True)
I["waarschuwing"] = p("M12 3.5L21.5 20H2.5Z")
I["ster"] = ster(False)
I["ster-vol"] = ster(True)
I["meer"] = p("M5 6L11 12L5 18M13 6L19 12L13 18")
I["map"] = p("M2.5 5H9L11 7.5H21.5V19.5H2.5Z")
I["hoek45"] = p("M3.5 20.5H21M3.5 20.5L17 7") + p("M11 20.5C11 18.5 10 16.6 8.8 15.2")
I["weven"] = p("M3 8C8 8 9 16 12 16C15 16 16 8 21 8") + p("M3 16C5.5 16 6.8 13.5 8 11.8M16 12.2C17.2 10.5 18.5 8 21 8").replace("M16 12.2C17.2 10.5 18.5 8 21 8", "M16 12.2C17.2 14 18.5 16 21 16")
I["kruising"] = p("M3 3L21 21") + p("M21 3L14.5 9.5M9.5 14.5L3 21")


# --- vereenvoudigd na het proefblad (te druk op 20 px)
I["achterkant"] = rect(7, 2.5, 10, 13) + boog_pijl((3.5, 10.5), (2, 19.5), (13, 21.5), (21.5, 16.5))
I["hand"] = p("M7.5 5V16C7.5 19 9.5 21 12 21C14.5 21 16.5 19 16.5 16V5.5M12 3V12") + p("M7.5 15.5L3.5 11.5")
I["naaiproef"] = p("M5 3.5H19M5 20.5H19") + p("M8.5 3.5V20.5M15.5 3.5V20.5") + p("M8.5 9.5H15.5M8.5 14.5H15.5")
I["omslag"] = '<path stroke-dasharray="2.5 2" d="M14 2V22"/>' + p("M6 12L8 7H16C19.5 7 21 9 21 12C21 15 19.5 17 16 17H8Z") + cirkel(5.5, 12, 2.4, True)
I["zip"] = p("M3 8L6 3.5H18L21 8V20.5H3Z") + p("M3 8H21") + rect(10, 8, 4, 6, True)

# --- ronde 2: opmerkingen van de gebruiker (1 dec)
R2 = math.sqrt(0.5)
def draai(c, d, n, pts):
    """Punten (u langs d, v langs n) rond middelpunt c."""
    return [(c[0] + u * d[0] + v * n[0], c[1] + u * d[1] + v * n[1]) for u, v in pts]
def veelhoek(pts, vol=True):
    return p("M" + "L".join(f"{f(x)} {f(y)}" for x, y in pts) + "Z", vol)

# Selecteren: kader met gelijke streepjes (alle stukken 3,5 lang, ook de hoeken), cursor rechtsonder
I["selection"] = p("M3 4.75V3H4.75M8.25 3H11.75M15.25 3H17V4.75M17 8.25V11.75M3 8.25V11.75M3 15.25V17H4.75M8.25 17H11.25") + p("M12 12L21.5 15.6L17.3 17.3L15.6 21.5Z", True)
# Afhechtlijn: draad van de knoop (gevuld) naar het gat (open), met een dwarse steek; anders dan Knoop
I["tie-off"] = cirkel(5, 12, 2.8, True) + cirkel(19, 12, 2.6) + p("M7.5 12H16.4") + p("M12 7.5V16.5")
# Millimeters: winkelhaak (L) zoals het origineel; streepjes gelijk verdeeld op beide armen (elke 4)
I["ruler"] = p("M3 3H21V10H10V21H3Z") + p("M3 3L10 10") + p("M13.5 3V6.5M17.5 3V6.5M3 13.5H6.5M3 17.5H6.5")
# Bibliotheek: drie boeken zoals het origineel (gevuld)
I["library"] = (p("M3.2 3.5H6.8V20.5H3.2Z", True) + p("M9.2 3.5H12.8V20.5H9.2Z", True)
                + veelhoek(draai((17.8, 12), (0.26, 0.966), (-0.966, 0.26), [(-8.6, -1.8), (8.6, -1.8), (8.6, 1.8), (-8.6, 1.8)])))
# Studio: liniaal en potlood gekruist zoals het origineel
_d1, _n1 = (R2, R2), (-R2, R2)          # liniaal: linksboven → rechtsonder
_d2, _n2 = (-R2, R2), (R2, R2)          # potlood: rechtsboven → linksonder
_c = (12, 12)
def _liniaal(u0, u1, kerven):
    pts = [(u0, -2.6)]
    for k in kerven:                     # kerven in de rand v = -2,6
        pts += [(k - 0.8, -2.6), (k - 0.8, -0.4), (k + 0.8, -0.4), (k + 0.8, -2.6)]
    pts += [(u1, -2.6), (u1, 2.6), (u0, 2.6)]
    return veelhoek(draai(_c, _d1, _n1, pts))
I["studio"] = (_liniaal(-11, -4.3, [-8.6]) + _liniaal(4.3, 11, [6.6, 9.2])
               + veelhoek(draai(_c, _d2, _n2, [(-11, -2.6), (-8.8, -2.6), (-8.8, 2.6), (-11, 2.6)]))
               + veelhoek(draai(_c, _d2, _n2, [(-7.6, -2.6), (5, -2.6), (5, 2.6), (-7.6, 2.6)]))
               + veelhoek(draai(_c, _d2, _n2, [(6.2, -2.6), (11.2, 0), (6.2, 2.6)])))
# Export: open kader en een dikke boogpijl die van onder naar rechts loopt, zoals het origineel
I["export"] = p("M10.5 4H4V20H20V13.5") + pad_pijl("M8.5 15.5V12.5C8.5 9.5 10.5 7.5 13.5 7.5", (22, 7.5), (1, 0))
# Garen: een streng zoals het origineel: drie schuine windingen, een lus rechtsboven en een haak linksonder
_a, _b = (R2, -R2), (R2, R2)
def _seg(ca, cb, l):
    (x0, y0), (x1, y1) = draai((11.5, 12.5), _a, _b, [(ca, cb - l / 2), (ca, cb + l / 2)])
    return f"M{f(x0)} {f(y0)}L{f(x1)} {f(y1)}"
_lus = draai((11.5, 12.5), _a, _b, [(7.2, 0)])[0]
_haak = draai((11.5, 12.5), _a, _b, [(-6.4, 1.2)])[0]
I["rope"] = (p(_seg(-3.6, 0, 9) + _seg(0, 0, 9) + _seg(3.6, 0, 9))
             + f'<path d="M{f(_lus[0]-2.4)} {f(_lus[1]-2.4)}A3.4 3.4 0 1 1 {f(_lus[0]+2.4)} {f(_lus[1]+2.4)}"/>'
             + f'<path d="M{f(_haak[0]+2.6)} {f(_haak[1]+2.6)}A3.6 3.6 0 0 1 {f(_haak[0]-2.4)} {f(_haak[1]-2.6)}"/>')
I.pop("hand", None)  # geen functie van de app

# --- ronde 3 (gebruiker, 1 dec)
# Gereedschap (vensterschakelaar): een eenvoudige moersleutel
_bek = draai((12, 12), (-R2, R2), (R2, R2), [(-6.2, 0)])[0]
I["gereedschap"] = (p("M10.2 13.8L4.2 19.8")
                    + f'<path d="M12.6 6.6A5 5 0 1 0 17.4 11.4"/>'
                    + p("M12.6 6.6L15.2 9.2L17.4 11.4"))
I["gereedschap"] = p("M14.5 3.6A5.2 5.2 0 0 0 10.6 10.9L3.8 17.7L6.3 20.2L13.1 13.4A5.2 5.2 0 0 0 20.4 9.5L16.9 13L13 9.1L16.5 5.6A5.2 5.2 0 0 0 14.5 3.6Z")
# Kalibreren: winkelhaak met drie even lange streepjes, gelijk verdeeld langs de onderrand
I["calibrate"] = p("M3.5 3V20.5H21Z") + p("M7.9 20.5V17.5M12.3 20.5V17.5M16.6 20.5V17.5")
# Rij van kopieën: drie gelijke ruiten
I["row_of_copies"] = "".join(p(f"M{f(c-3.2)} 12L{f(c)} 8.8L{f(c+3.2)} 12L{f(c)} 15.2Z", True) for c in (5.3, 12, 18.7))
# Nieuw: het omgevouwen hoekje rechtsboven is gevuld
I["new-document"] = p("M13.5 3H4.5V21H19.5V9") + p("M13.5 3V9H19.5Z", True) + p("M12 11.5V18.5M8.5 15H15.5")

# --- ronde 4: kalibreren en gereedschap naar de voorbeelden van de gebruiker (512 px → veilige zone 2..22)
SK = 20 / 512
def px(x, y): return (2 + x * SK, 2 + y * SK)
def pad_van(pts): return "M" + "L".join(f"{f(x)} {f(y)}" for x, y in pts) + "Z"

def _kalibreren():
    # winkelhaak: rechte hoek linksonder, zes kerven links en zes onder (gelijke afstand), driehoekig gat
    kw, kd = 15, 46                       # halve breedte en diepte van een kerf (px op 512)
    links = [117, 175, 233, 292, 350, 408]
    onder = [100, 158, 216, 274, 332, 390]
    pts = [(0, 0)]
    for y in links:                       # linkerrand, van boven naar onder
        pts += [(0, y - kw), (kd, y - kw), (kd, y + kw), (0, y + kw)]
    pts += [(0, 512)]
    for x in onder:                       # onderrand, van links naar rechts
        pts += [(x - kw, 512), (x - kw, 512 - kd), (x + kw, 512 - kd), (x + kw, 512)]
    pts += [(512, 512)]
    buiten = pad_van([px(*q) for q in pts])
    gat = pad_van([px(*q) for q in [(102, 245), (102, 410), (268, 410)]])
    # potlood evenwijdig aan de schuine zijde: as op afstand 98 px, breedte 74 px
    d, n = (R2, R2), (R2, -R2)
    def ap(u, v):                         # u langs de as, v naar rechtsboven
        x = u * d[0] + v * n[0]; y = u * d[1] + v * n[1]; return px(x, y)
    a, h = 98, 37
    romp = pad_van([ap(190, a - h), ap(545, a - h), ap(545, a + h), ap(190, a + h)])
    punt = pad_van([ap(568, a - h), ap(640, a), ap(568, a + h)])
    kap = [ap(165, a + h)] + [ap(165 - h * math.sin(t), a + h * math.cos(t)) for t in [i * math.pi / 12 for i in range(1, 12)]] + [ap(165, a - h)]
    return (f'<path fill="currentColor" stroke="none" fill-rule="evenodd" d="{buiten}{gat}"/>'
            + p(romp, True) + p(punt, True) + p(pad_van(kap), True))
I["calibrate"] = _kalibreren()

def _moersleutel():
    C = (365, 180); R = 140
    d = (R2, -R2); n = (R2, R2)           # d = naar de bek (rechtsboven), n loodrecht
    def pt(t, v): return (C[0] + t * d[0] + v * n[0], C[1] + t * d[1] + v * n[1])
    def hoek(t, v): return math.atan2(v, t)
    def boog(a0, a1, stappen=24):
        return [pt(R * math.cos(a0 + (a1 - a0) * i / stappen), R * math.sin(a0 + (a1 - a0) * i / stappen)) for i in range(stappen + 1)]
    w, b = 56, 76                         # halve bekbreedte, halve steelbreedte
    tb = math.sqrt(R * R - w * w); ts = math.sqrt(R * R - b * b)
    eind = -395                           # middelpunt van de ronde steelkop
    pts = []
    pts += boog(hoek(tb, w), hoek(-ts, b) + 2 * math.pi * 0)            # van bek (+n) om de kop naar de steel
    # hoek(tb, w) ≈ 0,38 rad; hoek(-ts, b) ≈ 2,6 rad: met de klok mee via +n
    pts += [pt(eind, b)]
    pts += [pt(eind - b * math.sin(t), b * math.cos(t)) for t in [i * math.pi / 12 for i in range(1, 12)]]
    pts += [pt(eind, -b), pt(-ts, -b)]
    pts += boog(hoek(-ts, -b), hoek(tb, -w))
    pts += [pt(44, -w), pt(16, -26), pt(16, 26), pt(44, w)]                # bodem van de bek (zeskant)
    return p(pad_van([px(*q) for q in pts]), True)
I["gereedschap"] = _moersleutel()

# Nieuw: één gesloten omtrek met de vouwlijn, het hoekje gevuld én omlijnd, zodat alles aansluit
I["new-document"] = (p("M13.5 3H4.5V21H19.5V9Z").replace('V9Z"', 'V9L13.5 3Z"')
                     + '<path fill="currentColor" d="M13.5 3V9H19.5Z"/>' + p("M12 11.5V18.5M8.5 15H15.5"))

# --- ronde 5: garen = klos met draad, naar het voorbeeld van de gebruiker (512 px → 2..22)
def _knip(poly, x0, y0, x1, y1):
    """Sutherland-Hodgman: veelhoek binnen een rechthoek houden."""
    def snij(p, q, binnen, punt):
        out = []
        for i in range(len(p)):
            a, b = p[i - 1], p[i]
            if binnen(b):
                if not binnen(a): out.append(punt(a, b))
                out.append(b)
            elif binnen(a): out.append(punt(a, b))
        return out
    def lx(xc): return lambda a, b: (xc, a[1] + (b[1] - a[1]) * (xc - a[0]) / (b[0] - a[0]))
    def ly(yc): return lambda a, b: (a[0] + (b[0] - a[0]) * (yc - a[1]) / (b[1] - a[1]), yc)
    p = poly
    for binnen, punt in ((lambda q: q[0] >= x0, lx(x0)), (lambda q: q[0] <= x1, lx(x1)), (lambda q: q[1] >= y0, ly(y0)), (lambda q: q[1] <= y1, ly(y1))):
        if not p: break
        p = snij(p, None, binnen, punt)
    return p
def _klos():
    s = ""
    boven = [(18, 6), (346, 6), (362, 36), (326, 100), (40, 100), (2, 36)]
    onder = [(40, 410), (326, 410), (362, 474), (346, 504), (18, 504), (2, 474)]
    s += p(pad_van([px(*q) for q in boven]), True) + p(pad_van([px(*q) for q in onder]), True)
    # windingen: zwarte banden tussen schuine witte voegen (helling -0,12, voeg 26 px, periode 70 px)
    x0, x1, y0, y1, m = 40, 326, 128, 382, -0.12
    voegen = [165 + 70 * k for k in range(4)]
    randen = [-10_000] + voegen + [10_000]
    for i in range(len(randen) - 1):
        a = randen[i] + (13 if i else 0); b = randen[i + 1] - (13 if i < len(randen) - 2 else 0)
        if i == 0: a = -400
        if i == len(randen) - 2: b = 1000
        band = [(x0 - 50, a + m * (x0 - 50 - 40)), (x1 + 50, a + m * (x1 + 50 - 40)), (x1 + 50, b + m * (x1 + 50 - 40)), (x0 - 50, b + m * (x0 - 50 - 40))]
        k = _knip(band, x0, y0, x1, y1)
        if len(k) >= 3: s += p(pad_van([px(*q) for q in k]), True)
    # de losse draad: een S-boog naar rechts onder
    d = "M" + " ".join(f"{f(x)} {f(y)}" for x, y in [px(356, 162)])
    staart = [px(445, 162), px(482, 162), px(486, 230), px(440, 252), px(405, 258), px(404, 320), px(452, 352), px(494, 412)]
    q = [f"{f(x)} {f(y)}" for x, y in staart]
    d += f"H{q[0].split()[0]}C{q[1]} {q[2]} {q[3]}C{q[4]} {q[5]} {q[6]}L{q[7]}"
    return s, f'<path stroke-width="1.6" stroke-linecap="round" d="{d}"/>'
_klos_lijf, _klos_draad = _klos()
I["rope"] = _klos_lijf + _klos_draad
# Naaiproef toevoegen: klos met een plus rechts; Naaiproeven: klos met een vinkje rechts (gebruiker, 1 dec)
I["naaiproef-toevoegen"] = _klos_lijf + p("M19.5 9V15M16.5 12H22.5")
I["naaiproeven"] = _klos_lijf + p("M16.6 12.3L18.8 14.5L22.4 10")
I.pop("naaiproef", None)

STIJL = '<style>path,circle,rect{fill:none;stroke:currentColor;stroke-width:2.5;stroke-linecap:butt;stroke-linejoin:round}.v{fill:currentColor;stroke:none}</style>'

# Bewaar elk icoon als los bestand
for naam, inhoud in I.items():
    inhoud = inhoud.replace('class="v"', 'fill="currentColor" stroke="none"')
    svg = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" '
           'stroke="currentColor" stroke-width="2.5" stroke-linecap="butt" stroke-linejoin="round">'
           f'{inhoud}</svg>\n')
    open(os.path.join(UIT, f"{naam}.svg"), "w").write(svg)

print(len(I), "iconen")
