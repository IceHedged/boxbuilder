#!/usr/bin/env python3
"""Garen uit een scan halen voor Bound (KaftCraft).

Gebruik:   python garen_scan.py scan1.jpg [scan2.jpg | map ...] [--uit garen] [--naam "Geel waxgaren"]

Scan het garen op een zwarte achtergrond, 1200 dpi. Meer draden in een scan mag; ze mogen elkaar niet raken.
Per draad schrijft het script:
  garen/G001_kleur.jpg    kleur rondom de draad (360 graden), naadloos in de lengte
  garen/G001_normaal.jpg  relief van de twijn (normal map, OpenGL)
en een regel in garen/garenlade.js (window.GARENLADE): dikte, twijnrichting, spoed, kleur en beide beelden als data-URL.
Het garen mag getwijnd (gedraaid) of gevlochten zijn; het script herkent dat zelf. Klopt dat niet: --soort twijn of --soort vlecht.
Een scan die al in de lade staat, werkt de bestaande regel bij. Een eigen naam blijft bewaard.
Nodig: numpy, opencv-python, pillow.
"""
import argparse, base64, datetime, io, json, math, pathlib, sys
import cv2
import numpy as np
from PIL import Image

Image.MAX_IMAGE_PIXELS = None
LENGTE = 40.0      # mm garen in de textuur
NAAD = 3.0         # mm overvloeien, zodat begin en eind aansluiten
PX_LENGTE, PX_ROND = 2048, 128


def glad(a, s):
    """1D Gauss, met gespiegelde randen."""
    return cv2.GaussianBlur(np.asarray(a, np.float32).reshape(-1, 1), (1, 2 * int(3 * s) + 1), sigmaX=1, sigmaY=s,
                            borderType=cv2.BORDER_REFLECT)[:, 0].astype(np.float64)


def draden(beeld, ppm):
    """Zoekt lange dunne lichte vormen. Geeft per draad een ruwe middellijn (x, y) in pixels."""
    f = 4
    klein = cv2.resize(beeld, None, fx=1 / f, fy=1 / f, interpolation=cv2.INTER_AREA)
    v = cv2.GaussianBlur(klein.max(2), (0, 0), 1.2)
    drempel = np.clip(cv2.threshold(v[v > 30].reshape(-1, 1).astype(np.uint8), 0, 255, cv2.THRESH_OTSU)[0] * .35, 38, 70)
    m = cv2.morphologyEx((v > drempel).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(m, connectivity=8)
    uit = []
    for i in range(1, n):
        x, y, w, h, opp = st[i]
        lang = max(w, h) * f / ppm
        if lang < LENGTE + 15 or not .1 < opp * f * f / ppm ** 2 / lang < 5:
            continue
        ys, xs = np.nonzero(lab[y:y + h, x:x + w] == i)
        langs, dwars = (ys, xs) if h >= w else (xs, ys)
        tel = np.bincount(langs)
        mid = np.bincount(langs, dwars) / np.maximum(tel, 1)
        k = np.nonzero(tel)[0]
        mid = glad(np.interp(np.arange(len(tel)), k, mid[k]), 6)
        t = np.arange(len(mid), dtype=np.float64)
        p = np.stack([mid + x, t + y], 1) if h >= w else np.stack([t + x, mid + y], 1)
        uit.append((p + .5) * f)
    return sorted(uit, key=lambda p: p[:, 0].mean())


def recht(beeld, p, half):
    """Buigt de draad recht: rij = lengte (1 px), kolom = dwars. Twee rondes om de middellijn te verfijnen."""
    for ronde in range(3):
        s = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
        q = np.arange(0, s[-1], 1.0)
        c = np.stack([np.interp(q, s, p[:, 0]), np.interp(q, s, p[:, 1])], 1)
        r = np.stack([glad(np.gradient(c[:, 0]), 25), glad(np.gradient(c[:, 1]), 25)], 1)
        r /= np.linalg.norm(r, axis=1, keepdims=True)
        # dwars wijst altijd naar rechts als de draad naar beneden loopt; het beeld is dus nooit gespiegeld
        nrm = np.stack([r[:, 1], -r[:, 0]], 1)
        o = np.arange(-half, half + 1)
        mx, my = c[:, :1] + nrm[:, :1] * o, c[:, 1:] + nrm[:, 1:] * o
        S = np.concatenate([cv2.remap(beeld, mx[a:a + 30000].astype(np.float32), my[a:a + 30000].astype(np.float32),
                                      cv2.INTER_CUBIC if ronde == 2 else cv2.INTER_LINEAR) for a in range(0, len(q), 30000)])
        L = S.astype(np.float32).max(2)
        top = np.percentile(L, 97, axis=1, keepdims=True)
        binnen = L > .42 * top
        # alleen het stuk dat aan het midden vastzit telt: losse vezels en stof niet
        links = half - np.argmax(~binnen[:, half::-1], 1)
        rechts = half + np.argmax(~binnen[:, half:], 1)
        fout = (links + rechts) / 2 - half
        if ronde < 2:
            c = c + nrm * glad(np.clip(fout, -half / 2, half / 2), 30)[:, None]
            p = c
    return S, (rechts - links).astype(float), glad(fout, 8)


def goedestukken(S, breed, ppm):
    """Keurt stukken af: kleurfout van de scanner, vage of donkere einden, afwijkende dikte."""
    F, o = S.astype(np.float32), np.arange(S.shape[1])
    F = np.maximum(F - np.median(F[:, :3], axis=(0, 1)) - 12, 0)
    m = S.shape[1] // 2; h = int(np.median(breed)); F[:, :m - h] = 0; F[:, m + h:] = 0
    zw = [(F[..., k] * o).sum(1) / np.maximum(F[..., k].sum(1), 1) for k in range(3)]
    d = np.median(breed)
    licht = glad(F.max(2).max(1), 10)
    tint = np.stack([glad(F[..., k].sum(1), 20) for k in range(3)], 1)
    tint /= tint.sum(1, keepdims=True)
    # alleen kleuren met genoeg licht tellen mee: bij oranje garen is blauw bijna zwart, en ruis lijkt dan op een kleurfout
    sterk = np.median(F.sum(1), 0); zw = [q for q, k in zip(zw, sterk) if k > .25 * sterk.max()]
    kleurfout = glad(np.abs(np.stack(zw) - np.median(np.stack(zw), 0)).max(0), 5)
    basis = np.median(kleurfout)
    # hoeveel dikte een garen vanzelf wisselt, verschilt: een gevlochten koord wisselt meer dan een getwijnde draad
    eigen = (np.percentile(breed, 84) - np.percentile(breed, 16)) / 2 / d
    ruim = np.clip(eigen / .09, 1, 1.8)
    slecht = (kleurfout > basis + 2.2) | (np.abs(breed - d) > .3 * ruim * d) & (glad(np.abs(breed - d), 6) > .22 * ruim * d) \
        | (np.abs(licht / np.median(licht) - 1) > .25) | (np.abs(tint - np.median(tint, 0)).max(1) > .1)
    k = int(1.2 * ppm)
    slecht = cv2.dilate(slecht.astype(np.uint8).reshape(-1, 1), np.ones((2 * k + 1, 1), np.uint8))[:, 0] > 0
    slecht[:3 * k] = slecht[-3 * k:] = True
    return ~slecht


def twijnhoek(S, goed, d):
    """Hoek van de vezels met de as (graden). Plus = van linksboven naar rechtsonder."""
    b = int(d * .3); m = S.shape[1] // 2
    g = cv2.GaussianBlur(S[:, m - b:m + b + 1].astype(np.float32).mean(2), (0, 0), 1.3)
    g -= cv2.GaussianBlur(g, (0, 0), d * .35)
    gx, gy = cv2.Sobel(g, cv2.CV_32F, 1, 0), cv2.Sobel(g, cv2.CV_32F, 0, 1)
    gx, gy = gx[goed][:, 4:-4], gy[goed][:, 4:-4]
    hoeken = np.arange(-60, 60.1, .5)                      # kies de richting met de minste verandering
    e = [np.mean((gx * math.sin(math.radians(h)) + gy * math.cos(math.radians(h))) ** 2) for h in hoeken]
    return float(hoeken[int(np.argmin(e))])


def is_vlecht(S, d):
    """Een getwijnde draad heeft lijnen in een richting. Een vlecht heeft ze in twee richtingen, bijna even sterk."""
    b = int(d * .38); m = S.shape[1] // 2
    g = cv2.GaussianBlur(S[:, m - b:m + b + 1].astype(np.float32).max(2), (0, 0), 2.5)
    g -= cv2.GaussianBlur(g, (0, 0), d * .35)
    g /= np.sqrt(cv2.GaussianBlur(g * g, (0, 0), d * .5) + 1)
    n = min(len(g), 9000)
    F = np.abs(np.fft.fft2(g[:n] * np.hanning(g.shape[1])[None], s=(n, 256))) ** 2
    fy, fx = np.fft.fftfreq(n)[:, None], np.fft.fftfreq(256)[None]
    a, ok = np.degrees(np.arctan2(fy, fx)), (fx > .008) & (np.abs(fy) > 1 / (d * 4)) & (np.abs(fy) < .2)
    v = F[ok & (a > 5)].sum() / max(F[ok & (a < -5)].sum(), 1e-9)
    return bool(max(v, 1 / v) < 1.55)


def naadstand(S, midden, d, ppm):
    """Vlecht: schuif drie keer dezelfde kant langs de draad, tot de strengen aan de randen zo goed mogelijk aansluiten."""
    L = cv2.GaussianBlur(S.astype(np.float32).max(2), (0, 0), 1.5); rij = np.arange(len(L)); r = d / 2 * .97; m = S.shape[1] // 2
    rand = lambda g: np.mean([cv2.remap(L, (m + midden + r * math.sin(math.radians(q))).astype(np.float32)[:, None], rij.astype(np.float32)[:, None], cv2.INTER_LINEAR)[:, 0] for q in g], 0)
    R, K = rand((52, 60, 68)), rand((-68, -60, -52))
    R, K = R - glad(R, 2 * ppm), K - glad(K, 2 * ppm)
    M, st = int(5 * ppm), 3
    D = np.arange(-2 * M, 2 * M + 1, st); mid = slice(2 * M, len(R) - 2 * M)
    c = np.array([np.corrcoef(R[mid], K[2 * M + q:len(K) - 2 * M + q])[0, 1] for q in D]); o = len(D) // 2; h = M // st
    beste = max(((c[o + i] + c[o + j] + c[o - i - j], i, j) for i in range(-h, h + 1) for j in range(-h, h + 1)), key=lambda q: q[0])
    a, b = beste[1] * st, (beste[1] + beste[2]) * st
    laag = min(0, a, b); return np.array([0, a, b]) - laag        # rij in de scan = rij in de textuur + deze stand


def rondom(S, midden, d, hoek, start, n_l, ppm, doel, stand=None):
    """Zet de zichtbare helft om naar 360 graden. Een draad met twijn is een schroef: draai de draad 120 graden
    en je ziet hetzelfde als wanneer je een stuk langs de draad schuift. Drie stroken van 120 graden sluiten zo aan."""
    r = d / 2
    per_rad = r / math.tan(math.radians(hoek)) if abs(hoek) > 3 else 0
    phi = np.arange(PX_ROND) / PX_ROND * 2 * math.pi
    s = start + np.arange(n_l)
    som, gew = 0, 0
    for k in range(-1, 4):
        pk = k * 2 * math.pi / 3
        th = phi - pk
        w = np.clip((math.radians(72) - np.abs(th)) / math.radians(24), 0, 1)
        if not w.any():
            continue
        th = np.clip(th, -math.radians(74), math.radians(74))
        rij = np.clip(s + stand[k % 3] if stand is not None else s - (pk % (2 * math.pi)) * per_rad, 0, len(S) - 1)
        mx = S.shape[1] // 2 + np.interp(rij, np.arange(len(midden)), midden)[:, None] + r * .97 * np.sin(th)[None]
        my = np.repeat(rij[:, None], PX_ROND, 1)
        B = cv2.remap(S, mx.astype(np.float32), my.astype(np.float32), cv2.INTER_CUBIC)
        # elke kolom krijgt dezelfde gemiddelde kleur: zo is er geen streep waar twee stroken elkaar raken
        kol = cv2.GaussianBlur(B, (1, 0x1 | int(12 * ppm)), sigmaX=1, sigmaY=4 * ppm, borderType=cv2.BORDER_REFLECT)
        B = B * (doel / np.maximum(kol, 1))
        som = som + B * w[None, :, None]
        gew = gew + w[None, :, None]
    return som / gew


def textuur(S, breed, midden, goed, ppm, soort="auto"):
    d = float(np.median(breed[goed]))
    vlecht = soort == "vlecht" or soort == "auto" and is_vlecht(S, d)
    hoek = 0 if vlecht else twijnhoek(S, goed, d)
    F = S.astype(np.float32)
    F = np.maximum(F - np.median(F[:, :3], axis=(0, 1)), 0)  # zwart van de achtergrond
    # losse donkere vezels en stof op de draad weghalen, anders komen ze drie keer terug
    m = S.shape[1] // 2; b = int(d * .5)
    kern = np.clip(F[:, m - b:m + b + 1], 0, 255).astype(np.uint8); g = kern.max(2)
    vuil = (cv2.morphologyEx(g, cv2.MORPH_BLACKHAT, np.ones((9, 9), np.uint8)) > 22) | (kern.min(2) > .8 * g)
    if vlecht: vuil[:] = False                              # de donkere groeven horen bij de vlecht
    vuil = cv2.dilate(vuil.astype(np.uint8), np.ones((3, 3), np.uint8)); vuil[:, :3] = vuil[:, -3:] = 0
    F[:, m - b:m + b + 1] = cv2.inpaint(kern, vuil, 4, cv2.INPAINT_TELEA)
    doel = np.median(F[goed][:, m - int(d * .3):m + int(d * .3) + 1], axis=(0, 1))   # de kleur zoals het oog hem ziet
    # belichting: het gemiddelde dwarsprofiel van de hele draad delen we eruit
    prof = np.median(F[goed][::5].max(2), 0)
    m = S.shape[1] // 2
    zacht = cv2.GaussianBlur(prof.reshape(1, -1), (0, 0), 2)[0]
    F = F * np.clip(zacht[m - int(d * .2):m + int(d * .2)].mean() / np.maximum(zacht, 1), .8, 2.2)[None, :, None]
    omw = int(abs(math.pi * d / math.tan(math.radians(max(abs(hoek), 3)))))
    nn = int(NAAD * ppm)
    tel = np.r_[0, np.cumsum(~goed)]
    beste = None
    L = cv2.GaussianBlur(F.mean(2), (0, 0), 2)[:, m - int(d * .35):m + int(d * .35)]
    voor, na = (int(.7 * omw), 0) if hoek > 0 else (0, int(.7 * omw))   # de schroef leest zo ver voor of na het stuk
    stand = naadstand(F, midden, d, ppm) if vlecht else None
    if vlecht: voor, na = 0, int(stand.max())
    for lengte in (LENGTE, 32.0, 25.0, 18.0):                            # liefst lang: dan valt de herhaling niet op
        n = int(lengte * ppm)
        for a in range(voor + 5, len(F) - n - nn - na - 5, int(ppm * .1)):
            if tel[a + n + nn + na] - tel[a - voor]:
                continue
            x, y = L[a:a + nn], L[a + n:a + n + nn]
            fout = 1 - np.corrcoef(x.ravel(), y.ravel())[0, 1]
            if beste is None or fout < beste[0]:
                beste = (fout, a)
        if beste:
            break
    if beste is None:
        g = np.diff(np.flatnonzero(np.diff(np.r_[0, goed.astype(int), 0])))[::2]
        raise ValueError(f"Geen goed stuk van 18 mm gevonden; het langste goede stuk is {(g.max() if len(g) else 0) / ppm:.0f} mm. Leg het garen recht en strak, en maak de glasplaat schoon.")
    a = beste[1]
    T = rondom(F, midden, d, hoek, a, n + nn, ppm, doel, stand)
    w = np.linspace(0, 1, nn)[:, None, None]
    T[:nn] = T[:nn] * w + T[n:n + nn] * (1 - w)
    T = T[:n]
    # grote kleurvlekken half vlak maken, anders is de herhaling zichtbaar
    laag = cv2.GaussianBlur(np.concatenate([T, T, T]), (0, 0), 4 * ppm)[n:2 * n]
    T = T * (T.mean((0, 1)) / np.maximum(laag, 1)) ** .6
    T = cv2.resize(T, (PX_ROND, PX_LENGTE), interpolation=cv2.INTER_AREA)
    # relief: donkere groeven liggen dieper
    g = np.tile(T.mean(2), (3, 3))
    h = cv2.GaussianBlur(g, (0, 0), 1.6) - cv2.GaussianBlur(g, (0, 0), 16)
    h = np.tanh(h / (2.2 * h.std())) * 2.2
    sch = PX_LENGTE / n
    du, dv = np.gradient(h)[0] / 1.0, np.gradient(h)[1] / 1.0
    A, B = slice(PX_LENGTE, 2 * PX_LENGTE), slice(PX_ROND, 2 * PX_ROND)
    k = 3.2 / sch
    N = np.dstack([-dv[A, B] * k, du[A, B] * k, np.ones((PX_LENGTE, PX_ROND))])
    N = (N / np.linalg.norm(N, axis=2, keepdims=True) * .5 + .5) * 255
    maten = dict(dikte=round(d / ppm, 2), twijn="vlecht" if vlecht else "Z" if hoek < 0 else "S", twijnhoek=round(abs(hoek), 1),
                 spoed=0 if vlecht else round(omw / ppm, 1), lengte=lengte, gescand=round(len(S) / ppm), bruikbaar=round(goed.sum() / ppm),
                 naadfout=round(float(beste[0]), 2))
    return np.clip(T, 0, 255).astype(np.uint8), N.astype(np.uint8), maten


def jpg(a, q):
    b = io.BytesIO(); Image.fromarray(a).save(b, "JPEG", quality=q, subsampling=0); return b.getvalue()


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("scans", nargs="+"); ap.add_argument("--uit", default="garen"); ap.add_argument("--naam"); ap.add_argument("--dpi", type=float)
    ap.add_argument("--proef", help="map voor controlebeelden"); ap.add_argument("--soort", choices=("auto", "twijn", "vlecht"), default="auto")
    o = ap.parse_args()
    uit = pathlib.Path(o.uit); uit.mkdir(parents=True, exist_ok=True)
    js = uit / "garenlade.js"
    lade = json.loads(js.read_text("utf-8").split("window.GARENLADE = ", 1)[1].rstrip().rstrip(";")) if js.exists() else {"versie": 1, "garens": []}
    paden = [q for s in o.scans for q in (sorted(pathlib.Path(s).glob("*.jpg")) if pathlib.Path(s).is_dir() else [pathlib.Path(s)])]
    for pad in paden:
        im = Image.open(pad); dpi = o.dpi or (im.info.get("dpi") or (0,))[0]
        if not dpi:
            print(f"{pad.name}: geen dpi in het bestand. Gebruik --dpi."); continue
        ppm = float(dpi) / 25.4; beeld = np.asarray(im.convert("RGB"))
        if dpi < 600: print(f"{pad.name}: {dpi:.0f} dpi is laag. Gebruik 1200 dpi.")
        gevonden = draden(beeld, ppm)
        print(f"{pad.name}: {len(gevonden)} draad/draden")
        for nr, p in enumerate(gevonden, 1):
            S, breed, midden = recht(beeld, p, int(1.6 * ppm))
            goed = goedestukken(S, breed, ppm)
            try:
                kleur, normaal, maten = textuur(S, breed, midden, goed, ppm, o.soort)
            except ValueError as fout:
                print(f"   draad {nr}: {fout}"); continue
            bron = pad.name + (f"#{nr}" if len(gevonden) > 1 else "")
            oud = next((g for g in lade["garens"] if g["bron"] == bron), None)
            gid = oud["id"] if oud else "G%03d" % (1 + max([int(g["id"][1:]) for g in lade["garens"]] or [0]))
            k, q = jpg(kleur, 90), jpg(normaal, 88)
            (uit / f"{gid}_kleur.jpg").write_bytes(k); (uit / f"{gid}_normaal.jpg").write_bytes(q)
            url = lambda b: "data:image/jpeg;base64," + base64.b64encode(b).decode()
            rij = dict(id=gid, naam=o.naam or (oud or {}).get("naam") or f"Garen {gid}", bron=bron, **maten,
                       kleur="#%02x%02x%02x" % tuple(int(c) for c in kleur.reshape(-1, 3).mean(0)), beeld=url(k), normaal=url(q))
            lade["garens"] = sorted([g for g in lade["garens"] if g["id"] != gid] + [rij], key=lambda g: g["id"])
            print("  ", gid, {a: b for a, b in rij.items() if a not in ("beeld", "normaal")})
            if o.proef:
                w = pathlib.Path(o.proef); w.mkdir(exist_ok=True, parents=True)
                Image.fromarray(S).save(w / f"{gid}_recht.png"); np.save(w / f"{gid}_goed.npy", goed)
    lade["bijgewerkt"] = datetime.date.today().isoformat()
    js.write_text("/* Garenlade van Bound. Gemaakt door garen_scan.py; alle maten in mm. */\nwindow.GARENLADE = " + json.dumps(lade, ensure_ascii=False) + ";\n", "utf-8")


if __name__ == "__main__":
    sys.exit(main())
