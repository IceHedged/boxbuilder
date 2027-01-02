// KaftCraft, KC:UI7: de kaart van KaftCraft in het hoofdmenu: het boek van StabApp met een kaft die opengaat en om de rug
// slaat (KC:KB2). De draad beweegt niet. De loop van de kaft komt uit de kern van KaftCraft. Maten in mm.
import { hoekenVan, ketenVan, standVan } from "../../kaft/kern/omslag";
import { KAFT, KAFT_BINNEN, PLAT_DIK, STROOK, tekenBoek, tekenPlat } from "./boek";
import { BOEK_BREED, BOEK_DIK, BOEK_HOOG, boekPad } from "./pad";
import { blok, camera, meng, mengCamera, schaalVan, stuk, tint, zacht, type Camera, type Stelsel, type Tekenaar, type V3 } from "./tekenaar";
import { boekRust, TERUG_S } from "./tijdlijn";

const KNEEP = 7;
/** Ruimte voor de draad tussen de kaft en het omgeslagen plat. */
const RUIMTE = 2;
const KNEEP_DIK = 0.35;
const KETEN = ketenVan("notebook", { breedte: BOEK_BREED, S: STROOK, k: KNEEP, c: PLAT_DIK, T: BOEK_DIK - 2 * PLAT_DIK, h: RUIMTE }).keten;

export interface KaftCameras {
  rust: Camera;
  /** van opzij, zodat de kaft om de rug te volgen is */
  toon: Camera;
}
export interface KaftStaat {
  cam: Camera;
  /** 0 = dicht, 1 = helemaal omgeslagen */
  p: number;
}
// de stukken van de tijdlijn, in seconden
const OM_S = 2.9;
const WACHT_S = 0.5;
const TERUG_OM_S = 2.6;
export const kaftDuur = OM_S + WACHT_S + TERUG_OM_S;

export function kaftCams(b: number, h: number): KaftCameras {
  const k = schaalVan(b, h);
  const Y: V3 = [0, 1, 0];
  return {
    rust: camera([-0.52, 0.25, 0.82], Y, 1.4 * k, [BOEK_BREED / 2 - 2, BOEK_HOOG / 2, BOEK_DIK / 2]),
    toon: camera([-0.5, 0.42, 0.76], Y, 1.05 * k, [30, BOEK_HOOG / 2, BOEK_DIK / 2]),
  };
}
/** staat(0) en staat(kaftDuur) zijn de ruststand. */
export function kaftStaat(t: number, C: KaftCameras): KaftStaat {
  if (t <= 0 || t >= kaftDuur) return { cam: C.rust, p: 0 };
  const terug = OM_S + WACHT_S;
  const uit = zacht(stuk(t, 0, 0.9)) - zacht(stuk(t, kaftDuur - 1, kaftDuur));
  return { cam: mengCamera(C.rust, C.toon, uit), p: t < terug ? stuk(t, 0.2, OM_S) : 1 - stuk(t, terug, kaftDuur - 0.2) };
}
/** AN2: van de staat `van` terug naar de ruststand, in TERUG_S. */
export function kaftTerug(van: KaftStaat, C: KaftCameras, s: number): KaftStaat {
  if (s >= TERUG_S) return { cam: C.rust, p: 0 };
  if (s <= 0) return van;
  const k = zacht(s / TERUG_S);
  return { cam: mengCamera(van.cam, C.rust, k), p: meng(van.p, 0, k) };
}

export function tekenKaft(R: Tekenaar, st: KaftStaat): void {
  const C = { rust: st.cam, naai: st.cam, toon: st.cam };
  // het boek zelf, met de draad in rust; `open` laat de regels op het eerste blad zien
  tekenBoek(R, { ...boekRust(C), open: st.p > 0.02 ? 2 : 0 }, boekPad(), false);
  const op = standVan(KETEN, hoekenVan("notebook", st.p), { c: PLAT_DIK, h: RUIMTE }, 1, BOEK_DIK);
  const kleur = tint(R.palet, KAFT);
  const binnen = tint(R.palet, KAFT_BINNEN);
  const assen = (s: number, diep: number): Stelsel => {
    const q = op(s);
    return { o: [q.x - q.nx * diep, 0, q.z - q.nz * diep], ex: [q.tx, 0, q.tz], ey: [0, 1, 0], ez: [q.nx, 0, q.nz] };
  };
  for (const d of KETEN) {
    if (d.naam === "strook") continue; // die zit al vast op het boek
    if (d.naam === "plat") tekenPlat(R, assen(d.a + 1e-3, PLAT_DIK), d.b - d.a);
    else if (!d.kneep) blok(R, assen(d.a + 1e-3, PLAT_DIK), 0, d.b - d.a, 0, BOEK_HOOG, 0, PLAT_DIK, { alle: kleur, nz: binnen });
    else {
      // een kneep is alleen het linnen: dunne stukjes langs de bocht
      const n = 8;
      for (let i = 0; i < n; i++) {
        const a = op(d.a + ((d.b - d.a) * i) / n);
        const b = op(d.a + ((d.b - d.a) * (i + 1)) / n);
        for (const [diep, k] of [[0, kleur], [KNEEP_DIK, binnen]] as const)
          R.quad([a.x - a.nx * diep, 0, a.z - a.nz * diep], [b.x - b.nx * diep, 0, b.z - b.nz * diep], [b.x - b.nx * diep, BOEK_HOOG, b.z - b.nz * diep], [a.x - a.nx * diep, BOEK_HOOG, a.z - a.nz * diep], k);
      }
    }
  }
}
