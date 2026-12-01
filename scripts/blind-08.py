# Plan 0.8, W10 (blinde lezer): knip elk beeld uit de steekproef (docs/0.8/blind/steekproef.json) uit de PNG van zijn
# pagina, zonder de zin eronder. De pagina's met een beeld uit de steekproef worden op 8 px per mm gerenderd
# (scripts/svg-naar-png.cjs, SCHAAL=2) in <doelmap>/paginas. Gebruik:
#   python3 scripts/blind-08.py <map met svg/<kaart>/> <doelmap>
import json, os, re, shutil, subprocess, sys
svg, doel = sys.argv[1], sys.argv[2]
os.makedirs(doel, exist_ok=True)
PX = 8
steek = json.load(open("docs/0.8/blind/steekproef.json"))
nodig = {(x["kaart"], x["beeld"]) for x in steek}
lijst = []
for kaart in sorted({k for k, _ in nodig}):
    for f in sorted(os.listdir(f"{svg}/{kaart}")):
        if not f.endswith(".svg"): continue
        s = open(f"{svg}/{kaart}/{f}").read()
        kaders = [tuple(map(float, m.groups())) for m in re.finditer(r'<rect x="([\d.]+)" y="([\d.]+)" width="([\d.]+)" height="([\d.]+)" fill="none" stroke="#c9c6bf"', s)]
        for m in re.finditer(r'<text x="([\d.]+)" y="([\d.]+)" font-family="sans-serif" font-size="4" font-weight="bold" fill="#111">(\w+)</text>', s):
            x, y, letter = float(m.group(1)), float(m.group(2)), m.group(3)
            if (kaart, letter) not in nodig: continue
            k = next((k for k in kaders if k[0] <= x <= k[0] + k[2] and k[1] <= y <= k[1] + k[3]), None)
            if not k: continue
            uit = f"{doel}/{kaart}-{letter}.png"
            if os.path.exists(uit): continue
            bron = f"{doel}/paginas/{kaart}/{f[:-4]}.png"
            if not os.path.exists(bron):
                tmp = f"{doel}/paginas/svg-{kaart}-{f[:-4]}"
                os.makedirs(tmp, exist_ok=True)
                shutil.copy(f"{svg}/{kaart}/{f}", tmp)
                subprocess.run(["node", "scripts/svg-naar-png.cjs", tmp, f"{doel}/paginas/{kaart}"], check=True, env={**os.environ, "SCHAAL": "2"})
                shutil.rmtree(tmp)
            px = [round(v * PX) for v in k]
            subprocess.run(["convert", bron, "-crop", f"{px[2]}x{px[3]}+{px[0]}+{px[1]}", "+repage", uit], check=True)
            lijst.append(uit)
print(len(lijst), "van", len(nodig))
