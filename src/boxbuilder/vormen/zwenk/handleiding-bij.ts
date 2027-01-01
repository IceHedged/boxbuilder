// H27, 27.35 HB2, HB5, BO16, MO2, LK1 (0.9.12, fase E): de aansluiting `werkBij`: wat de losse doos van een romp niet weet en de bouwer
// wel moet zien. (1) BO16: de boorgaten in de wanden als de bak gebouwd wordt: zo ziet hij wat boven is en welke kant links
// is. (2) Een klep in een bak die al aan de armen hangt, of in twee bakken die elkaars spiegelbeeld zijn. (3) De bovenplaat van
// een ladekast. (4) De stopnokken drogen met knijpers, niet onder gewicht. Geen DOM. Alle maten in mm.
import type { VormHandleiding } from "../../kern/contract/vorm";
import type { HStap } from "../../kern/handleiding";
import type { Beeld, Beeldmodel, StapBeelden } from "../../kern/instructie/handeling";
import { delenVan, zin } from "../../kern/instructie/recept";
import type { Blok3D } from "../../kern/ruimte";
import type { TemplateResultaat } from "../../kern/templates/type";
import { boorgatenInBlokken } from "./boorgaten";
import { trapStapVan } from "./boorstap";
import { KNIJPERS, VOETJES_SAMEN } from "./bouwhulp";
import { handvatIn } from "./handvatnotities";
import { SAMEN_KAP } from "./kapstappen";
import { schijf } from "./handleiding-gereedschap";
import { isOpbouwPlan } from "./splitpennen";

/** BO16: een boorgat in het geheel: het stuk van de wand waar het in zit, en het punt vanaf de linkeronderhoek van dat stuk. */
type Gat = { id: string; blok: Blok3D; dx: number; dy: number; d: number };

/** BO16: de boorgaten in de wanden (niet in de armen), elk in het blok waar het punt in ligt (een wand met een opening is meer blokken). */
function gatenInWanden(r: TemplateResultaat): Gat[] {
  const perId = new Map(r.blokken.map((b) => [b.id, b]));
  return boorgatenInBlokken(r).flatMap((g, i) => {
    const eerste = perId.get(g.blok);
    if (eerste?.groep !== "bak") return [];
    const [x, y] = g.punt;
    const blok = r.blokken.find((b) => (b === eerste || (eerste.stuk !== undefined && b.stuk === eerste.stuk)) && b.min[0] < x && x < b.max[0] && b.min[1] < y && y < b.max[1]);
    return blok ? [{ id: `boorgat.${i}`, blok, dx: x - blok.min[0], dy: y - blok.min[1], d: g.d }] : [];
  });
}

/** BO16: de gaten op de beide kanten van de wanden van dit beeld. Een wand die in het beeld gedraaid ligt, krijgt ze niet. */
function metGaten(b: Beeld, voor: string, gaten: readonly Gat[]): void {
  const maat = (z: Blok3D) => z.max.map((v, i) => v - z.min[i]!);
  const erbij = b.delen.flatMap(({ blok: z }) =>
    gaten.flatMap((g) => {
      if (g.blok.id !== voor + z.id || z.vorm || maat(z).some((v, i) => Math.abs(v - maat(g.blok)[i]!) > 1e-6)) return [];
      const [x, y] = [z.min[0] + g.dx, z.min[1] + g.dy];
      return [schijf(`${g.id}.a`, [x, y, z.max[2]], 2, 1, g.d), schijf(`${g.id}.b`, [x, y, z.min[2]], 2, -1, g.d)];
    }),
  );
  b.delen.push(...delenVan(erbij, () => "rest"));
}

/**
 * OB7, MO2: van een soort met een bak links en een bak rechts staat in de ene bak de scharniersteun links en in de andere rechts: de zin zegt dan
 * "de wand aan de buitenkant" (of aan de kant van het midden). Undefined: de wand van de zin klopt voor elke bak.
 */
function spiegelWand(r: TemplateResultaat, romp: string): string | undefined {
  const deel = (r.modulair?.rompDelen ?? []).find((d) => d.id === romp);
  const voors = deel ? [deel.voor, ...(deel.ook ?? [])] : [];
  const bakken = voors.flatMap((v) => (r.modulair?.zwenk?.bakken ?? []).filter((b) => b.voor === v));
  if (new Set(bakken.map((b) => b.kant)).size < 2) return undefined;
  const midden = (l: Blok3D[]) => (Math.min(...l.map((b) => b.min[0])) + Math.max(...l.map((b) => b.max[0]))) / 2;
  const buiten = bakken.map((b) => {
    const karton = r.blokken.filter((x) => x.materiaal === "karton" && x.id.startsWith(b.voor));
    const steun = karton.filter((x) => x.code.startsWith("KS"));
    return steun.length ? midden(steun) < midden(karton.filter((x) => x.groep === "bak")) === (b.kant === "links") : undefined;
  });
  return new Set(buiten).size !== 1 || buiten[0] === undefined ? undefined : buiten[0] ? "wand.buitenkant" : "wand.binnenkant";
}

/** AT4, HB5: op een staande wand kan geen gewicht: twee knijpers in "Nodig", en het teken van drogen (een gewicht) niet. */
function metKnijper(s: StapBeelden): void {
  const droog = s.nodig.drogen;
  s.nodig = { ...s.nodig, hulp: s.nodig.hulp.map((h) => (h.sleutel === "hulp.gewicht" ? zin("hulp.knijpers", { n: String(KNIJPERS) }) : h)), ...(droog ? { drogen: { ...droog, sleutel: `${droog.sleutel}Knijper` } } : {}) };
  for (const b of s.beelden) b.symbolen = b.symbolen.filter((x) => x.soort !== "drogen");
}

/** HB6, FA26: linnen op een staande wand of onder het handvat droogt zonder gewicht; het teken van drogen (een gewicht) ook niet. */
function zonderGewicht(s: StapBeelden, wacht: boolean): void {
  // (FA29: na het handvat is het volgende werk dezelfde helft: "ga intussen verder met" klopt daar niet)
  const droog = wacht && s.nodig.drogen ? { sleutel: s.nodig.drogen.sleutel } : s.nodig.drogen;
  const verder = droog?.sleutels?.onderdeel !== undefined;
  s.nodig = { ...s.nodig, hulp: s.nodig.hulp.filter((h) => h.sleutel !== "hulp.gewicht"), ...(droog ? { drogen: { ...droog, sleutel: `drogen.kapLinnen${verder ? "Verder" : ""}` } } : {}) };
  for (const b of s.beelden) b.symbolen = b.symbolen.filter((x) => x.soort !== "drogen");
}

/**
 * HB2, MO3: de uitleg bij "schotten plaatsen" in een romp van een opbouw noemt alleen wat er is: eerst het handvatschot met zijn code, dan
 * de andere, of één soort schot. Staan er doorlopende én korte schotten zonder handvat, dan blijft de gedeelde tekst.
 */
function schottenUitleg(r: TemplateResultaat, voor: string): HStap["uitleg"] | undefined {
  const codes = [...new Set(r.blokken.filter((b) => b.groep === "schot" && (voor ? b.id.startsWith(voor) : !b.id.includes("~"))).map((b) => b.code))];
  const hv = handvatIn(r, voor);
  const ander = codes.filter((c) => c !== hv);
  if (hv !== undefined && ander.length) return { sleutel: "samen.schottenPlaatsen.uitlegHandvat", waarden: { hv, codes: ander.join(", ") } };
  return new Set(ander.map((c) => c.slice(0, 2))).size === 1 && hv === undefined ? { sleutel: "samen.schottenPlaatsen.uitlegSoort" } : undefined;
}

/** HB1, SI2, OB8: de voetjes onder de romp onder de doos drogen 24 uur, en de volgende stappen zijn van diezelfde romp: de zin noemt het nummer van de stap waar het andere deel begint. */
function voetjesDrogen(s: StapBeelden, later: readonly StapBeelden[]): void {
  const droog = s.nodig.drogen;
  const wat = droog?.sleutels?.onderdeel;
  if (!droog || wat === undefined || droog.sleutel !== "drogen.langVerder") return;
  const k = later.findIndex((x) => x.kop.voor?.sleutel === wat || x.onderdeel?.sleutel === wat);
  if (k > 0) s.nodig = { ...s.nodig, drogen: { ...droog, sleutel: "drogen.langVerderStap", waarden: { ...droog.waarden, n: String(later[k]!.nummer) } } };
}

/** De aansluiting `werkBij`; een zwenkdoos zonder opbouw en zonder boren: niets verandert. */
export const werkBij: NonNullable<VormHandleiding["werkBij"]> = (_o, r: TemplateResultaat, model: Beeldmodel, stappen: HStap[]) => {
  const gaten = gatenInWanden(r);
  const opbouw = isOpbouwPlan(r);
  const hangt = new Set((r.modulair?.zwenk?.bakken ?? []).map((b) => b.voor));
  model.stappen.forEach((s, i) => {
    const h = stappen[i];
    if (!h) return;
    if (s.romp && h.soort === "bouw" && h.onderdeel === "bak") for (const b of s.beelden) metGaten(b, s.romp.voor, gaten);
    if (trapStapVan(r, h.samenvoeging)?.soort === "nok") metKnijper(s);
    // SA4, FA3: de twee daken hebben dezelfde code: de regel van de sluiting noemt de helft
    if (h.sluiting && r.modulair?.zwenk?.kap && s.nodig.notities) s.nodig = { ...s.nodig, notities: s.nodig.notities.map((t) => (t.sleutel === "sluiting.regel" ? { ...t, sleutel: "sluiting.regelKap" } : t)) };
    if (h.samenvoeging === SAMEN_KAP.scharnier || h.samenvoeging === SAMEN_KAP.handvat) zonderGewicht(s, h.samenvoeging === SAMEN_KAP.handvat);
    if (opbouw && h.samenvoeging === VOETJES_SAMEN) voetjesDrogen(s, model.stappen.slice(i + 1));
    if (!opbouw || !s.romp) return;
    if (h.uitleg.sleutel === "samen.schottenPlaatsen.uitleg") stappen[i] = { ...h, uitleg: schottenUitleg(r, s.romp.voor) ?? h.uitleg };
    if (h.samenvoeging?.startsWith("klepPlaatsen")) {
      const wand = spiegelWand(r, s.romp.id);
      if (wand) for (const b of s.beelden) if (b.zin.sleutels?.wand === "wand.links" || b.zin.sleutels?.wand === "wand.rechts") b.zin = { ...b.zin, sleutels: { ...b.zin.sleutels, wand } };
    }
    // (MO2, HB2: de bak hangt al aan de stapel: hij kan niet op de kant van het scharnier liggen)
    if (hangt.has(s.romp.voor)) s.nodig = { ...s.nodig, ...(s.nodig.notities ? { notities: s.nodig.notities.map((t) => (t.sleutel === "klepstop.doosOpScharnier" ? zin("zwenk.notitie.klepBlok") : t)) } : {}) };
    // (LK1: "de doos" is hier de naam van een andere romp)
    if (h.uitleg.sleutel === "samen.ladeplankenPlaatsen.uitlegBoven") stappen[i] = { ...h, uitleg: { ...h.uitleg, sleutel: "samen.ladeplankenPlaatsen.uitlegWanden" } };
  });
};
