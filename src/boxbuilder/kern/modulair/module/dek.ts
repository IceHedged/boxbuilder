// H27, DK1–DK10 (bouwplan 0.8.7 HS10, uit modules.ts): de vaste dekken en tussenbodems. Geen DOM.
import { vlak } from "../../bekleding/vlakken";
import { plaat } from "../../bouwstenen/karton";
import { blokTussen } from "../../ruimte";
import { DEK_PAS } from "../pasregels";
import { rondKarton } from "../../afronden";
import { bovenGat, folieMaat, spiegelGat, vensterBlokken, vensterFout, vensterGat, vensterMinimum, vensterSplits } from "./venster";
import { type DekCel, GROEP_DEK, GROEP_STEUN, type ModuleDelen } from "./gedeeld";

/** DK1, DK5, DK6, DK9, DK10: de vaste dekken. */
export function bouwDekken(dekken: DekCel[], uit: ModuleDelen, gastId: (g: number) => string, t: number, p: number): void {
  // 6. DK1, DK5, DK6, DK9 (bouwplan 0.8.6): de dekken. Karton = de netto maat van het vak − 2 × MS7 − 2p, naar beneden op
  // 0,5, midden in het vak; het karton ligt op de beklede drager (de bovenkant van de drager + 2p: zijn papier en dat van
  // het dek). Aan beide zijden bekleed (vrij-plaat, BK3): boven met een omslag van 15, onder een spiegel 2 binnen de rand.
  dekken.forEach((d, k) => {
    const dek = d.cel.dek!;
    const tussen = dek.tussen;
    // H27.23, DI1, DK9: de eigen dikte van het dek (karton); zonder: t
    const eigenDikte = d.cel.bron.dek?.dikte;
    const td = eigenDikte ?? t;
    const L = rondKarton(d.rect.b - 2 * DEK_PAS.vast - 2 * p, "in");
    // LO1, V623 (0.9.6): boven een lade in een romp van de ladetoren loopt het dek voor door tot de voorrand (`metDekDoor`)
    const door = dek.door;
    const exactB = door === undefined ? d.rect.h - 2 * DEK_PAS.vast - 2 * p : d.rect.h - DEK_PAS.vast + door - 2 * p;
    const B = rondKarton(exactB, "in");
    const x0 = d.oorsprong[0] + d.rect.x + (d.rect.b - L) / 2;
    const z0 = d.oorsprong[2] + d.rect.y + (door === undefined ? (d.rect.h - B) / 2 : d.rect.h + door - p - B);
    const y0 = d.oorsprong[1] + dek.basis + dek.top + 2 * p;
    const code = `${tussen ? "TB" : "DK"}${k + 1}`;
    const gastheer = gastId(d.gast);
    const niveau = d.cel.niveau + 1;
    const id = tussen ? `tussenbodem.${gastheer}.${d.vak}.${niveau}` : `dek.${gastheer}.${d.vak}`;
    const blok = blokTussen(code, code, GROEP_DEK, [x0, y0, z0], [x0 + L, y0 + td, z0 + B]);
    uit.blokken.push(blok);
    // VN1, VN2 (stap J): een venster in een dichte bovenkant (niet in een tussenbodem); past het niet: een melding
    let venster = d.cel.bron.dek?.venster;
    if (venster) {
      const fout = tussen ? "dek" : vensterFout(venster, L, B, vensterMinimum({ soort: "vast" }, "voor"));
      if (fout) {
        uit.meldingen.push({ code: `venster-${fout}`, waarden: { code } });
        venster = undefined;
      }
    }
    let ids = [code];
    let alle = ids;
    if (venster) {
      const { stukken, folie } = vensterBlokken(blok, venster);
      vensterSplits(uit, blok, stukken, folie);
      ids = stukken.map((b) => b.id);
      // INV2: de folie hoort bij het dek (zij ligt eronder en komt mee bij "dek plaatsen")
      alle = [...ids, ...(folie ? [folie.id] : [])];
      if (venster.folie) uit.hulpmiddelen.push({ code: "folie", ...folieMaat(venster), aantal: 1 });
    }
    // H27.27, VV6: een venster met een vorm: het gat met de vorm in het karton; in het bovenvel ook de omtrek (VV3)
    const gat = venster ? bovenGat(venster) : undefined;
    uit.karton.push({ ...plaat(code, L, B, "in"), exact: { lengte: d.rect.b - 2 * DEK_PAS.vast - 2 * p, breedte: exactB }, ...(venster ? { gaten: [vensterGat(venster)] } : {}), ...(eigenDikte !== undefined ? { dikte: eigenDikte } : {}) });
    // DK10: de drager: elk blok (steun, richel, dragend schot) waarvan de beklede bovenkant onder het dek ligt
    const dragers = uit.blokken
      .filter((z) => (z.groep === GROEP_STEUN || z.groep === "schot") && Math.abs(z.max[1] + 2 * p - y0) < 1e-6)
      .filter((z) => z.max[0] > x0 && z.min[0] < x0 + L && z.max[2] > z0 && z.min[2] < z0 + B)
      .map((z) => z.id);
    uit.bekleding.push(
      // LO1, V628 (0.9.6): sluit het dek een romp van de ladetoren van boven (`buiten`), dan krijgt het vel op de bovenkant
      // standaard het buitenpapier (`buitenpapier`; het recept van de plaat blijft)
      vlak(`${id}.boven`, "binnen", "vrij-plaat", { Lo: L, Wo: td, Ho: B }, ids.map((b) => ({ id: b, zijde: "buiten" as const, alleen: ["boven", "links", "rechts", "achter", "voor"] })), "plaatBekleden", {
        randen: { boven: "omslag", onder: "omslag" },
        // H27.23, DI3: het recept rekent met de eigen dikte van het dek
        extra: { ...(eigenDikte !== undefined ? { t: eigenDikte } : {}), plaat: { lengte: L, breedte: B, ...(gat ? { gat } : {}) }, ...(dek.buiten ? { buitenpapier: true as const } : {}) },
      }),
      vlak(`${id}.onder`, "binnen", "vrij-plaat", { Lo: L - 4, Wo: td, Ho: B - 4 }, ids.map((b) => ({ id: b, zijde: "buiten" as const, alleen: ["onder"] })), "plaatBekleden", {
        extra: { ...(eigenDikte !== undefined ? { t: eigenDikte } : {}), plaat: { lengte: L - 4, breedte: B - 4, omslag: 0, ...(venster ? { gat: spiegelGat(venster, 2) } : {}) } },
      }),
    );
    (uit.plan.dekken ??= []).push({ id, gastheer, tussen, pad: d.cel.pad, vak: d.vak, niveau, blok: code, code, lengte: L, breedte: B, dragers, ...(venster ? { venster, blokken: alle } : {}), ...(d.inRuimte ? { inRuimte: d.inRuimte } : {}) });
    // DK7 (MR6, MR14): de cel onder een vast dek zonder lade en zonder deurtje is niet bereikbaar; de app weigert niet
    if (!d.cel.lade && !(d.cel.deur && !d.cel.deur.weigering)) uit.meldingen.push({ code: "niet-bereikbaar", waarden: { vak: d.vak, niveau } });
  });

}
