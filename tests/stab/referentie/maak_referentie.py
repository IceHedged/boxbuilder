"""Plan 0.7, S1 (5.1): referentiedata uit de Python-versie van StabApp (jsb), één keer gemaakt.

De nieuwe TypeScript-kern (src/stab/kern) moet deze data exact geven: de reeks letter voor letter,
gaten, controles en draad binnen 0,01 mm. Daarna is de TypeScript-kern de enige bron (B5).

Gebruik (Windows, vanuit de map van Bound):

    set STAB=C:\\Users\\Gebruiker\\stab-binding.dev\\stab-binding
    %LOCALAPPDATA%\\Python\\pythoncore-3.15-64\\python.exe tests\\stab\\referentie\\maak_referentie.py %STAB% [--snel]

`--snel` slaat de PDF's over (alleen de kerngegevens); `--knippen` maakt alleen de knip- en schetsreferenties. De Python-repo wordt alleen gelezen; de PDF's
gaan naar een tijdelijke map, alleen hun tekst (per pagina, met plaats in mm) en een PNG per pagina
(36 dpi, grijs) komen in deze map. pdftoppm (poppler) moet op PATH staan.

Uitvoer per geval en rugmaat (`<geval>/<maat>/`):

  instance.json        PT.expand(patroon, maat)
  steps.json           SQ.write: per stap gat, werkwoord, noot, kop, segment, via, half, edge, wraps (tekst) en wrap_data
  sequence_en.txt      SQ.format_text, Engels   (en _nl.txt)
  checks.json          check_sequence, check_geometry (met en zonder stappen), report, passes_per_hole,
                       min_spacing, crossings, extent, punten (describe en/nl), measured_points
  thread.json          TH.calc (eigen dikte; 3, 5, 8 mm), breakdown, table, calibrate (proeven)
  hidden/              hetzelfde met de verborgen knoop (steps, sequence_en/nl, checks, thread)
  pdf/                 tekst per pagina (`*.json`) en PNG's van template, handleiding (en, nl, met voorblad)
                       en stappenblad (2 kolommen; lotus 210 ook 3 kolommen en eenvoudige kop)

Daarnaast: `motieven/<naam>.json` (motif.validate), `renumber/<geval>.json` (PT.renumber van een
instance), `index.json` (de lijst van gevallen, maten en de versie van jsb), `lotus_template_210.pdf`
(een echte template met het patroon als bijlage, voor Import uit PDF, K6).
"""
from __future__ import annotations
import copy, hashlib, json, os, shutil, subprocess, sys, tempfile, time

HIER = os.path.dirname(os.path.abspath(__file__))


def _json(obj, pad):
    os.makedirs(os.path.dirname(pad), exist_ok=True)
    with open(pad, "w", encoding="utf-8", newline="\n") as f:
        json.dump(obj, f, indent=1, ensure_ascii=False, default=_standaard)
        f.write("\n")


def _tekst(t, pad):
    os.makedirs(os.path.dirname(pad), exist_ok=True)
    with open(pad, "w", encoding="utf-8", newline="\n") as f:
        f.write(t)


def _standaard(o):
    if isinstance(o, (set, frozenset)):
        return sorted(o)
    if isinstance(o, tuple):
        return list(o)
    raise TypeError(type(o))


def stappen(steps):
    return [{"hole": s.hole, "verb": s.verb, "note": s.note, "header": s.header,
             "segment": list(s.segment) if s.segment else None, "via": s.via, "half": s.half, "edge": s.edge,
             "wraps": list(s.wraps), "wrap_data": [dict(w) for w in s.wrap_data], "text": s.text()} for s in steps]


def controles(CK, PT, PN, inst, steps):
    geo = CK.check_geometry(inst, steps=steps)
    geo0 = CK.check_geometry(inst)
    punten = sorted({float(w["point"]) for w in inst.get("wraps", []) if w["kind"] in ("angled", "bridge")})
    return {
        "sequence": CK.check_sequence(inst, steps),
        "geometry": geo,
        "geometry_zonder_stappen": geo0,
        "report": CK.report(inst, steps),
        "passes_per_hole": {str(k): v for k, v in PT.passes_per_hole(inst).items()},
        "min_spacing": list(PT.min_spacing(inst)),
        "crossings": [list(c) for c in PT.crossings(inst)],
        "extent": PT.extent(inst),
        "punten": [{"x": x, "en": list(PN.describe(inst, x, "en")), "nl": list(PN.describe(inst, x, "nl"))} for x in punten],
        "measured_points": [list(m) for m in PN.measured_points(inst)],
    }


def draad(TH, inst, steps, proeven):
    uit = {"standaard": TH.calc(inst, steps), "breakdown": TH.breakdown(TH.calc(inst, steps)),
           "table": {str(k): v for k, v in TH.table(inst, steps).items()}}
    for b in (3, 5, 8):
        uit["dikte_%d" % b] = TH.calc(inst, steps, b)
    uit["marges"] = TH.calc(inst, steps, 5, {"SLACK": 0.1, "START_TAIL": 8, "END_TAIL": 12})
    for p in proeven:
        if p["size"] == inst["spine"]:
            uit.setdefault("calibrate", []).append(dict(p, uitkomst=TH.calibrate(inst, steps, p["cut"], p["left"], p["block"])))
    for t in [uit["standaard"], uit["marges"]] + [uit["dikte_%d" % b] for b in (3, 5, 8)] + [c["uitkomst"]["thread"] for c in uit.get("calibrate", [])]:
        t["alts"] = {str(k): v for k, v in t["alts"].items()}
    return uit


def pdf_tekst(pdf, uit_json, png_basis, dpi=36):
    """Tekst per pagina met plaats (mm) en grootte (pt); PNG per pagina via pdftoppm."""
    import fitz
    d = fitz.open(pdf)
    mm = 25.4 / 72
    paginas = []
    for p in d:
        spans = []
        for b in p.get_text("dict")["blocks"]:
            for l in b.get("lines", []):
                for s in l["spans"]:
                    if s["text"].strip():
                        x0, y0, x1, y1 = s["bbox"]
                        spans.append([s["text"], round(x0 * mm, 2), round(y0 * mm, 2), round(x1 * mm, 2), round(y1 * mm, 2), round(s["size"], 2), s["font"]])
        paginas.append({"breedte_mm": round(p.rect.width * mm, 2), "hoogte_mm": round(p.rect.height * mm, 2), "spans": spans,
                        "tekeningen": len(p.get_drawings()) if len(d) < 60 else None})
    _json({"paginas": paginas, "bytes": os.path.getsize(pdf), "bijlagen": d.embfile_names()}, uit_json)
    d.close()
    os.makedirs(os.path.dirname(png_basis), exist_ok=True)
    subprocess.run(["pdftoppm", "-r", str(dpi), "-gray", "-png", pdf, png_basis], check=True)


def main():
    stab = sys.argv[1]
    snel = "--snel" in sys.argv
    sys.path.insert(0, os.path.join(stab, "scripts"))
    from jsb import pattern as PT, sequence as SQ, checks as CK, thread as TH, points as PN, motif as MF
    jsb_map = os.path.join(stab, "scripts", "jsb")
    h = hashlib.sha256()
    for f in sorted(os.listdir(jsb_map)):
        if f.endswith(".py"):
            h.update(open(os.path.join(jsb_map, f), "rb").read())

    proefbestand = json.load(open(os.path.join(stab, "scripts", "tests", "fixtures", "thread_calibration.json"), encoding="utf-8"))
    gevallen = {}
    for f in sorted(os.listdir(os.path.join(stab, "examples"))):
        if f.endswith(".json") and not f.endswith("_motif.json"):
            gevallen[f[:-5]] = os.path.join(stab, "examples", f)
    for f in ("kraakteken-210.json", "tortoise-99.json"):
        gevallen[f[:-5]] = os.path.join(stab, "scripts", "tests", "fixtures", f)

    index = {"jsb_sha256": h.hexdigest(), "gemaakt": time.strftime("%Y-%m-%d %H:%M"), "gevallen": {}}
    # 5.1: ook één ontwerp met een eigen rugmaat (148 mm): lotus met 5 bloemen
    lotus = PT.load(gevallen["lotus"])
    eigen = copy.deepcopy(lotus)
    eigen["name"] = "lotus-148"
    eigen["layout"]["count"] = {"148": 5}
    patronen = {naam: PT.load(pad) for naam, pad in gevallen.items()}
    patronen["lotus-148"] = eigen
    _json(eigen, os.path.join(HIER, "patronen", "lotus-148.json"))
    for naam, p in patronen.items():
        _json(p, os.path.join(HIER, "patronen", naam + ".json"))

    # 2.4 "Motief knippen" (stabapp/app/cut.py): elk motief van een motiefpatroon, en de eerste module van elke
    # groep van een instance (ook van het uitgebreide motiefpatroon op 210 mm of de eerste maat); vaste datum.
    sys.path.insert(0, os.path.join(stab, "scripts"))
    from stabapp.app import cut as CUT
    def knip(r):
        return {"motif_file": r.motif_file, "problems": r.problems, "notes": r.notes, "not_cut": r.not_cut,
                "messages": r.messages, "x0": r.x0, "pitch": r.pitch}
    for naam, p in patronen.items():
        uit = {}
        if not PT.is_instance(p):
            for mn in p["motifs"]:
                uit["motief:" + mn] = knip(CUT.cut_motif_entry(p, mn, date="2026-11-28"))
            maat = 210 if 210 in PT.sizes_of(p) else PT.sizes_of(p)[0]
            inst = PT.expand(p, maat)
        else:
            inst = PT.expand(p)
        for base, namen in CUT.choices(inst)[1]:
            try:
                uit["module:" + namen[0]] = knip(CUT.cut_module(inst, namen[0], date="2026-11-28"))
            except Exception as e:
                uit["module:" + namen[0]] = {"fout": "%s: %s" % (type(e).__name__, e)}
        _json({"maat": inst["spine"], "keuzes": CUT.choices(p), "uitkomsten": uit}, os.path.join(HIER, "knippen", naam + ".json"))
    print("knippen klaar", flush=True)
    # schets (`jsb sketch`): de SVG per maat, met en zonder nummers
    from jsb import sketch as SK
    for naam, p in patronen.items():
        for maat in PT.sizes_of(p):
            inst = PT.expand(p, maat)
            _tekst(SK.svg(inst), os.path.join(HIER, naam, str(maat), "sketch.svg"))
            _tekst(SK.svg(inst, numbers=False), os.path.join(HIER, naam, str(maat), "sketch_zonder_nummers.svg"))
    print("schetsen klaar", flush=True)
    # S3b: de uitvoer van de opdrachtregel `jsb` (check, thread, sequence; motif), om `bound stab` mee te vergelijken
    import contextlib, io
    from jsb import cli as CLI
    opdrachten = []
    for naam, p in patronen.items():
        pad = os.path.join(HIER, "patronen", naam + ".json")
        for maat in PT.sizes_of(p):
            opdrachten += [["check", pad, "--size", str(maat)], ["thread", pad, "--size", str(maat), "--block", "3", "5", "9.5"],
                           ["sequence", pad, "--size", str(maat), "--lang", "nl"]]
    opdrachten.append(["thread", os.path.join(HIER, "patronen", "tortoise-99.json"), "--block", "3", "--cut", "100", "--left", "45"])
    mm_ = os.path.join(stab, "scripts", "tests", "fixtures", "motifs")
    for f in [os.path.join(stab, "examples", "lotus-blossom_motif.json")] + [os.path.join(mm_, x) for x in sorted(os.listdir(mm_))]:
        opdrachten.append(["motif", f])
    cli_uit = []
    for o in opdrachten:
        buf = io.StringIO()
        with contextlib.redirect_stdout(buf), contextlib.redirect_stderr(io.StringIO()):
            try:
                code = CLI.main(o)
            except SystemExit as e:
                code = e.code
        # motiefbestanden staan in de Python-repo: alleen de naam (de test zoekt ze in referentie/motieven)
        rel = [("motieven/" + os.path.basename(x)) if x.endswith("_motif.json") or os.sep + "motifs" + os.sep in x else
               os.path.relpath(x, HIER).replace(os.sep, "/") if os.path.exists(x) else x for x in o]
        cli_uit.append({"args": rel, "code": code, "stdout": buf.getvalue()})
    _json(cli_uit, os.path.join(HIER, "cli.json"))
    print("cli klaar", flush=True)
    if "--knippen" in sys.argv:
        return

    tmp = tempfile.mkdtemp(prefix="bound-ref-")
    try:
        for naam, p in patronen.items():
            maten = PT.sizes_of(p)
            index["gevallen"][naam] = {"maten": maten, "instance": PT.is_instance(p)}
            # NP5: de bestaande naaiproeven (thread_calibration.json) per patroon, met een gemeten dikte
            proeven = [{"naam": x["name"], "cut": x["cut"], "left": x["left"], "block": x["thickness"], "size": x["size"]}
                       for x in proefbestand["entries"] if os.path.basename(x["pattern"])[:-5] == naam and x.get("thickness") is not None]
            for maat in maten:
                d = os.path.join(HIER, naam, str(maat))
                inst = PT.expand(p, maat)
                _json(inst, os.path.join(d, "instance.json"))
                for verborgen in (False, True):
                    i2 = copy.deepcopy(inst)
                    if verborgen:
                        i2["hidden_knot"] = True
                    dd = os.path.join(d, "hidden") if verborgen else d
                    steps = SQ.write(i2)
                    _json(stappen(steps), os.path.join(dd, "steps.json"))
                    for taal in ("en", "nl"):
                        _tekst(SQ.format_text(i2, steps, lang=taal), os.path.join(dd, "sequence_%s.txt" % taal))
                    _json(controles(CK, PT, PN, i2, steps), os.path.join(dd, "checks.json"))
                    _json(draad(TH, i2, steps, proeven if not verborgen else []), os.path.join(dd, "thread.json"))
                print(naam, maat, "kern klaar", flush=True)
            if PT.is_instance(p):
                try:
                    _json(PT.renumber(PT.expand(p)), os.path.join(HIER, "renumber", naam + ".json"))
                except Exception as e:
                    _json({"fout": str(e)}, os.path.join(HIER, "renumber", naam + ".json"))

        motieven = [os.path.join(stab, "examples", f) for f in os.listdir(os.path.join(stab, "examples")) if f.endswith("_motif.json")]
        mm = os.path.join(stab, "scripts", "tests", "fixtures", "motifs")
        motieven += [os.path.join(mm, f) for f in sorted(os.listdir(mm)) if f.endswith(".json")]
        for f in motieven:
            mf = PT.load(f)
            problems, notes, info = MF.validate(mf)
            naam = os.path.basename(f)[:-5]
            _json({"bestand": mf, "problems": problems, "notes": notes, "info": info,
                   "tiny_pattern": MF.tiny_pattern(mf)}, os.path.join(HIER, "motieven", naam + ".json"))
        print("motieven klaar", flush=True)
        _json(index, os.path.join(HIER, "index.json"))
        if snel:
            return

        from jsb import template as TP, guide as GD, steps as ST, project as PJ
        for naam, p in patronen.items():
            for maat in PT.sizes_of(p):
                inst = PT.expand(p, maat)
                steps = SQ.write(inst)
                t = TH.calc(inst, steps)
                d = os.path.join(HIER, naam, str(maat), "pdf")
                begin = time.time()
                pdf = os.path.join(tmp, "%s_template_%d.pdf" % (naam, maat))
                TP.render_template(inst, t, pdf, "en")
                PJ.embed_pattern(pdf, p)
                pdf_tekst(pdf, os.path.join(d, "template_en.json"), os.path.join(d, "template_en"))
                if naam == "lotus" and maat == 210:
                    shutil.copy(pdf, os.path.join(HIER, "lotus_template_210.pdf"))
                for taal, voor in (("en", False), ("nl", False), ("en", True)):
                    pdf = os.path.join(tmp, "%s_guide_%s_%d_%d.pdf" % (naam, taal, voor, maat))
                    GD.render_guide(inst, steps, t, pdf, taal, front=voor)
                    nm = "guide_%s%s" % (taal, "_front" if voor else "")
                    pdf_tekst(pdf, os.path.join(d, nm + ".json"), os.path.join(d, nm))
                eerste = maat == (210 if 210 in PT.sizes_of(p) else PT.sizes_of(p)[0])
                if eerste:
                    varianten = [(2, False)] + ([(3, False), (2, True)] if naam == "lotus" else [])
                    for cols, simple in varianten:
                        pdf = os.path.join(tmp, "%s_steps_%d_%d_%d.pdf" % (naam, maat, cols, simple))
                        r = ST.build(inst, pdf, ncols=cols, simple=simple, thread=t)
                        nm = "steps_%dcol%s" % (cols, "_simple" if simple else "")
                        _json(r, os.path.join(d, nm + "_build.json"))
                        pdf_tekst(pdf, os.path.join(d, nm + ".json"), os.path.join(d, nm), dpi=24)
                print(naam, maat, "pdf klaar in %.0f s" % (time.time() - begin), flush=True)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    main()
