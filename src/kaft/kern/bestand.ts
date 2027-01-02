// KaftCraft, KC:BS1–KC:BS7: het bestand van een boekontwerp (.kaftcraft) en de doos als .boxbuilder-bestand. Geen DOM.
import { z } from "zod";
import { onbekendeVelden, reliefvormSchema, schrijfOntwerp } from "../../boxbuilder/kern/bestand";
import { expand, leesPatroon, sizesOf } from "../../stab/kern/patroon";
import { write } from "../../stab/kern/reeks";
import type { Kaftdoos } from "./doos";
import { DOOSMODELLEN, GRENZEN, stofVan, STOFDELEN, type Kaftontwerp, type Materialen } from "./ontwerp";
import { doosrelief, type Plaatvlak } from "./reliefvlakken";

export const KAFTVERSIE = 1;
export const KAFTEXTENSIE = "kaftcraft";

const getal = z.number().finite();
const tussen = ([a, b]: readonly [number, number]) => getal.min(a).max(b);
const kant = <T extends z.ZodType>(s: T) => z.object({ voor: s, achter: s });
const scharnier = z.object({ soort: z.enum(["geen", "enkel", "notebook"]), k: tussen(GRENZEN.k), strip: tussen(GRENZEN.strip) });
const stof = z.object({ id: z.string().nullable(), draai: z.union([z.literal(0), z.literal(90), z.literal(180), z.literal(270)]), dx: tussen(GRENZEN.verschuif), dy: tussen(GRENZEN.verschuif) });
const laag = z.object({ id: z.string(), draai: z.union([z.literal(0), z.literal(90), z.literal(180), z.literal(270)]) });
const vorm = reliefvormSchema.extend({ id: getal, vlak: z.string(), vast: z.boolean().optional(), diep: getal.optional() });

/** KC:BS3. Het patroon leest de kern van StabApp zelf (`leesPatroon`). */
const schema = z.object({
  versie: z.literal(KAFTVERSIE),
  patroon: z.record(z.string(), z.unknown()),
  maat: getal.positive(),
  W: tussen(GRENZEN.W),
  T: tussen(GRENZEN.T),
  c: tussen(GRENZEN.c),
  o: tussen(GRENZEN.o),
  d: tussen(GRENZEN.d),
  verborgen: z.boolean(),
  sch: kant(scharnier),
  strook: z.boolean(),
  strookb: kant(tussen(GRENZEN.strookb)),
  kado: z.boolean(),
  kL: tussen(GRENZEN.kL),
  kD: tussen(GRENZEN.kD),
  hoek: z.boolean(),
  hoekm: tussen(GRENZEN.hoekm),
  achterZelfde: z.boolean(),
  garen: z.string(),
  blok: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  mat: z.object({ voor: stof, achter: stof, strook: stof, hoek: stof, kado: stof, schut: stof }),
  doos: z.object({ soort: z.enum(DOOSMODELLEN), t: tussen(GRENZEN.doosT), dunne: z.boolean(), lagen: z.record(z.string(), laag.nullable()) }),
  relief: z.array(vorm),
  reliefLaag: tussen(GRENZEN.reliefLaag),
  ex: z.object({
    omslag: tussen(GRENZEN.omslag), formaat: z.enum(["standaard", "A4"]), mat: z.enum(["auto", "klein", "groot"]), rand: tussen(GRENZEN.rand), richting: z.enum(["motief", "langs", "vrij"]),
    langs: z.boolean(), karton: z.boolean(), relief: z.enum(["cricut", "hand"]), schut: z.boolean(),
  }),
});

/** KC:BS7: waarom een bestand niet te lezen is. `pad` is de plaats in het bestand. */
export type Kaftfout = { code: "geenJson" | "geenKaft" | "nieuwereVersie" | "patroon" | "maat" | "waarde"; pad?: string };
export type Kaftleesresultaat = { ok: true; ontwerp: Kaftontwerp; onbekend: string[] } | { ok: false; fout: Kaftfout };

export function schrijfKaft(S: Kaftontwerp): string {
  return `${JSON.stringify({ versie: KAFTVERSIE, ...S }, null, 1)}\n`;
}

export function leesKaft(tekst: string): Kaftleesresultaat {
  const weiger = (fout: Kaftfout): Kaftleesresultaat => ({ ok: false, fout });
  let data: unknown;
  try {
    data = JSON.parse(tekst);
  } catch {
    return weiger({ code: "geenJson" });
  }
  if (typeof data !== "object" || data === null || !("versie" in data) || !("patroon" in data)) return weiger({ code: "geenKaft" });
  if (typeof data.versie === "number" && data.versie > KAFTVERSIE) return weiger({ code: "nieuwereVersie" });
  const r = schema.safeParse(data);
  if (!r.success) return weiger({ code: "waarde", pad: r.error.issues[0]!.path.map(String).join(".") });
  // KC:BS2: het patroon zelf, met de controle van StabApp, en met een reeks die te naaien is
  const p = leesPatroon(JSON.stringify(data.patroon));
  if (!p.ok) return weiger({ code: "patroon" });
  if (!sizesOf(p.patroon).includes(r.data.maat)) return weiger({ code: "maat" });
  try {
    write(expand(p.patroon, r.data.maat));
  } catch {
    return weiger({ code: "patroon" });
  }
  const { versie: _, ...rest } = r.data;
  // KC:BS1: een onbekend veld geeft een waarschuwing, geen weigering (zoals G21); het patroon bewaart al zijn velden
  return { ok: true, ontwerp: { ...rest, patroon: p.patroon }, onbekend: onbekendeVelden({ ...data, patroon: null }, { ...r.data, patroon: null }) };
}

/** KC:GA2: wat een nieuw ontwerp van het vorige overneemt. */
export const materialenVan = (S: Kaftontwerp): Materialen => ({ mat: Object.fromEntries(STOFDELEN.map((k) => [k, stofVan(S, k).id])), garen: S.garen });

/** KC:KB19, KC:RL12: de doos als gewoon .boxbuilder-bestand, met het reliëf in het veld `relief`. */
export function schrijfDoos(S: Kaftontwerp, D: Pick<Kaftdoos, "ontwerp">, platen: readonly Plaatvlak[]): string {
  const relief = doosrelief(S, platen);
  return schrijfOntwerp(relief.length ? { ...D.ontwerp, relief } : D.ontwerp);
}
