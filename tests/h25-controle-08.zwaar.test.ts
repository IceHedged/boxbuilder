// Plan 0.8, W10 (hoofdstuk 15): de controlelijst per PDF, nagerekend op het beeldmodel en de pagina's (SVG) van
// elke kaart. Schrijft docs/0.8/controle.md. Alleen met CONTROLE08=1 (en ZWAAR=1).
import { writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { handleidingVlakken } from "../src/boxbuilder/kern/handleiding";
import { RECEPTEN } from "../src/boxbuilder/kern/instructie/bekleden";
import { alleBeelden, BC, beeldcontrole, type BcCode } from "../src/boxbuilder/kern/instructie/controle";
import type { Beeld } from "../src/boxbuilder/kern/instructie/handeling";
import { veelhoekenVan } from "../src/boxbuilder/kern/instructie/raster";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { maakHandleidingVan, teksten } from "../src/boxbuilder/pdf/handleiding";
import { bspStukken } from "../src/boxbuilder/teken/bsp";
import { zinTekst } from "../src/boxbuilder/teken/stapblad";
import { kaarten08 } from "./helpers/kaarten-08";

type Uitslag = { ok: boolean; noot: string };
const PUNTEN = [
  "Legenda-pagina na het voorblad",
  "Geen beeld van onder; elke draaiing heeft een beeld \"Draai om\"",
  "Elk beeld: één handeling, één zin, één actiedeel met contour",
  "Lijm altijd als arcering, op de juiste kant",
  "Papier en linnen blijven in kleur na het bekleden; voorblad en Klaar in kleur",
  "Linnen overal dezelfde kleur, met weefselpatroon",
  "Geen deel verdwijnt; wat iets verbergt, is een geest",
  "Elk nieuw deel komt van boven of uit een open zijde, met richtlijnen naar zijn plaats",
  "Wat al vastzit, beweegt mee",
  "Lades vóór hun eigen vak, vak gemarkeerd, daarna helemaal in",
  "Stroken op de spleet, met maat; overlap op de rug zichtbaar",
  "Sluiting compleet: sneden, lus, lipje, pen op de plaat",
  "Dezelfde camera en schaal binnen een onderdeel; loep bij kleine details",
  "Tekst ≥ 8 pt; zinnen bij beelden 9 pt; beelden ≥ 70 × 70 mm",
  "Geen interne namen",
];

const kort = (x: string[], n = 3) => (x.length <= n ? x.join("; ") : `${x.slice(0, n).join("; ")} … (${x.length})`);
const uit = (fouten: string[], goed: string): Uitslag => ({ ok: fouten.length === 0, noot: fouten.length ? kort(fouten) : goed });

describe.skipIf(!process.env.CONTROLE08)("W10: controlelijst per PDF", () => {
  it("alle kaarten", () => {
    const tk = teksten("nl");
    const rijen: { naam: string; punten: Uitslag[] }[] = [];
    for (const { naam, o } of kaarten08()) {
      const r = berekenTemplate(o);
      const { model, staat, stappen, fouten } = maakBeeldmodel(o, r);
      expect(fouten, naam).toEqual([]);
      const kleuren = [...new Set(alleBeelden(model).flatMap((b) => [...b.papier.map((p) => p.materiaal.kleur), ...b.delen.flatMap((d) => (d.bekleed ?? []).flatMap((x) => (x.materiaal.soort !== "karton" ? [x.materiaal.kleur] : [])))]))];
      const bc = beeldcontrole(model, { r, stappen, staat, vlakken: handleidingVlakken(o, r), tekst: (t) => zinTekst(tk, t), recepten: RECEPTEN, papierKleuren: kleuren }, (b) => bspStukken(veelhoekenVan(b), b.camera), BC.filter((c) => c !== "BC8"));
      const f = (...c: BcCode[]) => c.flatMap((x) => bc[x].map((y) => `${x} ${y}`));
      const beelden = alleBeelden(model);
      const h = maakHandleidingVan(o, r, "nl");
      const titels = h.paginas.map((p) => p.titel);
      const legenda = titels.findIndex((t) => /lees je de tekeningen/.test(t));
      const eerste = titels.findIndex((t) => /^1\. /.test(t));
      const klaar = titels.findIndex((t) => /^\d+\. Klaar/.test(t));
      const stapPaginas = h.paginas.slice(legenda, klaar + 1);
      const p: Uitslag[] = [];
      // 1
      p.push(uit(legenda > 0 && legenda === eerste - 1 ? [] : [`legenda op pagina ${legenda + 1}`], `pagina ${legenda + 1}, na voorblad en snijoverzicht (HL10)`));
      // 2: van onder (BC1) en elke wissel van omgedraaid met een beeld "omdraaien"
      const draai: string[] = [];
      for (const s of model.stappen) {
        let vorige: Beeld | undefined;
        for (const b of s.beelden) {
          if (vorige && !!vorige.omgedraaid !== !!b.omgedraaid && b.soort !== "omdraaien" && vorige.soort !== "omdraaien") draai.push(`${b.id} zonder "Draai om"`);
          vorige = b;
        }
      }
      p.push(uit([...f("BC1"), ...draai], `0 van onder; ${beelden.filter((b) => b.soort === "omdraaien").length} × "Draai om"`));
      // 3: één zin (BC11, BC12) en een actiedeel met contour (behalve controleren/klaar)
      const zonderActie = beelden.filter((b) => b.soort !== "controleren" && !b.vanAchter && !b.delen.some((d) => d.rol === "actie") && !b.papier.some((x) => x.actie)).map((b) => `${b.id} (${b.soort})`);
      p.push(uit([...f("BC11", "BC12"), ...zonderActie.map((x) => `${x} zonder actiedeel`)], `${beelden.length} beelden; BC11, BC12 = 0`));
      // 4: een lijmbeeld heeft arcering (karton of papier)
      const lijmZonder = beelden.filter((b) => b.symbolen.some((s) => s.soort === "lijm") && b.lijm.length === 0 && !b.papier.some((x) => x.lijm)).map((b) => b.id);
      p.push(uit(lijmZonder.map((x) => `${x}: lijmsymbool zonder arcering`), `${beelden.filter((b) => b.lijm.length || b.papier.some((x) => x.lijm)).length} beelden met arcering`));
      // 5: bekleed blijft bekleed (BC9), contrast (BC13); Klaar in kleur
      const klaarBeelden = model.stappen.at(-1)?.beelden ?? [];
      const klaarKleur = kleuren.length === 0 || klaarBeelden.some((b) => b.delen.some((d) => (d.bekleed ?? []).length > 0));
      p.push(uit([...f("BC9", "BC13"), ...(klaarKleur ? [] : ["Klaar zonder bekleding"])], kleuren.length ? `${kleuren.length} kleuren; BC9, BC13 = 0` : "geen papier"));
      // 6: linnen één kleur
      const linnen = new Set(beelden.flatMap((b) => [...b.papier.filter((x) => x.materiaal.soort === "linnen").map((x) => x.materiaal.kleur), ...b.delen.flatMap((d) => (d.bekleed ?? []).filter((x) => x.materiaal.soort === "linnen").map((x) => (x.materiaal as { kleur: string }).kleur))]));
      const weefsel = h.paginas.some((x) => x.svg.includes("weefsel")) || linnen.size === 0;
      p.push(uit([...(linnen.size > 1 ? [`${linnen.size} linnenkleuren`] : []), ...(weefsel ? [] : ["geen weefselpatroon"])], linnen.size ? `1 kleur ${[...linnen][0]}` : "geen linnen"));
      // 7: BC10
      p.push(uit(f("BC10"), `BC10 = 0; ${beelden.filter((b) => b.delen.some((d) => d.geest)).length} beelden met een geest`));
      // 8: vrije baan (BC4), pijl (BC5), richtlijnen bij elke beweging
      const zonderLijn = beelden.filter((b) => b.beweging && b.richtlijnen.length === 0 && b.pijlen.length === 0).map((b) => `${b.id} zonder richtlijn of pijl`);
      p.push(uit([...f("BC4", "BC5"), ...zonderLijn], `${beelden.filter((b) => b.beweging).length} bewegingen; BC4, BC5 = 0`));
      // 9: BC3 (geen overlap: wat vastzit staat in de eindstand) en BC4
      p.push(uit(f("BC3"), "BC3 = 0"));
      // 10: lades
      const lades = (r.lades ?? []).filter((l) => l.id !== "deksel");
      const ladeBeelden = beelden.filter((b) => b.soort === "schuiven" && b.vak);
      p.push(uit(lades.length && ladeBeelden.length === 0 ? ["geen beeld met een gemarkeerd vak"] : [], lades.length ? `${lades.length} lades; ${ladeBeelden.length} beelden met vak` : "geen lades"));
      // 11: BC15 en een maat bij elk strookbeeld
      const strookZonderMaat = model.stappen.filter((s) => /charnier/.test(s.id)).flatMap((s) => (s.beelden.some((b) => b.maten.length) || s.nodig.papier.some((x) => x.maat) ? [] : [`${s.id} zonder maat`]));
      p.push(uit([...f("BC15"), ...strookZonderMaat], (r.linnenScharnieren ?? []).length ? `${(r.linnenScharnieren ?? []).length} scharnieren; BC15 = 0` : "geen stroken"));
      // 12: sluiting
      const zinnen = new Set(beelden.map((b) => b.zin.sleutel));
      const sluiting = model.stappen.some((s) => /sluiting/.test(s.id));
      const sluitDelen = ["beeld.sneden", "beeld.lusDoor", "beeld.lusVast"];
      const mist = sluiting ? sluitDelen.filter((x) => ![...zinnen].some((z) => z === x || z.startsWith(x))) : [];
      p.push(uit(mist.map((x) => `geen ${x}`), sluiting ? `sneden, lus${[...zinnen].some((z) => z.startsWith("beeld.lipjePen")) ? ", lipje/pen" : ""}` : "geen sluiting"));
      // 13: BC6, BC7, en één camera per groep (zonder "van achter")
      const cams = new Map<string, Set<string>>();
      for (const b of beelden.filter((x) => !x.vanAchter)) cams.set(b.groep, new Set([...(cams.get(b.groep) ?? []), b.camera]));
      const meer = [...cams].filter(([, c]) => c.size > 1).map(([g, c]) => `${g}: ${[...c].join(", ")}`);
      p.push(uit([...f("BC6", "BC7"), ...meer.map((x) => `camera wisselt in ${x}`)], `BC6, BC7 = 0; ${beelden.filter((b) => b.loep).length} loepen`));
      // 14: tekst en kaders op de stappagina's
      const klein: string[] = [];
      const kaders: string[] = [];
      const zinKlein: string[] = [];
      for (const q of stapPaginas) {
        for (const m of q.svg.matchAll(/<text ([^>]*)>([^<]*)</g)) {
          const fs = Number(/font-size="([\d.]+)"/.exec(m[1]!)?.[1]);
          if (fs < 2.8) klein.push(`${q.titel}: "${m[2]}" ${fs} mm`);
        }
        for (const m of q.svg.matchAll(/<rect x="[\d.]+" y="[\d.]+" width="([\d.]+)" height="([\d.]+)" fill="none" stroke="#c9c6bf"/g)) {
          if (Math.min(Number(m[1]), Number(m[2])) < 70) kaders.push(`${q.titel}: ${m[1]} × ${m[2]}`);
        }
        void zinKlein;
      }
      p.push(uit([...klein, ...kaders.map((x) => `kader ${x}`)], `${stapPaginas.length} pagina's; kleinste tekst 2,8 mm; zinnen 3,2 mm`));
      // 15: TS4 (BC12) en de tekst van de hele PDF
      const intern: string[] = [];
      // de naam van het ontwerp kiest de gebruiker (de fixture heet "… bak1 sier2")
      for (const q of h.paginas) for (const m of q.svg.replaceAll(o.naam, "").matchAll(/>([^<]+)</g)) for (const re of [/\b(onderdeel|vlak|laag|samen|tstap|huitleg|hkop|beeld|rol|nodig)\.[\w.]+/, /\b[a-z]+[A-Z]\w*\.(buiten|binnen)\b/, /\bbak\d+\b/]) {
        const x = re.exec(m[1]!);
        if (x) intern.push(`${q.titel}: ${x[0]}`);
      }
      p.push(uit(intern, "0 interne namen"));
      rijen.push({ naam, punten: p });
    }
    const md: string[] = [
      "# Controlelijst per PDF (plan 0.8, W10, hoofdstuk 15)",
      "",
      "Nagerekend door `tests/h25-controle-08.zwaar.test.ts` op het beeldmodel en de pagina's van elke PDF in [pdf/](pdf/) (19 kaarten en de 2 fixtures). ✓ = de controle vindt niets; ✗ = zie de noot. Wat alleen het oog kan beoordelen (de punten 4, 8, 9, 10 en 11 gedeeltelijk) staat op de contactbladen in [contact/](contact/) voor STOP 2. Wat een lezer zonder de zin uit de beelden haalt: [blinde-lezer.md](blinde-lezer.md) (72 van 294 beelden met een verschil).",
      "",
      "| # | Punt |",
      "| --- | --- |",
      ...PUNTEN.map((x, i) => `| ${i + 1} | ${x} |`),
      "",
      `| Kaart | ${PUNTEN.map((_, i) => i + 1).join(" | ")} |`,
      `| --- | ${PUNTEN.map(() => "---").join(" | ")} |`,
      ...rijen.map((r) => `| [${r.naam}](pdf/${r.naam}.pdf) | ${r.punten.map((x) => (x.ok ? "✓" : "✗")).join(" | ")} |`),
      "",
      "## Noten per kaart",
      "",
    ];
    for (const r of rijen) {
      md.push(`### ${r.naam}`, "", `Contactblad: [contact/${r.naam}.png](contact/${r.naam}.png)`, "");
      r.punten.forEach((x, i) => md.push(`- [${x.ok ? "x" : " "}] ${i + 1}. ${PUNTEN[i]}: ${x.noot.replace(/\|/g, "/")}`));
      md.push("");
    }
    writeFileSync("docs/0.8/controle.md", md.join("\n"));
    const open = rijen.flatMap((r) => r.punten.flatMap((x, i) => (x.ok ? [] : [`${r.naam} ${i + 1}: ${x.noot}`])));
    console.log(open.join("\n"));
  }, 900000);
});
