// Plan 0.8, W3 en W4 (H25.10): de beeldcontrole op het nieuwe pad, voor alle 19 kaarten en de 2 fixtures. Groen na
// W4: BC1, BC6, BC7, BC9, BC10, BC13 (0 fouten) en BC8 (0 fouten in beelden zonder overlap van karton: waar het model
// zelf twee delen op dezelfde plaats heeft, vindt BC3 de fout en bestaat er geen goede volgorde). De andere aantallen
// (W5–W8) staan in tests/fixtures/0.8/nieuw-08.json en mogen alleen dalen.
import { readFileSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { handleidingVlakken } from "../src/boxbuilder/kern/handleiding";
import { onderdelenVan } from "../src/boxbuilder/kern/onderdelen";
import { RECEPTEN } from "../src/boxbuilder/kern/instructie/bekleden";
import { alleBeelden, BC, bc16, bc3, bc8, beeldcontrole, type BcCode } from "../src/boxbuilder/kern/instructie/controle";
import { veelhoekenVan } from "../src/boxbuilder/kern/instructie/raster";
import { maakBeeldmodel } from "../src/boxbuilder/kern/instructie/stappen";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import { bspStukken } from "../src/boxbuilder/teken/bsp";
import { zinTekst } from "../src/boxbuilder/teken/stapblad";
import { kaarten08 } from "./helpers/kaarten-08";

const BESTAND = "tests/fixtures/0.8/nieuw-08.json";
const GROEN: BcCode[] = ["BC1", "BC3", "BC4", "BC5", "BC6", "BC7", "BC9", "BC10", "BC11", "BC12", "BC13", "BC14", "BC15"];

describe("W3, W4: beeldcontrole op het nieuwe pad", () => {
  it("alle kaarten", () => {
    const tk = teksten("nl");
    const perKaart: Record<string, Record<string, number>> = {};
    const groen: string[] = [];
    const v18: string[] = [];
    for (const { naam, o } of kaarten08()) {
      const r = berekenTemplate(o);
      const { model, staat, stappen, fouten } = maakBeeldmodel(o, r);
      const kleuren = [...new Set(alleBeelden(model).flatMap((b) => [...b.papier.map((p) => p.materiaal.kleur), ...b.delen.flatMap((d) => (d.bekleed ?? []).flatMap((x) => (x.materiaal.soort !== "karton" ? [x.materiaal.kleur] : [])))]))];
      const f = beeldcontrole(model, { r, stappen, staat, vlakken: handleidingVlakken(o, r), tekst: (t) => zinTekst(tk, t), recepten: RECEPTEN, papierKleuren: kleuren }, (b) => bspStukken(veelhoekenVan(b), b.camera), BC.filter((c) => c !== "BC8"));
      // BC8: alleen beelden zonder overlap van karton (BC3)
      const overlap = new Set(bc3(model).filter((x) => x.includes("overlappen")).map((x) => x.split(":")[0]));
      const zonder = { ...model, stappen: model.stappen.map((s) => ({ ...s, beelden: s.beelden.filter((b) => !overlap.has(`beeld ${b.id}`)) })) };
      f.BC8 = bc8(zonder, (b) => bspStukken(veelhoekenVan(b), b.camera), 0.995, 1000);
      perKaart[naam] = { ...Object.fromEntries(BC.map((c) => [c, f[c].length])), fouten: fouten.length };
      // N52, vraag V18 (plan 0.8.1, open): papier in het karton van een ánder onderdeel dat al aan het onderdeel van de
      // stap vastzit (de deur aan de romp, de andere helft van de toren). De uitslag volgt de scharnierrand nog niet.
      // Deze meldingen tellen apart; het aantal mag alleen dalen.
      const { onderdelen } = onderdelenVan(r, handleidingVlakken(o, r));
      const vanAnder = (x: string) => {
        const m0 = /^beeld (\d+)[a-z]+: papier \S+ in karton (\S+)$/.exec(x);
        const eigen = m0 ? onderdelen.find((d) => d.id === stappen.find((s) => s.nummer === Number(m0[1]))?.onderdeel) : undefined;
        return !!m0 && !!eigen && !eigen.blokken.includes(m0[2]!);
      };
      for (const c of [...GROEN, "BC8" as const]) for (const x of f[c]) (c === "BC3" && vanAnder(x) ? v18 : groen).push(`${naam} ${c} ${x}`);
      // BR7c (STOP 2): flapjes eerst, naadloos
      for (const x of bc16(model)) groen.push(`${naam} BC16 ${x}`);
      // W9: geen stap valt terug op het reservebeeld (de uitleg van 0.7.1 in plaats van een recept)
      for (const b of alleBeelden(model)) if (/^h(uitleg|kop)\./.test(b.zin.sleutel)) groen.push(`${naam} reserve ${b.id} ${b.zin.sleutel}`);
    }
    expect(groen).toEqual([]);
    const totaal = Object.fromEntries([...BC, "fouten"].map((c) => [c, Object.values(perKaart).reduce((s, k) => s + k[c]!, 0)]));
    const uit = { totaal, perKaart, v18: v18.length };
    if (process.env.BIJWERKEN) writeFileSync(BESTAND, JSON.stringify(uit, null, 1) + "\n");
    const oud = JSON.parse(readFileSync(BESTAND, "utf8")) as typeof uit;
    // de aantallen van W5–W8 mogen alleen dalen
    for (const c of Object.keys(totaal)) if (c !== "BC3") expect(totaal[c], c).toBeLessThanOrEqual(oud.totaal[c]!);
    // BC3 zonder V18 blijft 0 (GROEN); V18 mag alleen dalen
    expect(v18.length, "V18").toBeLessThanOrEqual(oud.v18 ?? 24);
  }, 300000);
});
