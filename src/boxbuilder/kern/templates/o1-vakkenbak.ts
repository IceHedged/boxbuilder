// H11.6: O1 vakkenbak = bak + schotten (H11.1, H11.2, H12). Vanaf 0.5 (plan 0.5, 8.3): schakelaar "Heeft deksel"
// (standaard uit): een opgezet deksel over de bak.
import { rondKarton } from "../afronden";
import { bouwBak } from "../bouwstenen/bak";
import { gelijkeIndeling } from "../bouwstenen/vakindeling";
import { waarde, type Ontwerp } from "../ontwerp";
import { bakBlokken, bouwSegment, dikten, metCode, schotBlokken } from "./gemeen";
import { bakBinnen, bakBuiten, binnen, buiten, schotVlak } from "../bekleding/vlakken";
import { afgeleidOf } from "./gemeen";
import type { Blok3D } from "../ruimte";

/** Plan 0.5, 8.3: speling opgezet deksel over de bak, totaal. */
export const S_OPGEZET = 1.0;
import type { TemplateInfo, TemplateResultaat } from "./type";
import { gedeeld, groep, type Bouwplan, type OnderdeelDef } from "../bouwplan";

/** Plan 0.5, 8.3: hd = max(15, 0,35 × Ho), naar boven op 1; Ho = beklede buitenhoogte (H11.1); vast te zetten (B2). */
export function dekselHoogte(o: Ontwerp): number {
  const { t, p } = dikten(o);
  const Ho = waarde(o, "Hi") + t + p;
  return afgeleidOf(o, "hd", Math.max(15, Math.ceil(0.35 * Ho - 1e-9)));
}

function bereken(o: Ontwerp): TemplateResultaat {
  const { t, p } = dikten(o);
  const Li = waarde(o, "Li");
  const Wi = waarde(o, "Wi");
  const Hi = waarde(o, "Hi");
  const bak = bouwBak(Li, Wi, Hi, t, p);
  // H12.4: segment "bak", standaard 3 + 3; de schotten staan op de beklede bodem
  const { segment, schotten, meldingen } = bouwSegment(o, "bak", O1.segmenten.bak!, bak.netto, Hi, t + p);
  const blokken: Blok3D[] = [...bakBlokken(bak, t, 0, 0, "bak", "bak"), ...schotBlokken(segment, t, "bak")];
  const karton = [metCode("A", bak.A), metCode("B", bak.B), metCode("C", bak.C), ...schotten.lang, ...schotten.kort];
  const bekleding = [bakBuiten(bak), bakBinnen(Li, Wi, Hi, binnen("A", "B1", "B2", "C1", "C2")), ...schotVlak(schotten, blokken, t + 2 * p)];
  const afgeleid: Record<string, number> = { hs: segment.hs };
  let buitenmaat = bak.karton;
  if ((o.parameters.deksel?.waarde ?? 0) === 1) {
    // Plan 0.5, 8.3: F = karton bak buiten + 2p + s (s = 1,0 totaal), naar boven op 0,5 (het deksel past óm de bak)
    const Fl = rondKarton(bak.karton.lengte + 2 * p + S_OPGEZET, "om");
    const Fb = rondKarton(bak.karton.breedte + 2 * p + S_OPGEZET, "om");
    const hd = dekselHoogte(o);
    afgeleid.hd = hd;
    // G = (F-lengte + 2t) × hd, 2×; H = F-breedte × hd, 2×: een bak met binnenhoogte hd − t, ondersteboven
    const deksel = bouwBak(Fl, Fb, hd - t, t, p);
    karton.push(metCode("F", deksel.A), metCode("G", deksel.B), metCode("H", deksel.C));
    // 3D: de dekselplaat rust op de bovenrand van de bak; de wanden hangen om de bak
    const top = Hi + t;
    const dek = bakBlokken(deksel, t, 0, 0, "deksel").map((b) => ({
      ...b,
      id: `K${b.id}`,
      code: b.code === "A" ? "F" : b.code === "B" ? "G" : "H",
      min: [b.min[0], top + t - b.max[1], b.min[2]] as [number, number, number],
      max: [b.max[0], top + t - b.min[1], b.max[2]] as [number, number, number],
    }));
    blokken.push(...dek);
    const ids = dek.map((b) => b.id);
    // Plan 0.5, 8.3: nieuwe vlakken deksel.buiten, deksel.binnen
    bekleding.push(
      { ...bakBuiten(deksel, { id: "deksel.buiten", stap: "dekselBouwen" }), blokken: buiten(...ids) },
      bakBinnen(deksel.A.lengte, deksel.A.breedte, hd, binnen(...ids), "dekselBouwen", "deksel.binnen"),
    );
    buitenmaat = { lengte: deksel.karton.lengte, breedte: deksel.karton.breedte, hoogte: top + t };
  }
  return {
    template: "o1",
    karton,
    blokken,
    // H15.2: bak.buiten, bak.binnen, schotten (en het deksel, plan 0.5 8.3)
    bekleding,
    buitenmaat,
    afgeleid,
    segmenten: { bak: segment },
    meldingen,
  };
}

export const O1: TemplateInfo = {
  id: "o1",
  // H11.6: standaard 225 × 150 × 35
  invoer: { Li: 225, Wi: 150, Hi: 35 },
  afgeleid: ["hs", "hd"],
  // Plan 0.5, 8.3: schakelaar "Heeft deksel" (standaard uit)
  schakelaars: ["deksel"],
  segmenten: { bak: gelijkeIndeling("lengte", [3, 3]) },
  presets: [
    // H11.6: "pennenbak" 120 × 46 × 72, 1 schot op 78
    {
      id: "pennenbak",
      parameters: { Li: 120, Wi: 46, Hi: 72 },
      segmenten: { bak: { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1, vastMm: 78 }, { aandeel: 1 }] }] } },
    },
  ],
  bereken,
  bouwplan,
};

/** OD4, AR2 (bouwplan 0.8.5, stap B): de onderdelen en samenvoegingen van deze template, in de volgorde van BV1. */
function bouwplan(r: TemplateResultaat): Bouwplan {
  const { heeft } = gedeeld(r);
  return {
    delen: [{ id: "bak", soort: "bak", bij: groep("bak") }, { id: "deksel", soort: "deksel", bij: groep("deksel") }].filter((d): d is OnderdeelDef => r.blokken.some(d.bij)),
    samen: heeft("deksel") ? [{ id: "dekselPassen", delen: ["bak", "deksel"], verbinding: "schuif" as const }] : [],
  };
}
