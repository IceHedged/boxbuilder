// H27, 27.35 BO11, BO14, BO17, AK3, AK4, KA3 (0.9.12, fase E): wat bij een stap van de zwenkdoos onder "Let op" staat: de code op elk
// deel, welk paar gaten nu aan de beurt is, de vulringen, de omslag bij het prikken en het kantelen. Dit bestand hoort bij de
// lichte laag: geen import van de regels. Zuivere functies, geen DOM. Alle maten in mm.
import type { Tekst } from "../../kern/handleiding";
import { P } from "../../kern/ontwerp";
import type { TemplateResultaat } from "../../kern/templates/type";
import { boorgatenInBlokken, boorgatTelling } from "./boorgaten";
import { ARM_DEEL, bakkenOp, deelVan, type Zwenkbak } from "./splitpennen";

type Doos = Pick<TemplateResultaat, "modulair" | "blokken" | "karton"> & Partial<Pick<TemplateResultaat, "meldingen">>;
const mm = (x: number) => String(Math.round(x * 10) / 10).replace(".", ",");
/** De namen van de samenvoegingen met armen (boorstap.ts, SAMEN). */
const [ARMEN, BAKKEN] = ["armenOpDoos", "bakkenOpArmen"];
const ouderVan = (id: string): string | undefined => { const s = [ARMEN, BAKKEN].find((x) => id === x || id.startsWith(`${x}.`)); return s === undefined ? undefined : id.slice(s.length + 1); };

/** KA3, KA4: de melding dat de doos open (en vol) kan kantelen, ook voor de bouwer: zij staat anders alleen in de app. */
export function kantelNotities(r: Doos): Tekst[] {
  const codes = (r.meldingen ?? []).map((m) => m.code).filter((c) => c.includes("opbouwKantelt"));
  return codes.length ? [{ sleutel: codes.some((c) => c.endsWith("Leeg")) ? "nodig.kanteltLeeg" : "nodig.kantelt" }] : [];
}

/** FA24: heeft een trap van deze doos geen stopnok? */
export const zonderNok = (r: Pick<Doos, "modulair">): boolean => (r.modulair?.zwenk?.trappen ?? []).some((x) => !x.nokken.length);
/** FA24, AT4: zonder stopnok blijft de trap niet vanzelf open staan: bij de stappen waarin zij open staat. */
export const nokNotities = (r: Pick<Doos, "modulair">): Tekst[] => (zonderNok(r) ? [{ sleutel: "nodig.trapZonderNok" }] : []);

/** BO11, BO14: bij "Karton snijden": de code op elk deel (wanden met dezelfde maat verschillen soms alleen in hun gaten), dan de kruisjes: de strips en de armen worden pas daarna gelijmd. AK4: de plaatjes van de vulringen. */
export function kartonNotities(r: Doos, boren: boolean): { hulp?: Tekst[]; notities?: Tekst[] } | undefined {
  const gaten = boren && boorgatTelling(r).totaal > 0;
  const ringen = r.modulair!.zwenk!.bakken.filter((b) => b.maten?.buiten);
  // (twee ringen per arm: bij de splitpen in de ouder en bij die in de bak)
  const perMaat = new Map<string, { n: number; m: NonNullable<Zwenkbak["maten"]> }>();
  for (const b of ringen) {
    const k = `${b.maten!.breedte}|${b.maten!.gat}`;
    perMaat.set(k, { n: (perMaat.get(k)?.n ?? 0) + 2 * b.armen.length * ringLagen(r, b), m: b.maten! });
  }
  // FA25: de strips van een trap onder een kap liggen ook op vulringen, één per strip
  const trapRingen = (r.modulair!.zwenk!.trappen ?? []).filter((x) => x.spleet !== undefined);
  const notities: Tekst[] = [
    ...(gaten ? [{ sleutel: "nodig.codeOpDeel" }, { sleutel: "nodig.kruisOver" }] : []),
    ...[...perMaat.values()].map(({ n, m }) => ({ sleutel: "nodig.vulringSnijden", waarden: { n: String(n), b: mm(m.breedte), d: mm(m.gat) } })),
    ...trapRingen.map((x) => ({ sleutel: "nodig.kapVulringSnijden", waarden: { n: String(x.strips.length * plaatjes(r, x.spleet!)), b: mm(x.strip.breedte), d: mm(x.splitpen.gat) } })),
  ];
  return notities.length ? { ...(gaten ? { hulp: [{ sleutel: "hulp.potlood" }] } : {}), notities } : undefined;
}

/** AT3, BO17: bij een trap liggen de gaten hoog in de wand, vlak onder de omslag van het buitenpapier. ZN3: de uitleg van een bakje heeft geen plaats meer voor "niet te vast". */
export const omslagNotities = (soort: "nok" | "strips" | "bakjes" | undefined): Tekst[] => (soort === "strips" || soort === "bakjes" ? [{ sleutel: "nodig.omslagGat" }, ...(soort === "bakjes" ? [{ sleutel: "nodig.lichtDraaien" }] : [])] : []);

/**
 * BO17, AK3 (meer lagen): de wand van een bak die zelf een bak draagt, heeft twee paar gaten. De notitie noemt welk paar nu aan de beurt is,
 * naar zijn plaats (bij de buitenkant, of bij het midden van de doos), met de maat op de beklede bak vanaf haar buitenkant als hulp. Bij de stap van
 * de bak zelf het paar waar zij aan hangt; bij de stap van de armen op haar wanden het andere.
 */
export function gatenParen(r: Doos, id: string): Tekst[] {
  const ouder = ouderVan(id);
  if (ouder === undefined) return [];
  const plan = r.modulair!.zwenk!;
  const opWand = id.startsWith(ARMEN!);
  const wie = opWand ? plan.bakken.filter((b) => ouder !== "" && deelVan(r, b.romp) === ouder && b.armen.length) : bakkenOp(r, ouder);
  const gedaan = new Set<string>();
  return wie.flatMap((bak): Tekst[] => {
    const deel = deelVan(r, bak.romp);
    const draagt = plan.bakken.find((b) => b.maten?.ouder === bak.romp && b.armen.length);
    if (gedaan.has(deel) || !draagt) return [];
    gedaan.add(deel);
    const wand = r.blokken.filter((b) => b.materiaal === "karton" && b.groep === "bak" && b.id.startsWith(bak.voor));
    const eind = bak.kant === "links" ? Math.min(...wand.map((b) => b.min[0])) - P : Math.max(...wand.map((b) => b.max[0])) + P;
    const paar = (xs: number[]) => [...new Set(xs.map((x) => Math.round(Math.abs(x - eind) * 10) / 10))].sort((a, b) => a - b);
    const [zelf, erop] = [paar(bak.armen.map((x) => x.inBak[0])), paar(draagt.armen.map((x) => x.inDoos[0]))];
    const [nu, ander] = opWand ? [erop, zelf] : [zelf, erop];
    const code = r.blokken.find((x) => x.id === boorgatenInBlokken(r).find((g) => g.blok.startsWith(bak.voor) && r.blokken.find((b) => b.id === g.blok)?.groep !== ARM_DEEL)?.blok)?.code ?? wand.find((b) => b.max[0] - b.min[0] > b.max[2] - b.min[2] && b.max[1] - b.min[1] > 5)?.code ?? "";
    return [{ sleutel: `nodig.gatenPaar${opWand ? "Armen" : ""}`, sleutels: { waar: nu[0]! < ander[0]! ? "gatenpaar.buitenkant" : "gatenpaar.midden" }, waarden: { code, a: mm(nu[0]!), b: mm(nu[1] ?? nu[0]!), laag: String(draagt.maten?.laag ?? 2) } }];
  });
}

/** FA25: zoveel plaatjes grijsbord vullen de ruimte tussen een strip en de wand (zoals in de stuklijst). */
function plaatjes(r: Doos, spleet: number): number {
  const bodem = r.blokken.find((b) => b.groep === "bak" && b.materiaal === "karton" && !b.prisma);
  return bodem ? Math.max(1, Math.round(spleet / Math.min(...[0, 1, 2].map((i) => bodem.max[i]! - bodem.min[i]!)))) : 1;
}

/** AK4: zoveel plaatjes grijsbord op elkaar zijn even dik als de afstand tussen de arm en de wand. */
function ringLagen(r: Doos, bak: Zwenkbak): number {
  const laag = r.blokken.find((b) => b.id === bak.armen[0]?.blokken[0]);
  return laag ? Math.max(1, Math.round(bak.maten!.buiten! / Math.abs(laag.max[2] - laag.min[2]))) : 1;
}

/**
 * AK4 (voorlopig): armen die verder naar buiten liggen dan de wand, rusten op een vulring bij elke splitpen: plaatjes grijsbord uit de
 * rest, even dik als een beklede arm. Zonder ring trekt de splitpen de arm scheef.
 */
export function vulringen(r: Doos, id: string): Tekst[] {
  const ouder = ouderVan(id);
  const bakken = ouder === undefined ? [] : bakkenOp(r, ouder).filter((b) => b.maten?.buiten);
  const bak = bakken[0];
  if (!bak) return [];
  return [{ sleutel: "nodig.vulring", waarden: { n: String(bakken.reduce((s, b) => s + b.armen.length, 0)), lagen: String(ringLagen(r, bak)), b: mm(bak.maten!.breedte), d: mm(bak.maten!.gat) } }];
}
