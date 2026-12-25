# Ronde 0.9.6 (versie 0.9.7), stap B: de schetsen voor STOP 1 in docs/0.9.7/schets (vervolg op scripts/schets-096.py).
# Gebruik: python3 scripts/schets-097.py docs/0.9.7/schets && SCHAAL=1 node scripts/svg-naar-png.cjs docs/0.9.7/schets docs/0.9.7/schets
# Voor een telefoon: 1200 breed, geen letter kleiner dan 22. Elke schets: nu (links) en straks (rechts).
# De getallen komen uit docs/0.9.7/stap-b/ (groep-m-papier.md, groep-m-beeld-botsing.md, omzetten-invoertabel.md,
# herzien-per-kaart.md). "Afgeleid" staat erbij waar het rapport dat zegt. De tekeningen zijn schetsen, niet op schaal.
import sys, os, textwrap
UIT = sys.argv[1]
os.makedirs(UIT, exist_ok=True)
KARTON, RAND, PAPIER, ROOD, GRIJS, ZWART, LINNEN, BLAUW = "#cfc6b4", "#3d3a35", "#efe9dc", "#d2462b", "#6f6a60", "#222", "#9fb3c8", "#3f6a94"
GROEN, LIJM, VAKNU, VAKNA = "#2e7d4f", "#e08a1e", "#f4f1ea", "#eef4f9"
B, M, KW = 1200, 30, 555          # breedte, marge, breedte van een kolom
XL, XR = M, B - M - KW            # linkerkolom, rechterkolom
def esc(t):
    return t.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
def breek(t, breedte, grootte, vet=False):
    return textwrap.wrap(t, max(8, int(breedte / (grootte * (0.61 if vet else 0.56))))) or [""]
class S:
    def __init__(s, titel):
        s.d, s.my = [], 0
        s.y = s.alinea(M, 46, titel, B - 2 * M, 28, vet=True) + 6
    def _m(s, y): s.my = max(s.my, y)
    def rect(s, x, y, w, h, fill=KARTON, stroke=RAND, extra=""):
        if w < 0: x, w = x + w, -w
        if h < 0: y, h = y + h, -h
        s._m(y + h)
        s.d.append(f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" fill="{fill}" stroke="{stroke}" stroke-width="1.5"{extra}/>')
    def pad(s, pts, kleur=ZWART, dik=2, extra=""):
        s._m(max(p[1] for p in pts))
        s.d.append(f'<polyline points="{" ".join(f"{a:.1f},{b:.1f}" for a, b in pts)}" fill="none" stroke="{kleur}" stroke-width="{dik}" stroke-linejoin="round" stroke-linecap="round"{extra}/>')
    def lijn(s, x1, y1, x2, y2, kleur=ZWART, dik=1.5, extra=""):
        s._m(max(y1, y2))
        s.d.append(f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{kleur}" stroke-width="{dik}"{extra}/>')
    def cirkel(s, x, y, r, fill=ZWART, stroke="none", extra=""):
        s.d.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="{fill}" stroke="{stroke}"{extra}/>')
    def tekst(s, x, y, t, anker="start", kleur=ZWART, grootte=22, vet=False, extra=""):
        s._m(y + 6)
        s.d.append(f'<text x="{x:.1f}" y="{y:.1f}" font-size="{grootte}" text-anchor="{anker}" fill="{kleur}"{" font-weight=\"bold\"" if vet else ""}{extra}>{esc(t)}</text>')
    def alinea(s, x, y, t, breedte, grootte=22, kleur=ZWART, vet=False, anker="start"):
        # tekst over meer regels; geeft de y van de volgende regel terug
        for r in breek(t, breedte, grootte, vet):
            s.tekst(x if anker == "start" else x + breedte / 2, y, r, anker, kleur, grootte, vet); y += grootte * 1.32
        return y
    def vak(s, x, y, w, t, fill="#fff", rand=RAND, vet=False, kleur=ZWART, grootte=22):
        # een kader met tekst erin; geeft de hoogte terug
        regels = breek(t, w - 28, grootte, vet); h = len(regels) * grootte * 1.32 + 24
        s.rect(x, y, w, h, fill, rand, ' rx="8"')
        for i, r in enumerate(regels): s.tekst(x + w / 2, y + 12 + grootte + i * grootte * 1.32 - 4, r, "middle", kleur, grootte, vet)
        return h
    def maat(s, x1, y1, x2, y2, t, kant="boven", kleur=ZWART):
        s.lijn(x1, y1, x2, y2, kleur, 1.5, ' marker-start="url(#pijl)" marker-end="url(#pijl)"')
        if y1 == y2: s.tekst((x1 + x2) / 2, y1 - 9 if kant == "boven" else y1 + 27, t, "middle", kleur)
        else: s.tekst(x1 - 9 if kant == "links" else x1 + 9, (y1 + y2) / 2 + 8, t, "end" if kant == "links" else "start", kleur)
    def wijzer(s, x, y, dx, dy, t, kleur=ZWART):
        s.lijn(x, y, x + dx, y + dy, GRIJS); s.cirkel(x, y, 3, GRIJS)
        s.tekst(x + dx + (6 if dx >= 0 else -6), y + dy + 8, t, "start" if dx >= 0 else "end", kleur)
    def pijl(s, x1, y1, x2, y2, kleur=ROOD, dik=3):
        m = "loopr" if kleur == ROOD else "loop"
        s.lijn(x1, y1, x2, y2, kleur, dik, f' marker-end="url(#{m})"')
    def paar(s, h, links, rechts, kop_l="NU", kop_r="STRAKS (voorstel)", sub=None):
        # twee kaders naast elkaar; links(x, y, w) en rechts(x, y, w) tekenen de inhoud
        y = s.y
        if sub: y = s.alinea(M, y + 26, sub, B - 2 * M, 24, vet=True) + 2
        for x, kop, f, fill, kl in ((XL, kop_l, links, VAKNU, GRIJS), (XR, kop_r, rechts, VAKNA, BLAUW)):
            s.rect(x, y, KW, h, fill, kl, ' rx="10"')
            s.rect(x, y, KW, 44, kl, kl, ' rx="10"'); s.tekst(x + KW / 2, y + 31, kop, "middle", "#fff", 24, True)
            f(x, y + 44, KW)
        s.y = y + h + 14
    def voet(s, regels, kleur=GRIJS):
        y = s.y + 24
        for r in regels: y = s.alinea(M, y, r, B - 2 * M, 22, kleur) + 8
        s.y = y
    def vraag(s, t):
        h = s.vak(M, s.y + 4, B - 2 * M, t, "#fff7e0", LIJM, True); s.y += h + 18
    def schrijf(s, naam):
        h = int(max(s.my, s.y) + 26); h = max(h, 860)   # hoger dan 840: svg-naar-png.cjs neemt dan de eigen maat
        kop = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{B}" height="{h}" viewBox="0 0 {B} {h}" font-family="DejaVu Sans, Libron, sans-serif">'
               f'<rect width="{B}" height="{h}" fill="#fff"/><defs>'
               '<marker id="pijl" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9" fill="none" stroke="#222" stroke-width="1.4"/></marker>'
               '<marker id="loop" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 Z" fill="#222"/></marker>'
               '<marker id="loopr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 Z" fill="#d2462b"/></marker>'
               '<pattern id="lijm" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="#fde9c8"/><line x1="0" y1="0" x2="0" y2="9" stroke="#e08a1e" stroke-width="3"/></pattern>'
               '<pattern id="pap" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="8" height="8" fill="#d7e6f3"/><line x1="0" y1="0" x2="0" y2="8" stroke="#3f6a94" stroke-width="1.6"/></pattern>'
               '<pattern id="gat" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="10" stroke="#c9c4b8" stroke-width="2"/></pattern>'
               '</defs>')
        open(os.path.join(UIT, naam), "w", encoding="utf8").write(kop + "".join(s.d) + "</svg>\n")
HLIJM, HPAP, HGAT = "url(#lijm)", "url(#pap)", "url(#gat)"

# 1. Omzetten (OZ1–OZ3) --------------------------------------------------------------------------------------------
s = S("OZ1–OZ3 Omzetten: een Vakkenbak, Scharnierdoos of Bakkentoren wordt een modulaire doos")
def rijen(x, y, rij):
    for i, (t, merk) in enumerate(rij):
        yy = y + 40 + i * 40
        s.tekst(x + 16, yy, t);
        if merk: s.tekst(x + KW - 14, yy, merk, "end", ROOD if merk != "gelijk" else GROEN)
s.paar(300, lambda x, y, w: rijen(x, y, [("template: o1", ""), ("", ""), ("parameters: Li, Wi, Hi", ""), ("parameters.deksel", ""), ("segmenten.bak.vakindeling", ""), ("segmenten.bak.schotHoogte", "")]),
       lambda x, y, w: rijen(x, y, [("template: modulair", "nieuw"), ("modulair.basis: bak", "nieuw"), ("parameters: Li, Wi, Hi", "gelijk"), ("modulair.deksel", "verhuist"), ("modulair.ruimte.vakindeling", "verhuist"), ("segmenten.bak.schotHoogte", "gelijk")]),
       "BESTAND NU: Vakkenbak (O1)", "NA HET OMZETTEN: modulair", "De Vakkenbak (met de Pennenbak)")
# dezelfde doos: bovenaanzicht 3 + 3 (de standaard van O1: 225 × 150, twee rijen van drie vakken)
y0 = s.y + 10; bx, bw, bh = M + 20, 300, 200
s.rect(bx, y0, bw, bh, KARTON); s.rect(bx + 8, y0 + 8, bw - 16, bh - 16, PAPIER)
s.rect(bx + 8, y0 + bh / 2 - 3, bw - 16, 6, KARTON)
for i in (1, 2):
    s.rect(bx + 8 + i * (bw - 16) / 3 - 3, y0 + 8, 6, bh - 16, KARTON)
s.maat(bx, y0 + bh + 18, bx + bw, y0 + bh + 18, "Li 225", "onder"); s.tekst(bx + bw + 14, y0 + 30, "Wi 150")
s.tekst(bx + bw + 14, y0 + 62, "3 + 3 vakken", "start", GRIJS)
yy = s.alinea(bx + bw + 200, y0 + 36, "Dezelfde doos, hetzelfde karton en papier.", 560, 24, vet=True)
yy = s.alinea(bx + bw + 200, yy + 8, "Stuklijst en maten gelijk; beelden en zinnen van de modulaire doos.", 560, 24, ROOD, True)
s.alinea(bx + bw + 200, yy + 8, "De vakindeling staat daarna in de boom van de doos, niet meer in segmenten.", 560, 22, GRIJS)
s.y = y0 + bh + 60
def regel(kop, rij):
    s.y = s.alinea(M, s.y + 26, kop, B - 2 * M, 24, vet=True)
    y = s.y - 8; h = len(rij) * 76 + 12
    s.rect(M, y, B - 2 * M, h, VAKNA, BLAUW, ' rx="10"')
    for i, (a, b) in enumerate(rij):
        s.tekst(M + 16, y + 34 + i * 76, a); s.tekst(M + 50, y + 66 + i * 76, "→ " + b, "start", BLAUW, 22, True)
    s.y = y + h + 8
regel("Dezelfde regel voor de Scharnierdoos (O2)", [("template: o2", "template: modulair, modulair.basis: scharnier"), ("segmenten.bak.vakindeling", "modulair.ruimte.vakindeling"), ("parameters: Li, Wi, Hi, uk, g", "gelijk")])
regel("En voor de Bakkentoren (met D5)", [("template: bakkentoren", "template: modulair, modulair.basis: toren"), ("segmenten.laag1.vakindeling (laag 1)", "modulair.ruimte.vakindeling  (laag 1 = de ruimte)"), ("segmenten.laagK.vakindeling (K = 2 … n)", "modulair.rompen.laagK.ruimte.vakindeling  (laag 2 … n = rompen)"), ("parameters: Ab, Db, n, H, hb …; sluiting (pen en lus)", "gelijk")])
s.voet(["Heeft het bestand geen vakindeling, dan vult het omzetten de standaard van de kaart in: Vakkenbak 3 + 3, Scharnierdoos 2 vakken. Bij de Bakkentoren niets (één vak is ook de standaard van een romp).",
        "Na één keer opslaan opent een oudere versie van Bound het bestand niet meer als Vakkenbak, Scharnierdoos of Bakkentoren.",
        "De gelijkheid is gelezen uit de code en de tests MA3 en TO3, niet gemeten (er mocht niets draaien).",
        "Bron: omzetten-invoertabel.md, hoofdstuk 1, 2.1–2.4 en 8."])
s.vraag("Vraag: akkoord met omzetten zo? En welke naam toont de app daarna: de naam van de kaart (een veld kaart in het bestand, voorstel) of Modulaire doos?")
s.schrijf("omzetten.svg")

# 2. Vrije modus (EK4) ---------------------------------------------------------------------------------------------
s = S("EK4 Vrije modus: welk oud bestand houdt de oude template, en welk wordt modulair?")
y = s.y + 10
h = s.vak(M, y, B - 2 * M, "Een bestand van de Vakkenbak (o1), de Scharnierdoos (o2) of de Bakkentoren openen", "#fff", RAND, True, grootte=24)
y += h; xq, wq, xj = M + 20, 560, 760
vragen = ["1. Staat het ontwerp in de vrije modus? (modus = vrij)", "2. Heeft het een wijzigingslog met ten minste één regel?", "3. Heeft het eigen onderdelen? (ten minste één, welke status ook)"]
tops = []
for i, q in enumerate(vragen):
    s.pijl(xq + wq / 2, y + 4, xq + wq / 2, y + 52, ZWART)
    if i: s.tekst(xq + wq / 2 + 14, y + 36, "nee", "start", GRIJS, 22, True)
    y += 56; hq = s.vak(xq, y, wq, q, VAKNU, GRIJS); tops.append((y, hq))
    s.pijl(xq + wq + 4, y + hq / 2, xj - 6, y + hq / 2, ROOD); s.tekst((xq + wq + xj) / 2, y + hq / 2 - 12, "ja", "middle", ROOD, 22, True)
    y += hq
yt, yb_ = tops[0][0], tops[-1][0] + tops[-1][1]
s.rect(xj, yt, B - M - xj, yb_ - yt, "#fbeee9", ROOD, ' rx="10"')
yy = s.alinea(xj + 16, yt + 44, "HOUDT DE OUDE TEMPLATE", 250, 26, ROOD, True)
yy = s.alinea(xj + 16, yy + 10, "Het bestand verandert niet: niet bij het openen en niet bij het opslaan.", B - M - xj - 32)
s.alinea(xj + 16, yy + 10, "Vrij boetseren blijft werken.", B - M - xj - 32)
s.pijl(xq + wq / 2, y + 4, xq + wq / 2, y + 52, ZWART); s.tekst(xq + wq / 2 + 14, y + 36, "nee (drie keer nee)", "start", GRIJS, 22, True)
y += 56
s.rect(M, y, B - 2 * M, 150, VAKNA, BLAUW, ' rx="10"')
yy = s.alinea(M + 20, y + 44, "WORDT MODULAIR (omgezet)", B - 2 * M - 40, 26, BLAUW, True)
yy = s.alinea(M + 20, yy + 8, "Stuklijst en maten gelijk; beelden en zinnen van de modulaire doos. Vrij boetseren kan daarna niet meer op dit ontwerp.", B - 2 * M - 40)
s.y = y + 160
s.voet(["De sluiting telt niet mee: de Vakkenbak en de Scharnierdoos lezen het veld niet, bij de Bakkentoren gaat het één op één over.",
        "Een nieuw ontwerp uit het menu is altijd modulair.",
        "De voorwaarde geldt bij elk openen opnieuw: wie de vrije modus verlaat zonder eigen onderdelen en opslaat, krijgt bij het volgende openen een modulaire doos.",
        "Nu weigert alleen de bediening de vrije modus bij een modulaire doos (het gereedschap is grijs); de kern weigert niets.",
        "Bron: omzetten-invoertabel.md, 3.1–3.3 en hoofdstuk 10 (vraag 1 en 7); plan 0.9.7, 3.4."])
s.vraag("Vraag: is deze voorwaarde goed (voorstel)? En houdt een bestand met de oude template ook zijn oude beelden (voorstel), of krijgt het de nieuwe?")
s.schrijf("vrije-modus.svg")

# 3. Lussen plat (V37, O-096-38) ------------------------------------------------------------------------------------
s = S("V37 / O-096-38 De lus van een losse bak in het beeld “doos dicht”: plat onder het deksel")
def lusdoos(x, y, plat):
    k = 6; xw, yr = x + 130, y + 250            # binnenkant links, de rand van de bak
    s.rect(xw, yr, 12, 150); s.rect(xw, yr + 138, 400, 12)                 # wand en bodem van de losse bak
    s.pad([(xw + 400, yr + 132), (xw + 412, yr + 144), (xw + 400, yr + 156)], GRIJS, 1.5)
    s.rect(x + 40, yr - 6 - 12, 490, 12)                                    # het deksel (of de klep)
    s.tekst(x + 520, yr - 28, "deksel of klep", "end", GRIJS)
    s.tekst(xw + 230, yr + 124, "losse bak (doorsnede)", "middle", GRIJS)
    xb = xw + 15
    if not plat:
        s.pad([(xb, yr + 70), (xb, yr - 25 * k)], BLAUW, 5)
        s.maat(xb - 50, yr, xb - 50, yr - 25 * k, "25", "links")
        s.cirkel(xb, yr - 12, 22, "none", ROOD, ' stroke-width="3"')
        s.wijzer(xb + 20, yr - 26, 50, -70, "steekt door het deksel", ROOD)
    else:
        s.pad([(xb, yr + 70), (xb, yr - 3), (xb + 25 * k, yr - 3)], BLAUW, 5)
        s.maat(xb, yr + 30, xb + 25 * k, yr + 30, "25 plat", "onder")
        s.wijzer(xb + 100, yr - 3, 60, -70, "ligt plat naar binnen", BLAUW)
    s.wijzer(xb, yr + 62, 200, 14, "lus (band)", BLAUW)
def lus_l(x, y, w):
    lusdoos(x, y, False)
    s.alinea(x + 16, y + 450, "De lus is één staand blok. In “Deksel passen”, “Klaar: dicht”, op het voorblad en in het kleine beeld rechtsboven op elk blad steekt zij door het deksel.", w - 32)
def lus_r(x, y, w):
    lusdoos(x, y, True)
    yy = s.alinea(x + 16, y + 450, "De band ligt omgevouwen onder het deksel, zoals nu al in 3D. Kies de dikte:", w - 32)
    h = s.vak(x + 16, yy - 8, w - 32, "a: 0,6 dik (regel MR20: dubbel band). Een grens in een test gaat dan van 0,3 naar 0,6.", "#fff", BLAUW)
    s.vak(x + 16, yy - 8 + h + 10, w - 32, "b: 0,3 dik (de code nu, in 3D en in de kern)", "#fff", GRIJS)
s.paar(770, lus_l, lus_r)
s.voet(["MR20: “de lus steekt 25 boven de rand uit en ligt plat naar binnen als de doos dicht is … (dikte 0,6, binnen MS3)”. Met 0,6 opnieuw nagaan dat het platte deel binnen MS3 (1,0) blijft.",
        "In de toren schuift de lus nu haar eigen lengte naar beneden (verbergen, niet omvouwen). Voorstel a: ook daar omgevouwen.",
        "Raakt geen maat en geen stuklijst. Alleen beelden; geschat 180 tot 260 regels van de matrix (niet geteld). “Klaar, open” verandert niet: daar staan de lussen.",
        "Bron: groep-m-beeld-botsing.md, punt 8 en punt 0.5."])
s.vraag("Vraag: omgevouwen tekenen met dikte 0,6 (a, volgt MR20, een testgrens wordt ruimer) of 0,3 (b)? En ook in de toren?")
s.schrijf("lus-plat.svg")

# 4. Lijm van de lus (B-5) ------------------------------------------------------------------------------------------
s = S("B-5 Het lijmbeeld van een lus: de lijm op de wand is niet te zien")
def lijmwand(x, y, opgetild):
    xw, yw, ww, hw = x + 60, y + 250, 430, 230           # de binnenkant van de wand (aanzicht)
    s.rect(xw, yw, ww, hw, PAPIER); s.tekst(xw + ww - 12, yw + hw - 14, "wand, binnenkant", "end", GRIJS)
    xl, bl = xw + 150, 60                               # de lus: een band
    s.rect(xl, yw + 40, bl, 110, HLIJM, LIJM)            # de lijm op de wand
    dy = -170 if opgetild else 0
    if opgetild:
        s.rect(xl, yw + 40 + dy - 60, bl, 170, LINNEN, BLAUW)
        s.pijl(xl + bl / 2, yw + dy + 160, xl + bl / 2, yw + 34, ROOD, 4)
        s.wijzer(xl + bl, yw + dy + 20, 60, -20, "lus, opgetild")
        s.wijzer(xl + bl - 6, yw + 120, 70, 30, "lijm: arcering", LIJM)
    else:
        s.rect(xl, yw - 110, bl, 260, LINNEN, BLAUW)
        s.wijzer(xl + bl, yw - 60, 60, -30, "lus")
        s.wijzer(xl + bl - 4, yw + 100, 70, 30, "lijm? onder de lus", ROOD)
    # het bestaande lijmsymbool (hier alleen aangeduid)
    s.cirkel(xw + 60, yw + 90, 24, "#fde9c8", LIJM, ' stroke-width="3"'); s.tekst(xw + 60, yw + 98, "lijm", "middle", LIJM, 22, True)
def lijm_l(x, y, w):
    lijmwand(x, y, False)
    s.alinea(x + 16, y + 530, "Het lijmsymbool staat er. De arcering ligt op de wand, maar de lus ligt er in hetzelfde beeld al op en bedekt haar.", w - 32)
def lijm_r(x, y, w):
    lijmwand(x, y, True)
    s.alinea(x + 16, y + 530, "De lus staat opgetild, aan het begin van haar pijl. De arcering op de wand ligt vrij. Geen nieuw teken, geen loep.", w - 32)
s.paar(680, lijm_l, lijm_r)
s.voet(["N40: “Arcering = lijm. Een lijmvlak heeft een vaste arcering.” Het rondje “lijm” staat hier voor het bestaande lijmsymbool.",
        "Raakt geen maat en geen stuklijst. Alleen het beeld van de lijmstap van de lus; geschat 230 tot 300 regels van de matrix (niet geteld). Oude kaarten: geen.",
        "D-5 (de lijm op de smalle bovenkant van steunen) is een ander punt: voorstel sluiten met een reden, want een loep op elk dek raakt 1000 of meer regels.",
        "Bron: groep-m-beeld-botsing.md, punt 9."])
s.vraag("Vraag: B-5 zo herstellen (de lus opgetild, voorstel), of met een loep? En D-5 sluiten met een reden?")
s.schrijf("lijm-lus.svg")

# 5. Binnenvel van een lade met een lusje (O-096-50) ----------------------------------------------------------------
s = S("O-096-50 Het binnenvel van een lade met een lusje dekt de einden van het lusje niet")
def lade(x, y, lang):
    k = 14; xv, yr, Hi = x + 190, y + 90, 20             # voorwand links; binnenhoogte in de schets 20
    yb = yr + Hi * k
    s.rect(xv - 28, yr, 28, Hi * k + 28); s.rect(xv, yb, 320, 28)       # voorwand en bodem
    s.pad([(xv + 320, yb - 6), (xv + 332, yb + 14), (xv + 320, yb + 34)], GRIJS, 1.5)
    s.tekst(xv - 40, yb + 62, "voorwand", "middle", GRIJS); s.tekst(xv + 200, yb + 62, "bodem van de lade", "middle", GRIJS)
    # buitenvel: over de rand, 15 naar binnen
    s.pad([(xv - 33, yb + 28), (xv - 33, yr - 5), (xv + 5, yr - 5), (xv + 5, yr + 15 * k)], BLAUW, 4)
    # het lusje: door de snede, een eind omhoog en een eind omlaag op de binnenkant
    ys = yr + 10 * k
    s.pad([(xv - 90, ys - 14), (xv - 60, ys), (xv + 10, ys), (xv + 10, yr + 12)], ROOD, 4)
    s.pad([(xv - 90, ys + 14), (xv - 60, ys + 6), (xv + 10, ys + 6), (xv + 10, yb - 10)], ROOD, 4)
    # het binnenvel
    top = yr + 2 * k if lang else yb - 7 * k
    s.pad([(xv + 310, yb - 5), (xv + 16, yb - 5), (xv + 16, top)], GROEN, 5)
    if lang:
        s.maat(xv + 60, yr, xv + 60, top, "2 onder de rand", "rechts")
        s.wijzer(xv + 16, yr + 8 * k, 50, 0, "binnenvel: + 11", GROEN); s.tekst(xv + 72, yr + 8 * k + 38, "(afgeleid)", "start", GROEN)
    else:
        s.maat(xv + 60, yb, xv + 60, top, "7", "rechts")
        s.wijzer(xv + 10, yr + 5 * k, 90, -20, "eind lusje: bloot", ROOD)
        s.wijzer(xv + 150, yb - 5, 20, -60, "binnenvel", GROEN)
    s.wijzer(xv + 5, yr + 2, 80, -40, "buitenvel, omslag 15", BLAUW)
    s.wijzer(xv - 88, ys - 12, -10, -50, "lusje", ROOD)
def lade_l(x, y, w):
    lade(x, y, False)
    s.alinea(x + 16, y + 500, "De arm van het binnenvel is Hi − o + 2. Bij een lade van 22 hoog is dat 7. De einden van het lusje liggen op de omslag van het buitenvel en blijven te zien.", w - 32)
def lade_r(x, y, w):
    lade(x, y, True)
    s.alinea(x + 16, y + 500, "Op de voorwand loopt de arm door tot 2 onder de rand (Hi − 2), zoals bij een wand met een scharnier (V625). Eén arm wordt o − 4 = 11 langer (afgeleid).", w - 32)
s.paar(680, lade_l, lade_r)
s.voet(["Schets, niet op schaal. De einden van het lusje liggen 15 omhoog en 15 omlaag vanaf de snede.",
        "Dit verandert de papierstuklijst van vijf oude kaarten: O3, O4, O5, D2 en D6 (samen 12 binnenvellen), en van oude modulaire bestanden met een lusje. Geen kartonmaat.",
        "Niet nagegaan: of een arm tot 2 onder de rand bij een lage lade goed vouwt.",
        "Bron: groep-m-papier.md, punt 7."])
s.vraag("Vraag: a) de arm tot 2 onder de rand voor elke lade met een lusje (de stuklijst van vijf oude kaarten verandert), of b) alleen voor nieuwe en modulaire dozen?")
s.schrijf("vel-lade-lusje.svg")

# 6. D7: binnenvel op de achterwand B1 (O-096-55) --------------------------------------------------------------------
s = S("O-096-55 D7 Middenklep: 3 mm kaal karton op de achterwand B1")
def d7(x, y, lang):
    k = 7; xi, yr, Hi = x + 170, y + 70, 50               # binnenkant van B1 (wand links), de bovenrand
    yb = yr + Hi * k
    s.rect(xi - 14, yr, 14, Hi * k + 14); s.rect(xi, yb, 330, 14)
    s.pad([(xi + 330, yb - 6), (xi + 342, yb + 7), (xi + 330, yb + 20)], GRIJS, 1.5)
    s.tekst(xi - 24, yb + 48, "B1", "middle", GRIJS); s.tekst(xi + 190, yb + 48, "bodem", "middle", GRIJS)
    s.pad([(xi - 80, yr - 5), (xi + 4, yr - 5), (xi + 4, yr + 10 * k)], LINNEN, 6)           # linnen: 10 op B1
    arm = 48 if lang else 37
    s.pad([(xi + 320, yb - 4), (xi + 10, yb - 4), (xi + 10, yb - arm * k)], GROEN, 5)
    s.maat(xi + 150, yb, xi + 150, yb - arm * k, f"arm {arm}", "rechts")
    s.maat(xi - 50, yr, xi - 50, yr + 10 * k, "10", "links"); s.tekst(xi - 150, yr + 80, "linnen", "start", BLAUW)
    if lang:
        s.wijzer(xi + 10, yr + 2 * k, 60, -30, "tot 2 onder de rand", GROEN)
    else:
        s.rect(xi, yr + 10 * k, 12, 3 * k, ROOD, ROOD)
        s.wijzer(xi + 12, yr + 11.5 * k, 60, -40, "3 kaal karton", ROOD)
    s.tekst(xi + 60, yb - 60, "binnenvel", "start", GROEN)
def d7_l(x, y, w):
    d7(x, y, False)
    yy = s.alinea(x + 16, y + 520, "Binnenvel P14:", w - 32); s.alinea(x + 16, yy + 4, "294 × 184", w - 32, 34, vet=True)
def d7_r(x, y, w):
    d7(x, y, True)
    yy = s.alinea(x + 16, y + 520, "Binnenvel P14:", w - 32); s.alinea(x + 16, yy + 4, "294 × 195 (afgeleid)", w - 32, 34, BLAUW, True)
s.paar(640, d7_l, d7_r)
s.voet(["Voorbeeld: D7 binnen 220 × 110 × 50. De arm van het binnenvel is nu Hi − o + 2 = 37 en begint 13 onder de rand. Op B1 ligt geen omslag van het buitenvel, maar 10 linnen. Tussen 10 en 13 blijft 3 karton kaal.",
        "Straks: de arm op B1 wordt Hi − 2 = 48, over het linnen heen (zoals V625 bij de ladetoren). Het vel wordt 11 langer.",
        "Dit verandert de papierstuklijst van één oude kaart: D7 (één vel). D7 staat niet in de matrix; de referentie d7.json verandert.",
        "Bron: groep-m-papier.md, punt 10."])
s.vraag("Vraag: a) de arm op B1 tot 2 onder de rand (het binnenvel van D7 wordt 294 × 195), of b) D7 zo laten?")
s.schrijf("vel-d7.svg")

# 7. Bodemvel bij een opening (PH-095-4 en O-096-52) ------------------------------------------------------------------
s = S("PH-095-4 en O-096-52 Het bodemvel aan de kant van een ladeopening")
def bodem4(x, y, kort):
    k = 36; xa, ya = x + 250, y + 200                     # de voorrand van bodem A, haar bovenkant
    s.rect(xa, ya, 270, 2 * k); s.tekst(xa + 150, ya + 46, "bodem A", "middle", GRIJS)
    s.rect(xa - 2 * k, ya - 130, 2 * k, 60); s.tekst(xa - 2 * k - 10, ya - 92, "strook WB1", "end", GRIJS)
    s.rect(xa - 2 * k, ya - 70, 2 * k, 70 + 2 * k, HGAT, "none"); s.tekst(xa - 2 * k - 10, ya - 20, "opening", "end", GRIJS)
    s.lijn(xa - 2 * k, ya - 150, xa - 2 * k, ya + 2 * k + 90, GRIJS, 1.5, ' stroke-dasharray="7 5"')
    s.tekst(xa - 2 * k + 6, ya + 2 * k + 116, "buitenkant van de doos", "middle", GRIJS)
    xe = xa + 1 * k if kort else xa - 1 * k
    s.pad([(xa + 270, ya + 2 * k + 7), (xe, ya + 2 * k + 7)], BLAUW, 7)
    s.maat(xa - 2 * k, ya + 2 * k + 40, xa, ya + 2 * k + 40, "2", "onder")
    if kort: s.wijzer(xe, ya + 2 * k + 7, 20, 62, "1 binnen de rand", BLAUW)
    else: s.wijzer(xe, ya + 2 * k + 7, 40, -150, "vel steekt 1 over", ROOD); s.cirkel(xa - k / 2, ya + 2 * k + 7, 26, "none", ROOD, ' stroke-width="3"')
def b4_l(x, y, w):
    bodem4(x, y, False); yy = s.alinea(x + 16, y + 440, "Bodemvel P2 van de Ladedoos:", w - 32); s.alinea(x + 16, yy + 4, "242 × 152", w - 32, 34, vet=True)
def b4_r(x, y, w):
    bodem4(x, y, True); yy = s.alinea(x + 16, y + 440, "Het vel t korter aan die kant:", w - 32); s.alinea(x + 16, yy + 4, "242 × 150 (afgeleid)", w - 32, 34, BLAUW, True)
s.paar(560, b4_l, b4_r, sub="1. PH-095-4: een volle ladeopening met een strook erboven (doorsnede bij de voorrand)")
s.voet(["Ladedoos: bodem A 240 × 150, buitenmaat 244 × 154. De rand van A ligt 2 achter de buitenkant; het vel stopt 1 achter de buitenkant en steekt dus 1 over de rand van A.",
        "Verandert de papierstuklijst van oude modulaire bestanden (Ladedoos, Sieradendoos). De 19 oude kaarten: geen. Andere keuze: het vel houden en na het drogen gelijk laten snijden."])
def bodem52(x, y, omslag):
    k = 13; xa, ya = x + 110, y + 170
    s.rect(xa, ya, 400, 2 * k); s.tekst(xa + 340, ya + 2 * k + 62, "bodem A", "middle", GRIJS)
    if omslag:
        s.pad([(xa + 400, ya + 2 * k + 6), (xa - 6, ya + 2 * k + 6), (xa - 6, ya - 6), (xa + 15 * k, ya - 6)], BLAUW, 6)
        s.maat(xa, ya - 40, xa + 15 * k, ya - 40, "15 op de bovenkant")
        s.wijzer(xa - 6, ya + 12, 40, 88, "om de voorrand", BLAUW)
    else:
        s.pad([(xa + 400, ya + 2 * k + 6), (xa + 1 * k, ya + 2 * k + 6)], BLAUW, 6)
        s.rect(xa - 5, ya, 5, 2 * k, ROOD, ROOD)
        s.wijzer(xa - 3, ya + 10, 30, -70, "voorrand: kaal karton", ROOD)
    s.tekst(xa + 330, ya + 2 * k + 32, "bodemvel", "middle", BLAUW)
def b52_l(x, y, w):
    bodem52(x, y, False); s.alinea(x + 16, y + 330, "Geen vel dekt de voorrand van A (in de ladetoren 100 × 2). De beelden tekenen haar toch blauw.", w - 32)
def b52_r(x, y, w):
    bodem52(x, y, True); s.alinea(x + 16, y + 330, "Het bodemvel krijgt een omslag: om de voorrand en 15 op de bovenkant van A. Het vel wordt ongeveer t + 15 langer.", w - 32)
s.paar(460, b52_l, b52_r, sub="2. O-096-52: de voorwand ontbreekt helemaal (Ladekastje, Ladetoren, Toren, Zwenkdoos)")
s.voet(["V499 zegt nu: “De rand van de bodem in de opening blijft van karton.” Andere keuze: de regel houden en de rand in het beeld grijs tekenen.",
        "Niet nagegaan: of de omslag op A de onderste lade laat klemmen. Verandert het bodemvel van bestanden van 0.9.5 en 0.9.6 met lades boven elkaar; de 19 oude kaarten: geen.",
        "Bron: groep-m-papier.md, punt 2 en punt 8."])
s.vraag("Vraag 1: het bodemvel t korter voor elk ontwerp (a), of het vel houden en gelijk snijden (b)? Vraag 2: een omslag van 15 om de voorrand (a), of de rand blijft karton en wordt grijs getekend (b)?")
s.schrijf("vel-bodem-opening.svg")

# 8. Strook om drie wanden (V276 met O-096-35) ------------------------------------------------------------------------
s = S("V276 / O-096-35 Het buitenvel van een bak met één lade over een hele wand")
def bak3(x, y, drie):
    x0, y0, w, h, t = x + 110, y + 60, 300, 200, 14
    s.rect(x0, y0, w, t); s.rect(x0, y0 + h - t, w, t); s.rect(x0, y0, t, h)            # achter, voor, links; rechts open
    s.rect(x0 + t, y0 + t, w - t, h - 2 * t, PAPIER, "none")
    s.tekst(x0 + w / 2, y0 + h / 2 + 8, "bak, van boven", "middle", GRIJS)
    if drie:
        # H27, V499: aan elk eind t om de kopse kant en 15 op de binnenkant van de wand
        s.pad([(x0 + w - 60, y0 + t + 7), (x0 + w + 7, y0 + t + 7), (x0 + w + 7, y0 - 7), (x0 - 7, y0 - 7), (x0 - 7, y0 + h + 7), (x0 + w + 7, y0 + h + 7), (x0 + w + 7, y0 + h - t - 7), (x0 + w - 60, y0 + h - t - 7)], BLAUW, 6)
        s.wijzer(x0 + w + 7, y0 + 6, 20, -36, "t + 15", BLAUW)
        s.tekst(x0 + w + 20, y0 + h / 2 + 8, "open", "start", GRIJS)
    else:
        s.pad([(x0 - 7, y0 - 7), (x0 + w + 7, y0 - 7), (x0 + w + 7, y0 + h + 7), (x0 - 7, y0 + h + 7), (x0 - 7, y0 - 7)], BLAUW, 6)
        s.pad([(x0 + w + 7, y0 - 7), (x0 + w + 7, y0 + h + 7)], ROOD, 6)
        s.tekst(x0 + w / 2, y0 + h + 78, "rood: een baan papier over de open kant", "middle", ROOD)
    s.tekst(x0 + w / 2, y0 + h + 44, "lade: uit de rechterwand →", "middle", GRIJS)
    L = 676 if drie else 803; kk = 0.6
    s.rect(x + 30, y + 370, L * kk, 94 * kk, HPAP, BLAUW)
    s.tekst(x + 30, y + 370 + 94 * kk + 44, f"strook {L} × 94", "start", BLAUW if drie else ZWART, 34, True)
def b3_l(x, y, w):
    bak3(x, y, False); s.alinea(x + 16, y + 520, "Een oude doos met één romp houdt een strook rondom. In “bak buiten bekleden” vouwt die strook als een kruis en ligt scheef (BC41 in negen ontwerpen).", w - 32)
def b3_r(x, y, w):
    bak3(x, y, True); s.alinea(x + 16, y + 520, "Een strook om de drie andere wanden, zonder naad, met aan elk eind t + 15 om de kopse kant (V605). Het bodemvel wordt t korter (V508).", w - 32)
s.paar(700, b3_l, b3_r)
s.voet(["Voorbeeld van V605: de zwenkdoos met een lade rechts, 676 × 94 in plaats van 803 × 94. Het herstel bestaat al, maar staat nu alleen aan voor nieuwe keuzes.",
        "Verandert de papierstuklijst (strook en bodemvel) van oude modulaire bestanden met zo’n lade. De 19 oude kaarten: geen. In de matrix: de negen ontwerpen van BEKEND_090.",
        "Andere keuze: het vel houden en alleen het beeld en de zin herstellen (de oude strook vouwt dan als een strook).",
        "Bron: groep-m-papier.md, punt 5."])
s.vraag("Vraag: a) het vel herstellen zoals V605, ook in oude modulaire bestanden (de stuklijst verandert), of b) alleen het beeld en de zin?")
s.schrijf("strook-drie-wanden.svg")

# 9. Naad en zijomslag (PH-095-3 en PH-095-6) ---------------------------------------------------------------------------
s = S("PH-095-3 en PH-095-6 De overlap bij een opening, en de zijomslag bij een smalle stijl")
def naad(x, y, goed):
    k = 26; xh, yh = x + 190, y + 110                     # de buitenhoek (bovenaanzicht), wand loopt naar rechts
    s.rect(xh, yh, 330, 2 * k); s.tekst(xh + 200, yh + 2 * k + 34, "wand achter", "middle", GRIJS)
    if goed:
        s.rect(xh, yh, 2 * k, 260); s.tekst(xh + 2 * k + 12, yh + 200, "wand, geen opening", "start", GRIJS)
    else:
        s.rect(xh, yh + 2 * k, 2 * k, 208, HGAT, "none"); s.tekst(xh + 2 * k + 12, yh + 150, "volle opening", "start", GRIJS)
        s.maat(xh + 14, yh, xh + 14, yh + 2 * k, "kop t = 2", "rechts")
    s.pad([(xh + 320, yh - 8), (xh - 8, yh - 8), (xh - 8, yh + 5 * k)], BLAUW, 7)
    s.maat(xh - 40, yh, xh - 40, yh + 5 * k, "5", "links"); s.tekst(xh - 130, yh - 22, "strook", "start", BLAUW)
    if not goed:
        s.pad([(xh - 8, yh + 2 * k), (xh - 8, yh + 5 * k)], ROOD, 7)
        s.wijzer(xh - 8, yh + 4 * k, 40, 130, "3 in de opening", ROOD)
    else: s.wijzer(xh - 8, yh + 4 * k, -20, 130, "5 op karton", BLAUW)
def n_l(x, y, w):
    naad(x, y, False); s.alinea(x + 16, y + 440, "De naad ligt altijd achter-links. Ligt daar een volle opening, dan is de kop van de wand 2 breed: van de overlap van 5 hangt 3 los in de opening.", w - 32)
def n_r(x, y, w):
    naad(x, y, True); s.alinea(x + 16, y + 440, "De naad naar een hoek zonder opening. De maat van het vel blijft; alleen de inkepingen verschuiven. Grenst elke hoek aan een opening: de overlap t breed.", w - 32)
s.paar(620, n_l, n_r, sub="1. PH-095-3: de overlap van 5 op de naad (bovenaanzicht van de hoek)")
s.voet(["Geen stuklijst verandert bij dit voorstel. Andere keuze: de overlap altijd t breed bij een opening aan de naad; dan wordt de strook 3 korter (803 wordt 800)."])
def stijl(x, y, smal):
    k = 14; xs, yt, hs, bs = x + 220, y + 60, 250, 8      # de stijl van binnen gezien; rechts ervan de opening
    yb = yt + hs
    s.rect(xs, yt, bs * k, hs); s.rect(xs + bs * k, yt + 50, 200, hs - 50, HGAT, "none"); s.rect(xs + bs * k, yt, 200, 50)
    s.rect(xs - 150, yb, 150 + bs * k + 200, 2 * k); s.tekst(xs + 130, yb + 2 * k + 30, "bodem (t = 2)", "middle", GRIJS)
    s.tekst(xs + bs * k + 100, yt + 160, "opening", "middle", GRIJS); s.tekst(xs + bs * k / 2, yt - 12, "stijl", "middle", GRIJS)
    if smal:
        s.rect(xs, yt + 50, bs * k, hs - 50 - 2 * k, HPAP, BLAUW)
        s.maat(xs - 30, yb - 2 * k, xs - 30, yb, "t", "links")
        s.tekst(xs - 16, yt + 110, "omslag =", "end", BLAUW); s.tekst(xs - 16, yt + 140, "de stijl", "end", BLAUW)
    else:
        s.rect(xs + bs * k - 15 * k, yt + 50, 15 * k, hs - 50, HPAP, BLAUW)
        s.rect(xs + bs * k - 15 * k, yb, 15 * k, 2 * k, ROOD, ROOD, ' opacity="0.55"')
        s.maat(xs + bs * k - 15 * k, yt + 100, xs + bs * k, yt + 100, "omslag 15")
        s.wijzer(xs - 60, yb + 14, 30, 70, "2 tussen bodem en wand", ROOD)
    s.maat(xs, yt + hs - 70, xs + bs * k, yt + hs - 70, "8")
def s_l(x, y, w):
    stijl(x, y, False); s.alinea(x + 16, y + 450, "Elke opening vanaf de onderrand krijgt aan beide zijden een omslag van 15, tot de onderrib. Is de stijl 8 of 10 breed, dan valt de omslag eroverheen.", w - 32)
def s_r(x, y, w):
    stijl(x, y, True); s.alinea(x + 16, y + 450, "De zijomslag zo breed als de stijl, en zij begint t boven de bodem. De maat van het vel blijft; alleen de omtrek in de uitslag verandert.", w - 32)
s.paar(620, s_l, s_r, sub="2. PH-095-6: de zijomslag naast een smalle stijl (van binnen gezien)")
s.voet(["Geen stuklijst verandert. Andere keuze: alleen t boven de bodem beginnen, de breedte 15 houden en in de handleiding gelijk laten snijden.",
        "Niet nagegaan: welke oude ontwerpen een stijl smaller dan 15 hebben.",
        "Bron: groep-m-papier.md, punt 1 en punt 3."])
s.vraag("Vraag 1: de naad naar een hoek zonder opening (a), of de overlap altijd t breed (b)? Vraag 2: de omslag zo breed als de stijl en t boven de bodem (a), of alleen t boven de bodem (b)?")
s.schrijf("naad-en-omslag.svg")

# 10. De snede voor een lus (O-096-44) ----------------------------------------------------------------------------------
s = S("O-096-44 De snede voor een lus: de zin en het beeld zeggen 6, de regel zegt 7")
def snede(x, y, zeven):
    k = 44; xm, ym = x + KW / 2, y + 210
    s.rect(x + 60, y + 26, KW - 120, 334, PAPIER); s.tekst(x + KW - 72, y + 344, "wand", "end", GRIJS)
    L = 7 if zeven else 6
    s.rect(xm - 3 * k, ym - 120, 6 * k, 240, LINNEN, BLAUW, ' opacity="0.75"')
    s.lijn(xm - L * k / 2, ym, xm + L * k / 2, ym, ROOD, 6)
    s.maat(xm - L * k / 2, ym + 180, xm + L * k / 2, ym + 180, f"snede {L}", "onder", ROOD)
    s.maat(xm - 3 * k, ym - 136, xm + 3 * k, ym - 136, "band 6")
    if zeven:
        s.wijzer(xm + 3.25 * k, ym, 14, 70, "0,5", ROOD); s.wijzer(xm - 3.25 * k, ym, -14, 70, "0,5", ROOD)
def sn_l(x, y, w):
    snede(x, y, False); s.vak(x + 16, y + 470, w - 32, "Zin in het beeld: “een snede van 6 mm”", "#fff", ROOD)
    s.alinea(x + 16, y + 580, "Het beeld meet de snede aan het band. De kern rekent al met 7; de vaste teksten zeggen ook 7.", w - 32)
def sn_r(x, y, w):
    snede(x, y, True); s.vak(x + 16, y + 470, w - 32, "Zin in het beeld: “een snede van 7 mm”", "#fff", BLAUW)
    s.alinea(x + 16, y + 580, "De snede is lusbreedte + 1 = 7 (S5), 0,5 langer aan elk eind. Het band blijft 6 breed (S1, LT5).", w - 32)
s.paar(700, sn_l, sn_r)
s.voet(["Alleen een zin en een maat in een beeld. Geen vel, geen band, geen karton: geen stuklijst verandert.",
        "Raakt de beelden van 9 van de 19 oude kaarten (Bakkentoren, Chitsu A, B en C, O3, O4, O5, D2, D6) en van zeven modulaire kaarten; 17 referentiebestanden hebben nu “snede(n) van 6 mm”.",
        "Let op: de overdracht wees de breedte van het band aan als de fout. Wordt die 7, dan is het band 7 breed: tegen S1 en LT5, en de stuklijst verandert.",
        "Bron: groep-m-papier.md, punt 11. Al besloten bij STOP 2 (antwoord 9a: 7 mm, overal)."])
s.vraag("Vraag (bevestigen): a) 7 in de zin en het beeld, het band blijft 6 (voorstel), of b) ook het band 7 breed (de stuklijst verandert)?")
s.schrijf("snede-lus.svg")

# 11. Kraagdoos: de binnenbodem (INV3) ----------------------------------------------------------------------------------
s = S("INV3 Kraagdoos: de kartonnen binnenbodem staat in 3D, maar niet in de stuklijst")
def lijst(x, y, erbij):
    s.tekst(x + 20, y + 44, "Stuklijst karton", "start", ZWART, 24, True)
    s.rect(x + 20, y + 60, KW - 40, 56, "#fff", GRIJS); s.tekst(x + 36, y + 97, "A … H  (de delen van de doos)")
    if erbij:
        s.rect(x + 20, y + 116, KW - 40, 56, "#dcebf7", BLAUW); s.tekst(x + 36, y + 153, "binnenbodem   111 × 71   1 ×", "start", BLAUW, 22, True)
    else:
        s.rect(x + 20, y + 116, KW - 40, 56, "#fff", ROOD, ' stroke-dasharray="8 6"'); s.tekst(x + 36, y + 153, "binnenbodem: ontbreekt", "start", ROOD)
    # de doos van boven, met de plaat erin (111 × 71 bij de standaardmaat)
    k = 2.6; xb, yb = x + 110, y + 240
    s.rect(xb - 16, yb - 16, 111 * k + 32, 71 * k + 32, KARTON); s.rect(xb - 6, yb - 6, 111 * k + 12, 71 * k + 12, PAPIER)
    s.rect(xb, yb, 111 * k, 71 * k, "#dcebf7" if erbij else KARTON, BLAUW if erbij else RAND)
    s.tekst(xb + 111 * k / 2, yb + 71 * k / 2 - 6, "binnenbodem", "middle"); s.tekst(xb + 111 * k / 2, yb + 71 * k / 2 + 26, "111 × 71", "middle", ZWART, 24, True)
    s.tekst(xb + 111 * k / 2, yb + 71 * k + 56, "in 3D: de plaat ligt in de doos", "middle", GRIJS)
def kb_l(x, y, w):
    lijst(x, y, False); s.alinea(x + 16, y + 550, "De stuklijst, de kartonindeling en de PDF kennen de plaat niet. De bouwer mist één kartondeel op het snijvel.", w - 32)
def kb_r(x, y, w):
    lijst(x, y, True); s.alinea(x + 16, y + 550, "Eén regel erbij: 111 × 71, 1 ×, bij de standaardmaat. De kartonindeling krijgt één deel erbij en kan een vel meer vragen.", w - 32)
s.paar(680, kb_l, kb_r)
s.voet(["Alleen als de instelling binnenbodem op karton staat. De plaat is Li − 1 × Wi − 1 (H4, A6).",
        "Dit verandert de stuklijst van elk oud Kraagdoos-bestand: één regel erbij. Zonder akkoord blijft de fout INV3 staan en blijft de Kraagdoos buiten de lijst “herzien”.",
        "Nog open bij het herstel: welke code de regel krijgt, en of het blok in 3D 2,4 dik blijft (plaat plus papier) of 2 wordt.",
        "Bron: herzien-per-kaart.md, 3.1."])
s.vraag("Vraag: akkoord met één regel erbij in de stuklijst van de Kraagdoos (de binnenbodem, 111 × 71)?")
s.schrijf("kraagdoos-binnenbodem.svg")
print("klaar:", sorted(f for f in os.listdir(UIT) if f.endswith(".svg")))
