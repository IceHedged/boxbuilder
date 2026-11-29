// Plan 0.7.2, WV2, WV8: de patronen uit de Bibliotheek voor de vakken van een gemengd vel.
// Alleen patronen waarvoor het register een wikkelformaat geeft komen in de lijst.
import { zoekFormaten } from "../../gedeeld/wikkel/register";
import type { Bibliotheek } from "../bibliotheek/bibliotheek";
import { expand, leesPatroon, sizesOf, type Instance } from "../kern/patroon";
import { boekVan } from "./boek";

export interface PatroonKeuze {
  naam: string;
  titel: string;
}

/** WV2: de patronen met een rugmaat waarvoor een wikkelformaat bestaat. */
export async function wikkelPatronen(b: Bibliotheek, maat: number): Promise<PatroonKeuze[]> {
  const uit: PatroonKeuze[] = [];
  for (const it of await b.items("", "title")) {
    try {
      const r = leesPatroon(await b.fs.lees(it.path));
      if (!r.ok) continue;
      if (sizesOf(r.patroon).includes(maat) && zoekFormaten(boekVan(it.title, maat)).length > 0) uit.push({ naam: it.name, titel: it.title });
    } catch {
      /* een patroon dat niet te lezen is komt niet in de lijst */
    }
  }
  return uit;
}

/** WV8: de uitgebreide instance voor één maat, of null als het patroon niet meer bestaat of niet leesbaar is. */
export async function laadVakPatroon(b: Bibliotheek, naam: string, maat: number): Promise<Instance | null> {
  try {
    if (!(await b.fs.bestaat(b.bestand(naam)))) return null;
    const r = leesPatroon(await b.fs.lees(b.bestand(naam)));
    if (!r.ok || !sizesOf(r.patroon).includes(maat)) return null;
    return expand(r.patroon, maat);
  } catch {
    return null;
  }
}

/** Laadt alle patronen die de vakken noemen (voor `zoek`, dat synchroon werkt). */
export async function laadVakPatronen(b: Bibliotheek, namen: (string | null)[], maat: number): Promise<Map<string, Instance | null>> {
  const kaart = new Map<string, Instance | null>();
  for (const n of new Set(namen.filter((x): x is string => !!x))) kaart.set(n, await laadVakPatroon(b, n, maat));
  return kaart;
}
