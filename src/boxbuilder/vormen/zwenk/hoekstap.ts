// H27, 27.35 FA36, HB3, HB5, FA21 (0.9.12): de stap met de stroken linnen onder een vaste bak met een handvat: direct na het lijmen van die bak op
// de rand en vóór de bakken op de armen: dan is de hoek door de opening naast de bak te bereiken. Dit bestand hoort bij de lichte
// laag: geen import van de regels. Zuivere functies, geen DOM. Maten in mm.
import type { HStap, Tekst } from "../../kern/handleiding";
import type { TemplateResultaat } from "../../kern/templates/type";

type Doos = Pick<TemplateResultaat, "modulair">;
type Stap = Omit<HStap, "nummer" | "aanzicht">;

/** FA36: de id en het recept van de stap; een tweede soort bak: met haar onderdeel erachter. */
export const HOEKSTAP = "hoekLinnen";
/** KL1 (bouwplan.ts, VAST_OP_RAND; de test houdt ze gelijk). */
const VAST = "vastOpRand.";

/** H16.2: kiest de gebruiker papier voor de stroken, dan belooft de stap niets over het optillen. */
const LINNEN = { kop: "hkop.hoekLinnen", uitleg: "huitleg.hoekLinnen" };
const PAPIER = { kop: "hkop.hoekPapier", uitleg: "huitleg.hoekPapier" };

const mm = (x: number) => String(Math.round(x * 10) / 10).replace(".", ",");

/** FA36: de stroken van een vlak: één bak, of meer gelijke bakken. */
export const hoekenVan = (r: Doos, vlak: string | undefined) => (r.modulair?.zwenk?.hoeklinnen ?? []).filter((h) => h.vlak === vlak);

/** FA36, KL1: houden stroken linnen deze romp vast aan haar ouder? Stroken van papier, of stroken die de gebruiker niet wil, tellen niet. */
export const heeftHoeklinnen = (r: Doos, romp: string): boolean => (r.modulair?.zwenk?.hoeklinnen ?? []).some((h) => h.romp === romp && h.soort === "linnen");

/** FA36, FA21: haalt de stroken uit de stap van het lijmen en zet ze in een eigen stap erna. Geen stroken: niets verandert. */
export function hoekStappen(r: Doos, uit: Stap[]): void {
  if (!r.modulair?.zwenk?.hoeklinnen) return;
  for (const op of uit.filter((s) => s.samenvoeging?.startsWith(VAST) && hoekenVan(r, s.vlak).length)) {
    const { vlak, scharnieren } = op;
    const hoeken = hoekenVan(r, vlak);
    const { kant, papier, soort } = hoeken[0]!;
    const tekst = soort === "linnen" ? LINNEN : PAPIER;
    const mijn = new Set(scharnieren);
    const stroken = op.zichtbaar.filter((id) => mijn.has(id.split(":")[0]!));
    delete op.vlak;
    op.scharnieren = [];
    op.zichtbaar = op.zichtbaar.filter((id) => !stroken.includes(id));
    op.nieuw = op.nieuw.filter((id) => !stroken.includes(id));
    uit.splice(uit.indexOf(op) + 1, 0, {
      id: `${HOEKSTAP}${uit.some((s) => s.id === HOEKSTAP) ? `.${op.samenvoeging!.slice(VAST.length)}` : ""}`, soort: "greep", vormstap: HOEKSTAP, kop: { sleutel: tekst.kop },
      // (waar geen papier zit, ligt de strook op het kale karton)
      uitleg: { sleutel: tekst.uitleg, waarden: { k: mm(kant) }, sleutels: { wand: `lid.hoekWand${papier.wand ? "" : "Kaal"}`, onder: `lid.hoekOnder${papier.bodem ? "" : "Kaal"}` } },
      bouw: [], codes: [], ...(vlak ? { vlak } : {}), scharnieren, zichtbaar: [...op.zichtbaar, ...stroken], nieuw: stroken,
    });
  }
}

/** FA36: wat de stap nodig heeft: hoe de bouwer naar het beeld kijkt, en (bij linnen) wanneer hij aan het handvat mag tillen. */
export const hoekNodig = (r: Doos, s: Pick<HStap, "vormstap">): { notities: Tekst[] } | undefined =>
  s.vormstap === HOEKSTAP ? { notities: [{ sleutel: `nodig.hoekZicht${(r.modulair?.zwenk?.hoeklinnen ?? []).some((h) => h.eronder) ? "Inhoud" : ""}` }, ...((r.modulair?.zwenk?.hoeklinnen ?? []).some((h) => h.soort === "linnen") ? [{ sleutel: "nodig.hoekLinnen" }] : [])] } : undefined;
