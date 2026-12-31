// H25.15, stap 4 en 5: hoe een stuk op de mat ligt (CM2–CM4, CM6, CR8) en hoe een matstuk uit een vel komt (CM9).
import { BLOKHOEK, MAT, TOL, type Maat, type Matkeuze, type Matsoort, type Matstuk, type Stuk } from "./soorten";

/** Eén manier om een stuk op de mat te leggen: het stuk zelf, of het grootste matstuk dat eruit kan. */
export interface Kader extends Maat {
  bron: "vel" | "matstuk" | "rol";
  /** De x-as van de mat loopt langs de hoogte-as van het vel. */
  gedraaid: boolean;
  /** CR8: de looprichting als as op de mat. */
  looprichting?: "x" | "y";
  /** CM6: "alleen klein" maakt van een lang vel stukken van 304,8. */
  ingekort: boolean;
}

/** CM3, CM6: de mat bij de lengte van een stuk. */
export function matVoor(lengte: number, keuze: Matkeuze): Matsoort {
  if (keuze !== "auto") return keuze;
  return lengte <= MAT.klein.raster.h + TOL ? "klein" : "groot";
}

/** CR8: de looprichting van het vel als as op de mat; zij draait mee met het stuk. */
export function asOpMat(l: Stuk["looprichting"], gedraaid: boolean): "x" | "y" | undefined {
  if (!l) return undefined;
  return (l === "breedte") !== gedraaid ? "x" : "y";
}

/** CM2, CM3, CM6: de standen van een stuk op de mat. Leeg als het stuk geen maat heeft. */
export function kaders(s: Stuk, keuze: Matkeuze): Kader[] {
  if (!(s.breedte > TOL && s.hoogte > TOL)) return [];
  const breed = MAT.groot.raster.b;
  const lang = MAT[keuze === "klein" ? "klein" : "groot"].raster.h;
  const kort = Math.min(s.breedte, s.hoogte);
  const langst = Math.max(s.breedte, s.hoogte);
  // CM2: het stuk past zo op de mat, met de lange zijde langs y
  if (!s.rol && kort <= breed + TOL && langst <= lang + TOL) {
    const gedraaid = s.breedte > s.hoogte;
    return [{ bron: "vel", breedte: kort, hoogte: langst, gedraaid, looprichting: asOpMat(s.looprichting, gedraaid), ingekort: false }];
  }
  // CM2, CM9: anders komt er een matstuk uit; CM6: bij "alleen klein" ten hoogste 304,8 lang
  const ingekort = keuze === "klein" && !s.rol && kort <= breed + TOL && langst <= MAT.groot.raster.h + TOL;
  const stand = (gedraaid: boolean): Kader => ({
    bron: s.rol ? "rol" : "matstuk",
    breedte: Math.min(breed, gedraaid ? s.hoogte : s.breedte),
    hoogte: Math.min(lang, gedraaid ? s.breedte : s.hoogte),
    gedraaid,
    looprichting: asOpMat(s.looprichting, gedraaid),
    ingekort,
  });
  const a = stand(false);
  const b = stand(true);
  // zonder looprichting is een stand die nergens groter is overbodig
  if (!s.looprichting && b.breedte <= a.breedte + TOL && b.hoogte <= a.hoogte + TOL) return [a];
  if (!s.looprichting && a.breedte <= b.breedte + TOL && a.hoogte <= b.hoogte + TOL) return [b];
  return [a, b];
}

/** CM4: het bruikbare vlak voor de delen: het stuk min rand aan elke zijde, en niet groter dan het snijvlak (CR3, CR5). */
export function bruikbaar(stuk: Maat, rand: number, mat: Matsoort): Maat {
  const d = rand - BLOKHOEK;
  return {
    breedte: Math.min(stuk.breedte - 2 * rand, MAT[mat].snijvlak.b - d),
    hoogte: Math.min(stuk.hoogte - 2 * rand, MAT[mat].snijvlak.h - d),
  };
}

/** CM4: het bruikbare vlak van een kader, met de mat van CM3 en CM6. */
export const vlak = (k: Kader, rand: number, keuze: Matkeuze): Maat => bruikbaar(k, rand, matVoor(k.hoogte, keuze));

/** CR1, CR3: de grootste rand waarmee een rechthoek van b × h in het kader past (kan kleiner dan 6,35 of negatief zijn). */
export function randVoor(b: number, h: number, k: Kader, keuze: Matkeuze): number {
  const snij = MAT[matVoor(k.hoogte, keuze)].snijvlak;
  return Math.min((k.breedte - b) / 2, (k.hoogte - h) / 2, snij.b + BLOKHOEK - b, snij.h + BLOKHOEK - h);
}

const opp = (m: Maat): number => m.breedte * m.hoogte;

/**
 * CM9: het matstuk `m` (in de assen van de mat) uit een hoek van het vel, met twee rechte sneden. Kiest uit de standen
 * die mogen de verdeling met het grootste reststuk (bij gelijk: het grootste tweede). `anders`: juist de andere keus.
 * null als het matstuk in geen stand in het vel past.
 */
export function snijUit(vel: Maat, m: Maat, standen: readonly boolean[], anders = false): Pick<Matstuk, "resten" | "eerst" | "gedraaid"> | null {
  let beste: Pick<Matstuk, "resten" | "eerst" | "gedraaid"> | null = null;
  for (const gedraaid of standen) {
    const b = gedraaid ? m.hoogte : m.breedte;
    const h = gedraaid ? m.breedte : m.hoogte;
    if (b > vel.breedte + TOL || h > vel.hoogte + TOL) continue;
    const rb = Math.max(0, vel.breedte - b);
    const rh = Math.max(0, vel.hoogte - h);
    const keuzes: [Matstuk["eerst"], Maat[]][] = [
      ["langs", [{ breedte: rb, hoogte: vel.hoogte }, { breedte: b, hoogte: rh }]],
      ["dwars", [{ breedte: vel.breedte, hoogte: rh }, { breedte: rb, hoogte: h }]],
    ];
    for (const [eerst, twee] of keuzes) {
      const resten = twee.filter((r) => r.breedte > TOL && r.hoogte > TOL).sort((p, q) => opp(q) - opp(p));
      const kand = { resten, eerst, gedraaid };
      if (!beste || (anders ? -1 : 1) * vergelijk(kand.resten, beste.resten) > TOL) beste = kand;
    }
  }
  return beste;
}

/** Positief als de resten `a` beter zijn dan `b`: eerst het grootste reststuk, dan het tweede. */
function vergelijk(a: readonly Maat[], b: readonly Maat[]): number {
  for (let i = 0; i < 2; i++) {
    const v = (a[i] ? opp(a[i]!) : 0) - (b[i] ? opp(b[i]!) : 0);
    if (Math.abs(v) > TOL) return v;
  }
  return 0;
}
