// H25.14 (plan 0.9.10, 11.6): alle referentiekaarten op het Kobo-formaat, staand en liggend: geen fout van de labelcontrole
// (BC39), en elke zin, kop en lijst past op de pagina, in het Nederlands en in het Engels. Draait met ZWAAR=1.
import { describe, expect, it } from "vitest";
import { referentieKaarten } from "../scripts/referenties";
import { berekenTemplate } from "../src/boxbuilder/kern/templates";
import { labelFouten } from "../src/boxbuilder/teken/labelcontrole";
import { KOBO_KADER } from "../src/boxbuilder/teken/kobokader";
import { breedteVan, LIJST } from "../src/boxbuilder/teken/kobolijst";
import { koboBron, koboHandleiding, KOBO_SCHERM, zetKop, zetZin } from "../src/boxbuilder/teken/kobopagina";
import { tekenInstelling } from "../src/boxbuilder/teken/stapblad";
import { dubbeleAttributen } from "./helpers/svg-geldig";

describe.each(referentieKaarten())("$naam", ({ o }) => {
  const r = berekenTemplate(o);
  it.each(["nl", "en"] as const)("%s", (taal) => {
    const bron = koboBron(o, r, taal);
    const fout: string[] = [];
    const groter: string[] = [];
    for (const stand of ["staand", "liggend"] as const) {
      const h = koboHandleiding(bron, stand);
      h.model.stappen.forEach((s, si) => {
        if (!zetKop(h.tk, s, stand).past) fout.push(`${stand} ${s.nummer}: kop`);
        s.beelden.forEach((b, i) => {
          if (!zetZin(h.tk, s, i, stand).past) fout.push(`${stand} ${b.id}: zin ${JSON.stringify(zetZin(h.tk, s, i, stand))}`);
        });
        // KO6: de labels (gelijk in beide talen op de letters van een rol na)
        for (const [i, k] of h.beelden(si).entries()) {
          fout.push(...labelFouten(k.beeld, tekenInstelling(h.model, h.tk, k.kader)).map((f) => `${stand} ${f}`));
          if (k.factor !== (s.beelden[i]!.loep ? 1.2 : 1)) groter.push(`${stand} ${k.beeld.id}`);
          expect(k.kader.b / KOBO_KADER[stand].b).toBeCloseTo(k.factor, 9);
        }
      });
      // KO8 (0.9.14): elke pagina is geldige SVG
      for (const [n, p] of h.paginas.entries()) fout.push(...dubbeleAttributen(p.maak()).map((x) => `${stand} pagina ${n + 1}: dubbel attribuut in ${x.slice(0, 80)}`));
      // KO11: elke regel van de lijst binnen de breedte en de hoogte
      const { b, h: hoog } = KOBO_SCHERM[stand];
      for (const [n, blad] of h.lijst.entries()) {
        if (blad.reduce((y, g) => y + g.hoogte, 0) * LIJST.regel > hoog - 86 - 24) fout.push(`${stand} lijst ${n + 1}: te hoog`);
        for (const g of blad) {
          const x = g.regel;
          const vet = x.soort === "soort" || x.soort === "kop" ? "Libron-Bold" : "Libron";
          const grootte = x.soort === "kop" ? LIJST.kop : LIJST.letter;
          const links = x.soort === "deel" ? LIJST.code : 0;
          for (const t of g.tekst) if (breedteVan(t, grootte, vet) > b - 40 - links) fout.push(`${stand} lijst: ${t}`);
          for (const t of g.code) if (breedteVan(t, LIJST.letter, "Libron-Bold") > LIJST.code - 4) fout.push(`${stand} lijst: code ${t}`);
        }
      }
    }
    expect(fout).toEqual([]);
    // een groter kader is een uitzondering (11.2: Toren 1a en Bak in bak 1a): ten hoogste één beeld per handleiding
    expect(new Set(groter.map((x) => x.split(" ")[1])).size, groter.join(", ")).toBeLessThanOrEqual(1);
  });
});
