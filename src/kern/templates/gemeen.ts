// Gedeelde hulpmiddelen van de templates: parameters lezen, bak en schotten in 3D.
import type { Bak } from "../bouwstenen/bak";
import type { Karton, Plaat, Rechthoek } from "../bouwstenen/karton";
import { bouwSchotten, schotDikte, schotHoogte, type Schotten } from "../bouwstenen/schotten";
import { controleer, kanKruis, vakMaten, type Vakregels } from "../bouwstenen/vakindeling";
import { P, standaardInstellingen, type Ontwerp, type Vakindeling } from "../ontwerp";
import { blokTussen, type Blok3D } from "../ruimte";
import type { SegmentResultaat, TemplateMelding } from "./type";

/** Instellingen t en p van een ontwerp (H1, H7). */
export function dikten(o: Ontwerp): { t: number; p: number } {
  return { t: o.instellingen.t ?? standaardInstellingen.t, p: P };
}

/** C3: vmin en vmax uit de instellingen. */
export function vakregels(o: Ontwerp): Vakregels {
  return { vmin: o.instellingen.vmin ?? standaardInstellingen.vmin, vmax: o.instellingen.vmax ?? standaardInstellingen.vmax };
}

/** B2: een afgeleide parameter: de eigen waarde als hij vastgezet is, anders de afgeleide waarde. */
export function afgeleidOf(o: Ontwerp, naam: string, afgeleid: number): number {
  const par = o.parameters[naam];
  return par?.status === "vastgezet" ? par.waarde : afgeleid;
}

export const metCode = (code: string, k: Karton): Plaat => ({ code, ...k });

/** H11.1: bak in 3D, bodem op hoogte y0, midden op x = 0, z = zMidden. */
export function bakBlokken(bak: Bak, t: number, y0 = 0, zMidden = 0, groep = "bak", segment?: string): Blok3D[] {
  const L = bak.A.lengte;
  const W = bak.A.breedte;
  const H = bak.B.breedte;
  const z = (v: number) => zMidden + v;
  const uit: Blok3D[] = [blokTussen("A", "A", groep, [-L / 2, y0, z(-W / 2)], [L / 2, y0 + t, z(W / 2)])];
  for (const [i, kant] of [-1, 1].entries()) {
    // H1: lange wanden B over de kopse kanten van C
    const zb = kant * (W / 2 + t / 2);
    uit.push(blokTussen(`B${i + 1}`, "B", groep, [-bak.B.lengte / 2, y0, z(zb - t / 2)], [bak.B.lengte / 2, y0 + H, z(zb + t / 2)]));
    const xc = kant * (L / 2 + t / 2);
    uit.push(blokTussen(`C${i + 1}`, "C", groep, [xc - t / 2, y0, z(-W / 2)], [xc + t / 2, y0 + H, z(W / 2)]));
  }
  return segment ? uit.map((b) => ({ ...b, segment })) : uit;
}

/** H12, H11.2: segment uitrekenen: netto maat, vakindeling (vastgezet of standaard), hs en schotten. */
export function bouwSegment(
  o: Ontwerp,
  id: string,
  standaard: Vakindeling,
  netto: Rechthoek,
  binnenhoogte: number,
  voet: number,
): { segment: SegmentResultaat; schotten: Schotten; meldingen: TemplateMelding[] } {
  const { t, p } = dikten(o);
  const seg = o.segmenten?.[id];
  const vakindeling = seg?.vakindeling ?? standaard;
  const ts = schotDikte(t, p);
  const meldingen: TemplateMelding[] = [];
  // H12.6: kruis alleen bij een regelmatig raster; anders doorlopend met een melding
  let maten = vakMaten(vakindeling, netto, ts);
  if (maten.methode === "kruis" && !kanKruis(vakindeling, netto, ts)) {
    maten = { ...maten, methode: "doorlopend" };
    meldingen.push({ code: "kruis-niet-regelmatig" });
  }
  // H12.3, punt 6: past de indeling niet meer, dan noemt de app de rij
  for (const f of controleer(vakindeling, netto, ts, vakregels(o))) {
    meldingen.push({ code: `vak-${f.reden}`, waarden: { rij: f.rij + 1, vak: f.vak + 1 } });
  }
  // H11.2: hs = Hi − p − 1 (afgeleid) of vastgezet
  const hs = seg?.schotHoogte?.status === "vastgezet" ? seg.schotHoogte.waarde : schotHoogte(binnenhoogte, p);
  const schotten = bouwSchotten(maten, hs, t, p);
  // H8.2 (O1): waarschuwing als hs > Hi − p
  if (hs > binnenhoogte - p) meldingen.push({ code: "schot-te-hoog", waarden: { hs, max: binnenhoogte - p } });
  return { segment: { netto, vakindeling, maten, hs, voet }, schotten, meldingen };
}

/**
 * H11.2: schotten in 3D binnen de netto maat van een segment (midden op x = 0, z = zMidden).
 * Richting "lengte": de doorlopende schotten lopen langs x, de rijen liggen langs z.
 */
export function schotBlokken(s: SegmentResultaat, t: number, segment: string, zMidden = 0): Blok3D[] {
  const { maten, hs, voet, netto } = s;
  const uit: Blok3D[] = [];
  const langsX = maten.richting === "lengte";
  // (a, b) = (positie langs A, positie langs B) → (x, z)
  const punt = (a: number, b: number, y: number): [number, number, number] =>
    langsX ? [a - netto.lengte / 2, y, zMidden + b - netto.breedte / 2] : [b - netto.lengte / 2, y, zMidden + a - netto.breedte / 2];
  let b = 0;
  let nr = 0;
  maten.rijen.forEach((rij, ri) => {
    // korte schotten tussen de vakken van deze rij (bij "kruis": over de hele maat B, eenmaal)
    let a = 0;
    rij.vakken.forEach((vak, vi) => {
      a += vak;
      if (vi < rij.vakken.length - 1) {
        const midden = a + maten.ts / 2;
        if (maten.methode === "doorlopend" || ri === 0) {
          const b0 = maten.methode === "kruis" ? 0 : b;
          const b1 = maten.methode === "kruis" ? maten.B : b + rij.maat;
          nr += 1;
          uit.push({
            ...blokTussen(`SK${nr}`, "SK", "schot", punt(midden - t / 2, b0, voet), punt(midden + t / 2, b1, voet + hs)),
            segment,
            greep: { soort: "vak", rij: ri, na: vi },
          });
        }
        a += maten.ts;
      }
    });
    b += rij.maat;
    if (ri < maten.rijen.length - 1) {
      const midden = b + maten.ts / 2;
      uit.push({
        ...blokTussen(`SL${ri + 1}`, "SL", "schot", punt(0, midden - t / 2, voet), punt(maten.A, midden + t / 2, voet + hs)),
        segment,
        greep: { soort: "rij", na: ri },
      });
      b += maten.ts;
    }
  });
  return uit;
}
