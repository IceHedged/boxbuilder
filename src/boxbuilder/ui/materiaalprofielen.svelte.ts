// Bouwplan 0.8.4, MP2, MP6, MP7: de materiaalprofielen staan buiten het ontwerp, zoals de eigen grijsbordformaten
// (localStorage; later in de map van de gebruiker). Bij de eerste start: één profiel "Standaard".
import { standaardProfiel, type Materiaalprofiel } from "../kern/materiaalprofiel";
import { taal } from "../../i18n/taal.svelte";

const SLEUTEL = "bound.boxbuilder.materiaalprofielen";

function lees(): { lijst: Materiaalprofiel[]; standaard: string } {
  try {
    const x = JSON.parse(globalThis.localStorage?.getItem(SLEUTEL) ?? "null") as { lijst?: Materiaalprofiel[]; standaard?: string } | null;
    if (x?.lijst?.length) return { lijst: x.lijst, standaard: x.lijst.some((p) => p.naam === x.standaard) ? x.standaard! : x.lijst[0]!.naam };
  } catch {
    // een kapotte opslag: opnieuw beginnen
  }
  const s = standaardProfiel(taal.huidig);
  return { lijst: [s], standaard: s.naam };
}

export const profielen = $state(lees());

function bewaar() {
  globalThis.localStorage?.setItem(SLEUTEL, JSON.stringify(profielen));
}

/** MP7: het profiel voor een nieuw ontwerp. */
export function standaardVoorNieuw(): Materiaalprofiel {
  return profielen.lijst.find((p) => p.naam === profielen.standaard) ?? profielen.lijst[0]!;
}

/** Een naam die nog niet bestaat: "Standaard 2", "Standaard 3" … */
export function uniekeNaam(basis: string): string {
  const kaal = basis.replace(/ \d+$/, "");
  if (!profielen.lijst.some((p) => p.naam === basis)) return basis;
  for (let i = 2; i < 1000; i++) if (!profielen.lijst.some((p) => p.naam === `${kaal} ${i}`)) return `${kaal} ${i}`;
  return `${kaal} ${Date.now()}`;
}

export function voegToe(p: Materiaalprofiel): Materiaalprofiel {
  const nieuw = { ...p, naam: uniekeNaam(p.naam) };
  profielen.lijst.push(nieuw);
  bewaar();
  return nieuw;
}

/** MP5: Profiel bijwerken: de waarden van het ontwerp worden die van het profiel. */
export function werkBij(p: Materiaalprofiel) {
  const i = profielen.lijst.findIndex((x) => x.naam === p.naam);
  if (i >= 0) profielen.lijst[i] = { ...p };
  bewaar();
}

/** MP6: hernoemen; geeft de nieuwe naam (uniek), of null als er niets verandert. */
export function hernoem(oud: string, gewenst: string): string | null {
  const schoon = gewenst.trim();
  if (!schoon || schoon === oud) return null;
  const p = profielen.lijst.find((x) => x.naam === oud);
  if (!p) return null;
  const naam = uniekeNaam(schoon);
  p.naam = naam;
  if (profielen.standaard === oud) profielen.standaard = naam;
  bewaar();
  return naam;
}

export function verwijder(naam: string) {
  if (profielen.lijst.length < 2) return;
  profielen.lijst = profielen.lijst.filter((p) => p.naam !== naam);
  if (profielen.standaard === naam) profielen.standaard = profielen.lijst[0]!.naam;
  bewaar();
}

export function zetStandaard(naam: string) {
  profielen.standaard = naam;
  bewaar();
}
