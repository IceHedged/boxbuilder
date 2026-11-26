// H11.6: O1 vakkenbak = bak + schotten (H11.1, H11.2, H12).
import { bouwBak } from "../bouwstenen/bak";
import { gelijkeIndeling } from "../bouwstenen/vakindeling";
import { waarde, type Ontwerp } from "../ontwerp";
import { bakBlokken, bouwSegment, dikten, metCode, schotBlokken } from "./gemeen";
import { bakBinnen, bakBuiten, binnen, schotVlak } from "../bekleding/vlakken";
import type { TemplateInfo, TemplateResultaat } from "./type";

function bereken(o: Ontwerp): TemplateResultaat {
  const { t, p } = dikten(o);
  const Li = waarde(o, "Li");
  const Wi = waarde(o, "Wi");
  const Hi = waarde(o, "Hi");
  const bak = bouwBak(Li, Wi, Hi, t, p);
  // H12.4: segment "bak", standaard 3 + 3; de schotten staan op de beklede bodem
  const { segment, schotten, meldingen } = bouwSegment(o, "bak", O1.segmenten.bak!, bak.netto, Hi, t + p);
  const blokken = [...bakBlokken(bak, t, 0, 0, "bak", "bak"), ...schotBlokken(segment, t, "bak")];
  return {
    template: "o1",
    karton: [metCode("A", bak.A), metCode("B", bak.B), metCode("C", bak.C), ...schotten.lang, ...schotten.kort],
    blokken,
    // H15.2: bak.buiten, bak.binnen, schotten
    bekleding: [bakBuiten(bak), bakBinnen(Li, Wi, Hi, binnen("A", "B1", "B2", "C1", "C2")), ...schotVlak(schotten, blokken, t + 2 * p)],
    buitenmaat: bak.karton,
    afgeleid: { hs: segment.hs },
    segmenten: { bak: segment },
    meldingen,
  };
}

export const O1: TemplateInfo = {
  id: "o1",
  // H11.6: standaard 225 × 150 × 35
  invoer: { Li: 225, Wi: 150, Hi: 35 },
  afgeleid: ["hs"],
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
};
