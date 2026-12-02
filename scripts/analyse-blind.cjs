// Analyse 0.8.1, stap 4 (blinde lezer): de steekproef → docs/0.8.1/analyse/blind/steekproef.json en de verdeling in
// pakketten (blind/pakket-<n>.json: een lijst met een nummer per beeld, zonder geval en zonder zin).
// Steekproef, uit de standaardkaarten en de fixtures (groep 1 van de kijklijst):
//   - alle beelden van een samenvoegstap (stap-id "samen.…"), een scharnierstap, een sluitingstap en een lusjestap;
//   - per recept 3 bekleedbeelden. Een recept = de reeks zin-sleutels van een bekleedstap; van elk recept de eerste
//     stap die het heeft, daarvan 3 beelden (niet het eerste beeld "vel plat"): het tweede, het middelste en het laatste.
// Gebruik: node scripts/analyse-blind.cjs   daarna: BLIND=docs/0.8.1/analyse/blind/steekproef.json node scripts/analyse-png.cjs
const fs = require("node:fs");
const path = require("node:path");

const MAP = "docs/0.8.1/analyse";
const kijk = JSON.parse(fs.readFileSync(path.join(MAP, "kijklijst.json"), "utf8")).filter((x) => x.groep === 1);
const perGeval = {};
const lijst = [];
const recepten = new Set();
for (const g of kijk) {
  const index = JSON.parse(fs.readFileSync(path.join(MAP, "index", `${g.id}.json`), "utf8"));
  const stappen = new Map();
  for (const b of index.lijst) {
    if (!stappen.has(b.stap)) stappen.set(b.stap, []);
    stappen.get(b.stap).push(b);
  }
  for (const [, beelden] of stappen) {
    const b0 = beelden[0];
    const sleutels = beelden.map((b) => JSON.parse(fs.readFileSync(path.join(MAP, "beeldmodel", g.id, `${b.id}.json`), "utf8")).beeld.zin.sleutel);
    let soort;
    if (/^samen\./.test(b0.stapId) && !/strook/i.test(sleutels.join(" "))) soort = "samenvoegen";
    else if (/strook/i.test(sleutels.join(" ")) && !/:/.test(b0.stapId)) soort = "scharnier";
    else if (/sluit|lus|lipje|sneden/i.test(sleutels.join(" "))) soort = "sluiting";
    else if (/:/.test(b0.stapId)) soort = "bekleden";
    else continue;
    let kies = beelden.filter((b) => !b.vanAchter);
    if (soort === "bekleden") {
      const recept = sleutels.join(">");
      if (recepten.has(recept) || kies.length < 2) continue;
      recepten.add(recept);
      const n = kies.length;
      kies = [...new Set([kies[1], kies[Math.floor(n / 2)], kies[n - 1]])];
    }
    for (const b of kies) {
      lijst.push({ geval: g.id, beeld: b.id, stap: b.stap, kop: b.kop, soort, zin: b.zin });
      (perGeval[g.id] ??= []).push(b.id);
    }
  }
}
fs.mkdirSync(path.join(MAP, "blind"), { recursive: true });
fs.writeFileSync(path.join(MAP, "blind", "steekproef.json"), JSON.stringify(perGeval) + "\n");
// pakketten van ten hoogste 60 beelden; de lezer ziet alleen een nummer
const PER = 60;
lijst.forEach((x, i) => (x.nr = i + 1));
fs.writeFileSync(path.join(MAP, "blind", "sleutel.json"), JSON.stringify(lijst, null, 1) + "\n");
for (let p = 0; p * PER < lijst.length; p++) {
  const deel = lijst.slice(p * PER, (p + 1) * PER);
  fs.writeFileSync(path.join(MAP, "blind", `pakket-${p + 1}.json`), JSON.stringify(deel.map((x) => ({ nr: x.nr, png: `docs/0.8.1/analyse/blind/${x.geval}/${x.beeld}.png` })), null, 1) + "\n");
}
const tel = {};
for (const x of lijst) tel[x.soort] = (tel[x.soort] ?? 0) + 1;
console.log(`${lijst.length} beelden in ${Math.ceil(lijst.length / PER)} pakketten`, tel, `recepten: ${recepten.size}`);
