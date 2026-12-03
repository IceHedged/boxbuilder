// Plan 0.8.1, P0 (H25.10, N48): de beeldcontrole op de matrix van de analyse (scripts/analyse-matrix.ts), niet alleen
// op de 19 kaarten en 2 fixtures (O13). De controles: BC1–BC15 zonder BC8 (BC8 blijft op de kaarten in
// tests/h25-beeldcontrole-08.zwaar.test.ts), BC16, het reservebeeld, de harde fouten van een recept (N45) en de extra
// controles BC2b, BC3x, BC17–BC29.
// Rode start: de aantallen van 0.8.0 staan in tests/fixtures/0.8.1/rood-081.json. Het doel van plan 0.8.1 is 0 voor elke
// code. Een aantal mag alleen dalen; een code in KLAAR moet 0 zijn. Bijwerken na een fase: BIJWERKEN=1.
// Eén geval of template: GEVAL=o4 (begin van het id); dan geen vergelijking met het bestand.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { afterAll, describe, expect, it } from "vitest";
import { handleidingVlakken } from "../src/boxbuilder/kern/handleiding";
import { RECEPTEN } from "../src/boxbuilder/kern/instructie/bekleden";
import { alleBeelden, BC, BC_EXTRA, bc16, beeldcontrole, beeldcontroleExtra } from "../src/boxbuilder/kern/instructie/controle";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { pasOnderdelenToe } from "../src/boxbuilder/kern/vrij/vertaal";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { breek } from "../src/boxbuilder/teken/handleiding";
import { BLAD, zinTekst } from "../src/boxbuilder/teken/stapblad";
import { matrix } from "../scripts/analyse-matrix";

const BESTAND = "tests/fixtures/0.8.1/rood-081.json";
/** De codes die na een fase van plan 0.8.1 op 0 staan en daar blijven. */
const KLAAR: string[] = ["BC3", "BC17", "BC20", "BC22", "BC25", "BC27", "BC29", "BC30", "BC32", "BC33", "BC34"];
const CODES = [...BC.filter((c) => c !== "BC8"), "BC16", "reserve", "N45", ...BC_EXTRA];

type Uit = { gevallen: number; beelden: number; totaal: Record<string, number>; perGeval: Record<string, Record<string, number>> };
const perGeval: Uit["perGeval"] = {};
let beelden = 0;

describe("plan 0.8.1, P0: beeldcontrole op de matrix", () => {
  const tk = teksten("nl");
  const kies = process.env.GEVAL?.split(",");
  const gevallen = matrix().filter((x) => !kies || kies.some((k) => x.id === k || x.id.startsWith(`${k}-`)));

  for (const g of gevallen) {
    it(g.id, () => {
      const tel: Record<string, number> = Object.fromEntries(CODES.map((c) => [c, 0]));
      try {
        const o = g.maak();
        const r0 = berekenTemplate(o);
        const r = o.onderdelen ? { ...r0, blokken: pasOnderdelenToe(r0.blokken, o.onderdelen) } : r0;
        const { model, staat, stappen, fouten } = maakBeeldmodel(o, r);
        const kleuren = [...new Set(alleBeelden(model).flatMap((b) => [...b.papier.map((p) => p.materiaal.kleur), ...b.delen.flatMap((d) => (d.bekleed ?? []).flatMap((x) => (x.materiaal.soort !== "karton" ? [x.materiaal.kleur] : [])))]))];
        const ctx = { r, stappen, staat, vlakken: handleidingVlakken(o, r), tekst: (t: Parameters<typeof zinTekst>[1]) => zinTekst(tk, t), recepten: RECEPTEN, papierKleuren: kleuren };
        const f = beeldcontrole(model, ctx, () => [], BC.filter((c) => c !== "BC8"));
        for (const c of BC) if (c !== "BC8") tel[c] = f[c].length;
        tel.BC16 = bc16(model).length;
        tel.reserve = alleBeelden(model).filter((b) => /^h(uitleg|kop)\./.test(b.zin.sleutel)).length;
        tel.N45 = fouten.length;
        // BC22: het smalste kader van de pagina (3 kolommen met "Nodig") is 73 mm breed
        const extra = beeldcontroleExtra(model, ctx, (z) => breek(z, 73 - 1, BLAD.zin).length);
        for (const c of BC_EXTRA) tel[c] = extra[c].length;
        beelden += alleBeelden(model).length;
        expect(alleBeelden(model).length).toBeGreaterThan(0);
      } catch (e) {
        // een recept dat gooit: de export stopt (N45)
        tel.N45 = (tel.N45 ?? 0) + 1;
        if (!/^HM\d|^stap \d+/.test((e as Error).message)) throw e;
      } finally {
        perGeval[g.id] = tel;
      }
    }, 900000);
  }

  afterAll(() => {
    const totaal = Object.fromEntries(CODES.map((c) => [c, Object.values(perGeval).reduce((s, k) => s + (k[c] ?? 0), 0)]));
    const uit: Uit = { gevallen: Object.keys(perGeval).length, beelden, totaal, perGeval };
    if (kies) {
      console.log(JSON.stringify(uit.totaal));
      return;
    }
    if (process.env.BIJWERKEN || !existsSync(BESTAND)) {
      mkdirSync("tests/fixtures/0.8.1", { recursive: true });
      writeFileSync(BESTAND, JSON.stringify(uit, null, 1) + "\n");
    }
    const oud = JSON.parse(readFileSync(BESTAND, "utf8")) as Uit;
    // geen fout "oplossen" door een geval weg te laten
    expect(uit.gevallen, "gevallen").toBeGreaterThanOrEqual(oud.gevallen);
    for (const c of CODES) expect(totaal[c], c).toBeLessThanOrEqual(oud.totaal[c] ?? 0);
    for (const c of KLAAR) expect(totaal[c], `${c} is klaar`).toBe(0);
  });
});
