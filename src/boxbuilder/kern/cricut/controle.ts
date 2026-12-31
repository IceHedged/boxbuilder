// H25.15, stap 8: de controle van het geschreven snijbestand. Leest de tekst terug en toetst CR1, CR2, CR3, CR6 en CR7
// op de geometrie. Bij een fout exporteert de aanroeper het bestand niet. Geen DOM, geen bijwerkingen.
import { omhullende } from "./meetkunde";
import { lees } from "./schrijven";
import { anker, overlap } from "./snijlijnen";
import { BLOKHOEK, MAT, type MatIndeling, type Punt } from "./soorten";

export interface Controle {
  goed: boolean;
  fouten: { regel: "CR1" | "CR2" | "CR3" | "CR6" | "CR7"; tekst: string }[];
}

/** De tolerantie van de toets, in mm. Teruggelezen waarden zijn op 0,0002 mm nauwkeurig (drie decimalen in punten). */
const SPELING = 0.01;
/** CR2: twee lijnstukken liggen op dezelfde rechte als zij minder dan dit van elkaars rechte liggen. */
const RECHTE = 0.002;

const mm = (n: number): string => n.toFixed(2);

/** Stap 8: is dit snijbestand goed voor deze mat? */
export function controleer(svg: string, m: Pick<MatIndeling, "mat" | "stuk" | "rand" | "blok">): Controle {
  const fouten: Controle["fouten"] = [];
  const g = lees(svg);

  // CR7: alleen svg, title, g en path; alleen M, L en Z
  if (g.vreemd.length) fouten.push({ regel: "CR7", tekst: `vreemd in het bestand: ${[...new Set(g.vreemd)].join(", ")}` });

  // CR6: de omhullende van alle paden begint op (0, 0) en is zo groot als het blok; de viewBox en de maat in mm ook
  const alle = [...g.groepen.snijden, ...g.groepen.rillen, ...g.groepen.schrijven];
  const vak = omhullende(alle.flatMap((p) => p.punten));
  const bijna = (a: number, b: number) => Math.abs(a - b) <= SPELING;
  if (!alle.length) fouten.push({ regel: "CR6", tekst: "het bestand heeft geen paden" });
  else {
    if (!bijna(vak.x0, 0) || !bijna(vak.y0, 0)) fouten.push({ regel: "CR6", tekst: `de paden beginnen op (${mm(vak.x0)}, ${mm(vak.y0)}), niet op (0, 0)` });
    if (!bijna(vak.x1 - vak.x0, m.blok.b) || !bijna(vak.y1 - vak.y0, m.blok.h))
      fouten.push({ regel: "CR6", tekst: `de paden meten ${mm(vak.x1 - vak.x0)} × ${mm(vak.y1 - vak.y0)}, het blok ${mm(m.blok.b)} × ${mm(m.blok.h)}` });
  }
  if (!bijna(g.breedte, m.blok.b) || !bijna(g.hoogte, m.blok.h))
    fouten.push({ regel: "CR6", tekst: `de viewBox meet ${mm(g.breedte)} × ${mm(g.hoogte)}, het blok ${mm(m.blok.b)} × ${mm(m.blok.h)}` });
  // CR6: de viewBox begint op (0, 0)
  const begin = /viewBox\s*=\s*"([^"]*)"/.exec(svg)?.[1]?.trim().split(/[\s,]+/).map(Number) ?? [];
  if (begin[0] !== 0 || begin[1] !== 0) fouten.push({ regel: "CR6", tekst: "de viewBox begint niet op (0, 0)" });
  const maat = (naam: string) => Number(new RegExp(`<svg\\b[^>]*\\s${naam}\\s*=\\s*"([-\\d.eE+]+)mm"`).exec(svg)?.[1] ?? NaN);
  if (!bijna(maat("width"), m.blok.b) || !bijna(maat("height"), m.blok.h))
    fouten.push({ regel: "CR6", tekst: `width en height zijn niet ${mm(m.blok.b)} mm × ${mm(m.blok.h)} mm` });

  // CR3: het blok is niet groter dan het snijvlak van de mat
  const vlak = MAT[m.mat].snijvlak;
  const b = Math.max(m.blok.b, alle.length ? vak.x1 : 0);
  const h = Math.max(m.blok.h, alle.length ? vak.y1 : 0);
  if (b > vlak.b + SPELING || h > vlak.h + SPELING) fouten.push({ regel: "CR3", tekst: `het blok van ${mm(b)} × ${mm(h)} is groter dan het snijvlak van ${vlak.b} × ${vlak.h}` });

  // CR1: elke snijlijn ligt ten minste `rand` binnen het stuk. CR4: het stuk begint 6,35 mm vóór het blok.
  const eerste = g.groepen.snijden[0];
  // CR5: de ankersnede ligt in het afval en telt niet mee
  const isAnker = (p: typeof eerste): boolean => {
    if (!p || p.gesloten || p.punten.length !== 2) return false;
    const [van, naar] = [p.punten[0]!, p.punten[1]!];
    const a = anker(m.rand);
    return a !== null && bijna(van.x, 0) && bijna(van.y, 0) && bijna(naar.x, a) && bijna(naar.y, a);
  };
  const x0 = m.rand - BLOKHOEK - SPELING;
  const x1 = m.stuk.breedte - BLOKHOEK - m.rand + SPELING;
  const y1 = m.stuk.hoogte - BLOKHOEK - m.rand + SPELING;
  const buiten = g.groepen.snijden
    .slice(isAnker(eerste) ? 1 : 0)
    .flatMap((p) => p.punten)
    .filter((p) => p.x < x0 || p.y < x0 || p.x > x1 || p.y > y1);
  if (buiten.length) {
    const p = buiten[0]!;
    fouten.push({ regel: "CR1", tekst: `${buiten.length} punt(en) van een snijlijn binnen ${mm(m.rand)} mm van de velrand, het eerste op (${mm(p.x)}, ${mm(p.y)})` });
  }

  // CR2: geen lijnstuk twee keer, ook niet voor een deel
  const stukken: [Punt, Punt][] = [];
  for (const p of g.groepen.snijden) {
    const n = p.gesloten ? p.punten.length : p.punten.length - 1;
    for (let i = 0; i < n; i++) stukken.push([p.punten[i]!, p.punten[(i + 1) % p.punten.length]!]);
  }
  let dubbel = 0;
  let waar: Punt | null = null;
  for (let i = 0; i < stukken.length; i++) {
    const [a, c] = stukken[i]!;
    for (let j = i + 1; j < stukken.length; j++) {
      const [d, e] = stukken[j]!;
      if (Math.min(d.x, e.x) > Math.max(a.x, c.x) || Math.min(a.x, c.x) > Math.max(d.x, e.x)) continue;
      if (Math.min(d.y, e.y) > Math.max(a.y, c.y) || Math.min(a.y, c.y) > Math.max(d.y, e.y)) continue;
      const o = overlap(a, c, d, e, RECHTE);
      if (o !== null && o > SPELING) {
        dubbel++;
        waar ??= a;
      }
    }
  }
  if (dubbel && waar) fouten.push({ regel: "CR2", tekst: `${dubbel} keer een lijnstuk dubbel, het eerste bij (${mm(waar.x)}, ${mm(waar.y)})` });

  return { goed: fouten.length === 0, fouten };
}
