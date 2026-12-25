// H27.31, V626 (ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap F, na de eindcontrole): (1) LO1, V597: de voorrand van de
// zijwanden NC van de ladetoren heeft de kleur van het linnen; (2) ZN3: elk paar benen van een splitpen is te zien, en het
// cirkeltje van de doorsnede ligt erop; (3) ZN3: de namen in de doorsnede vallen heel binnen de cirkel; (4) ZN4: een losse
// splitpen hangt vrij van elke stip, en de loep toont één pen met haar pijl en haar stip.
import { describe, expect, it } from "vitest";
import type { Beeld, Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { veelhoekenVan, zichtDeel } from "../src/boxbuilder/kern/instructie/raster";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { materiaalVan } from "../src/boxbuilder/kern/instructie/werkstuk";
import { splitpenSnede } from "../src/boxbuilder/kern/instructie/zwenk";
import { linnenRanden } from "../src/boxbuilder/kern/modulair/maanrand";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { matPunt, omhulling, type Vec3 } from "../src/boxbuilder/kern/ruimte";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { KIJK_MAT, projecteer, vlakIndexen, vlakkenVan } from "../src/boxbuilder/kern/zicht";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { beeldSvg, inzetDoorsnede, TEKST_MIN } from "../src/boxbuilder/teken/beeld";
import { tekenInstelling } from "../src/boxbuilder/teken/stapblad";
import { DRAAIPUNT_STRAAL } from "../src/boxbuilder/teken/symbolen";
import { ladetoren, LEEG } from "./helpers/ladetorens";
import { ZWENKDOZEN } from "./helpers/zwenkdozen";

const kader = { x: 0, y: 0, b: 110, h: 75 };
const modellen = new Map<string, { o: Ontwerp; model: Beeldmodel }>();
const van = (naam: string) => {
  let m = modellen.get(naam);
  if (!m) {
    const o = ZWENKDOZEN[naam]!();
    modellen.set(naam, (m = { o, model: maakBeeldmodel(o, berekenTemplate(o)).model }));
  }
  return m;
};
const beelden = (m: Beeldmodel, begin: string): Beeld[] => m.stappen.flatMap((s) => s.beelden).filter((b) => b.zin.sleutel.startsWith(begin));
// W1: in `npm test` de uitersten, met ZWAAR=1 alle elf zwenkdozen
const PROEF = process.env.ZWAAR ? Object.keys(ZWENKDOZEN) : ["splitpen 2", "splitpen 8", "hb 121 (de hoogste)"];

describe("LO1, V597, V626: de voorrand van de wanden NC is linnen", () => {
  it.each([["leeg", undefined], ["met een lade onderin", { lade: {} }]] as const)("%s: in 3D en in Klaar linnen, geen papier van het buitenvel", (_naam, keuze) => {
    const o = ladetoren(LEEG(), LEEG(), keuze);
    const r = berekenTemplate(o);
    const eind = maakBeeldmodel(o, r).samengesteld!.geheel.staat.at(-1)!;
    const scharnier = r.bekleding.find((v) => v.id === "scharnier")!;
    const linnen = linnenRanden(scharnier, r.blokken);
    expect([...linnen.keys()].sort()).toEqual(["NC1", "NC2"]);
    for (const id of ["NC1", "NC2"]) {
      const voor = vlakkenVan(r.blokken.find((b) => b.id === id)!).find((f) => f.normaal[2] > 0.99)!.index;
      expect(linnen.get(id)).toEqual([voor]);
      // geen enkel vel kleurt die rand (H16.4: één kleur per zijvlak)
      for (const v of r.bekleding) expect(vlakIndexen(v, r.blokken).get(id)?.has(voor) ?? false, v.id).toBe(false);
      expect(materiaalVan(eind, id, voor)).toMatchObject({ soort: "linnen", vlak: "scharnier" });
    }
    // de bodem en het dak houden hun omslag (LO1: stuk per stuk)
    const nb = vlakkenVan(r.blokken.find((b) => b.id === "NB1")!).find((f) => f.normaal[2] > 0.99)!.index;
    expect(materiaalVan(eind, "NB1", nb)).toMatchObject({ soort: "papier", vlak: "midden.buiten" });
  });
});

describe("ZN3, BC2b, V626: elk paar benen is te zien", () => {
  it.each(PROEF)("%s: elk actiedeel apart voor ten minste 60 %; het cirkeltje ligt op benen die te zien zijn", (naam) => {
    const lijst = beelden(van(naam).model, "beeld.zwenkBenen");
    expect(lijst).toHaveLength(4);
    for (const b of lijst) {
      const actie = b.delen.filter((d) => d.rol === "actie");
      const vh = veelhoekenVan(b).map((v) => ({ ...v, geest: false }));
      for (const a of actie) expect(zichtDeel(vh, (v) => v.deel === a.blok.id, b.camera, 360), `${b.id} ${a.blok.id}`).toBeGreaterThanOrEqual(0.6);
      expect(Object.keys(b)).not.toContain("elkDeelInZicht");
    }
  });
});

describe("ZN3, V626: de namen in de doorsnede", () => {
  it.each(["nl", "en"] as const)("vallen bij elke splitpen (2 tot 8) en elk karton (1,5 tot 3) binnen de cirkel, naast het gat (%s)", (taal) => {
    const { model } = van("splitpen 8");
    const b = beelden(model, "beeld.zwenkBenen").find((x) => x.inzet === "doorsnede")!;
    const teken = tekenInstelling(model, teksten(taal), kader);
    for (const naam of ["het voorbeeld (leeg)", "splitpen 2", "splitpen 8"]) for (const t of [1.5, 2, 3]) {
      const w = ZWENKDOZEN[naam]!();
      const snede = splitpenSnede({ o: { ...w, instellingen: { ...w.instellingen, t } } });
      const uit = inzetDoorsnede({ ...b, snede }, { x: 0, y: 0 }, 15, teken).join("");
      const pen = /x="([\d.-]+)"[^>]*data-snede="pen"/.exec(uit)!;
      const gat = (-Number(pen[1]) * snede.gat) / snede.pen;
      for (const rol of ["arm", "wand"]) {
        const tekst = teken.rolLabel(`snede.${rol}`);
        const m = new RegExp(`<text[^>]* x="([\\d.-]+)" y="([\\d.-]+)"[^>]*>${tekst}</text>`).exec(uit)!;
        // (Libron: een letter van "wand" is gemiddeld 0,65 van de letterhoogte; y is de grondlijn)
        const half = (tekst.length * TEKST_MIN * 0.65) / 2;
        const [x, y] = [Number(m[1]), Number(m[2])];
        for (const h of [0, -TEKST_MIN * 0.7]) expect(Math.hypot(x + half, y + h), `${naam} ${t} ${tekst}`).toBeLessThan(15);
        expect(x - half, `${naam} ${t} ${tekst}`).toBeGreaterThan(gat);
      }
    }
  });
});

describe("ZN4, V626: de losse splitpen bij de zwenkbakken", () => {
  it.each(PROEF)("%s: elke losse pen houdt lucht tot elke stip; de loep toont één pen, haar pijl en haar stip", (naam) => {
    const { o, model } = van(naam);
    const lijst = beelden(model, "beeld.zwenkPenBak");
    expect(lijst).toHaveLength(2);
    for (const b of lijst) {
      const op = (p: Vec3) => { const q = projecteer(matPunt(KIJK_MAT[b.camera], p)); return [q.x * b.schaal!, q.y * b.schaal!] as const; };
      const pennen = b.delen.filter((d) => d.rol === "actie").map((d) => omhulling([d.blok]));
      expect(pennen).toHaveLength(4);
      const afstand = (h: { min: Vec3; max: Vec3 }) => { const k = op([0, 1, 2].map((i) => (h.min[i]! + h.max[i]!) / 2) as Vec3); return Math.min(...b.draaipunten!.map((p) => Math.hypot(op(p)[0] - k[0], op(p)[1] - k[1]))); };
      for (const h of pennen) expect(afstand(h), b.id).toBeGreaterThan(DRAAIPUNT_STRAAL * 1.3 + (splitpenSnede({ o }).kop / 2) * b.schaal! * 0.5);
      expect(b.loepDelen).toHaveLength(1);
      const tekst = beeldSvg(b, tekenInstelling(model, teksten("nl"), kader));
      const loep = tekst.slice(tekst.indexOf('data-loep="'));
      expect(loep.match(/data-pijl="recht"/g), b.id).toHaveLength(1);
      // het draaipunt van die pen en de pen zelf liggen in de cirkel
      const r = b.loep!.straal;
      const mid = b.loep!.midden;
      const inLoep = (p: Vec3) => { const [q, c] = [projecteer(matPunt(KIJK_MAT[b.camera], p)), projecteer(matPunt(KIJK_MAT[b.camera], mid))]; return Math.hypot(q.x - c.x, q.y - c.y) < r; };
      expect(inLoep(b.loepPunten![0]!), b.id).toBe(true);
      const pen = omhulling([b.delen.find((d) => d.blok.id === b.loepDelen![0])!.blok]);
      expect(inLoep([0, 1, 2].map((i) => (pen.min[i]! + pen.max[i]!) / 2) as Vec3), b.id).toBe(true);
    }
  });
});
