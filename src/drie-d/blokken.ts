// Plaatst de kartondelen als blokken in 3D, uit de berekende maten (H1, H4).
// Zuivere functie zonder Three.js, zodat de opbouw te testen is.
// Assen: x = lengte, y = omhoog, z = breedte. Oorsprong: midden onder de bak. Alle maten in mm.
import type { DeelCode, Maten } from "../kern/maten";

export type Vec3 = [number, number, number];
export type Groep = "bak" | "binnenbodem" | "kraag" | "deksel";

export interface Blok3D {
  /** Bijv. "B1", "B2", "binnenbodem". */
  id: string;
  code: DeelCode | "binnenbodem";
  groep: Groep;
  materiaal: "karton" | "papier";
  min: Vec3;
  max: Vec3;
}

function blok(
  id: string,
  code: Blok3D["code"],
  groep: Groep,
  midden: Vec3,
  maat: Vec3,
  materiaal: Blok3D["materiaal"] = "karton",
): Blok3D {
  const half = maat.map((m) => m / 2) as Vec3;
  return {
    id,
    code,
    groep,
    materiaal,
    min: [midden[0] - half[0], midden[1] - half[1], midden[2] - half[2]],
    max: [midden[0] + half[0], midden[1] + half[1], midden[2] + half[2]],
  };
}

export function bouwBlokken(m: Maten): Blok3D[] {
  const { t, binnenbodem } = m.instellingen;
  const { A, B, C, D, E, F, G, H } = m.delen;
  const blokken: Blok3D[] = [];

  // H1: bodem A; wanden staan óm de bodem, lange wanden B over de kopse kanten van C.
  blokken.push(blok("A", "A", "bak", [0, t / 2, 0], [A.lengte, t, A.breedte]));
  for (const [i, kant] of [-1, 1].entries()) {
    blokken.push(
      blok(`B${i + 1}`, "B", "bak", [0, B.breedte / 2, kant * (A.breedte / 2 + t / 2)], [
        B.lengte,
        B.breedte,
        t,
      ]),
    );
    blokken.push(
      blok(`C${i + 1}`, "C", "bak", [kant * (A.lengte / 2 + t / 2), C.breedte / 2, 0], [
        t,
        C.breedte,
        C.lengte,
      ]),
    );
  }

  // H4: binnenbodem op de bodem; karton = plaat (dikte db), papier = alleen papier (dikte p).
  const bbMaat = m.binnenbodem.plaat ?? m.binnenbodem.papier;
  blokken.push(
    blok(
      "binnenbodem",
      "binnenbodem",
      "binnenbodem",
      [0, t + m.db / 2, 0],
      [bbMaat.lengte, m.db, bbMaat.breedte],
      binnenbodem === "karton" ? "karton" : "papier",
    ),
  );

  // H4: kraag staat op de binnenbodem, binnen tegen de beklede wand (Lb, Wb); dikte k.
  const kraagVoet = t + m.db;
  for (const [i, kant] of [-1, 1].entries()) {
    // D tegen de lange wand
    blokken.push(
      blok(`D${i + 1}`, "D", "kraag", [0, kraagVoet + D.breedte / 2, kant * (m.Wb / 2 - m.k / 2)], [
        D.lengte,
        D.breedte,
        m.k,
      ]),
    );
    // E past tussen beide D, aan de uiteinden van D
    blokken.push(
      blok(
        `E${i + 1}`,
        "E",
        "kraag",
        [kant * (D.lengte / 2 - m.k / 2), kraagVoet + E.breedte / 2, 0],
        [m.k, E.breedte, E.lengte],
      ),
    );
  }

  // H4: deksel als onderbak, ondersteboven; rust op de buitenwand (bovenkant bak = Hi + t).
  const dekselVoet = m.buitenmaatBak.hoogte;
  const hd = m.hd;
  blokken.push(
    blok("F", "F", "deksel", [0, dekselVoet + hd - t / 2, 0], [F.lengte, t, F.breedte]),
  );
  for (const [i, kant] of [-1, 1].entries()) {
    blokken.push(
      blok(`G${i + 1}`, "G", "deksel", [0, dekselVoet + hd / 2, kant * (F.breedte / 2 + t / 2)], [
        G.lengte,
        hd,
        t,
      ]),
    );
    blokken.push(
      blok(`H${i + 1}`, "H", "deksel", [kant * (F.lengte / 2 + t / 2), dekselVoet + hd / 2, 0], [
        t,
        hd,
        H.lengte,
      ]),
    );
  }

  return blokken;
}

/** Omhullende doos van een groep blokken. */
export function omhulling(blokken: Blok3D[]): { min: Vec3; max: Vec3 } {
  const min: Vec3 = [Infinity, Infinity, Infinity];
  const max: Vec3 = [-Infinity, -Infinity, -Infinity];
  for (const b of blokken) {
    for (let i = 0; i < 3; i++) {
      min[i] = Math.min(min[i]!, b.min[i]!);
      max[i] = Math.max(max[i]!, b.max[i]!);
    }
  }
  return { min, max };
}
