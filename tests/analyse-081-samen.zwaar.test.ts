// Analyse 0.8.1, aanvulling na STOP 2 (vraag van de gebruiker): fouten in beelden met meer dan één onderdeel.
// Drie metingen op elk geval van de matrix, op het beeldmodel (data, geen pixels):
//   S1 "los": twee onderdelen zijn met lijm of als inzet samengevoegd. In een later beeld staan hun blokken niet meer
//       in dezelfde onderlinge stand (het schot staat naast de romp).
//   S2 "samen op één vel": een beeld legt meer dan één losse plaat op één vel (zin beeld.plaatOpVel).
//   S3 "papier door karton": een paneel van papier snijdt door een blok karton (meer dan 2 mm², 0,3 mm diep).
//       BC3 van de app test alleen de hoekpunten en het midden van een paneel; een dunne plaat valt daartussen.
// Alleen met ANALYSE081=samen. Uitkomst: docs/0.8.1/analyse/samen-metingen.json.
import { mkdirSync, writeFileSync } from "node:fs";
import { afterAll, describe, expect, it } from "vitest";
import { handleidingBlokken, handleidingVlakken } from "../src/boxbuilder/kern/handleiding";
import { lichaam } from "../src/boxbuilder/kern/instructie/geometrie";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { onderdelenVan } from "../src/boxbuilder/kern/onderdelen";
import { hoekenVan, type Blok3D, type Vec3 } from "../src/boxbuilder/kern/ruimte";
import { standVan } from "../src/boxbuilder/kern/stand";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { matrix } from "../scripts/analyse-matrix";

type Regel = { geval: string; stap: number; stapId: string; beeld: string; soort: string; wat: string };
const regels: Regel[] = [];
const gooit: string[] = [];
const telBeelden: Record<string, number> = {};

const kern = (b: Blok3D): Vec3 => {
  const h = hoekenVan(b);
  return [0, 1, 2].map((i) => h.reduce((s, p) => s + p[i]!, 0) / h.length) as Vec3;
};
const afstand = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Het oppervlak (mm²) van een veelhoek in de ruimte. */
function oppervlak(p: Vec3[]): number {
  const s: Vec3 = [0, 0, 0];
  for (let i = 1; i + 1 < p.length; i++) {
    const u = [0, 1, 2].map((k) => p[i]![k]! - p[0]![k]!) as Vec3;
    const v = [0, 1, 2].map((k) => p[i + 1]![k]! - p[0]![k]!) as Vec3;
    s[0] += u[1] * v[2] - u[2] * v[1];
    s[1] += u[2] * v[0] - u[0] * v[2];
    s[2] += u[0] * v[1] - u[1] * v[0];
  }
  return Math.hypot(...s) / 2;
}

/** Het deel van een veelhoek dat meer dan `diep` binnen een blok ligt (knippen met elk vlak van het blok). */
function binnenBlok(punten: Vec3[], vlakken: { n: Vec3; c: number }[], diep: number): number {
  let p = punten;
  for (const v of vlakken) {
    const uit: Vec3[] = [];
    for (let i = 0; i < p.length; i++) {
      const a = p[i]!;
      const b = p[(i + 1) % p.length]!;
      const da = v.c - diep - dot(v.n, a);
      const db = v.c - diep - dot(v.n, b);
      if (da >= 0) uit.push(a);
      if (da >= 0 !== db >= 0) {
        const t = da / (da - db);
        uit.push([0, 1, 2].map((k) => a[k]! + (b[k]! - a[k]!) * t) as Vec3);
      }
    }
    p = uit;
    if (p.length < 3) return 0;
  }
  return oppervlak(p);
}

describe.skipIf(process.env.ANALYSE081 !== "samen")("analyse 0.8.1: beelden met meer dan één onderdeel", () => {
  afterAll(() => {
    const per = (soort: string) => {
      const r = regels.filter((x) => x.soort === soort);
      const gevallen: Record<string, number> = {};
      for (const x of r) gevallen[x.geval] = (gevallen[x.geval] ?? 0) + 1;
      const stappen: Record<string, number> = {};
      for (const x of r) {
        const k = x.stapId.replace(/[:.].*$/, "");
        stappen[k] = (stappen[k] ?? 0) + 1;
      }
      return { regels: r.length, beelden: new Set(r.map((x) => `${x.geval}/${x.beeld}`)).size, gevallen: Object.keys(gevallen).length, perGeval: gevallen, perStapsoort: stappen };
    };
    mkdirSync("docs/0.8.1/analyse", { recursive: true });
    writeFileSync("docs/0.8.1/analyse/samen-metingen.json", JSON.stringify({ gevallen: Object.keys(telBeelden).length, beelden: Object.values(telBeelden).reduce((a, b) => a + b, 0), gooit, S1: per("S1"), S2: per("S2"), S3: per("S3") }, null, 1) + "\n");
    writeFileSync("docs/0.8.1/analyse/samen.csv", ["geval,stap,stap_id,beeld,soort,wat", ...regels.map((x) => [x.geval, x.stap, x.stapId, x.beeld, x.soort, `"${x.wat.replace(/"/g, '""')}"`].join(","))].join("\n") + "\n");
  });

  const kies = process.env.GEVAL?.split(",");
  for (const g of matrix().filter((x) => !kies || kies.some((k) => x.id === k || x.id.startsWith(`${k}-`)))) {
    it(g.id, () => {
      const o = g.maak();
      const r = berekenTemplate(o);
      let model;
      try {
        model = maakBeeldmodel(o, r).model;
      } catch (e) {
        gooit.push(`${g.id}: ${(e as Error).message.slice(0, 120)}`);
        return;
      }
      const { onderdelen, samenvoegingen } = onderdelenVan(r, handleidingVlakken(o, r));
      const alle = handleidingBlokken(r);
      const dicht = new Map(standVan(r, { open: 0, lades: {}, deksel: 0 }, alle).map((b) => [b.id, kern(b)]));
      const draait = new Set((r.scharnieren ?? []).flatMap((s) => s.blokken));
      const vanOnderdeel = new Map<string, string>();
      for (const x of onderdelen) if (x.soort !== "kast") for (const b of x.blokken) vanOnderdeel.set(b, x.id);
      // de groepen van onderdelen die vast aan elkaar zitten (lijm of inzet), bijgewerkt na elke samenvoegstap
      const groep = new Map(onderdelen.map((x) => [x.id, x.id]));
      const wortel = (id: string): string => (groep.get(id) === id || !groep.has(id) ? id : wortel(groep.get(id)!));
      let n = 0;
      for (const s of model.stappen) {
        for (const b of s.beelden) {
          n++;
          const karton = b.delen.map((d) => d.blok).filter((z) => z.materiaal === "karton" && !z.volgt);
          // S1: vast aan elkaar, maar niet in dezelfde onderlinge stand
          const los = new Set<string>();
          for (let i = 0; i < karton.length; i++) for (let j = i + 1; j < karton.length; j++) {
            const [p, q] = [karton[i]!, karton[j]!];
            const [xp, xq] = [vanOnderdeel.get(p.id), vanOnderdeel.get(q.id)];
            if (!xp || !xq || xp === xq || wortel(xp) !== wortel(xq) || draait.has(p.id) || draait.has(q.id)) continue;
            const d0 = dicht.has(p.id) && dicht.has(q.id) ? afstand(dicht.get(p.id)!, dicht.get(q.id)!) : undefined;
            if (d0 === undefined) continue;
            if (Math.abs(afstand(kern(p), kern(q)) - d0) > 1) los.add([xp, xq].sort().join(" en "));
          }
          for (const x of los) regels.push({ geval: g.id, stap: s.nummer, stapId: s.id, beeld: b.id, soort: "S1", wat: `${x} zitten vast aan elkaar, maar staan los van elkaar` });
          // S2: meer dan één losse plaat op één vel
          if (b.zin.sleutel === "beeld.plaatOpVel" && (b.beweging?.actie.length ?? 0) > 1) regels.push({ geval: g.id, stap: s.nummer, stapId: s.id, beeld: b.id, soort: "S2", wat: `${b.beweging!.actie.join(", ")} samen op één vel` });
          // S3: papier door karton
          const lichamen = karton.map((k) => ({ k, l: lichaam(k) }));
          const door = new Map<string, number>();
          for (const p of b.papier) {
            if (p.punten.length < 3) continue;
            for (const { k, l } of lichamen) {
              const a = binnenBlok(p.punten, l, 0.3);
              if (a > 2) door.set(k.id, (door.get(k.id) ?? 0) + a);
            }
          }
          if (door.size) regels.push({ geval: g.id, stap: s.nummer, stapId: s.id, beeld: b.id, soort: "S3", wat: `papier snijdt door ${[...door].map(([id, a]) => `${id} (${Math.round(a)} mm²)`).join(", ")}` });
        }
        // na een samenvoegstap met lijm of als inzet zitten de onderdelen vast
        const sv = samenvoegingen.find((x) => s.id === `samen.${x.id}`);
        if (sv && (sv.verbinding === "lijm" || sv.verbinding === "inzet")) {
          const w = wortel(sv.delen[0]!);
          for (const d of sv.delen.slice(1)) groep.set(wortel(d), w);
        }
      }
      telBeelden[g.id] = n;
      expect(n).toBeGreaterThan(0);
    }, 900000);
  }
});
