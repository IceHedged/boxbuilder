import sys, os, re, json, base64, io
from PIL import Image
S, REPO = sys.argv[1], sys.argv[2]
bron = open(f"{S}/mock/bron.html").read()
ui = f"{REPO}/img/icons/ui"
oud = sorted(f[:-4] for f in os.listdir(f"{S}/png"))
oud_nieuw = ["patterns" if n == "patterrns" else n for n in oud]
alle = sorted(f[:-4] for f in os.listdir(ui))
volgorde = oud_nieuw + [n for n in alle if n not in oud_nieuw]
sprite = ['<svg xmlns="http://www.w3.org/2000/svg">']
for n in alle:
    s = open(f"{ui}/{n}.svg").read()
    binnen = re.search(r"<svg[^>]*>(.*)</svg>", s, re.S).group(1)
    sprite.append(f'<symbol id="i-{n}" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="butt" stroke-linejoin="round">{binnen}</g></symbol>')
sprite.append("</svg>")
oudmap = {}
for n in oud:
    im = Image.open(f"{S}/png/{n}.png").convert("RGBA").resize((96, 96), Image.LANCZOS)
    # zwart → inkt (#2a2620), zodat er geen kleur buiten het palet staat
    px = im.load()
    for y in range(96):
        for x in range(96):
            r, g, b, a = px[x, y]; px[x, y] = (0x2a, 0x26, 0x20, a)
    buf = io.BytesIO(); im.save(buf, "PNG", optimize=True)
    oudmap["patterns" if n == "patterrns" else n] = "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode()
REF = f"{REPO}/tests/stab/referentie"
inst = json.load(open(f"{REF}/lotus/210/instance.json"))
stappen = json.load(open(f"{REF}/lotus/210/steps.json"))
reeks = open(f"{REF}/lotus/210/sequence_nl.txt").read().splitlines()
lotus = {"holes": inst["holes"], "lines": inst["lines"], "wraps": inst["wraps"], "knot": inst["knot"], "tie": inst["tie"],
         "stappen": [[st["hole"], st["verb"], len(st["wraps"]), st["header"]] for st in stappen], "reeks": reeks[:80], "modules": [[m["name"], len(m.get("holes", []))] for m in inst["modules"]]}
st = json.load(open(f"{REF}/stars-reconstructed/210/instance.json"))
stars = {"holes": st["holes"], "lines": st["lines"], "wraps": st["wraps"], "weave": st["weave"], "knot": st.get("knot")}
fm = json.load(open(f"{REF}/motieven/lotus-flower_motif.json"))["bestand"]["motif"]
flower = {"holes": fm["holes"], "lines": fm["lines"], "wraps": fm["wraps"]}
patronen = []
for naam in sorted(os.listdir(f"{REF}/patronen")):
    stam = naam[:-5]; map_ = f"{REF}/{stam}"
    if not os.path.isdir(map_): continue
    maat = sorted(os.listdir(map_))[0] if os.listdir(map_) else None
    if not maat or not os.path.exists(f"{map_}/{maat}/instance.json"): continue
    i = json.load(open(f"{map_}/{maat}/instance.json"))
    maten = sorted(m for m in os.listdir(map_) if m.isdigit())
    patronen.append({"naam": stam, "titel": i["title"], "status": i["status"], "rug": i["spine"], "maten": maten, "holes": i["holes"], "lines": i["lines"], "wraps": i.get("wraps", []), "rug": i["spine"]})
motieven = []
for naam in sorted(os.listdir(f"{REF}/motieven")):
    m = json.load(open(f"{REF}/motieven/{naam}")); b = m["bestand"]
    motieven.append({"naam": b["name"], "titel": b["title"], "status": b.get("status"), "fout": len(m["problems"]), "holes": b["motif"]["holes"], "lines": b["motif"]["lines"], "wraps": b["motif"].get("wraps", []), "tags": b.get("tags", [])})
tim = Image.open(f"{REF}/lotus/210/pdf/template_en-1.png").convert("L"); tb = io.BytesIO(); tim.save(tb, "PNG", optimize=True)
template = "data:image/png;base64," + base64.b64encode(tb.getvalue()).decode()
f = lambda p: base64.b64encode(open(p, "rb").read()).decode()
uit = (bron.replace("/*FONT_R*/", f(f"{REPO}/src/gedeeld/lettertype/Libron-Regular.ttf"))
       .replace("/*FONT_B*/", f(f"{REPO}/src/gedeeld/lettertype/Libron-Bold.ttf"))
       .replace("<!--SPRITE-->", "".join(sprite))
       .replace("/*LOTUS*/null", json.dumps(lotus, separators=(",", ":")))
       .replace("/*ICONEN*/[]", json.dumps(volgorde))
       .replace("/*STARS*/null", json.dumps(stars, separators=(",", ":")))
       .replace("/*FLOWER*/null", json.dumps(flower, separators=(",", ":")))
       .replace("/*PATRONEN*/[]", json.dumps(patronen, separators=(",", ":")))
       .replace("/*MOTIEVEN*/[]", json.dumps(motieven, separators=(",", ":")))
       .replace("/*TEMPLATE*/\"\"", json.dumps(template))
       .replace("/*OUD*/{}", json.dumps(oudmap)))
open(f"{S}/mock/stabapp-mockups.html", "w").write(uit)
print(len(uit) // 1024, "KB")
