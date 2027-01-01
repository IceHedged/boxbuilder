// Handleiding samenstellen (H20, plan 0.8): voorblad, snijoverzicht, de stappagina's uit het beeldmodel (H25) en de
// aftekentekeningen, als SVG-pagina's (A4 liggend). Geen DOM; de PDF wordt gemaakt in pdf.ts.
import { herzien } from "../kern/herzien";
import { paginas08 } from "./handleiding08";
import { getal, vertaal, vul, type Sleutel, type Taal } from "../../i18n";
import { aftekeningen } from "../kern/aftekenen";
import type { Ontwerp } from "../kern/ontwerp";
import type { Blok3D, Vec3 } from "../kern/ruimte";
import { vlakkenVan } from "../kern/zicht";
import type { PapierDeel, PapierResultaat } from "../kern/papier";
import { gatenOpVel, inkepingenOpVel, knippenOpVel, tekenAftekening, velTekens, type AftekenTeksten } from "../teken/aftekentekening";
import { boorDoorsneden, kruisjesOpVel, type BoorgatenPerCode } from "../teken/boorkruis";
import { tegelsMetInhoud, verdeelInTegels } from "../kern/tegels";
import { inhoudVan, overzichtSvg, tegelSvg, type TegelTeksten } from "../teken/tegel";
import { snijoverzichtPagina, voorbladTemplate, type HandleidingTeksten, type PapierInfo, type VoorbladBeeld, type VouwkartonInfo } from "../teken/handleiding";
import { berekenVouwkarton, vouwkartonVan } from "../kern/vouwkarton";
import { deelSleutel, lijmkantNoemen, plaatSleutel, velCode, zonderSoort, vlakZonderBlok } from "../kern/bekleding/velnaam";
import { berekenPapier } from "../kern/bekleding/papier";
import { werkstukBlokken } from "../kern/handleiding";
import { standVan } from "../kern/stand";
import { kaartNaam } from "../kern/templates";
import { pasOnderdelenToe } from "../kern/vrij/vertaal";
import { grijsbordKeuze, grijsbordPerDikte, STANDAARD_FORMATEN, stukNaam, type Grijsbordformaat, type GrijsbordInstelling } from "../kern/kartonindeling";
import { standaardInstellingen } from "../kern/ontwerp";
import { snijoverzicht } from "../kern/snijoverzicht";
import { beeldSvg } from "../teken/beeld";
import { tekenInstelling } from "../teken/stapblad";
import { rompnamen } from "../teken/rompnamen";
import { openStand, torenOpen } from "../kern/instructie/overig";
import { nieuwBeeld, type BeeldDeel, type Beeldmodel } from "../kern/instructie/handeling";
import { isStrook } from "../kern/instructie/recept";
import { inPlaat } from "../kern/instructie/stappen";
import { lusBron } from "../kern/modulair/lus";
import { lussenOnderPlat } from "../kern/modulair/lus";
import { bakBlokken, doosDicht, inHelften } from "../kern/modulair/romp-los";
import { vormVan } from "../kern/contract/vormen";
import { koppenVan } from "../kern/contract/vormen-regels";
import { effectieveStuklijst, type Stuklijst } from "../kern/stuklijst";
import type { TemplateResultaat } from "../kern/templates";
import { ROMP_LETTERS } from "../kern/rompletters";

const ROMP_DEEL = new RegExp(`^[A-Z]+\\d+(?:${ROMP_LETTERS})?\\.\\d+$`);

/** P7: keuze in het exportvenster: aftekentekening, print 1:1 of beide. */
export interface Exportkeuze {
  aftekening: boolean;
  print: boolean;
  /**
   * Bouwplan 0.8.4, EX3: de handleiding: voorblad, snijoverzicht en uitleg tekeningen (de legenda); de stappen horen
   * er altijd bij. `false` = geen handleiding (alleen de tekeningen). Ontbreekt = alles, zoals nu (G1).
   */
  handleiding?: { voorblad: boolean; snijoverzicht: boolean; uitleg: boolean } | false;
  /** EX3: aftekentekeningen alleen van deze papiersoorten (id's; "grijsbord" = de vellen grijsbord). Ontbreekt = alle. */
  papiersoorten?: string[];
  /** EX3 (SP6): print 1:1 alleen van deze soorten (id's en "grijsbord"). Ontbreekt = dezelfde als `papiersoorten`. */
  printsoorten?: string[];
}

/** EX4: het deel van de export waar een pagina bij hoort (de regel in de lijst van Export). */
export type Exportdeel = "handleiding" | "grijsbord" | "papier" | "print";

/** EX4: een pagina die pas getekend wordt als je hem vraagt (het voorbeeld). */
export interface LuiePagina {
  titel: string;
  deel: Exportdeel;
  formaat?: "staand" | "liggend";
  maak: () => string;
}

/** EX3: mag deze soort (id of "grijsbord") een aftekentekening of een print 1:1? */
const magAftekenen = (keuze: Exportkeuze, id: string) => keuze.aftekening && (keuze.papiersoorten?.includes(id) ?? true);
const magPrinten = (keuze: Exportkeuze, id: string) => keuze.print && ((keuze.printsoorten ?? keuze.papiersoorten)?.includes(id) ?? true);

export interface Handleiding {
  paginas: { titel: string; svg: string; formaat?: "staand" | "liggend" }[];
  /** Papiersoorten die niet passen: daarvoor ontbreekt de aftekentekening. */
  pastNiet: string[];
}

export function teksten(taal: Taal): HandleidingTeksten {
  return {
    t: (sleutel, waarden) => vul(vertaal(taal, sleutel as Sleutel), waarden ?? {}),
    g: (n) => getal(taal, n),
  };
}

/** RP5 (0.9.6, V592): de teksten van een ontwerp: bij een doos met meer rompen met de namen van haar rompen. */
export function tekstenVan(taal: Taal, o: Ontwerp, r: Pick<TemplateResultaat, "blokken">): HandleidingTeksten {
  const tk = teksten(taal);
  const rompen = rompnamen(tk.t, o, r);
  return rompen ? { ...tk, rompen } : tk;
}

type Pagina = { titel: string; maak: (voet: string) => string; formaat?: "staand" | "liggend" };

/** Naam van een laag (kraagdoos) of een bekledingsvlak (H15.2). */
export function laagNaam(tk: HandleidingTeksten, laag: string): string {
  // H27.31, RP5 (0.9.6, V592): een vlak van een doos met meer rompen: "Bak 1 · Bak buiten"
  if (tk.rompen) return tk.rompen.vlak(laag, (id) => laagNaam({ ...tk, rompen: undefined }, id));
  // H29, MD22 (bouwplan 0.8.7): de laag van een inzet heet "Vouwkarton"
  if (/^inzet\./.test(laag)) return tk.t("stuklijst.vouwkarton");
  // K14, TS4: een exemplaar heet naar zijn vlak met een nummer: lade2.buiten → "Lade buiten 2", bak3.binnen → "Bak binnen 3"
  // stap K (0.8.7): ook klep2.boven → "Klep boven 2", dekseltje2.…, deurtje2.… (zoals de app, ui/namen.ts)
  // H27.31, SI3 (0.9.6): etiketvak1.buiten → "Etiketvak 1"
  const nr = /^(lade|bak|klep|dekseltje|deurtje|valseBodem|schuifdeksel|losseWand|etiketvak)(\d+)\.(.+)$/.exec(laag);
  if (nr) return `${laagNaam(tk, `${nr[1]}.${nr[3]}`)} ${nr[2]}`;
  const tekst = tk.t(`laag.${laag}`);
  if (tekst !== `laag.${laag}`) return tekst;
  const vlak = tk.t(`vlak.${vlakZonderBlok(laag)}`);
  return vlak !== `vlak.${vlakZonderBlok(laag)}` ? vlak : laag;
}

/** De naam van het vlak in de titel van een vel (0.9.5: een ladeplank en een frontplaat heten naar hun plaat). */
export const velNaam = (tk: HandleidingTeksten, d: PapierDeel | undefined): string => {
  const plaat = d && plaatSleutel(d);
  return plaat ? (tk.rompen ? tk.rompen.vlak(d.laag, () => tk.t(plaat)) : tk.t(plaat)) : laagNaam(tk, d?.laag ?? "");
};

/**
 * H6: aftekentekening per vel (of per deel zonder velmaat) van elke papiersoort, ook linnen (H16.5);
 * P7: de print 1:1 als eigen hoofdstuk. Gedeeld door de handleiding van de kraagdoos en van de templates.
 */
/** Bouwplan 0.8.6, B5: `naamBuiten` (modulair en magneetdoos): de naam van een smalle strook naast de strook. */
/**
 * HS7, V124 (bouwplan 0.8.7): de naam van een uitslagdeel in de taal (`uitslag.deel.<naam>`, dezelfde sleutels als het
 * paneel Papier en Export › Uitslagen); spiegels, schotpapier en fronten krijgen hun code erbij.
 */
/** H29, IZ16: de naam van een inzet (onderdeel.inzet, onderdeel.inzet#). */
export function inzetNaam(tk: HandleidingTeksten, id: string): string {
  const nr = /^inzet(\d+)$/.exec(id);
  return nr ? tk.t("onderdeel.inzet#", { n1: nr[1]! }) : tk.t("onderdeel.inzet");
}

/** RP1, RP5 (0.9.6): het voorvoegsel van de romp in een naam ("laag2~inzet"); het vlak ervoor noemt de romp al. */
const ROMP_VOOR = /^[A-Za-z]+\d*~/;

export function uitslagdeelNaam(tk: HandleidingTeksten, d: Pick<PapierDeel, "naam" | "uitslag" | "plaatCode">, stukLetter = false): string {
  // HT6 c (0.9.0; alleen `herzien`): een stuk heeft op het vel de schrijfwijze van de zin: "ST1a", niet "ST1.1"
  // (RP5, 0.9.6: ook met de letters van een romp: "ST1T2a", niet "ST1T2.1")
  if (stukLetter && !d.plaatCode && ROMP_DEEL.test(d.naam)) return uitslagdeelNaam(tk, { ...d, naam: d.naam.replace(/\.(\d+)$/, (_, n: string) => stukNaam(Number(n) - 1)) });
  const naam = (d.uitslag?.naam ?? d.naam).replace(ROMP_VOOR, "");
  // H29, IZ16: een inzet heet naar zijn onderdeel (Inzet, Inzet 2 …)
  if (/^inzet\d*$/.test(naam)) return inzetNaam(tk, naam);
  const tekst = tk.t(deelSleutel(d, naam));
  const basis = tekst === `uitslag.deel.${naam}` ? naam : tekst;
  // stap K (0.8.7): een deelnaam die zelf een uitslagdeel is ("kruis" van een binnenkruis) komt er niet nog eens achter
  // en een intern id ("klep.scharnier") komt er niet achter: alleen een code (WB1, ST1.1)
  const eigen = tk.t(`uitslag.deel.${d.naam}`) !== `uitslag.deel.${d.naam}` || /^[a-z]+\d*\./.test(d.naam);
  return d.naam !== naam && !d.naam.startsWith(naam) && !eigen ? `${basis} ${zonderSoort(velCode(d.naam, d.plaatCode))}` : basis;
}

/**
 * HT6 a (0.9.0): de voet en de schaal van een vel. "Schaal 1:n"; een vel dat groter getekend is dan het is: "Schaal n:1".
 */
const ht6Van = (tk: HandleidingTeksten, voet: string): NonNullable<AftekenTeksten["ht6"]> => ({ voet, schaal: (n, groot) => tk.t(groot ? "afteken.schaalGroot" : "stapblad.schaal", { n }) });

/** `ht6`: H25.13, HT6 (bouwplan 0.9, ronde 0.9.0): alleen voor de kaarten met `herzien` (G22). */
// `metMal` (hotfix 0.9.1, V296): de delen (naam) met een uitsnede uit een SVG; hun tegels zeggen op welke kant de mal komt
export function papierPaginas(papier: PapierResultaat[], tk: HandleidingTeksten, keuze: Exportkeuze, naamBuiten = false, ht6 = false, metMal: ReadonlySet<string> = new Set()): { inhoud: Pagina[]; print: Pagina[]; pastNiet: string[] } {
  const inhoud: Pagina[] = [];
  const print: Pagina[] = [];
  const pastNiet: string[] = [];
  // V999 (Z1): bij een vel dat niet gelijk is aan zijn spiegelbeeld staat erbij welke kant boven ligt
  const velNaamVan = (naam: string, d: PapierDeel) => (lijmkantNoemen(d) ? tk.t("afteken.lijmkant", { naam }) : naam);
  for (const r of papier) {
    const afteken = magAftekenen(keuze, r.papier.id);
    const druk = magPrinten(keuze, r.papier.id);
    if (!afteken && !druk && (keuze.papiersoorten || keuze.printsoorten)) continue;
    if (r.status === "past-niet") {
      pastNiet.push(r.papier.naam);
      continue;
    }
    const lijstA = aftekeningen(r);
    lijstA.forEach((a, i) => {
      const titel =
        r.status === "geen-maat"
          ? // V733 (O-096-90): de kop rondt naar boven af (H1.1): "een vel van ten minste …"; het controleblok noemt het deel zelf
            tk.t(ht6 ? "afteken.deelTenMinste" : "afteken.deel", {
              soort: r.papier.naam,
              deel: `${a.delen[0]?.label ?? ""} ${velNaam(tk, a.delen[0]?.deel)} – ${a.delen[0] ? uitslagdeelNaam(tk, a.delen[0].deel, ht6) : ""}`,
              breedte: tk.g(a.vel.breedte),
              hoogte: tk.g(a.vel.hoogte),
            })
          : tk.t("afteken.vel", { soort: r.papier.naam, nr: String(i + 1), totaal: String(lijstA.length), breedte: tk.g(a.vel.breedte), hoogte: tk.g(a.vel.hoogte) });
      const namen = new Map(a.delen.map((d) => [d.label, velNaamVan(`${velNaam(tk, d.deel)} – ${uitslagdeelNaam(tk, d.deel, ht6)}`, d.deel)]));
      if (druk) {
        // P2, P5: tegels met inhoud, en een overzichtspagina met het tegelraster
        const ind = verdeelInTegels(a.vel);
        const tegels = tegelsMetInhoud(ind, inhoudVan(a));
        const tt: TegelTeksten = {
          printinstructie: tk.t("print.instructie"),
          controle: tk.t("print.controle"),
          overzicht: tk.t("print.overzicht"),
          titel,
          getal: tk.g,
          // V296 (besluit van de gebruiker, O-091-3): de print toont de vorm zoals je hem van boven ziet
          ...(a.delen.some((d) => metMal.has(d.deel.naam)) ? { mal: tk.t("print.malBuitenkant") } : {}),
        };
        print.push({ titel: `${tk.t("print.overzicht")} – ${titel}`, maak: () => overzichtSvg(a, ind, tegels, r.papier.kleur, tt) });
        for (const tegel of tegels) {
          const codes = new Set(tegels.map((x) => x.code));
          print.push({ titel: `${tegel.code} – ${titel}`, formaat: ind.oriëntatie, maak: () => tegelSvg(a, ind, tegel, r.papier.kleur, tt, codes) });
        }
      }
      if (!afteken) return;
      inhoud.push({
        titel,
        maak: (voet) =>
          tekenAftekening(
            a,
            {
              titel,
              vanafLinks: tk.t("afteken.vanafLinks"),
              vanafBoven: tk.t("afteken.vanafBoven"),
              controleblok: tk.t("afteken.controleblok"),
              details: tk.t("afteken.details"),
              recht: tk.t("afteken.recht"),
              schuin: tk.t("afteken.schuin"),
              inzetPunt: (x, y) => tk.t("afteken.inzetPunt", { x, y }),
              gedeeldeSnee: (as, waarde, delen) => tk.t("afteken.gedeeldeSnee", { as, waarde, delen }),
              gedeeldeSchuin: (x1, y1, x2, y2, delen) => tk.t("afteken.gedeeldeSchuin", { x1, y1, x2, y2, delen }),
              snijSchuinNa: (a, b) => tk.t("handleiding.snijSchuinNa", { a, b }),
              inzetAantal: (n, gespiegeld) => tk.t(gespiegeld ? "afteken.inzetGespiegeld" : "afteken.inzetAantal", { n: String(n) }),
              legenda: [
                [tk.t("afteken.snij"), "snij"],
                [tk.t("afteken.vouw"), "vouw"],
                [tk.t("afteken.naDrogen"), "naDrogen"],
                [r.papier.naam, "papier"],
              ],
              getal: tk.g,
              deelnaam: (label) => namen.get(label) ?? label,
              ...(naamBuiten ? { naamBuiten } : {}),
              ...(ht6 ? { ht6: ht6Van(tk, voet) } : {}),
              // H27.23, LP2 (V306, V309): de pijl van de looprichting, alleen op de kaarten van `herzien`
              ...(ht6 ? { looprichting: true, looprichtingNaam: tk.t("afteken.looprichting") } : {}),
              // V704 … V708 (0.9.7, stap C1): namen en maten vrij; een rol linnen breekt af na het laatste deel (O-096-84)
              ...(ht6 ? { vrijVel: true, breekAf: r.papier.soort === "linnen", knipNaPlakken: tk.t("afteken.knipNaPlakken"), tekens: velTekens(tk.t) } : {}),
            },
            r.papier.kleur,
            [],
            // V993 (H18.4): de knippen in de omslag van de Molenwiek met hun maat
            knippenOpVel(a),
          ),
      });
    });
  }
  return { inhoud, print, pastNiet };
}


// ---------- H20 (plan 0.5, Y12): één generator voor alle templates ----------

const KARTON_VEL = "#b9b6ae";

/**
 * Hoofdstuk 9, H14 E6: aftekentekening van het grijsbord (per dikte eigen vellen) en de print 1:1 daarvan (P7).
 * Gebruikt door de generator (H20).
 */
export function grijsbordPaginas(stuklijst: Stuklijst, tk: HandleidingTeksten, keuze: Exportkeuze, t: number, formaten: readonly Grijsbordformaat[] = STANDAARD_FORMATEN, instelling: GrijsbordInstelling = {}, boorgaten?: BoorgatenPerCode): { inhoud: Pagina[]; print: Pagina[] } {
  const inhoud: Pagina[] = [];
  const print: Pagina[] = [];
  const reeksen = grijsbordPerDikte(stuklijst, formaten, instelling);
  const vellen = reeksen.flatMap((reeks) => reeks.vellen.map((v) => ({ a: v.aftekening, naam: v.naam, dikte: reeks.dikte, rest: v.rest })));
  vellen.forEach(({ a, naam, dikte, rest }, i) => {
    // GB4: "Grijsbord – vel 2 van 5 (A5, 148 × 210)"; GB12 (plan 0.6.1): het grootste restdeel
    const basis = tk.t("afteken.karton", { nr: String(i + 1), totaal: String(vellen.length), naam, breedte: tk.g(a.vel.breedte), hoogte: tk.g(a.vel.hoogte) });
    const metDikte = reeksen.length > 1 || dikte !== t ? `${basis} · ${tk.t("afteken.grijsbordDikte", { dikte: tk.g(dikte) })}` : basis;
    const metRest = rest && rest.b >= 10 && rest.h >= 10 ? `${metDikte} · ${tk.t("afteken.rest", { b: tk.g(rest.b), h: tk.g(rest.h) })}` : metDikte;
    // 27.35, BO11: een vel met kruisjes zegt wat zij zijn; zonder boorgaten is de titel zoals hij was (BO12)
    const boor = boorDoorsneden(a, boorgaten);
    const titel = boor.length ? `${metRest} · ${tk.t("boren.velZin", { d: boor.map(tk.g).join(" / ") })}` : metRest;
    if (magAftekenen(keuze, "grijsbord")) {
      inhoud.push({
        titel,
        maak: (voet) =>
          tekenAftekening(
            a,
            {
              titel,
              vanafLinks: tk.t("afteken.vanafLinks"),
              vanafBoven: tk.t("afteken.vanafBoven"),
              controleblok: tk.t("afteken.controleblok"),
              details: tk.t("afteken.details"),
              recht: tk.t("afteken.recht"),
              schuin: tk.t("afteken.schuin"),
              inzetPunt: (x, y) => tk.t("afteken.inzetPunt", { x, y }),
              gedeeldeSnee: (as, waarde, delen) => tk.t("afteken.gedeeldeSnee", { as, waarde, delen }),
              gedeeldeSchuin: (x1, y1, x2, y2, delen) => tk.t("afteken.gedeeldeSchuin", { x1, y1, x2, y2, delen }),
              snijSchuinNa: (a, b) => tk.t("handleiding.snijSchuinNa", { a, b }),
              inzetAantal: (n, gespiegeld) => tk.t(gespiegeld ? "afteken.inzetGespiegeld" : "afteken.inzetAantal", { n: String(n) }),
              legenda: [
                [tk.t("afteken.snij"), "snij"],
                [tk.t("laag.karton"), "papier"],
              ],
              getal: tk.g,
              deelnaam: (label) => label,
              kompact: true,
              ...(tk.rompen ? { langeCodes: tk.rompen.codesMeten ? ("meten" as const) : true } : {}),
              // HT6 (0.9.0): `stukLetter` staat alleen aan voor de kaarten met `herzien` (grijsbordKeuze)
              ...(instelling.stukLetter ? { ht6: ht6Van(tk, voet) } : {}),
              // H27.23, LP2 (V306, V309): de pijl van de looprichting, alleen op de kaarten van `herzien`
              ...(instelling.stukLetter ? { looprichting: true, looprichtingNaam: tk.t("afteken.looprichting") } : {}),
              // H27.26, V358 (O-093-16): geen naam over een andere naam, alleen op de kaarten van `herzien`
              ...(instelling.stukLetter ? { naamVrij: true } : {}),
              // V704 … V707 (0.9.7, stap C1): namen en maten vrij van elkaar en van de lijnen
              ...(instelling.stukLetter ? { vrijVel: true, straal: (x: string) => tk.t("afteken.straal", { r: x }), tekens: velTekens(tk.t) } : {}),
            },
            KARTON_VEL,
            // H28, MG9 (MM5): de inkepingen voor de magneten
            inkepingenOpVel(a, stuklijst, instelling.stukLetter),
            // H30, OP5: de gaten en uitsparingen met hun plaatsmaten en maat; 27.35, BO11: de kruisjes van de boorgaten met hun twee maten
            [...gatenOpVel(a, stuklijst, instelling.stukLetter), ...kruisjesOpVel(a, boorgaten, stuklijst, instelling.stukLetter)],
          ),
      });
    }
    if (magPrinten(keuze, "grijsbord")) {
      // P2, P5, P7: tegels met inhoud, na de aftekentekeningen
      const ind = verdeelInTegels(a.vel);
      const tegels = tegelsMetInhoud(ind, inhoudVan(a));
      const codes = new Set(tegels.map((x) => x.code));
      const tt = { printinstructie: tk.t("print.instructie"), controle: tk.t("print.controle"), overzicht: tk.t("print.overzicht"), titel, getal: tk.g, ...(boorgaten ? { codes: tk.t("boren.codeZin") } : {}) }; // 27.35, FA13, BO11: de codes op de tegels
      print.push({ titel: `${tk.t("print.overzicht")} – ${titel}`, maak: () => overzichtSvg(a, ind, tegels, KARTON_VEL, tt) });
      for (const tegel of tegels) {
        print.push({ titel: `${tegel.code} – ${titel}`, formaat: ind.oriëntatie, maak: () => tegelSvg(a, ind, tegel, KARTON_VEL, tt, codes, inkepingenOpVel(a, stuklijst, instelling.stukLetter), [...gatenOpVel(a, stuklijst, instelling.stukLetter), ...kruisjesOpVel(a, boorgaten, stuklijst, instelling.stukLetter)]) }); // H28, MG9; H30, OP5; 27.35, BO11
      }
    }
  });
  return { inhoud, print };
}

/**
 * H20 (HL1–HL10): handleiding van een template uit de stappenbibliotheek. Volgorde (HL10): voorblad → snijoverzicht →
 * bouw- en bekleedstappen → aftekentekeningen grijsbord → papier → linnen → print 1:1.
 */
export function maakTemplateHandleiding(ontwerp: Ontwerp, parametrisch: TemplateResultaat, taal: Taal, keuze: Exportkeuze = { aftekening: true, print: false }): Handleiding {
  const { paginas, pastNiet } = handleidingDelen(ontwerp, parametrisch, taal, keuze);
  return { paginas: paginas.map((p) => ({ titel: p.titel, svg: p.maak(), ...(p.formaat ? { formaat: p.formaat } : {}) })), pastNiet };
}

/** Het voorblad: de blokken van de doos dicht en open (de twee beelden bovenaan). */
export function voorbladStanden(ontwerp: Ontwerp, r: TemplateResultaat, ook: Blok3D[] = []): { dicht: Blok3D[]; open: Blok3D[] } {
  // ZN3, V619: ook de koppen van de splitpennen (alleen de zwenkniveaus hebben ze)
  // WS4 (0.9.7, stap C1; V722): `ook`: de stroken linnen, zoals in de stap "Klaar"
  const werkstuk = [...werkstukBlokken(r), ...koppenVan(r), ...ook];
  // 27.33, HZ4 (0.9.7, V659): de lussen van een losse bak liggen plat onder het deksel of de klep (MR20)
  const dicht = doosDicht(ontwerp, r, standVan(r, 0, werkstuk));
  // H27.31, V589 (0.9.6, stap E): bij de basis toren staat het deksel naast de open toren, zoals in de stap "Klaar"
  // O-097-9 (0.9.7, stap C2; V812): ligt er ook open nog iets op een losse bak, dan liggen haar lussen plat (zoals in "Klaar")
  const open = lussenOnderPlat(inHelften(ontwerp) ? torenOpen(r, werkstuk) : standVan(r, vormVan(r).openStand ? openStand(r) : 1, werkstuk), bakBlokken(r));
  return { dicht, open };
}

/**
 * WS4, O-096-94 (0.9.7, stap C1; V722): de beelden van het voorblad met al het papier en linnen in kleur. De kleur komt
 * uit het beeldmodel (de laatste stap, "Klaar"); de stand is die van `voorbladStanden` (AZ4: open is de stand van de 3D-weergave).
 */
export function voorbladBeelden(ontwerp: Ontwerp, r: TemplateResultaat, model: Beeldmodel, tk: HandleidingTeksten): VoorbladBeeld {
  const klaar = model.stappen.at(-1)?.beelden ?? [];
  const delen = new Map([...klaar].reverse().flatMap((b) => b.delen.map((d): [string, BeeldDeel] => [d.blok.id, d])));
  const standen = voorbladStanden(ontwerp, r, [...delen.values()].map((d) => d.blok).filter(isStrook));
  // O7, WS5: papier dat als los paneel op een zijvlak ligt (de omslag om het front van een lade), kleurt hier dat zijvlak, als
  // het paneel er (bijna) heel op ligt; ook bij de gelijke lades: "Klaar" kent het paneel alleen van de lade die de stap toont
  const panelen = new Map<string, NonNullable<BeeldDeel["bekleed"]>>();
  for (const p of klaar.flatMap((b) => b.papier)) {
    const [id, index] = p.vastOp?.split("#") ?? [];
    const blok = id === undefined ? undefined : delen.get(id)?.blok;
    const vlak = blok && vlakkenVan(blok).find((v) => v.index === Number(index));
    if (!blok || !vlak || oppervlak(p.punten) < 0.8 * oppervlak(vlak.punten)) continue;
    const eigen = (r.lades ?? []).find((l) => l.blokken.includes(blok.id));
    const gelijk = eigen ? (r.lades ?? []).filter((l) => l.blokken.length === eigen.blokken.length).map((l) => l.blokken[eigen.blokken.indexOf(blok.id)]!).filter((x) => delen.get(x)?.blok.code === blok.code) : [];
    for (const x of new Set([blok.id, ...gelijk])) panelen.set(x, [...(panelen.get(x) ?? []), { index: vlak.index, materiaal: p.materiaal }]);
  }
  return (stand, kader) => {
    if (!klaar.length) return undefined;
    const beeld = nieuwBeeld(0, 0, { soort: "controleren", camera: "boven-voor-rechts", groep: "voorblad", zin: { sleutel: "" }, delen: standen[stand].map((heel) => {
      // O-097-10 (0.9.7, stap C2; V748): ook hier ligt het gelijmde eind van de trekker onder het binnenpapier van de klep
      const blok = /^trekker\..+\.onder$/.test(heel.id) ? inPlaat(heel) : heel;
      const d = delen.get(lusBron(blok.id)) ?? delen.get(blok.id);
      const eigen = d?.bekleed ?? [];
      const bekleed = [...eigen, ...(panelen.get(d?.blok.id ?? "") ?? []).filter((x) => !eigen.some((y) => y.index === x.index))];
      return { blok, rol: "rest" as const, ...(bekleed.length ? { bekleed } : {}), ...(d?.dekking ? { dekking: d.dekking } : {}) };
    }) });
    return beeldSvg(beeld, { ...tekenInstelling(model, tk, kader), letter: false, klein: true });
  };
}

/** De oppervlakte van een vlakke veelhoek in de ruimte (mm²). */
function oppervlak(p: readonly Vec3[]): number {
  const s: Vec3 = [0, 0, 0];
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length]!;
    s[0] += a[1] * b[2] - a[2] * b[1];
    s[1] += a[2] * b[0] - a[0] * b[2];
    s[2] += a[0] * b[1] - a[1] * b[0];
  });
  return Math.hypot(...s) / 2;
}

/**
 * Bouwplan 0.8.4, EX3, EX4: de pagina's van de export, elk met zijn deel (handleiding, grijsbord, papier, print) en
 * pas getekend bij `maak()` (het voorbeeld in Export). Zelfde volgorde en inhoud als de PDF (HL10).
 */
export function handleidingDelen(ontwerp: Ontwerp, parametrisch: TemplateResultaat, taal: Taal, keuze: Exportkeuze = { aftekening: true, print: false }): { paginas: LuiePagina[]; pastNiet: string[] } {
  const tk = tekstenVan(taal, ontwerp, parametrisch);
  const hand = keuze.handleiding === undefined ? { voorblad: true, snijoverzicht: true, uitleg: true } : keuze.handleiding;
  const t = ontwerp.instellingen.t ?? standaardInstellingen.t;
  // H14, F1: één effectieve stuklijst voor voorblad, snijoverzicht, stappen en grijsbordindeling
  const stuklijst = effectieveStuklijst(ontwerp, parametrisch);
  const papier = berekenPapier(ontwerp, parametrisch);
  // H8.7, VB1 (plan 0.6.1): de tekeningen (voorblad, stappen) met de blokken zoals in 3D: uitzonderingen en vrije delen
  const r: TemplateResultaat = ontwerp.onderdelen ? { ...parametrisch, blokken: pasOnderdelenToe(parametrisch.blokken, ontwerp.onderdelen) } : parametrisch;
  const inhoud: (Pagina & { deel: Exportdeel })[] = [];
  const bij = (deel: Exportdeel, lijst: Pagina[]) => inhoud.push(...lijst.map((p) => ({ ...p, deel })));

  // HL2: voorblad met papier per paletrol (linnen als rol of vel)
  const papierLijst: PapierInfo[] = papier
    .filter((x) => x.keuzes.length > 0)
    .map((x) => ({
      naam: x.papier.naam,
      kleur: x.papier.kleur,
      linnen: x.papier.soort === "linnen",
      oppervlak: Math.ceil(x.keuzes.reduce((s, k) => s + k.optie.delen.reduce((a, d) => a + d.b * d.h, 0), 0) / 100),
      vellen: x.rol
        ? tk.t("stuklijst.rol", { b: tk.g(x.rol.breedte), cm: tk.g(x.rol.lengteCm) })
        : x.status === "geen-maat"
          ? x.minimaleVelmaat
            ? tk.t("stuklijst.minVel", { b: tk.g(x.minimaleVelmaat.breedte), h: tk.g(x.minimaleVelmaat.hoogte) })
            : ""
          : tk.t("stuklijst.vellen", { n: String(x.vellen.length) }),
      vlakken: x.vlakken.map((v) => laagNaam(tk, v.vlak)),
    }));
  // H29, MD22, IZ9 (bouwplan 0.8.7): het vouwkarton van de inzetten, eigen groep in de stuklijst en eigen vellen
  const vouwkarton = berekenVouwkarton(ontwerp, r);
  const vouwkartonLijst: VouwkartonInfo[] = vouwkarton.map((x) => ({
    naam: x.papier.naam,
    kleur: x.papier.kleur,
    vellen: x.status === "past-niet" ? "" : tk.t("stuklijst.vellen", { n: String(x.vellen.length) }),
    delen: (r.vouwkarton ?? [])
      .filter((d) => vouwkartonVan(ontwerp, d.materiaal) === x.papier)
      .map((d) => `${d.code}  ${tk.t("stuklijst.vouwkartonDeel", { naam: tk.rompen ? tk.rompen.vlak(d.id, (id) => inzetNaam(tk, id)) : inzetNaam(tk, d.id), l: tk.g(d.uitslag.lengte), b: tk.g(d.uitslag.breedte), n: String(d.aantal) })}`),
  }));
  const { dicht, open } = voorbladStanden(ontwerp, r);
  // GB4: het voorblad noemt de vellen grijsbord ("4 × A5, 1 × A4, dikte 2")
  // GB8, GB13 (plan 0.6.1): de gekozen formaten (standaard, A4 of een eigen formaat) en de velrand
  const { formaten, instelling } = grijsbordKeuze(ontwerp.grijsbord, ontwerp.template, ontwerp.looprichting);
  const reeksen = grijsbordPerDikte(stuklijst, formaten, instelling);
  // PH-092-1 (0.9.7, stap C1; V724): bij meer dikten één keer "Grijsbord" en elke dikte met mm; één dikte: zoals GB4
  const perDikte = reeksen
    .map((x) => {
      const tel = new Map<string, number>();
      for (const v of x.vellen) tel.set(v.naam, (tel.get(v.naam) ?? 0) + 1);
      return tk.t(reeksen.length > 1 ? "grijsbord.perDikte" : "grijsbord.voorblad", { vellen: [...tel].map(([n, k]) => `${k} × ${n}`).join(", "), dikte: tk.g(x.dikte) });
    })
    .join(" · ");
  const grijsbordRegel = reeksen.length > 1 ? tk.t("grijsbord.voorbladDikten", { reeksen: perDikte }) : perDikte;
  const velVan = new Map<string, number[]>();
  let nr = 0;
  for (const x of reeksen) for (const v of x.vellen) {
    nr++;
    for (const d of v.aftekening.delen) velVan.set(d.deel.naam, [...new Set([...(velVan.get(d.deel.naam) ?? []), nr])]);
  }
  const grijsMeldingen = reeksen.flatMap((x) => x.meldingen).map((m) => tk.t(`melding.${m.code}`, m.waarden));
  let kleurBeeld: VoorbladBeeld | undefined;
  if (hand && hand.voorblad)
    bij("handleiding", [{ titel: ontwerp.naam, maak: (voet) => voorbladTemplate(ontwerp.naam, r, { dicht, open }, tk, voet, stuklijst, papierLijst, [grijsbordRegel, ...grijsMeldingen], kaartNaam(ontwerp), vouwkartonLijst, kleurBeeld) }]);
  // HL3: snijoverzicht grijsbord (pagina 2)
  if (hand && hand.snijoverzicht) {
    // H27.23, LP2 (V309): de kolom Looprichting noemt de looprichting die de gebruiker voor een kartondeel vastzette
    const snij = snijoverzicht(stuklijst, instelling.looprichting);
    bij("handleiding", [{ titel: tk.t("snijoverzicht.kop"), maak: (voet) => snijoverzichtPagina(ontwerp.naam, r.template, snij, tk, voet, velVan, instelling.velrand ?? 0) }]);
  }

  // W9 (plan 0.8, AR1, AR2, AR4): de legenda (LY7) en de stappagina's uit het beeldmodel (H25), na het voorblad en het
  // snijoverzicht. N45: een harde fout van de recepten (geen vrije baan) stopt de export.
  if (hand) {
    const nieuw = paginas08(ontwerp, r, taal, hand.uitleg ? {} : { legenda: false });
    if (nieuw.fouten.length) throw new Error(nieuw.fouten.join("\n"));
    kleurBeeld = voorbladBeelden(ontwerp, r, nieuw.model, tk);
    bij("handleiding", nieuw.inhoud);
  }

  // HL10: aftekentekeningen grijsbord → papier → linnen → print 1:1
  // 27.35, BO8, BO11: de boorgaten van de vorm (alleen bij de werkwijze boren; anders undefined: BO12)
  const grijs = grijsbordPaginas(stuklijst, tk, keuze, t, formaten, instelling, vormVan(parametrisch).boorgaten?.(parametrisch));
  bij("grijsbord", grijs.inhoud);
  const gesorteerd = [...papier.filter((x) => x.papier.soort !== "linnen"), ...papier.filter((x) => x.papier.soort === "linnen")];
  const papierDeel = papierPaginas(gesorteerd, tk, keuze, herzien(ontwerp), herzien(ontwerp));
  bij("papier", papierDeel.inhoud);
  // MD22: de vellen vouwkarton na het papier (aftekening en print 1:1, H6)
  // V296: de inzetten met een vorm uit een SVG (SV8, `bron: "svg"`)
  const metMal = new Set((r.vouwkarton ?? []).filter((d) => d.uitslag.uitsnedes.some((u) => u.svgNaam !== undefined)).map((d) => d.id));
  const vouwDeel = papierPaginas(vouwkarton, tk, keuze, false, herzien(ontwerp), metMal);
  bij("papier", vouwDeel.inhoud);
  bij("print", [...grijs.print, ...papierDeel.print, ...vouwDeel.print]);
  const totaal = inhoud.length;
  return {
    paginas: inhoud.map((p, i) => ({
      titel: p.titel,
      deel: p.deel,
      ...(p.formaat ? { formaat: p.formaat } : {}),
      maak: () => p.maak(tk.t("handleiding.voet", { naam: ontwerp.naam, n: String(i + 1), totaal: String(totaal) })),
    })),
    pastNiet: [...papierDeel.pastNiet, ...vouwDeel.pastNiet],
  };
}

/**
 * H20, HL1: één ingang voor de handleiding van elk ontwerp. De kraagdoos heeft zijn eigen stappen (de norm); de
 * vanaf 0.6 (N16) ook de bakkentoren: alle templates gebruiken de generator van H20.
 */
export function maakHandleidingVan(ontwerp: Ontwerp, r: TemplateResultaat, taal: Taal, keuze: Exportkeuze = { aftekening: true, print: false }): Handleiding {
  // OD1, SC-d (plan 0.6.1): een blok zonder onderdeel is een harde fout; geen PDF met ontbrekende stappen
  const fout = r.meldingen.find((m) => m.code === "blok-zonder-onderdeel");
  if (fout) throw new Error(vul(vertaal(taal, "melding.blok-zonder-onderdeel"), { blokken: String(fout.waarden?.blokken ?? "") }));
  return maakTemplateHandleiding(ontwerp, r, taal, keuze);
}

/** EX4: zoals maakHandleidingVan, maar de pagina's worden pas getekend als het voorbeeld ze vraagt. */
export function handleidingLui(ontwerp: Ontwerp, r: TemplateResultaat, taal: Taal, keuze: Exportkeuze = { aftekening: true, print: false }): { paginas: LuiePagina[]; pastNiet: string[] } {
  const fout = r.meldingen.find((m) => m.code === "blok-zonder-onderdeel");
  if (fout) throw new Error(vul(vertaal(taal, "melding.blok-zonder-onderdeel"), { blokken: String(fout.waarden?.blokken ?? "") }));
  return handleidingDelen(ontwerp, r, taal, keuze);
}
