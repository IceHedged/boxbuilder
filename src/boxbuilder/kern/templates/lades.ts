// H12.8 (plan 0.5, hoofdstuk 7): lades bewerken in elke template met lades (O3b, O4, O5, D2, D6).
// Elke lade is een segment "lade1" … "ladeN" met een eigen vakindeling (H12); de schotten schuiven mee met de lade.
import type { Vakindeling } from "../ontwerp";
import type { Ontwerp } from "../ontwerp";
import { schotDikte } from "../bouwstenen/schotten";
import { schotVlak, type Bekledingsvlak } from "../bekleding/vlakken";
import type { Blok3D } from "../ruimte";
import { bouwSegment, dikten, metCode, schotBlokken, voegSamen } from "./gemeen";
import type { TemplateResultaat } from "./type";

/** LD1: standaard 1 vak (H12.4, O5: "elke lade, 1 vak"). */
export const EEN_VAK: Vakindeling = { richting: "lengte", methode: "doorlopend", rijen: [{ aandeel: 1, vakken: [{ aandeel: 1 }] }] };

/** LD1: de lades van een resultaat (zonder het deksel van de bakkentoren), met hun segment-id. */
export function ladeSegmentIds(r: TemplateResultaat): { segment: string; lade: string }[] {
  // LC5 (bouwplan 0.8.6): een lade in een cel van de modulaire doos is al een segment met het pad van haar cel
  if (r.template === "modulair") return [];
  return (r.lades ?? []).filter((l) => l.id !== "deksel" && l.blokken.some((b) => b.startsWith("LB"))).map((l, i) => ({ segment: `lade${i + 1}`, lade: l.id }));
}

/**
 * LD1–LD4: elke lade wordt een segment. Netto = lade binnen (karton, de bodem LB) − 2p; schothoogte = lade
 * binnenhoogte − p − 1 (H11.2). Schotten in de stuklijst, in 3D (met de lade mee) en in het vlak "schotten".
 */
export function metLadeSegmenten(o: Ontwerp, r: TemplateResultaat): TemplateResultaat {
  const ids = ladeSegmentIds(r);
  if (ids.length === 0) return r;
  const { t, p } = dikten(o);
  const ts = schotDikte(t, p);
  const blokken = [...r.blokken];
  const lades = (r.lades ?? []).map((l) => ({ ...l, blokken: [...l.blokken] }));
  const segmenten = { ...r.segmenten };
  const meldingen = [...r.meldingen];
  const karton = [...r.karton];
  const papier: NonNullable<Bekledingsvlak["extra"]>["schotten"] = [];
  const schotIds: string[] = [];
  let lang: Parameters<typeof schotVlak>[0]["lang"] = [];
  let kort: Parameters<typeof schotVlak>[0]["kort"] = [];
  let hsEerste: number | undefined;

  for (const { segment, lade } of ids) {
    const l = lades.find((x) => x.id === lade)!;
    const eigen = blokken.filter((b) => l.blokken.includes(b.id));
    const bodem = eigen.find((b) => b.code === "LB");
    if (!bodem) continue;
    // de lade schuift langs `richting`; de lengte van het segment ligt dwars daarop
    const langsX = l.richting[0] !== 0;
    const breedteAs = langsX ? 2 : 0;
    const diepteAs = langsX ? 0 : 2;
    const netto = { lengte: bodem.max[breedteAs]! - bodem.min[breedteAs]! - 2 * p, breedte: bodem.max[diepteAs]! - bodem.min[diepteAs]! - 2 * p };
    const hoogte = Math.max(...eigen.map((b) => b.max[1]!)) - bodem.min[1]!;
    // LD4: lade binnenhoogte = hoogte − t (bodem)
    const voet = bodem.max[1]! + p;
    const { segment: seg, schotten, meldingen: m } = bouwSegment(o, segment, EEN_VAK, netto, hoogte - t, voet);
    segmenten[segment] = seg;
    meldingen.push(...m.map((x) => ({ ...x, waarden: { ...(x.waarden ?? {}), segment } })));
    // LD2: klik op een lade (3D) kiest zijn segment
    for (const b of eigen) {
      const i = blokken.indexOf(b);
      blokken[i] = { ...b, segment };
    }
    if (schotten.lang.length + schotten.kort.length === 0) continue;
    lang = [...lang, ...schotten.lang];
    kort = [...kort, ...schotten.kort];
    papier.push(...schotten.papier);
    hsEerste ??= seg.hs;
    // 3D: schotten in het assenstelsel van de bodem; met een lade die langs x schuift: x en z omwisselen
    const mx = (bodem.min[0]! + bodem.max[0]!) / 2;
    const mz = (bodem.min[2]! + bodem.max[2]!) / 2;
    for (const s of schotBlokken(seg, t, segment, 0)) {
      const [min, max] = langsX ? [[s.min[2], s.min[1], s.min[0]], [s.max[2], s.max[1], s.max[0]]] : [s.min, s.max];
      const b: Blok3D = { ...s, id: `${segment}.${s.id}`, min: [min[0]! + mx, min[1]!, min[2]! + mz], max: [max[0]! + mx, max[1]!, max[2]! + mz] };
      blokken.push(b);
      l.blokken.push(b.id);
      schotIds.push(b.id);
    }
  }

  // H11.2, H15.2: schotpapier: de schotten van de lades bij het vlak "schotten"
  let bekleding = r.bekleding;
  if (schotIds.length > 0) {
    const bestaand = bekleding.find((v) => v.id === "schotten");
    if (bestaand) {
      bekleding = bekleding.map((v) =>
        v.id === "schotten"
          ? { ...v, blokken: [...v.blokken, ...schotIds.map((id) => ({ id, zijde: "buiten" as const, alleen: ["links", "rechts", "boven", "voor", "achter"] as ("links" | "rechts" | "boven" | "voor" | "achter")[] }))], extra: { ...v.extra, schotten: [...(v.extra?.schotten ?? []), ...papier] } }
          : v,
      );
    } else {
      bekleding = [...bekleding, ...schotVlak({ lang, kort, papier, hs: hsEerste ?? 0 } as Parameters<typeof schotVlak>[0], blokken, ts)];
    }
  }

  return {
    ...r,
    karton: voegSamen([...karton, ...lang.map((x) => (x.code ? x : metCode("SL", x))), ...kort.map((x) => (x.code ? x : metCode("SK", x)))]),
    blokken,
    lades,
    segmenten,
    meldingen,
    bekleding,
  };
}

/** LD3: knop "Kopieer naar alle lades": dezelfde vakindeling in elke lade. */
export function kopieerNaarAlleLades(o: Ontwerp, r: TemplateResultaat, bron: string): Ontwerp {
  const v = o.segmenten?.[bron]?.vakindeling ?? r.segmenten[bron]?.vakindeling;
  if (!v) return o;
  const segmenten = { ...(o.segmenten ?? {}) };
  for (const { segment } of ladeSegmentIds(r)) segmenten[segment] = { ...(segmenten[segment] ?? {}), vakindeling: structuredClone(v) };
  return { ...o, segmenten };
}
