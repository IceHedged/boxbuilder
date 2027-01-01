// H27, 27.35 FA36, KL1, MO3 (0.9.12): de stroken linnen onder een bak met een handvat. Zo'n bak is alleen met haar lange wanden op de rand van
// haar ouder gelijmd. Twee stroken in de hoek tussen de binnenkant van de lange wand van de ouder en de onderkant van de bak dragen
// mee als de gebruiker de doos aan het handvat optilt. Dit bestand heeft de maten, de plaats en de vraag of de hoek vrij is; de stap
// staat in hoekstap.ts, de beelden in handleiding-hoek.ts. Zuivere functies, geen DOM. Alle maten in mm.
import { vlak, type Bekledingsvlak } from "../../kern/bekleding/vlakken";
import { eigenLaag, soortVanStrook } from "../../kern/bekleding/vaste-stroken";
import type { Ontwerp } from "../../kern/ontwerp";
import { BASIS } from "../../kern/modulair/basis";
import { ROMP_TEKEN } from "../../kern/modulair/boom";
import { blokTussen, type Blok3D } from "../../kern/ruimte";
import type { LinnenScharnier } from "../../kern/scharnieren";
import { GROEP_ARM, GROEP_SPLITPEN } from "./armstel";
import { handvatIn } from "./handvatnotities";
import type { ZwenkPlan } from "./regels";

/** FA36: een strook is 30 breed: 15 op de wand en 15 onder de bak. `opening`: zo breed is ten minste de ruimte naast de bak waardoor de bouwer erbij kan. */
export const HOEK = { breedte: 30, kant: 15, opening: 15 } as const;
/** FA36: het vlak van de stroken (i18n `vlak.<id>`; een tweede soort bak op dezelfde doos: met een nummer erachter). */
export const HOEK_VLAK = "scharnier.hoek";
/** SZ2: zo dik is een strook in 3D. */
const DIK = 0.4;

/** FA36: de twee stroken onder één vaste bak (`ZwenkPlan.hoeklinnen`). `stroken`: voor en achter, de ids in `linnenScharnieren`. */
export interface HoekPlan {
  romp: string;
  ouder: string;
  /** Haar vlak: gelijke bakken (OB7) delen er één. */
  vlak: string;
  lengte: number;
  breedte: number;
  kant: number;
  /** Waarvan de stroken zijn (H16.2). Alleen linnen draagt mee (KL1). null: de gebruiker koos "niet bekleden": er is geen strook, wel het vlak in de lijst. */
  soort: ReturnType<typeof soortVanStrook>;
  /** H16.2: heeft de wand van de ouder binnenpapier, en de romp buitenpapier? Anders ligt de strook daar op het kale karton. */
  papier: { wand: boolean; bodem: boolean };
  /** Wat in de ouder lager ligt dan de stroken (een lage inzet, een plateau; geen wand of schot): blok-ids. Het beeld kijkt door de bodem en laat dit weg. Ontbreekt: niets. */
  eronder?: string[];
  stroken: [string, string];
}

type Vak = readonly [number, number];
const over = (b: Blok3D, i: 0 | 1 | 2, [van, tot]: Vak): boolean => b.min[i] < tot - 0.1 && b.max[i] > van + 0.1;

/**
 * FA36: de twee stroken van één bak, of undefined als de hoek niet vrij is: een wand met een opening, iets van de ouder (een schot, een
 * draagplaat, een lade, een dek, een inzet) in de zone van 15 × 15 langs de strook, aan één van beide kanten, of geen opening naast de bak.
 */
function strokenOnder(romp: string, voor: string, bij: readonly Blok3D[], eigen: readonly Blok3D[]): { lengte: number; eronder: string[]; stroken: [LinnenScharnier, LinnenScharnier] } | undefined {
  const bodem = eigen.find((b) => b.id === `${voor}A`);
  if (!bodem) return undefined;
  const x: Vak = [bodem.min[0], bodem.max[0]];
  const boven = bodem.min[1];
  const y: Vak = [boven - HOEK.kant, boven];
  const buiten: Vak = [Math.min(...eigen.map((b) => b.min[0])), Math.max(...eigen.map((b) => b.max[0]))];
  const inHoogte = bij.filter((b) => over(b, 1, [y[0], Infinity]));
  const maak = (kant: 1 | -1): { strook: LinnenScharnier } | undefined => {
    const binnen = kant > 0 ? bodem.max[2] : bodem.min[2];
    const z = [binnen, binnen - kant * HOEK.kant].sort((a, b) => a - b) as [number, number];
    // (de binnenkant van de wand ligt gelijk met die van de bak: dezelfde Wi)
    const wand = bij.find((b) => b.groep === "bak" && Math.abs((kant > 0 ? b.min[2] : b.max[2]) - binnen) < 0.5 && b.min[0] < x[0] && b.max[0] > x[1] && b.min[1] < y[0] && b.max[1] > y[1] - 0.5);
    if (!wand) return undefined;
    const inZone = inHoogte.filter((b) => b !== wand && over(b, 2, z));
    if (inZone.some((b) => over(b, 0, x))) return undefined;
    // HB5: met de bak op de rand bereikt de bouwer de hoek door de opening naast haar: niet als de hele rand dicht is
    const vrij = Math.max(buiten[0] - Math.max(-Infinity, ...inZone.filter((b) => b.max[0] <= x[0] + 0.1).map((b) => b.max[0])), Math.min(Infinity, ...inZone.filter((b) => b.min[0] >= x[1] - 0.1).map((b) => b.min[0])) - buiten[1]);
    if (vrij < HOEK.opening - 1e-9) return undefined;
    const id = `${romp}.hoek.${kant > 0 ? "voor" : "achter"}`;
    const deel = (volgt: string, blok: Blok3D): Blok3D => ({ ...blok, id: `${id}:${volgt}`, code: "scharnier", groep: "scharnier-binnen", materiaal: "papier", volgt });
    return {
      strook: {
        id, platen: [wand.id, bodem.id], zijde: "binnen", breedte: HOEK.breedte, lengte: x[1] - x[0], apart: true, vast: true, vlak: HOEK_VLAK, stap: "hoekLinnen",
        as: { punt: [(x[0] + x[1]) / 2, boven, binnen], richting: [1, 0, 0] },
        stroken: [
          deel(wand.id, blokTussen("", "", "", [x[0], y[0], binnen], [x[1], boven, binnen - kant * DIK])),
          deel(bodem.id, blokTussen("", "", "", [x[0], boven - DIK, binnen], [x[1], boven, binnen - kant * HOEK.kant])),
        ],
      },
    };
  };
  const [v, a] = [maak(1), maak(-1)];
  const eronder = bij.filter((b) => b.groep !== "bak" && b.groep !== "schot" && b.max[1] <= y[0] + 0.1).map((b) => b.id);
  return v && a ? { lengte: x[1] - x[0], eronder, stroken: [v.strook, a.strook] } : undefined;
}

/**
 * FA36: de stroken van elke vaste bak met een handvatschot. Gelijke bakken zijn één soort (OB7): heeft één van hen geen plaats, dan geen van
 * hen. Zonder zo'n bak of zonder plaats: niets (de melding "til de doos van onderen" blijft dan staan, KL1).
 */
export function bouwHoeklinnen(o: Pick<Ontwerp, "bekleding" | "papiersoorten">, plan: Pick<ZwenkPlan, "anderen">, blokken: readonly Blok3D[]): { plan: HoekPlan[]; linnen: LinnenScharnier[]; vlakken: Bekledingsvlak[] } {
  const uit: { plan: HoekPlan[]; linnen: LinnenScharnier[]; vlakken: Bekledingsvlak[] } = { plan: [], linnen: [], vlakken: [] };
  const vast = (plan.anderen ?? []).filter((a) => a.koppeling === "vast");
  const per = new Map<number, typeof vast>();
  for (const a of vast) if (handvatIn({ blokken: blokken as Blok3D[] }, a.voor) !== undefined) per.set(a.soort, [...(per.get(a.soort) ?? []), a]);
  // (niet alleen karton: ook een gevouwen inzet of een vulling staat in de weg; de armen en hun pennen zitten niet in de hoek, een linnen scharnier ligt plat)
  const delen = blokken.filter((b) => b.groep !== GROEP_ARM && b.groep !== GROEP_SPLITPEN && !b.groep.startsWith("scharnier-"));
  for (const groep of per.values()) {
    const leden = groep.map((a) => {
      const ouderVoor = a.ouder === BASIS.zwenk.segment || a.ouder === "" ? "" : `${a.ouder}${ROMP_TEKEN}`;
      // FA21: als de stroken erin komen, staan alleen de ouder met haar inhoud en de vaste bakken op haar rand er
      const buren = vast.filter((b) => b.ouder === a.ouder && b.romp !== a.romp).map((b) => b.voor);
      const bij = delen.filter((b) => (ouderVoor === "" ? !b.id.includes(ROMP_TEKEN) : b.id.startsWith(ouderVoor)) || buren.some((v) => b.id.startsWith(v)));
      return { a, ouderVoor, x: strokenOnder(a.romp, a.voor, bij, delen.filter((b) => b.materiaal === "karton" && b.id.startsWith(a.voor))) };
    });
    if (leden.some((l) => !l.x)) continue;
    const id = `${HOEK_VLAK}${uit.vlakken.length ? uit.vlakken.length + 1 : ""}`;
    const soort = soortVanStrook(o, id);
    const bekleed = (v: string): boolean => !!eigenLaag(o, v)?.papier;
    for (const { a, x, ouderVoor } of leden) {
      uit.plan.push({ romp: a.romp, ouder: a.ouder, vlak: id, lengte: x!.lengte, breedte: HOEK.breedte, kant: HOEK.kant, soort, papier: { wand: bekleed(`${ouderVoor}bak.binnen`), bodem: bekleed(`${a.voor}bak.buiten`) }, ...(x!.eronder.length ? { eronder: x!.eronder } : {}), stroken: [x!.stroken[0].id, x!.stroken[1].id] });
      if (soort) uit.linnen.push(...x!.stroken.map((s) => ({ ...s, vlak: id })));
    }
    uit.vlakken.push(vlak(id, "kast", "binnenlinnen", { Lo: 0, Wo: 0, Ho: 0 }, [], "plaatBekleden", { zichtbaar: "open", extra: { stroken: [{ code: id, breedte: HOEK.breedte, lengte: leden[0]!.x!.lengte, aantal: 2 * leden.length }] } }));
  }
  return uit;
}
