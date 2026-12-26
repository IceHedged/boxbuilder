// Plaatst de kartondelen van de kraagdoos als blokken in 3D, uit de berekende maten (H1, H4).
// Zuivere functie zonder Three.js, zodat de opbouw te testen is.
// Assen: x = lengte, y = omhoog, z = breedte. Oorsprong: midden onder de bak. Alle maten in mm.
import { BINNENBODEM_CODE, type Maten } from "./kraagdoos";
import { blok, type Blok3D } from "../ruimte";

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
      // O-097-2 (0.9.7; V690), H14: de kartonnen plaat heeft de code van haar regel in de stuklijst (INV3)
      binnenbodem === "karton" ? BINNENBODEM_CODE : "binnenbodem",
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
