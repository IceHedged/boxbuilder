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
inst = json.load(open(f"{REPO}/tests/stab/referentie/lotus/210/instance.json"))
lotus = {"holes": {k: v for k, v in inst["holes"].items()}, "lines": inst["lines"], "wraps": inst["wraps"], "knot": inst["knot"], "tie": inst["tie"]}
f = lambda p: base64.b64encode(open(p, "rb").read()).decode()
uit = (bron.replace("/*FONT_R*/", f(f"{REPO}/src/gedeeld/lettertype/Libron-Regular.ttf"))
       .replace("/*FONT_B*/", f(f"{REPO}/src/gedeeld/lettertype/Libron-Bold.ttf"))
       .replace("<!--SPRITE-->", "".join(sprite))
       .replace("/*LOTUS*/null", json.dumps(lotus, separators=(",", ":")))
       .replace("/*ICONEN*/[]", json.dumps(volgorde))
       .replace("/*OUD*/{}", json.dumps(oudmap)))
open(f"{S}/mock/stabapp-mockups.html", "w").write(uit)
print(len(uit) // 1024, "KB")
