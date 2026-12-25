// H27, 27.31 TO2, LO2, ZN1 met RP4 (V631; ronde 0.9.5 "nieuwe vormen", versie 0.9.6, stap G; het antwoord 7b bij STOP 2):
// een klep die onder de rand van haar romp ligt (in de eigen ruimte van een cel, of in een losse bak onder een hoger
// niveau) en naar een wand van die romp scharniert, stoot tegen die wand: zij draait 10° voorbij rechtop (KP2) en ligt dan
// in de wand (V567 (4), V573 (3)). De zwenkniveaus weigeren zo'n klep (`zwenkKlepWand`, zwenk.ts). De toren en de
// ladetoren laten haar toe; de botsingscontrole KB5 meldt haar dan met deze reden en remedie (`botsRegels`). Dit bestand
// zoekt die kleppen, bij elke basis met meer rompen. Zuivere functies, geen DOM.
import { doorsnede, draai, overlap, TOLERANTIE, vlak, type P2 } from "../botsing";
import type { Ontwerp } from "../ontwerp";
import type { Blok3D } from "../ruimte";
import type { TemplateResultaat } from "../templates/type";
import { BASIS } from "./basis";
import { alleRuimtes, splitsRompPad, STANDAARD_MODULAIR, type Kant } from "./boom";
import { alleRuimteMaten, buitenwanden, doosMaten } from "./cellen";
import { alleRompen, meerRompen, metTorenInvoer, padInRomp, ruimteLeeg } from "./rompen";

/** V631: een klep onder de rand die naar een wand van haar romp scharniert: het pad van haar cel (met de romp) en de kant. */
export interface KlepOnderRand {
  pad: string;
  romp: string;
  kant: Kant;
}

/**
 * V631 (V567 (4), V573 (3)): de kleppen onder de rand van hun romp die naar een wand van die romp scharnieren. Een klep
 * op het bovenste niveau (op elke diepte) komt boven de rand en valt er niet onder. KP1: zonder gekozen kant scharniert
 * een klep achter. Een doos met één romp: geen (daar bestaat hetzelfde gat en blijft het, G22).
 */
export function kleppenOnderRand(ontwerp: Ontwerp): KlepOnderRand[] {
  if (ontwerp.template !== "modulair" || !meerRompen(ontwerp)) return [];
  // TO1: een toren heeft geen Li, Wi en Hi: de maten van haar bakken komen uit haar eigen invoer
  const o = BASIS[(ontwerp.modulair ?? STANDAARD_MODULAIR).basis].rompen === "lagen" ? metTorenInvoer(ontwerp) : ontwerp;
  const uit: KlepOnderRand[] = [];
  for (const r of alleRompen(o)) {
    const md = r.ontwerp.modulair ?? STANDAARD_MODULAIR;
    if (ruimteLeeg(md.ruimte)) continue;
    // de wanden van de romp die een cel raakt, en of zij bovenaan ligt, op elke diepte (zoals `zwenkFouten`)
    const raakt = new Map<string, Kant[]>();
    const bovenaan = new Map<string, boolean>();
    for (const rm of alleRuimteMaten(doosMaten(r.ontwerp))) {
      const ouder = rm.pad === "" ? undefined : (raakt.get(rm.pad) ?? []);
      const ouderBoven = rm.pad === "" || !!bovenaan.get(rm.pad);
      for (const v of rm.vakken) {
        const w = buitenwanden(v, rm.netto).map((z) => z.kant).filter((k) => !ouder || ouder.includes(k));
        for (const [j, c] of v.niveaus.entries()) {
          raakt.set(c.pad, w);
          bovenaan.set(c.pad, ouderBoven && j === v.niveaus.length - 1);
        }
      }
    }
    for (const x of alleRuimtes(md)) {
      for (const [sleutel, niveaus] of Object.entries(x.ruimte.inhoud)) {
        niveaus.forEach((niveau, i) => {
          if (niveau.dek?.soort !== "klep") return;
          const binnen = `${x.pad ? `${x.pad}/` : ""}${sleutel}.${i}`;
          const kant = niveau.dek.kant ?? "achter";
          if (!bovenaan.get(binnen) && (raakt.get(binnen) ?? []).includes(kant)) uit.push({ pad: padInRomp(o, r.romp, binnen), romp: r.romp, kant });
        });
      }
    }
  }
  return uit;
}

/** V633 (KP8): de vrije ruimte tussen de open klep en de wand: 1° vóór de hoek waarop zij elkaar raken (zoals `klepHoek`). */
export const KLEP_WAND_MARGE = 1;
/** V633: de stap (graden) waarmee de hoek wordt gemeten. */
const MEET_STAP = 0.05;

/** V633 (V632 (6)): is dit blok een wand waar een klep tegen kan scharnieren: van de toren, van een romp of van een losse bak? */
function isWand(b: Blok3D): boolean {
  if (b.groep === "helft" || b.groep === "losseBak") return true;
  return b.groep === "bak" && /^[BC]\d/.test(splitsRompPad(b.id).pad);
}

/**
 * V633 (0.9.6, stap G; O-096-61, het antwoord 7b bij STOP 2): de hoek (graden) waarop de klep van dit scharnier een wand
 * raakt, gemeten: de doorsneden loodrecht op de as (zoals KB2), de klep (haar plaat en wat haar volgt: de knop, het
 * lipje) draait van 90° naar haar hoek, in stappen van 0,05°; zij raakt de wand als hun papier elkaar raakt (het karton
 * 2p van elkaar). Het lipje aan de vrije rand reikt het verst en raakt dus het eerst. Raakt zij niets: `undefined`.
 */
export function raakHoek(r: Pick<TemplateResultaat, "blokken" | "scharnieren">, scharnier: string, p: number): number | undefined {
  const s = (r.scharnieren ?? []).find((x) => x.id === scharnier);
  const i = s ? s.as.findIndex((x) => Math.abs(x) > 0.999) : -1;
  if (!s || i < 0) return undefined;
  const as = i as 0 | 1 | 2;
  const [u, v] = vlak(as);
  const teken = Math.sign(s.as[as]!) * Math.sign(s.hoek || 1);
  const om: P2 = [s.punt[u], s.punt[v]];
  const mee = r.blokken.filter((b) => s.blokken.includes(b.id) || (b.volgt !== undefined && s.blokken.includes(b.volgt)));
  const wanden = r.blokken.filter((b) => isWand(b) && !mee.includes(b));
  const paren: [P2[], P2[]][] = [];
  for (const k of mee) {
    for (const w of wanden) {
      // KB2: alleen delen die langs de as dezelfde zone hebben
      if (Math.min(k.max[as], w.max[as]) - Math.max(k.min[as], w.min[as]) <= TOLERANTIE) continue;
      // het papier op de klep en op de wand: de doorsnede van de wand 2p groter (niet langs de as)
      const [x0, y0] = [w.min[u] - 2 * p, w.min[v] - 2 * p];
      const [x1, y1] = [w.max[u] + 2 * p, w.max[v] + 2 * p];
      paren.push([doorsnede(k, as), [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]]);
    }
  }
  const tot = (Math.abs(s.hoek) * 180) / Math.PI;
  for (let graden = 90; graden <= tot + 1e-9; graden = Math.round((graden + MEET_STAP) * 100) / 100) {
    if (paren.some(([k, w]) => overlap(draai(k, om, teken * graden), w) > 1e-9)) return graden;
  }
  return undefined;
}

/**
 * V633 (0.9.6, stap G; O-096-61, W16): de toren en de ladetoren. Een klep onder de rand die naar een wand scharniert
 * (`kleppenOnderRand`), gaat open tot 1° vóór de hoek waarop zij de wand raakt (`raakHoek`; ten minste 90°), niet tot
 * 100° (KP7): in de kern, en daarmee in 3D, in KB5 en in de handleiding. Per klep een melding `klep-wand` met haar code
 * en de hoek. Geen zulke klep: hetzelfde object (G22: een doos met één romp komt hier niet).
 */
export function metKlepTegenWand(o: Ontwerp, r: TemplateResultaat, p: number): TemplateResultaat {
  const kleppen = kleppenOnderRand(o);
  if (kleppen.length === 0 || !r.scharnieren) return r;
  const hoeken = new Map<string, number>();
  const meldingen = [...r.meldingen];
  for (const k of kleppen) {
    const { romp, pad } = splitsRompPad(k.pad);
    const id = `${romp ? `${romp}~` : ""}klep.${pad}`;
    const s = r.scharnieren.find((x) => x.id === id);
    const raak = s ? raakHoek(r, id, p) : undefined;
    if (!s || raak === undefined) continue;
    const vol = Math.round(((Math.abs(s.hoek) * 180) / Math.PI) * 10) / 10;
    const graden = Math.min(vol, Math.max(90, Math.floor((raak - KLEP_WAND_MARGE) * 10 + 1e-6) / 10));
    hoeken.set(id, (Math.sign(s.hoek || 1) * graden * Math.PI) / 180);
    const plaat = r.blokken.find((b) => b.id === s.blokken[0]);
    meldingen.push({ code: "klep-wand", waarden: { code: plaat?.code ?? "", hoek: graden, vol }, rompen: [k.romp] });
  }
  if (hoeken.size === 0) return r;
  return { ...r, meldingen, scharnieren: r.scharnieren.map((s) => (hoeken.has(s.id) ? { ...s, hoek: hoeken.get(s.id)! } : s)) };
}
