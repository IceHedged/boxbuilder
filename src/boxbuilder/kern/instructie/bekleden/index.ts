// H25.6.2 (plan 0.8, BR1–BR9): de recepten voor bekleden. Eén recept per vlaktype (BR3), met handelingen op rollen
// (BR1, BR2). Het eerste beeld is het echte vel (BR4); papier gaat nooit door karton (BR5); binnen bekleden met een
// voorgevouwen vel (BR6); elk beeld verandert iets (BR7); elk vel zijn eigen beelden (BR8). Geen opvulbeeld.
// De rondes en vouwstanden komen uit vouw() en platBij() (AR3). Geen DOM.
//
// Let op (W2, plan 0.8 risico's): de rol van een paneel komt nu nog uit de geometrie van de vouw (rolVan). BR1 zet
// de rol in de uitslaggenerator (W7); dan vervalt rolVan.
import { GROEP_ARM, vormVan } from "../../contract/vormen";
import { velPlaat } from "../../bekleding/velnaam"; import { handvatBekleden } from "../handvat";
import type { Bekledingsvlak } from "../../bekleding/vlakken";
import { SCHOT_FLAP, vanDeGoedeKant } from "../../bekleding/vormen";
import { opElkePlaat } from "../scharnier";
import { plekOpVel } from "../plek";
import { draaiBeeld, standTussen } from "../geheel";
import { standVan } from "../../stand";
import { binnenVeelhoek, gatRingen, platBij, rondes as vouwRondes, vouw, lokaal, oppervlak2, VOUWSOORT, vouwSoortVan, BINNENKRUIS, BINNENKRUIS_DEKSEL, type Geplaatst, type Paneel, type VouwSoort } from "../../bekleding/vouwreeks";
import { context, handleidingBlokken, klepAanDoos, stapBlokken } from "../../handleiding";
import { bekleedRechtop, kantelen, lidSleutel, omdraaien, opTafel, ringOmVeelhoek } from "../../onderdelen";
import { draaiMat, EENHEID, inverseMat, matMaal, matPunt, matRichting, omhulling, transformeer, type Blok3D, type Mat, type Vec3 } from "../../ruimte";
import type { Uitslagdeel } from "../../uitslag";
import { vlakIndexen, vlakkenVan } from "../../zicht";
import type { Beeld, BeeldPapier } from "../handeling";
import { doorsnedeOppervlak, dot, eenheid, hoekenVanOmtrek, lengte, papierBuitenKarton, papierInKarton, maal, midden, middenVan, min, plus, verplaats, voorPunt } from "../geometrie";
import { isKorteWand } from "../../plaatnamen";
import { isStrook, Beelden, delenVan, g, herzien, kantelPijl, kantelTeken, naamOpTekening, nieuweVorm096, opsomming, zin, type ReceptContext } from "../recept";
import { eindRichting, vouwenMet, vouwVan } from "../vouw";
import { vlakOnderPaneel } from "../werkstuk";
import { KNIP_ZINNEN } from "../tekens";
import { kastBinnenVel } from "./kastbinnen";
import { GROEP_LADEPLANK } from "../../modulair/module/ladeplank";
import { inHelften } from "../../modulair/romp-los";

/** BR3: de vlaktypen met een recept (alle soorten van VOUWSOORT). */
export const RECEPTEN: ReadonlySet<string> = new Set(Object.keys(VOUWSOORT));

type Rol = "bodem" | "langeWand" | "korteWand" | "wand" | "flap" | "omslag" | "plaat" | "strook" | "overlap" | "inkeping" | "paneel" | "rand" | "klep";

const graden = (h: number) => Math.abs((h * 180) / Math.PI);
const breedteVan = (p: Paneel) => Math.max(...p.punten.map((q) => q.x)) - Math.min(...p.punten.map((q) => q.x));
const hoogteVan = (p: Paneel) => Math.max(...p.punten.map((q) => q.y)) - Math.min(...p.punten.map((q) => q.y));
/**
 * Stap H (0.9.5, paginacontrole P1; H2, BR7e): de baan van de wanden op een strook (y van de bovenrand tot de onderrib), uit
 * de vouwlijnen op de hoeken. Bij een laag bakje (13 hoog) is de omslag hoger dan de wand, en nam het recept de omslag
 * voor de wand. Alleen voor de strook van een ontwerp met een lade van 0.9.5 (G22).
 */
type MetBaan = Uitslagdeel & { baan?: [number, number] };
const baanVan = (u: Uitslagdeel) => (u as MetBaan).baan;
function metBaan(u: Uitslagdeel): Uitslagdeel {
  const ribben = u.vouwlijnen.filter((l) => Math.abs(l.van.x - l.naar.x) < 1e-6).map((l) => [Math.min(l.van.y, l.naar.y), Math.max(l.van.y, l.naar.y)] as [number, number]);
  const baan = ribben.sort((a, b) => b[1] - b[0] - (a[1] - a[0]))[0];
  return baan ? { ...u, baan } as MetBaan : u;
}
/**
 * V852 (O-097-37): de hoogte van de wandbaan van een strook: de baan tussen twee doorlopende vouwlijnen (samen meer dan de helft
 * van de lengte) waarin de staande vouwlijnen lopen. Een omslag heeft daar een inkeping. Zonder zulke lijnen: 0.
 */
function wandBaan(u: Uitslagdeel): number {
  const lang = new Map<number, number>();
  // (bij een veelhoek staan de hoeken als hulpvouwen op het vel, VH8)
  const staand = [...u.vouwlijnen, ...(u.hulpvouwen ?? [])].filter((l) => Math.abs(l.van.x - l.naar.x) < 1e-6);
  for (const l of u.vouwlijnen) if (Math.abs(l.van.y - l.naar.y) < 1e-6) {
    const y = Math.round(l.van.y * 100) / 100;
    lang.set(y, (lang.get(y) ?? 0) + Math.abs(l.naar.x - l.van.x));
  }
  const ys = [0, ...[...lang].filter(([, l]) => l > 0.5 * u.breedte).map(([y]) => y).sort((a, b) => a - b), u.hoogte];
  if (!staand.length || ys.length < 3) return 0;
  const banen = ys.slice(1).map((y1, i) => {
    const y0 = ys[i]!;
    return { h: y1 - y0, s: staand.reduce((som, l) => som + Math.max(0, Math.min(y1, Math.max(l.van.y, l.naar.y)) - Math.max(y0, Math.min(l.van.y, l.naar.y))), 0) / Math.max(y1 - y0, 1e-6) };
  });
  return banen.sort((a, b) => b.s - a.s || b.h - a.h)[0]!.h;
}
/** Een paneel zo hoog als een wand: hoger dan 40 % van de strook; met een baan: het ligt in die baan en vult haar. */
const wandHoog = (p: Paneel, u: Uitslagdeel): boolean => {
  const b = baanVan(u);
  // (V852; O-097-37: bij een laag deksel is de omslag van 15 ook meer dan 40 % van de strook: een wand vult de wandbaan)
  if (!b) return hoogteVan(p) > u.hoogte * 0.4 && hoogteVan(p) > 0.9 * wandBaan(u);
  const ys = p.punten.map((q) => q.y);
  return Math.min(Math.max(...ys), b[1]) - Math.max(Math.min(...ys), b[0]) > 0.6 * (b[1] - b[0]) && Math.min(...ys) > b[0] - 3 && hoogteVan(p) < 1.5 * (b[1] - b[0]) + 3;
};
/**
 * H27.31, SI1, V608 (0.9.6, stap E): het kruisvel van een gevuld los deksel is per wand `d` langer (Ho + d, V536): dat stuk gaat
 * over de rand van de vulling. In de beelden ligt het vel op het karton (zoals bij een gevulde klep) en steekt de vulling erboven
 * uit: de wanden van het vel zijn daar zonder die `d` getekend. De maat van het vel, de uitslag en de aftekening blijven Ho + d.
 */
function zonderVulling(u: Uitslagdeel, d: number): Uitslagdeel {
  const as = (k: "x" | "y") => {
    // (de vouwen om het bovenvlak: de langste vouwen dwars op deze as; de wand begint daar)
    const l = u.vouwlijnen.filter((z) => Math.abs(z.van[k] - z.naar[k]) < 1e-6).map((z) => z.van[k]);
    const m = (k === "x" ? u.breedte : u.hoogte) / 2;
    const [a, b] = [Math.max(...l.filter((w) => w < m)), Math.min(...l.filter((w) => w > m))];
    return (w: number) => (w <= a - d ? w + d : w < a ? a : w >= b + d ? w - d : w > b ? b : w);
  };
  const [fx, fy] = [as("x"), as("y")];
  const P = <T extends { x: number; y: number }>(q: T): T => ({ ...q, x: fx(q.x), y: fy(q.y) });
  const L = (l: Uitslagdeel["vouwlijnen"]) => l.map((z) => ({ ...z, van: P(z.van), naar: P(z.naar) }));
  return { ...u, contour: u.contour.map(P), vouwlijnen: L(u.vouwlijnen), hulpvouwen: L(u.hulpvouwen) };
}
const lijnLengte = (x: Geplaatst) => (x.scharnier ? Math.hypot(x.scharnier.naar.x - x.scharnier.van.x, x.scharnier.naar.y - x.scharnier.van.y) : 0);
const richting = (x: Geplaatst) => (x.scharnier ? (Math.abs(x.scharnier.naar.x - x.scharnier.van.x) >= Math.abs(x.scharnier.naar.y - x.scharnier.van.y) ? "x" : "y") : "geen");

const richtingVan = (x: Geplaatst) => richting(x);

/**
 * BR1, O3 (plan 0.8.1, P2): de naam van het basispaneel komt uit de uitslag, niet uit de soort van de vouw. Een kruis
 * en een deel "bodem" liggen op de bodem; een strook, een band, een stuk "wand…" en het vel van een kraag liggen op een
 * wand; een strook binnenlinnen is een strook; elk ander deel (een stuk op één plaat) is een plaat.
 */
/**
 * V636 (4): de knip van een plat vel bij de hoek (max x, max z) van de plaat: het driehoekje van het vel dat in die hoek
 * begint. Geeft de hoek van de plaat op de hoogte van het vel en de afstand van die hoek tot de knip (haaks erop).
 */
function knipBijHoek(panelen: Vec3[][], plaat: { min: Vec3; max: Vec3 }): { hoek: Vec3; afstand: number } | undefined {
  for (const pts of panelen) {
    if (pts.length < 3) continue;
    const i = pts.findIndex((q) => Math.abs(q[0] - plaat.max[0]) < 0.01 && Math.abs(q[2] - plaat.max[2]) < 0.01);
    if (i < 0) continue;
    if (pts.some((q) => q[0] < plaat.max[0] - 0.01 || q[2] < plaat.max[2] - 0.01)) continue;
    // de knip: de schuine rand van het hoekstuk. Een driehoekje (de knip loopt van hoek tot hoek van de omslag) heeft er
    // één (de arm van de zwenkdoos, V886); ligt de knip verder van de plaat (N10), dan is het hoekstuk een vijfhoek
    for (let k = 0; k < pts.length; k++) {
      const [a, e] = [pts[k]!, pts[(k + 1) % pts.length]!];
      if (k === i || (k + 1) % pts.length === i) continue;
      if (Math.abs(e[0] - a[0]) < 0.01 || Math.abs(e[2] - a[2]) < 0.01) continue;
      const l = Math.hypot(e[0] - a[0], e[2] - a[2]);
      const hoek = pts[i]!;
      return { hoek, afstand: Math.abs((e[0] - a[0]) * (a[2] - hoek[2]) - (a[0] - hoek[0]) * (e[2] - a[2])) / l };
    }
  }
  return undefined;
}

/**
 * V709 (0.9.7, stap C1; O-095-6; N10, ZN2, BK2): de hoekmarge van een vel met vier afgeknipte hoeken, zoals het gesneden
 * wordt: van de hoek van de plaat (waar de buitenste vouwlijnen elkaar snijden) haaks op de knip. Eén maat voor alle hoeken,
 * anders undefined.
 */
export function hoekmargeVanVel(u: Pick<Uitslagdeel, "contour" | "vouwlijnen"> & Partial<Pick<Uitslagdeel, "hulpvouwen">>): number | undefined {
  const xs = u.contour.map((q) => q.x), ys = u.contour.map((q) => q.y);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  // (bij een veelhoek staan de hoeken als hulpvouwen op het vel, VH8)
  const staand = [...u.vouwlijnen, ...(u.hulpvouwen ?? [])].filter((l) => Math.abs(l.van.x - l.naar.x) < 0.01).map((l) => l.van.x);
  const liggend = u.vouwlijnen.filter((l) => Math.abs(l.van.y - l.naar.y) < 0.01).map((l) => l.van.y);
  if (!staand.length || !liggend.length) return undefined;
  const marges: number[] = [];
  u.contour.forEach((a, i) => {
    const b = u.contour[(i + 1) % u.contour.length]!;
    const [dx, dy] = [Math.abs(b.x - a.x), Math.abs(b.y - a.y)];
    if (dx < 0.01 || Math.abs(dx - dy) > 0.01) return;
    // alleen de knip in een hoek van het vel: hij raakt daar twee randen
    const rx = Math.min(a.x, b.x) - x0 < 0.01 ? x0 : x1 - Math.max(a.x, b.x) < 0.01 ? x1 : undefined;
    const ry = Math.min(a.y, b.y) - y0 < 0.01 ? y0 : y1 - Math.max(a.y, b.y) < 0.01 ? y1 : undefined;
    if (rx === undefined || ry === undefined) return;
    const o = Math.min(...staand.map((x) => Math.abs(x - rx))) + Math.min(...liggend.map((y) => Math.abs(y - ry)));
    marges.push((o - dx) / Math.SQRT2);
  });
  return marges.length && Math.max(...marges) - Math.min(...marges) < 0.05 ? marges[0] : undefined;
}

export function basisRol(u: Pick<Uitslagdeel, "naam" | "methode">, type?: string): Rol {
  if (type === "binnenlinnen") return "strook";
  if (u.methode === "kruis" || u.naam === "kruis" || u.naam === "bodem" || u.naam === "binnenbodem" || u.naam === "binnenkruis") return "bodem";
  if (type === "kraag" || u.methode === "strook" || u.methode === "band" || /^(wand|strook|band)/.test(u.naam)) return "wand";
  return "plaat";
}

/** GP3, BK4: een uitslag met een boog in een opening (een halve maan): een rand van een gat die schuin loopt. */
function metBoog(u: Uitslagdeel): boolean {
  return (u.gatRanden ?? []).some((l) => Math.abs(l.van.x - l.naar.x) > 1e-6 && Math.abs(l.van.y - l.naar.y) > 1e-6);
}

/** V714, V717: de vouwlijn van een paneel staat rechtop als het vel gevouwen is (het paneel gaat om een staande hoek). */
function vouwStaat(y: Geplaatst): boolean {
  if (!y.scharnier) return false;
  const [a, b] = [matPunt(y.gevouwen, lokaal(y.scharnier.van)), matPunt(y.gevouwen, lokaal(y.scharnier.naar))];
  return Math.abs(b[1] - a[1]) > 0.9 * Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
}

/** V714: de staande plaat het dichtst bij een gevouwen paneel. */
function wandBij(y: Geplaatst, karton: Blok3D[]): Blok3D | undefined {
  const m = midden(y.paneel.punten.map((p) => matPunt(y.gevouwen, lokaal(p))));
  const af = (z: Blok3D) => Math.hypot(...[0, 1, 2].map((i) => Math.max(z.min[i]! - m[i]!, 0, m[i]! - z.max[i]!)));
  const staat = (z: Blok3D) => z.max[1] - z.min[1] >= Math.min(z.max[0] - z.min[0], z.max[2] - z.min[2]);
  return karton.filter(staat).sort((p, q) => af(p) - af(q))[0];
}

/**
 * V751: de wand van een veelhoek waar het paneel op ligt. De omhullende van een schuine wand is zo diep als hij breed is: een lage
 * schuine wand (het deksel van een veelhoek met kraag, 18 hoog) leek daardoor te liggen (`wandBij`) en kreeg geen naam. Daarom telt
 * elke wand van de ring (een plank met vier hoeken), en de afstand in het bovenaanzicht tot de lijn over de lengte van de wand.
 */
function ringWandBij(y: Geplaatst, karton: Blok3D[]): Blok3D | undefined {
  const m = midden(y.paneel.punten.map((p) => matPunt(y.gevouwen, lokaal(p))));
  const af = (z: Blok3D) => {
    const h = vlakkenVan(z).flatMap((f) => f.punten);
    const [p, q] = h.flatMap((a, i) => h.slice(i + 1).map((b) => [a, b] as const)).sort((x, w) => vlakAf(w) - vlakAf(x))[0]!;
    const d = [q[0] - p[0], q[2] - p[2]] as const;
    const f = Math.min(1, Math.max(0, ((m[0] - p[0]) * d[0] + (m[2] - p[2]) * d[1]) / (d[0] ** 2 + d[1] ** 2 || 1)));
    return Math.hypot(m[0] - p[0] - f * d[0], m[2] - p[2] - f * d[1]);
  };
  const vlakAf = ([a, b]: readonly [Vec3, Vec3]) => Math.hypot(a[0] - b[0], a[2] - b[2]);
  const staat = (z: Blok3D) => { const p = z.prisma ?? z.vorm?.prisma; return p?.as === 1 && p.punten.length === 4; }; // (V989: ook op zijn kop)
  return karton.filter(staat).map((z) => ({ z, a: af(z) })).sort((p, q) => p.a - q.a)[0]?.z;
}

/** G-13 (V929): de zinnen die zeggen tegen welke plaat het papier komt (met haar code, of "de wand"). */
const PLAAT_ZINNEN = /^beeld\.(velOmHoek|omslagOp|strookWand(N|Gelijk)?|binnenWand|omslagBuitenWand|binnenTegen(Ander)?|bandOmHoek(Ander)?)$/;

/** BR7e: een paneel helemaal onder of boven de baan (y) van het basispaneel. */
function buitenBaan(p: Paneel, basis: Paneel | undefined): boolean {
  if (!basis) return false;
  const ys = p.punten.map((q) => q.y);
  const bs = basis.punten.map((q) => q.y);
  return Math.min(Math.max(...ys), Math.max(...bs)) - Math.max(Math.min(...ys), Math.min(...bs)) <= 1;
}

/** BR1 (tijdelijk, W7): de rol van elk paneel uit de vouw; het basispaneel uit de uitslag (`basisRol`). */
export function rolVan(g0: Geplaatst[], soort: VouwSoort, u: Uitslagdeel, type?: string): Map<string, Rol> {
  const perId = new Map(g0.map((x) => [x.paneel.id, x]));
  const uit = new Map<string, Rol>();
  const basis = g0.find((x) => !x.ouder);
  const kinderen = g0.filter((x) => x.ouder === basis?.paneel.id && graden(x.hoek) > 45 && graden(x.hoek) < 135);
  const langste = Math.max(0, ...kinderen.map(lijnLengte));
  for (const x of g0) {
    if (!x.ouder) {
      uit.set(x.paneel.id, soort === "veelhoekKraag" ? "wand" : basisRol(u, type));
      continue;
    }
    const o = perId.get(x.ouder)!;
    const h = graden(x.hoek);
    // H11.2, SC6 (plan 0.8.1, P3): de flappen aan de einden van het schotpapier (vouwlijn dwars op het schot)
    if (soort === "schot" && u.naam === "schot" && richting(x) === "y" && h > 45 && h < 135) uit.set(x.paneel.id, "flap");
    else if (h < 1) uit.set(x.paneel.id, uit.get(o.paneel.id) === "omslag" ? "omslag" : soort === "kast" || soort === "plaat" || soort === "polygoon" ? "plaat" : "paneel");
    // H17.7 (STOP 2): een strook om meer wanden (de wanden van een helft, een deur): het grote paneel aan de basis dat om
    // de buitenhoek gaat, is een wand
    // VH8 (plan 0.8.1, P3): ook het paneel om de volgende hoek (een strook binnen in een veelhoek: wand na wand; de vouw van een achthoek is 45°)
    else if (soort === "polygoon" && (uit.get(basis!.paneel.id) === "wand" ? uit.get(o.paneel.id) === "wand" && h > 20 : o === basis && h > 45) && h < 135 && Math.min(breedteVan(x.paneel), hoogteVan(x.paneel)) > 25) uit.set(x.paneel.id, "wand");
    // W10 (STOP 2): een veelhoekig vel (de wanden en driehoeken van de bakkentoren) is één plaat met omslagen
    else if (soort === "polygoon") uit.set(x.paneel.id, "omslag");
    else if (h > 135) uit.set(x.paneel.id, "omslag");
    else if (soort === "strook" || soort === "veelhoekKraag") {
      // VK4 (plan 0.8.1, P3): wat aan een omslag hangt (de binnenkant van een kraag: over de rand naar binnen), is
      // omslag, ook als het zo hoog is als een wand
      // BR7e (plan 0.8.1, P8): een wand ligt in de baan van het basispaneel (op het vel overlapt hij het basispaneel
      // in de hoogte). Een paneel helemaal onder of boven die baan is omslag, ook als het bij een lage bak zo hoog is
      // als een wand (o3a klein).
      const yVan = (p: Paneel) => [Math.min(...p.punten.map((q) => q.y)), Math.max(...p.punten.map((q) => q.y))] as const;
      const [y0, y1] = yVan(x.paneel);
      const [b0, b1] = basis ? yVan(basis.paneel) : [y0, y1];
      const inBaan = soort !== "strook" || Math.min(y1, b1) - Math.max(y0, b0) > 1;
      const hoog = wandHoog(x.paneel, u) && uit.get(o.paneel.id) !== "omslag" && inBaan;
      uit.set(x.paneel.id, hoog ? (isOverlap(x.paneel, u) ? "overlap" : breedteVan(x.paneel) < 20 ? "omslag" : "wand") : "omslag");
    }
    // H11.2 (plan 0.8.1, P3): het vel van een schot of kraagdeel: de strook over de bovenrand is de rand, geen wand
    else if (soort === "schot" && o === basis && h > 45 && h < 135) uit.set(x.paneel.id, "rand");
    // H2 (stuk per stuk), O3: een stuk op één wand ("wandB1"): wat om de hoek op de wand ernaast komt, is een flap
    else if (o === basis && /^wand/.test(u.naam) && u.methode === "stuk") uit.set(x.paneel.id, "flap");
    else if (o === basis) {
      // W10 (STOP 2): een vierkante bodem: de wanden langs de as van de eerste wand zijn "lang", de andere "kort"
      const vierkant = kinderen.every((k) => lijnLengte(k) > langste - 0.5);
      uit.set(x.paneel.id, vierkant ? (richting(x) === richting(kinderen[0]!) ? "langeWand" : "korteWand") : lijnLengte(x) > langste - 0.5 ? "langeWand" : "korteWand");
    }
    // BR7e, GP3 (stap K): een strook (methode strook, vouwsoort kruis) met een halve maan: de omslagen onder en boven
    // hangen aan hun eigen wand (de inkeping knipt de bovenrand door). Wat helemaal buiten de baan van het basispaneel
    // ligt, is omslag, geen flap, net als bij een strook zonder halve maan.
    else if (metBoog(u) && basisRol(u, type) === "wand" && /Wand$/.test(uit.get(o.paneel.id) ?? "") && buitenBaan(x.paneel, basis?.paneel)) uit.set(x.paneel.id, "omslag");
    else if (richting(x) !== richting(o)) uit.set(x.paneel.id, "flap");
    else uit.set(x.paneel.id, "omslag");
  }
  return uit;
}

/**
 * H18.5, N50 (V13): een vlak met een klep in hetzelfde vel (D7: doos en middenklep). De klep staat bij het bekleden in
 * het verlengde van de achterwand: het scharnier 90° open.
 */
export function klepStand(r: Pick<ReceptContext["r"], "scharnieren">, v: { extra?: { klep?: { blok: string } } } | undefined): Record<string, number> | undefined {
  const blok = v?.extra?.klep?.blok;
  const sch = blok ? (r.scharnieren ?? []).find((x) => x.blokken.includes(blok)) : undefined;
  return sch ? { [sch.id]: Math.PI / 2 / Math.abs(sch.hoek) } : undefined;
}

/** BK1: een omslag om een rand van een opening: zijn vouwlijn ligt in de baan van de wanden, niet op de boven- of onderrand. */
function inOpening(x: Geplaatst, g0: Geplaatst[], rol: Map<string, Rol>): boolean {
  if (!x.scharnier || rol.get(x.paneel.id) !== "omslag" || rol.get(x.ouder ?? "") === "omslag") return false;
  const baan = g0.find((y) => !y.ouder)!.paneel.punten.map((q) => q.y);
  const y = (x.scharnier.van.y + x.scharnier.naar.y) / 2;
  return y > Math.min(...baan) + 1 && y < Math.max(...baan) - 1;
}

/** BR2: de rondes van het recept per soort. Kruis: bodem · lange wanden · flappen · korte wanden · omslag. Strook: wand na wand, overlap vóór de laatste wand, dan onder en boven omslaan. */
function receptRondes(g0: Geplaatst[], soort: VouwSoort, rol: Map<string, Rol>, u: Uitslagdeel, ouderEerst = false): Map<string, number> {
  const perId = new Map(g0.map((x) => [x.paneel.id, x]));
  const ruw = new Map<string, number>();
  if (soort === "strook" || soort === "veelhoekKraag") {
    // wanden in volgorde langs de strook (x), vanaf het basispaneel
    const midX = (p: Paneel) => p.punten.reduce((s, q) => s + q.x, 0) / p.punten.length;
    const basis = g0.find((x) => !x.ouder)!;
    // H2, BB10, BR7c (STOP 2): de strook begint naast de overlap (eersteWand); de overlap gaat eerst om de hoek, daarna
    // de wanden een voor een, van dichtbij naar ver: de laatste wand dekt de overlap af
    const overlap = g0.filter((x) => rol.get(x.paneel.id) === "overlap" && x.ouder);
    const wanden = g0.filter((x) => rol.get(x.paneel.id) === "wand" && x.ouder).sort((a, b) => Math.abs(midX(a.paneel) - midX(basis.paneel)) - Math.abs(midX(b.paneel) - midX(basis.paneel)));
    ruw.set(basis.paneel.id, 0);
    for (const x of overlap) ruw.set(x.paneel.id, 1);
    wanden.forEach((x, i) => ruw.set(x.paneel.id, i + 1 + (overlap.length ? 1 : 0)));
    const max = Math.max(0, ...ruw.values());
    const ys = (p: Paneel) => p.punten.reduce((s, q) => s + q.y, 0) / p.punten.length;
    for (const x of g0) {
      if (ruw.has(x.paneel.id)) continue;
      // een stuk zonder vouw (overmaat) met zijn buur; omslag boven (kleine y) als laatste
      if (Math.abs(x.hoek) < 1e-6 && x.ouder) ruw.set(x.paneel.id, ruw.get(x.ouder) ?? max);
      // LK1 (strook om drie wanden): de omslag aan elk eind (om de kop van de wand) hoort bij de ronde van de opening
      else if (u.drieWanden && wandHoog(x.paneel, u)) ruw.set(x.paneel.id, max + 1);
      // Stap H (0.9.5, paginacontrole P5): de omslag onder de strook boven een opening hoort bij de ronde van de opening, niet
      // bij de bovenrand (de zin noemde haar niet)
      else ruw.set(x.paneel.id, ys(x.paneel) > (baanVan(u) ? (baanVan(u)![0] + baanVan(u)![1]) / 2 : u.hoogte / 2) || (ouderEerst && inOpening(x, g0, rol)) ? max + 1 : max + 2);
    }
    // kinderen van een omslag of overmaat: met hun ouder
    for (const x of g0) {
      const o = x.ouder ? perId.get(x.ouder) : undefined;
      if (o && Math.abs(x.hoek) < 1e-6 && ruw.get(o.paneel.id)! > ruw.get(x.paneel.id)!) ruw.set(x.paneel.id, ruw.get(o.paneel.id)!);
    }
    // V474, V276 (0.9.5, stap F): bij een bak met een lade van 0.9.5 (een volle opening aan de naad) hangt het eind van de
    // strook (de overmaat en de omslag van de opening) aan de rand over de ontbrekende wand. Het vouwt niet vóór die rand:
    // een kind gaat mee met een ouder die later vouwt (in de volgorde van de boom)
    if (ouderEerst) {
      // (een los stuk zonder vouwlijn naar de rest, het hoekje o × o onder de omslag van een opening: blijft plat, ronde 0)
      for (const x of g0) if (!x.ouder) ruw.set(x.paneel.id, 0);
      const diepte = [...g0].sort((a, b) => a.diepte - b.diepte);
      for (const x of diepte) {
        const o = x.ouder ? perId.get(x.ouder) : undefined;
        if (o && ruw.get(o.paneel.id)! > ruw.get(x.paneel.id)!) ruw.set(x.paneel.id, ruw.get(o.paneel.id)!);
      }
    }
  } else if (soort === "kruis" || soort === "binnen") {
    const r0: Partial<Record<Rol, number>> = { bodem: 0, langeWand: 1, korteWand: 3, omslag: 5, paneel: 0 };
    const ronde = (x: Geplaatst): number => {
      if (ruw.has(x.paneel.id)) return ruw.get(x.paneel.id)!;
      const rl = rol.get(x.paneel.id)!;
      const o = x.ouder ? perId.get(x.ouder) : undefined;
      let r = rl === "flap" && o ? ronde(o) + 1 : (r0[rl] ?? 0);
      if ((rl === "paneel" || rl === "klep") && o) r = ronde(o);
      if (rl === "omslag" && o && rol.get(o.paneel.id) === "omslag") r = ronde(o);
      ruw.set(x.paneel.id, r);
      return r;
    };
    for (const x of g0) ronde(x);
  } else if (soort === "polygoon" && [...rol.values()].includes("wand")) {
    // H17.7 (STOP 2): eerst het vel tegen de volgende wand (om de buitenhoek), dan de omslagen: de lange zijden (onder
    // en boven, op de driehoeken) en daarna de korte (om de open rand naar binnen)
    const lang = u.breedte >= u.hoogte ? "x" : "y";
    const veel = [...rol.values()].filter((x) => x === "wand").length > 4;
    for (const x of g0) {
      const rl = rol.get(x.paneel.id);
      // VH8 (plan 0.8.1, P3): een strook binnen in een veelhoek: de overlap gaat mee met de wanden (één beeld)
      ruw.set(x.paneel.id, !x.ouder ? 0 : rl === "wand" || veel ? 1 : richting(x) === lang ? 2 : 3);
    }
  } else {
    for (const [k, v] of vouwRondes(g0, soort, u)) ruw.set(k, v);
  }
  // BR7c (besluit gebruiker, STOP 2): flapjes eerst, naadloos. Een paneel dat in de eindstand op een flapje (of een
  // overlap) ligt, wordt later gevouwen dan dat flapje; zijn kinderen schuiven mee.
  naadloos(g0, rol, ruw);
  // samendrukken: 0, 1, 2 … zonder gaten
  const waarden = [...new Set(ruw.values())].sort((a, b) => a - b);
  return new Map([...ruw].map(([k, v]) => [k, waarden.indexOf(v)]));
}

/** BR7c: de eindstand van een paneel in de wereld: punten en normaal. */
function eindVlak(x: Geplaatst): { punten: Vec3[]; n: Vec3 } {
  return { punten: x.paneel.punten.map((p) => matPunt(x.gevouwen, lokaal(p))), n: eenheid(matRichting(x.gevouwen, [0, 1, 0])) };
}

/**
 * BR7c (besluit gebruiker, STOP 2): flapjes eerst, daarna wat ze bedekt: geen flapje blijft zichtbaar (naadloos). Voor
 * elk flapje (en elke overlap): elk ander paneel dat in de eindstand in hetzelfde vlak op het flapje ligt (> 2 mm²),
 * komt in een latere ronde; zijn kinderen gaan mee. Herhaald tot er niets meer verandert.
 */
function naadloos(g0: Geplaatst[], rol: Map<string, Rol>, ruw: Map<string, number>): void {
  const eind = new Map(g0.map((x) => [x.paneel.id, eindVlak(x)]));
  const kinderen = (id: string): Geplaatst[] => g0.filter((x) => x.ouder === id).flatMap((x) => [x, ...kinderen(x.paneel.id)]);
  const verborgen = g0.filter((x) => (rol.get(x.paneel.id) === "flap" || rol.get(x.paneel.id) === "overlap") && x.ouder);
  for (let ronde = 0; ronde < 8; ronde++) {
    let veranderd = false;
    for (const f of verborgen) {
      const vf = eind.get(f.paneel.id)!;
      for (const p of g0) {
        // flapjes onderling: dezelfde laag (ze worden samen bedekt)
        if (p === f || p.paneel.id === f.ouder || kinderen(f.paneel.id).includes(p) || verborgen.includes(p)) continue;
        // een voorouder van het flapje ligt eronder, niet erop
        let o = f.ouder ? g0.find((x) => x.paneel.id === f.ouder) : undefined;
        let voorouder = false;
        while (o) {
          if (o === p) voorouder = true;
          o = o.ouder ? g0.find((x) => x.paneel.id === o!.ouder) : undefined;
        }
        if (voorouder) continue;
        const vp = eind.get(p.paneel.id)!;
        // (de normaal van een paneel wijst naar zijn lijmkant: evenwijdig is genoeg)
        if (Math.abs(dot(vp.n, vf.n)) < 0.99 || Math.abs(dot(min(vp.punten[0]!, vf.punten[0]!), vf.n)) > 1) continue;
        if (doorsnedeOppervlak(vp.punten, vf.punten, vf.n) < 2) continue;
        const rf = ruw.get(f.paneel.id) ?? 0;
        if ((ruw.get(p.paneel.id) ?? 0) > rf) continue;
        const schuif = rf + 1 - (ruw.get(p.paneel.id) ?? 0);
        for (const x of [p, ...kinderen(p.paneel.id)]) ruw.set(x.paneel.id, (ruw.get(x.paneel.id) ?? 0) + schuif);
        veranderd = true;
      }
    }
    if (!veranderd) return;
  }
}

/** De stand van elk paneel na ronde k (k = −1: alles plat). */
function stand(g0: Geplaatst[], r: Map<string, number>, k: number): (x: Geplaatst) => Mat {
  return (x) => ((r.get(x.paneel.id) ?? 0) <= k ? x.gevouwen : platBij(x, g0, r, k));
}

const NAMEN: Partial<Record<Rol, string>> = {
  // BB9: gleuf (een spleet van de kast) staat in de rollen van kastbinnen.ts
  bodem: "bodem", langeWand: "langeWand", korteWand: "korteWand", wand: "wand", flap: "flap", omslag: "omslag", plaat: "plaat", strook: "strook", overlap: "overlap", rand: "rand", klep: "klep" };

/** BR1a (V7): de rollen van een hoofdpaneel (een paneel dat op een plaat komt; geen flap, omslag, overlap of rand). */
/** Stap G (0.9.5, blinde lezer G-5): een los hoekje o × o bij een opening is kleiner dan dit (mm²; o ≤ 15). */
const LOS_HOEKJE = 120;
/** LK1 (0.9.5): bekleedt deze stap een ladeplank? LO1, V598 (0.9.6): de tussenbodem van de ladetoren ook (hetzelfde vel). */
const vanLadeplank = (c: ReceptContext): boolean => !!c.r.modulair && ((c.stap.onderdeel === "legplank" && c.alle.some((z) => z.groep === GROEP_LADEPLANK)) || c.stap.vlak === "midden.tussenbodem");

const HOOFDROL = new Set<Rol>(["bodem", "langeWand", "korteWand", "wand", "plaat", "strook", "klep"]);

/** V879: de codes die "Korte wand …" heten als de lengtes niet bekend zijn (V883: de stuklijst volgt de lengte); C, H, WK; CZ, CZR; MC1 …; tests/h27-097-stap-e.test.ts houdt ze gelijk. */
export const KORTE_WAND = /^(C|H|WK|CZR?|MC)\d*$/;

/** BR1, BR4: de sleutel van een rol (voor de zin) en het korte label (op het paneel). */
const rolSleutel = (r: Rol) => `rol.${NAMEN[r] ?? "paneel"}`;

export function bekleden(c: ReceptContext): Beeld[] {
  const v = c.vlakken.find((x) => x.id === c.stap.vlak);
  // H16.3: de kraagdoos houdt zijn laag-ids ("buiten-bak") in de papierkeuzes
  const keuze = c.papier.flatMap((x) => x.keuzes).find((k) => k.laag === (v?.extra?.laag ?? c.stap.vlak));
  const mat = c.stap.vlak ? c.materiaalVan(c.stap.vlak, c.stap.nummer) : undefined;
  if (!v || !keuze || !mat) return [];
  const x = c.stap.onderdeel ? c.onderdelen.find((d) => d.id === c.stap.onderdeel) : undefined;
  const groep = c.stap.onderdeel ?? c.stap.samenvoeging ?? c.stap.id;
  const uit = new Beelden(c, groep);
  const ctx = { ...context(c.r), onderdelen: c.onderdelen, samenvoegingen: c.samenvoegingen, blokken: c.alle };
  let skelet = stapBlokken(c.r, { ...c.stap, aanzicht: { omgedraaid: false, stand: c.stap.aanzicht.stand } }, ctx);
  // LO1, V628 (0.9.6): het vel van de bovenplaat van een romp van de ladetoren: de zin noemt de bovenplaat, niet de ladeplank
  const naam = v.extra?.legplank?.boven ? "lid.ladebovenplaat" : lidSleutel(x);
  // KH2, OM1: binnenkant van een omgekeerd deel: eerst een beeld "Draai om"
  if (c.stap.aanzicht.omgedraaid) {
    const h = omhulling(skelet);
    const m = middenVan(skelet);
    uit.voeg({ soort: "omdraaien", zin: zin("beeld.omdraaien", {}, { actie: naam }), noemt: [naam], delen: delenVan(skelet, () => "actie"), symbolen: [{ soort: "omdraaien" }], pijlen: [{ soort: "draai", van: [h.min[0], m[1], h.max[2] + 5], naar: [h.max[0], m[1], h.max[2] + 5], tekst: "180°" }] });
    skelet = omdraaien(skelet);
  }
  // V953 (H-3): de buitenbak (O3a) en de dekselbak (O3) staan zoals zij gebouwd zijn: rechtop, de open rand boven
  else if (x && bekleedRechtop(c.r, x, c.stap.fase)) skelet = x.soort === "dekselbak" ? opTafel(skelet.map((b) => transformeer(b, draaiMat(middenVan(skelet), [0, 0, 1], Math.PI)))) : omdraaien(skelet); // (O3: G blijft voor, zoals bij "Dekselbak bouwen")
  // KH2b (besluit gebruiker, STOP 2): een kast is een bak op zijn zij: eerst op de achterkant leggen, de opening boven
  const kantel = c.stap.aanzicht.kantel;
  if (kantel) {
    const h = omhulling(skelet);
    const m = middenVan(skelet);
    if (!c.alGekanteld) uit.voeg({ soort: "omdraaien", zin: zin("beeld.kantel", {}, { actie: naam }), noemt: [naam], delen: delenVan(skelet, () => "actie"), symbolen: [{ soort: "omdraaien" }], pijlen: [kantelPijl(h, kantel)], ...(herzien(c.r) ? { kantel: kantelTeken(h, kantel) } : {}) });
    void m;
    skelet = kantelen(skelet, kantel);
  }
  // KP4 (bouwplan 0.8.6): het linnen van een klep: een strook binnen over de naad van klep en scharniersteun, 10 mm op
  // elke plaat (BB8); de klep ligt omgedraaid, de scharniersteun staat erop (de stand van de klep, dicht)
  const klepLinnen = v.blokken.length === 0 ? (c.r.linnenScharnieren ?? []).find((s) => s.vlak === v.id && (c.r.modulair?.kleppen ?? []).some((k) => s.vlak === `${k.id}.linnen`)) : undefined;
  if (klepLinnen) return binnenStrook(c, uit, skelet, klepLinnen.platen as [string, string], keuze.optie.delen[0]?.label ?? "", mat);
  // W10 (STOP 2): het binnenlinnen van een scharnier zonder eigen zijden (D7: de middenklep MK op B1): een strook binnen
  // over de naad, 10 mm op elke plaat (BB8)
  if ((v.id === "scharnier" || v.id === "binnenscharnier") && v.blokken.length === 0) {
    const ids = new Set(skelet.map((b) => b.id));
    const sch = (c.r.linnenScharnieren ?? []).find((x) => x.platen.every((p) => ids.has(p)));
    // de klep open (de binnenkant van de naad boven): het scharnier van de platen op 1
    const draai = (c.r.scharnieren ?? []).find((x) => sch && sch.platen.some((p) => x.blokken.includes(p)));
    // N50: als samenvoeging (D7: doos en klep samen) heeft de stap geen onderdeel; dan de open stand van het geheel
    const zichtbaar = new Set(c.stap.zichtbaar);
    const open = !draai
      ? skelet
      : c.stap.onderdeel
        ? stapBlokken(c.r, { ...c.stap, aanzicht: { omgedraaid: false, stand: { [draai.id]: 1 } } }, ctx)
        : standVan(c.r, { open: 0, lades: {}, deksel: 0, scharnieren: { [draai.id]: 1 } }, c.alle).filter((b) => zichtbaar.has(b.id));
    if (sch) return binnenStrook(c, uit, open, sch.platen as [string, string], keuze.optie.delen[0]?.label ?? "", mat, opElkePlaat(c.t) /* V1002: de strook van 20 gaat ook over de rand van de klep */);
  }
  // BB9: de binnenkant van een kast als één vel
  // (de kast ligt dan plat op de tafel: geen scharnier open, BB9)
  if (v.extra?.binnenVel) return kastBinnenVel(c, v, stapBlokken(c.r, { ...c.stap, aanzicht: { omgedraaid: false, stand: {} } }, ctx), mat, uit, keuze.optie.delen.map((d) => d.label ?? ""));
  // N50: één vel over doos en klep: de klep hoort bij het werkstuk van deze stap, in het verlengde van de achterwand
  const metKlep = klepStand(c.r, v);
  if (metKlep && v.extra?.klep && !skelet.some((b) => b.id === v.extra!.klep!.blok)) {
    skelet = [...skelet, ...standVan(c.r, { open: 0, lades: {}, deksel: 0, scharnieren: metKlep }, c.alle).filter((b) => b.id === v.extra!.klep!.blok)];
  }
  const karton = skelet.filter((b) => b.materiaal === "karton" && !b.volgt && b.groep !== "pen");
  const nieuw = new Set(c.stap.bouw.length ? (x?.exemplaren[0] ?? x?.blokken ?? []) : []);
  const bestaat = (b: Blok3D) => !nieuw.has(b.id) && (c.voor.blokken.has(b.id) || !c.stap.onderdeel);
  const zijden = vlakIndexen(v, handleidingBlokken(c.r));
  const soortVlak = vouwSoortVan(v);
  // H11.6, H5, BR1 (V859): het binnenvel van de dekselbak van O3 heeft zijn midden op kastdeel K3. K3 hoort niet bij het onderdeel van
  // deze stap (de bak stond er al op): zonder K3 vond het midden geen vlak en stond het vel rechtop tegen wand G. K3 vouwt mee op
  // de plaats die het bij de bak heeft
  const bodemErbij: Blok3D[] = [];
  if (soortVlak === "binnen" && herzien(c.r)) {
    const heel = handleidingBlokken(c.r);
    const hier = skelet.find((b) => zijden.has(b.id) && b.materiaal === "karton");
    const bron = hier && heel.find((b) => b.id === hier.id);
    const T = hier && bron ? standTussen(bron, hier) : undefined;
    const vast = (id: string) => (c.r.scharnieren ?? []).every((s) => s.blokken.includes(id) === s.blokken.includes(hier!.id));
    if (T) for (const b of heel) if (zijden.has(b.id) && b.materiaal === "karton" && !skelet.some((z) => z.id === b.id) && vast(b.id)) {
      const { vorm: _v, prisma, ...plaat } = transformeer(b, T);
      void _v;
      // (alleen een liggende plaat onder de wanden; zij telt tot tegen de binnenkant van de wanden, en aan de open kant tot hun eind)
      const wanden = skelet.filter((z) => zijden.has(z.id) && z.materiaal === "karton" && Math.abs(z.min[1] - plaat.max[1]) < 0.05);
      if (prisma || !wanden.length || plaat.max[1] - plaat.min[1] > 5) continue;
      const h = omhulling(wanden);
      const [lo, hi]: [Vec3, Vec3] = [[...h.min], [...h.max]];
      for (const w of wanden) for (const i of [0, 2] as const) {
        if (w.max[i] - w.min[i] > 5) continue;
        if (w.min[i] - h.min[i] < 0.05) lo[i] = w.max[i];
        else if (h.max[i] - w.max[i] < 0.05) hi[i] = w.min[i];
      }
      bodemErbij.push({ ...plaat, min: [lo[0], plaat.min[1], lo[2]], max: [hi[0], plaat.max[1], hi[2]] });
    }
  }
  // HL8, BR8: herhaalde delen één keer; elk ander vel zijn eigen beelden
  const gezien = new Set<string>(); const schaal = !!vormVan(c.r).schaalVlak?.(c.r, v.id); // 27.35, SA1: elk vel op één plaat van een losse schaal
  const sleutel = (u: NonNullable<(typeof keuze.optie.delen)[number]["uitslag"]>) => `${u.naam}|${Math.round(u.breedte * 10)}|${Math.round(u.hoogte * 10)}|${u.contour.length}${u.openFlap ? `|${u.openFlap.begin ?? ""}|${u.openFlap.eind ?? ""}` : "" /* V999: elkaars spiegelbeeld */}${schaal ? `|${u.contour.map((q) => Math.round(q.x))}` : "" /* 27.35, SA1 */}`;
  const delen = keuze.optie.delen.filter((d) => {
    const u = d.uitslag;
    if (!u || (u.naam === "scharnier" && v.id !== "scharnier")) return false;
    const k = sleutel(u);
    if (gezien.has(k)) return false;
    gezien.add(k);
    return true;
  });
  // HL8 (W10, STOP 2): een vel dat voor meer gelijke delen geldt (de wanden WL en WK van een helft), krijgt "× n"
  const aantal = (u: NonNullable<(typeof keuze.optie.delen)[number]["uitslag"]>) => keuze.optie.delen.filter((d) => d.uitslag && sleutel(d.uitslag) === sleutel(u)).length;
  const klaar: BeeldPapier[] = [];
  // (het exemplaar waarop elk geplakt vel ligt)
  const klaarVan = new Map<BeeldPapier, number>();
  // W10 (STOP 2): een zijde die al een vel heeft, krijgt geen tweede (twee even grote wanden van een helft)
  const bezet = new Map<string, Set<number>>();
  const vrij = (): typeof zijden => soortVlak !== "polygoon" ? zijden : new Map([...zijden].map(([id, set]) => [id, new Set([...set].filter((i) => !bezet.get(id)?.has(i)))]));
  // H27.31, RP5, V605 (0.9.6, stap E): in de losse doos van een romp ook bij een gewone lade (de strook om drie wanden vouwde
  // als kruis: bij een lade rechts lag de lange wand schuin door de doos). De dozen met één romp blijven zoals zij waren (G22)
  const nieuweLade = (c.r.lades ?? []).some((l) => l.vrijVanDeksel || l.naBak || (c.o.modulair?.losVan !== undefined && l.richting[1] === 0));
  // V276, O-096-35 (0.9.7, stap C1; V662, V664, V670): ook de bak van een doos met één romp waarvan een wand helemaal ontbreekt
  // (`weg`). Zijn buitenvel is nu de strook om de drie andere wanden (27.29) en vouwt als die strook, de wanden een voor een
  const wandWeg = wandWegVan(c, v);
  // PH-095-3 (0.9.7, stap C1; V677): ook de strook waarvan de naad is verlegd (zij begint niet bij de achterwand). Als kruis
  // vouwde zij vanaf de verkeerde wand en lag een wand schuin door de bak; als strook gaat zij de wanden een voor een langs
  // (niet als twee wanden helemaal ontbreken, `modulair-twee-lades`: 27.29 beschrijft dat geval niet, V670; als strook vouwde
  // daar een paneel zonder vouwlijn, BC41. Dat ontwerp houdt zijn recept)
  const heleWandOpen = !!v.openingen?.some((x) => x.z0 === 0 && !x.weg && !x.boog && x.x0 === undefined && x.z1 >= v.maat.Ho - 1e-6);
  const naadVerlegd = !heleWandOpen && delen.some((d) => !!d.uitslag?.wandVolgorde);
  // O-095-22 (0.9.7, stap C2; V793): het vel van de bak met een lade in een deel van een wand (een uitsparing onderin, met wand
  // ernaast) vouwt ook zonder keuze van 0.9.5 als strook: elke wand een eigen beeld, en de losse hoekjes vallen eraf (G-5, G-22).
  // Alleen waar het als kruis vouwde. Een opening over de hele breedte (WB1) en een deurtje houden hun recept (V672)
  const deelOpen = !!c.r.modulair && soortVlak === "kruis" && !heleWandOpen && !!v.openingen?.some((x) => !x.boog && !x.weg && x.x0 !== undefined && x.z0 === 0) && (c.r.lades ?? []).length > 0;
  const ladeOfDrie = nieuweLade || wandWeg || naadVerlegd || deelOpen;
  // LO1, V623 (0.9.6; BR1, BC19): in een romp van een nieuwe vorm: het buitenvel van een lade met een halve maan is een strook om
  // de wanden en een los bodemvel (BK4). De strook past ook een halve slag gedraaid (de boog lag tegen de achterwand) en het
  // bodemvel hoort alleen op de bodem.
  // O-096-53 (0.9.7, stap C1; antwoord 8a; BC19): ook in een doos met één romp (eerst alleen in een romp van een nieuwe vorm:
  // in een gewone doos lag de strook een kwart gedraaid om de lade en viel het bodemvel niet op de bodem)
  const ladeBoog = !!c.r.modulair && /^lade\d*\.buiten$/.test(v.id) && !!v.openingen?.some((o) => o.boog);
  // V970 (0.9.7, stap H; H-19; KH2b): de beelden waarin het onderdeel nog rechtop staat (de D6: P1 en P2 op bodem en top)
  const staand = new Set<Beeld>();
  // V981 (0.9.7, stap H, herstel na de nakijker; HL8, WS1): de gelijke vellen van "× 2" en "× 4" (P2, P4–P6 van de D6), die geen eigen beeld hebben
  const gelijken: BeeldPapier[] = [];
  const openKlep = !!x && c.stap.fase === 6 && karton.length > 1 && klepAanDoos(c.r, x); // (de klep van D7 is één plaat)
  const midZ = (ids: readonly string[]) => midden(karton.filter((b) => ids.includes(b.id)).map((b) => middenVan([b])))[2];
  for (const deel0 of delen) { if (handvatBekleden(c, v, velPlaat(deel0), deel0.label ?? "", mat, uit)) continue; /* 27.35, FA33 */
    const bodemVan = ladeBoog && deel0.uitslag!.naam === "bodem" ? karton.filter((b) => (deel0.doel ?? c.alle.map((z) => z.id)).includes(b.id) && b.max[1] - b.min[1] < Math.min(b.max[0] - b.min[0], b.max[2] - b.min[2])) : [];
    // V979 (0.9.7, stap H, herstel na de nakijker; V971, H18.2): de klep van de Kubus staat open op de tafel en draait niet om. Van de twee gelijke
    // vellen (P16 en P17 op DV) toont het beeld het vel op de achterste wand: daar kijkt de lezer tegen de binnenkant aan
    const achterste = openKlep ? keuze.optie.delen.find((d) => d !== deel0 && d.uitslag && sleutel(d.uitslag) === sleutel(deel0.uitslag!) && d.doel && midZ(d.doel) < midZ(deel0.doel ?? []) - 1) : undefined;
    const deel = bodemVan.length ? { ...deel0, doel: bodemVan.map((b) => b.id) } : achterste ? { ...deel0, uitslag: achterste.uitslag!, doel: achterste.doel! } : deel0;
    let u = vanDeGoedeKant(deel.uitslag!);
    if (v.extra?.vulling) u = zonderVulling(u, v.extra.vulling);
    // H4, H6 R2 (V849): het vel van de kartonnen binnenbodem vouwt als dat van een frontplaat: de tweede vouwlijn (t verder,
    // de onderkant van de plaat) staat alleen in de uitslag; in de beelden gaat elke omslag in één keer om de rand
    if (soortVlak === "plaat" && u.naam === "binnenbodem") u = { ...u, naam: "plaat", hulpvouwen: [] };
    // V474, V276 (0.9.5, stap F; stap G, herstel na de controle: P7, P8): het vel om de bak met een lade van 0.9.5 (een
    // LK-groep, een frontplaat, een ruimte) is een strook met een eigen bodemvel. Die strook vouwt als een strook (vanaf
    // zijn eerste volle wand, de wanden een voor een); als kruis vouwde een hele wand mee met de omslag, zonder zin, en
    // staken de zijomslagen van de opening buiten de bak. Oude ontwerpen (ook de negen van V276) blijven (G22)
    // (LN1, blinde lezer G-17) ook de band om een losse bak met een lade: als kruis vouwde
    // hij vanaf het midden van het vel, en kwam de opening ondersteboven op de achterwand. Andere losse bakken: zoals het was (G22)
    // (stap H, paginacontrole P1) ook met alleen duimuitsparingen (ingangen met een boog): het vel lag ondersteboven of
    // schuin door de bak. PH-095-1 (0.9.7, stap C2; V794): in elke modulaire doos, ook zonder lade (modulair-bak-duim)
    const bakjeMetLade = /^(losseBak|schuifbak)/.test(c.stap.onderdeel ?? "") && (nieuweLade || !!c.r.modulair) && !!v.openingen?.length;
    const bandMetLade = bakjeMetLade;
    // (`vrijVanDeksel`, `naBak`: alleen lades met een keuze van 0.9.5)
    const bakMetLade = (soortVlak === "kruis" || soortVlak === "strook") && u.naam === "strook" && c.stap.onderdeel === "bak" && !!c.r.modulair && ladeOfDrie && !!v.openingen?.some((o) => !o.boog);
    const strookMetLade = bandMetLade || bakMetLade;
    const bodemMetLade = u.naam === "bodem" && (bakjeMetLade || (!!v.openingen?.some((o) => !o.boog) && c.stap.onderdeel === "bak" && !!c.r.modulair && ladeOfDrie));
    // KH10, HS23 (V852; O-097-37): de strook van methode 2 (bekleding "strook") gaat ook bij een kaart wand voor wand rond
    // O-097-47, VH8 (V891; antwoord 13a i van STOP 2): het vel op de bodem of op het deksel van een veelhoekige doos met een
    // omslag langs elke rand is geen strook maar een plaat met omslagen: elke rand om haar wand
    const plaatVeelhoek = herzien(c.r) && soortVlak === "strook" && v.type === "veelhoek-buiten" && u.naam === "plaat" && u.vouwlijnen.length > 0;
    const soort: VouwSoort = plaatVeelhoek ? "polygoon" : soortVlak === "kruis" && u.naam === "strook" && (strookMetLade || u.scharnierWanden || !c.r.modulair) ? "strook" : soortVlak;
    if (strookMetLade) u = metBaan(u);
    const code = deel.label ?? "";
    const eerste = uit.lijst.length;
    // H2, BR1 (bouwplan 0.8.5, BC16): het kruis om een bak begint op de bodem: het paneel in het midden van het vel. Bij
    // een bak die hoger is dan breed (een losse bak in een smal vak) is een wandpaneel groter dan het bodempaneel; het
    // grootste paneel is dan een wand en het hele vel ligt gekanteld. (Alleen de ontwerpen van 0.8.5, G1: `herzien`.) V605 (0.9.6): en
    // de losse doos van een romp.
    const middenVanVel = (p: Paneel[]) => {
      // H18.5, N50 (0.9.7, stap C2; V818): noemt de uitslag zijn basispaneel (een kruis met een klep: de D7), dan dat paneel. De klep
      // schuift het midden van het vel op: bij de D7 × 1,17 viel het op de achterwand en lag het hele vel een halve bak te ver naar achter
      if (u.basis) return p.find((q) => binnenVeelhoek(q.punten, u.basis!.x, u.basis!.y));
      const xs = u.contour.map((q) => q.x);
      const ys = u.contour.map((q) => q.y);
      return p.find((q) => binnenVeelhoek(q.punten, (Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2));
    };
    // V474 (0.9.5, stap E; V276): bij lades boven elkaar (LK1) mist de bak de wand van de opening: het buitenvel is een
    // band om drie wanden (de bodem heeft een eigen vel). Valt het midden van het vel dan op een smalle strook (niet op een
    // wand), dan ligt het vel scheef (BC41). Voor een LK-groep begint het vel in dat geval op de bodem (het paneel met de
    // maat van A) of op de wand in het midden van de wanden. De negen oude ontwerpen van V276 blijven (G22, tot 0.9.6).
    const bodemA = soort === "kruis" && c.r.modulair && c.stap.onderdeel === "bak" && c.alle.some((b) => b.groep === GROEP_LADEPLANK) ? karton.find((b) => b.code === "A") : undefined;
    const opBodem = (p: Paneel[]) => {
      const maat = (q: Paneel) => {
        const xs = q.punten.map((r) => r.x);
        const ys = q.punten.map((r) => r.y);
        return [Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)].sort((a, b) => a - b) as [number, number];
      };
      const hoog = Math.max(...p.map((q) => maat(q)[0]));
      const wanden = p.filter((q) => maat(q)[0] > 0.5 * hoog);
      // (ligt het midden van het vel al op een wand of op de bodem, dan blijft het zoals het was)
      const eerst = middenVanVel(p);
      if (eerst && wanden.includes(eerst)) return eerst;
      const m = [0, 2].map((i) => bodemA!.max[i]! - bodemA!.min[i]!).sort((a, b) => a - b);
      const af = (q: Paneel) => Math.max(...maat(q).map((x, i) => Math.abs(x - m[i]!)));
      const bodem = [...p].sort((a, b) => af(a) - af(b))[0];
      if (bodem && af(bodem) < 6) return bodem;
      const mid = (q: Paneel) => [0, 1].map((k) => q.punten.reduce((s0, r) => s0 + (k ? r.y : r.x), 0) / q.punten.length);
      const xs = wanden.flatMap((q) => q.punten.map((r) => r.x));
      const ys = wanden.flatMap((q) => q.punten.map((r) => r.y));
      const c0 = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
      return [...wanden].sort((a, b) => Math.hypot(mid(a)[0]! - c0[0]!, mid(a)[1]! - c0[1]!) - Math.hypot(mid(b)[0]! - c0[0]!, mid(b)[1]! - c0[1]!))[0] ?? middenVanVel(p);
    };
    const kies = soort === "strook" || soort === "veelhoekKraag" ? (p: Paneel[]) => eersteWand(p, u) : soort === "kruis" && (herzien(c.r) || c.o.modulair?.losVan !== undefined) ? (bodemA ? opBodem : middenVanVel)
      // HL6, ZN2 (V788; O-096-83 (1)): het vel om een arm begint bij het middenpaneel, ook bij dik karton: vanaf 2,8 mm is de strook
      // van een lange zijde groter dan het middenpaneel, en dan klopten de rondes niet met de zinnen
      : soort === "plaat" && herzien(c.r) && /^arm(\.\d+)?$/.test(c.stap.onderdeel ?? "") ? middenVanVel : undefined;
    // de strook begint aan de wand aan de kant van de kijker (voor, rechts)
    // BR7c, KH4 (STOP 2): heeft de strook een overlap, dan begint hij aan de wand waarbij de overlap op een zichtbare
    // wand komt (voor of rechts): de overlap wordt in het vooraanzicht vastgezet, geen beeld van achter
    const zichtbareOverlap = (g: Geplaatst[]) => {
      const o = g.find((y) => y.ouder && isOverlap(y.paneel, u));
      if (!o) return true;
      const n = eenheid(matRichting(o.gevouwen, [0, 1, 0]));
      return n[0] + n[2] > 0.3;
    };
    const voorkeuren: Vec3[] = [[0.45, 0, 1], [1, 0, 0.45], [-1, 0, 0.45], [0.45, 0, -1]];
    const naastePlaat = (y: Geplaatst, platen: Blok3D[]): string[] => {
      const m = midden(y.paneel.punten.map((q) => matPunt(y.gevouwen, lokaal(q))));
      const afstand = (z: Blok3D) => Math.hypot(...[0, 1, 2].map((i) => Math.max(z.min[i]! - m[i]!, 0, m[i]! - z.max[i]!)));
      return [...platen].sort((a, b) => afstand(a) - afstand(b)).slice(0, 1).map((z) => z.id);
    };
    // HL8 (STOP 2): een onderdeel met gespiegelde exemplaren (de deuren L en R van D2): elk vel op het exemplaar waar het
    // op past, met dat exemplaar in de beelden (het vel van de rechterdeur ligt niet op de linkerdeur)
    let skeletE = skelet;
    let kartonE = karton;
    let exemplaar = 0;
    let perLade = false;
    // SC4, SC6, N52 (O19): het vel van een schot hoort bij dat schot (de naam van het vel begint met de code: "SL",
    // "SK.1"). Alleen dat schot staat in de beelden van dit vel; een ander schot heeft zijn eigen vel.
    if (soort === "schot" && (x?.soort === "schotten" || x?.soort === "steun")) {
      const doelCode = velPlaat(deel);
      const opCode = karton.filter((b, i) => b.code === doelCode && (b.stuk !== undefined || !karton.some((z, j) => j < i && z.code === b.code)));
      // SC4, H11.2 (V854; O-097-34): twee schotten met dezelfde code en een andere lengte (SK aan beide kanten van een doorlopend
      // schot uit het midden): het vel hoort bij het schot dat met zijn twee flappen zo lang is als het vel (het karton is op 0,5 naar
      // beneden afgerond, H1.1; het blok in het beeld niet)
      const lang = karton.filter((b) => b.code === doelCode && b.stuk === undefined).filter((b) => [0, 2].some((i) => [u.breedte, u.hoogte].some((m) => b.max[i]! - b.min[i]! + 2 * SCHOT_FLAP - m > -0.05 && b.max[i]! - b.min[i]! + 2 * SCHOT_FLAP - m < 0.5)));
      // V885 (0.9.7, stap F): het vel van een steun met een eind zonder flap hoort bij zijn eigen steun
      const opDoel = deel.doel?.length ? karton.filter((b) => deel.doel!.includes(b.id)) : [];
      const eigen = opDoel.length ? opDoel : lang.length ? lang : opCode;
      if (eigen.length && eigen.length < karton.length) {
        kartonE = eigen;
        skeletE = skelet.filter((b) => b.code === doelCode && (b.materiaal !== "karton" || eigen.some((z) => z.id === b.id)));
        const codes = [...new Set(karton.map((b) => b.code))];
        // (V854: het tweede schot met die code telt als een eigen exemplaar: het beklede eerste schot staat niet in zijn beelden)
        exemplaar = eigen.some((b) => opCode.includes(b)) ? codes.indexOf(doelCode) : codes.length + karton.indexOf(eigen[0]!);
      }
    }
    // SC4, N52, O19 (plan 0.8.1, P4; BC29): een onderdeel van losse platen (de middendriehoeken van D2): het vel hoort bij
    // zijn doelplaat. Alleen die plaat komt op dit vel; de andere plaat wacht ernaast en heeft haar eigen vel ("× 2").
    if (x?.soort === "plaat" && deel.doel?.length) {
      const doel = new Set(deel.doel);
      const eigen = karton.filter((z) => doel.has(z.id));
      if (eigen.length && eigen.length < karton.length) kartonE = eigen;
    }
    // BR1, N56: het vel heeft een doel (de platen uit de template). Het basispaneel komt op een zijvlak van die platen;
    // er wordt niet met een score tussen alle platen van het onderdeel gezocht. Bij herhaling (HL8): het exemplaar met
    // de doelplaten.
    // N56 d: een deel dat naar een plaat heet ("SD.1" bij de binnenvellen van een schaal van D4), komt op die plaat
    const codeDoel = soort === "schot" && (x?.soort === "schotten" || x?.soort === "steun") ? [] : karton.filter((b) => zijden.has(b.id) && b.code === velPlaat(deel)).map((b) => b.id);
    // N50: het midden van het kruis komt op de bodem: de plaat van het vlak die geen wand en geen klep is
    const bodemDoel = v.extra?.klep && v.extra.wanden ? [...zijden.keys()].filter((id) => id !== v.extra!.klep!.blok && !Object.values(v.extra!.wanden!).includes(id)) : [];
    const doelIds = deel.doel ? new Set(deel.doel) : codeDoel.length ? new Set(codeDoel) : bodemDoel.length ? new Set(bodemDoel) : undefined;
    // K14, HL8 (0.9.7, stap C1; V744): "papier per lade": het vlak hoort bij één lade. Staat die lade niet in het beeld (lade 1 staat
    // er voor alle gelijke lades), dan paste geen enkele zijde: het vel lag scheef door lade 1. Dan komt de lade van dit vel in beeld
    const eigenDoel = doelIds ?? (zijden.size && !kartonE.some((b) => zijden.has(b.id)) ? new Set(zijden.keys()) : undefined);
    if (eigenDoel && x && x.exemplaren.length > 1 && !kartonE.some((b) => eigenDoel.has(b.id)) && !c.stap.aanzicht.omgedraaid && !kantel) {
      const k = x.exemplaren.findIndex((ex) => ex.some((id) => eigenDoel.has(id)));
      if (k > 0) {
        const anders = { ...ctx, onderdelen: ctx.onderdelen.map((d) => (d.id === x.id ? { ...d, exemplaren: [d.exemplaren[k]!, ...d.exemplaren.filter((_, i) => i !== k)] } : d)) };
        const sk = stapBlokken(c.r, { ...c.stap, zichtbaar: [...c.stap.zichtbaar, ...x.exemplaren[k]!], aanzicht: { omgedraaid: false, stand: c.stap.aanzicht.stand } }, anders);
        const ka = sk.filter((b) => b.materiaal === "karton" && !b.volgt && b.groep !== "pen");
        if (ka.some((b) => eigenDoel.has(b.id))) {
          skeletE = sk;
          kartonE = ka;
          exemplaar = k;
          perLade = !doelIds;
        }
      }
    }
    const opDoel = (z: typeof zijden): typeof zijden => {
      if (!doelIds || !kartonE.some((b) => doelIds.has(b.id))) return z;
      // (alleen de grote vlakken van de plaat: een kopse rand van 2 mm is geen doel, ook niet als hij naar onder wijst)
      const groot = (id: string, set: Set<number>): Set<number> => {
        const blok = kartonE.find((b) => b.id === id);
        if (!blok) return set;
        const vl = vlakkenVan(blok).filter((x) => set.has(x.index));
        const maat = (pts: Vec3[]) => {
          const s: Vec3 = [0, 0, 0];
          for (let i = 1; i + 1 < pts.length; i++) {
            const p = min(pts[i]!, pts[0]!);
            const q = min(pts[i + 1]!, pts[0]!);
            s[0] += p[1] * q[2] - p[2] * q[1];
            s[1] += p[2] * q[0] - p[0] * q[2];
            s[2] += p[0] * q[1] - p[1] * q[0];
          }
          return Math.hypot(...s) / 2;
        };
        const max = Math.max(0, ...vl.map((x) => maat(x.punten)));
        const uit = new Set(vl.filter((x) => maat(x.punten) >= 0.5 * max).map((x) => x.index));
        return uit.size ? uit : set;
      };
      // (plan 0.8.1, P3: een kruis om een hele lade (het doel is de lade van dit vel, H11.5) houdt alle zijden van zijn
      // platen: de bodem van het kruis ligt op de bodem én op de onderranden van de wanden)
      const heel = soort === "kruis" || soort === "binnen";
      const alleen = new Map([...z].filter(([id, set]) => doelIds.has(id) && set.size > 0).map(([id, set]) => [id, heel ? set : groot(id, set)] as const));
      // (is de zijde van het doel niet meer vrij, de scharnierwand van D3 met zijn strook linnen, dan blijft het doel het
      // doel: het vel gaat niet naar een andere vrije zijde, de bodem)
      if (!alleen.size && z !== zijden) return opDoel(zijden);
      return alleen.size ? alleen : z;
    };
    const metDoel = opDoel(zijden) !== zijden;
    // V490 (0.9.5, stap G; V474): ook het binnenvel van de bak bij een LK-groep (een ladeplank) zoekt de stand met elk
    // wandpaneel op een wand (een vierkante bodem: het vel lag een kwart gedraaid). Andere ontwerpen niet (G22).
    // H27.31, RP5, V523 (0.9.6, stap E; V590): ook in de losse doos van een romp met drie wanden (de voorwand is helemaal
    // opening): bij een vierkante bodem lag de arm van een wand anders in de opening (BC19)
    const losseRomp = c.o.modulair?.losVan !== undefined;
    // V857 (O-097-36, KD-L11): ook elk ander binnenkruis: bij een bijna vierkante bodem (O5 en D2 met een bak van 131,5 tot 134) lag het een
    // kwart gedraaid, met de armen onder de bodem. Ligt elke arm goed, dan verandert er niets. Niet de kraag (H4): haar vel gaat
    // over de rand naar de andere kant. Niet in een modulaire doos: bij karton van 4 koos de zoekregel daar soms een slechtere stand
    // (een lade of losse bak: het vel door een wand)
    const opWanden = soort === "binnen" && (!!c.r.modulair && c.stap.onderdeel === "bak" && (losseRomp || c.alle.some((b) => b.groep === GROEP_LADEPLANK)) ? (losseRomp ? 5 : 20) : herzien(c.r) && !c.r.modulair && v.type !== "kraag" ? (v.type === "binnen-deksel" ? BINNENKRUIS_DEKSEL : BINNENKRUIS) : false);
    // H27.31, RP5, V605 (0.9.6, stap E): de strook van 27.29 om de losse doos van een romp loopt achter, rechts, voor, links; is
    // een wand helemaal opening (`weg`), dan begint zij bij de wand erna. Elk wandpaneel ligt op zijn eigen wand
    const rondom = ["achter", "rechts", "voor", "links"] as const;
    const wegWand = v.openingen?.find((o) => o.weg)?.wand;
    const rompWanden = losseRomp && bakMetLade && !u.scharnierWanden ? (wegWand ? [1, 2, 3].map((k) => rondom[(rondom.indexOf(wegWand) + k) % 4]!) : (u.wandVolgorde ?? [...rondom])) : undefined;
    // V605: is een wand van een losse romp precies zo groot als de bodem (de zwenkbak van 121 hoog), dan past het midden van het
    // kruis op beide: het ligt op de bodem
    const kruisRomp = losseRomp && soort === "kruis" && c.stap.onderdeel === "bak";
    const mis = strookMetLade || u.scharnierWanden
      ? (g: Geplaatst[]) => (strookMetLade ? naastKarton(g, kartonE) + ondersteboven(g) + naastOnderrand(g, kartonE, u) : ondersteboven(g)) + opVerkeerdeWand(g, kartonE, rompWanden ?? u.scharnierWanden)
      : ladeBoog && u.naam === "strook" ? (g: Geplaatst[]) => ondersteboven(g) + boogNaastFront(g, kartonE, u, c.alle)
      : kruisRomp ? (g: Geplaatst[]) => (g.length && Math.abs(matRichting(g[0]!.gevouwen, [0, 1, 0])[1]) < 0.5 ? 1e5 : 0)
      // V620 (0.9.6, stap F; BR4): het vel om een driehoek van de basis toren past gespiegeld bijna even goed (een vierkante
      // toren: twee gelijke rechte zijden). Dan ligt de lijmkant van het karton af, en keerde het recept de helft op haar kop,
      // met het vel erbovenop. De stand met de lijmkant op het karton telt. V622: ook binnen (het vel op de binnenkant van DD)
      : soort === "polygoon" && inHelften(c.o) ? (g: Geplaatst[]) => lijmkantNaast(g, kartonE)
      // LO1, V625 (0.9.6): het binnenvel van het middendeel: de twee lange armen liggen op de wanden met het linnen
      : v.extra?.totScharnier ? (g: Geplaatst[]) => naastScharnier(g, kartonE, v.extra!.totScharnier!.platen)
      // N49, V625, O-096-55 (0.9.7, V686): het binnenvel van D7: de lange arm ligt op de achterwand B1, over het linnen
      : v.extra?.armTotRand ? (g: Geplaatst[]) => naastLusje(g, kartonE, v.extra!.armTotRand!.platen)
      // BV3, O-096-50 (0.9.7, V679): het binnenvel van een lage lade met een lusje: de lange arm ligt op de voorwand
      : u.lusjeArm ? (g: Geplaatst[]) => naastLusje(g, kartonE, (v.extra?.lades ?? []).filter((l) => l.lusje && (!deel.doel || deel.doel.includes(l.lusje.voorwand))).map((l) => l.lusje!.voorwand)) : 
      // V953 (H-3): de strook om de buitenbak van O3a past ook ondersteboven (de omslag om de bodem): de stand met de omslag boven telt
      x && soort === "strook" && bekleedRechtop(c.r, x, c.stap.fase) ? (g: Geplaatst[]) => naastKarton(g, kartonE) + (g.length && matRichting(g[0]!.gevouwen, [0, 0, 1])[1] < -0.5 ? 1e6 : 0) : undefined; // (`wand3`: de omslag ligt in de uitslag onderaan)
    // V954 (H-4): de omslag van een vel om één plaat ligt om de vrije randen
    const omslagMis = (k: Blok3D[]) => (soort === "polygoon" && herzien(c.r) && (!c.r.modulair || schaal) && v.groep !== "binnen" && !inHelften(c.o) ? (g: Geplaatst[]) => ([...rolVan(g, soort, u, v.type).values()].includes("wand") ? 0 : omslagNaast(g, k, handleidingBlokken(c.r), c.r.scharnieren ?? [])) : undefined);
    // V969 (0.9.7, stap H; H-18; H18.4, M6, AF6): het binnenkruis van een vak van de D6 heeft zijn midden op de achterkant van het vak: de
    // helft van het kruisschot. HW is bijna even groot (83 tegen 81): het vel lag in een ander vak, met zijn midden op HW
    // (de helft in het vak dat naar boven open is: boven de andere helft ligt HW)
    const kruisvak = herzien(c.r) && c.r.template === "d6" && soort === "binnen" ? vakBoven(kartonE, zijden) : undefined;
    let g0 = kruisvak ? vouw(u, kruisvak.karton, kruisvak.zijden, soort, c.t, kies, voorkeuren[0], opWanden, (g) => (g.length && kruisvak.op(matPunt(g[0]!.gevouwen, lokaal(g[0]!.paneel.punten[0]!))) ? 0 : 1e6), herzien(c.r)) : vouw(u, [...kartonE, ...bodemErbij], bodemErbij.length ? new Map([...opDoel(vrij()), ...bodemErbij.map((b) => [b.id, new Set(vlakkenVan(b).filter((f) => f.normaal[1] > 0.99).map((f) => f.index))] as const)]) : opDoel(vrij()), soort, c.t, kies, voorkeuren[0], opWanden, mis ?? omslagMis([...kartonE, ...skeletE.filter((b) => b.materiaal === "karton" && !kartonE.includes(b))]), herzien(c.r));
    // V622 (0.9.6, stap F; BR4, HL8a): van de twee gelijke vellen van een helft (DD onder en boven) is het tweede het spiegelbeeld.
    // Het binnenvel ligt op de andere kant van DD dan het buitenvel: bij twee ongelijke rechte zijden past het eerste vel daar
    // alleen met de lijmkant van het karton af (met de scharnierhoek voor, M9, juist het buitenvel). Dan toont het beeld het
    // andere vel van het paar, dat wel past
    if (soort === "polygoon" && inHelften(c.o) && g0.length && lijmkantNaast(g0, kartonE) > 0) {
      const ander = keuze.optie.delen.find((d) => d !== deel && d.uitslag && sleutel(d.uitslag) === sleutel(u))?.uitslag;
      const g = ander ? vouw(ander, kartonE, opDoel(vrij()), soort, c.t, kies, voorkeuren[0], opWanden, mis, herzien(c.r)) : [];
      if (ander && g.length && lijmkantNaast(g, kartonE) === 0) {
        g0 = g;
        u = ander;
      }
    }
    if (vanLadeplank(c)) g0 = omZichtbareRand(g0, kartonE, zijden);
    if (c.stap.onderdeel === "bak" && v.openingen?.some((o) => o.weg) && (g0.length === 1 || (u.naam === "bodem" && !!u.omslagOmRand && g0.length > 1))) g0 = bodemvelOpRand(g0, kartonE, v.openingen.filter((o) => o.weg).map((o) => o.wand), u.naam === "bodem" && !!u.omslagOmRand);
    if (soort === "polygoon" && !metDoel && x && x.exemplaren.length > 1 && !c.stap.aanzicht.omgedraaid && !kantel) {
      // (alleen de vrije zijden: een zijde met een vel telt niet als passend)
      let beste = pasVorm(g0, karton, vrij());
      for (let k = 1; k < x.exemplaren.length && beste > 0.5; k++) {
        const anders = { ...ctx, onderdelen: ctx.onderdelen.map((d) => (d.id === x.id ? { ...d, exemplaren: [d.exemplaren[k]!, ...d.exemplaren.filter((_, i) => i !== k)] } : d)) };
        // (de blokken van het andere exemplaar zijn in deze stap ook zichtbaar)
        const sk = stapBlokken(c.r, { ...c.stap, zichtbaar: [...c.stap.zichtbaar, ...x.exemplaren[k]!], aanzicht: { omgedraaid: false, stand: c.stap.aanzicht.stand } }, anders);
        const ka = sk.filter((b) => b.materiaal === "karton" && !b.volgt && b.groep !== "pen");
        if (!ka.length) continue;
        const g = vouw(u, ka, vrij(), soort, c.t, kies, voorkeuren[0]);
        const f = pasVorm(g, ka, vrij());
        if (g.length && f < beste - 0.5) {
          beste = f;
          g0 = g;
          skeletE = sk;
          kartonE = ka;
          exemplaar = k;
        }
      }
    }
    // (de strook om een bak met een lade van 0.9.5: de opening bepaalt de stand, niet de overlap)
    if (soort === "strook" && !strookMetLade && !zichtbareOverlap(g0)) {
      for (const vk of voorkeuren.slice(1)) {
        const g = vouw(u, kartonE, zijden, soort, c.t, kies, vk);
        if (g.length && zichtbareOverlap(g)) {
          g0 = g;
          break;
        }
      }
    }
    // W10 (STOP 2): een vel dat één plaat bekleedt (veelhoek: de wanden van een helft, een deur, een kap): zoals een mens
    // het doet, ligt het onderdeel met die plaat op het vel (buiten: de plaat onder) of met de plaat boven (binnen)
    let skeletD = skeletE;
    let kartonD = kartonE;
    let plaatNaam: string | undefined;
    // de stand van het onderdeel voor dit vel (draaien en op de tafel zetten); het al geplakte papier draait mee
    let stand0: Mat = EENHEID;
    const klaarD = (): BeeldPapier[] => {
      const hier = klaar.filter((q) => (klaarVan.get(q) ?? 0) === exemplaar);
      return stand0 === EENHEID ? hier : hier.map((q) => ({ ...q, punten: q.punten.map((pt) => matPunt(stand0, pt)) }));
    };
    if (soort === "polygoon" && g0.length) {
      const n = eenheid(matRichting(g0[0]!.gevouwen, [0, 1, 0]));
      const doelN: Vec3 = v.groep === "binnen" ? [0, 1, 0] : [0, -1, 0];
      const c0 = midden(g0[0]!.paneel.punten.map((p) => matPunt(g0[0]!.gevouwen, lokaal(p))));
      // de zijde waar het basispaneel op ligt: het zijvlak (van de te bekleden zijden) door het midden van het paneel
      const keus = zijdeVan(c0, kartonE, opDoel(zijden));
      if (keus) {
        // TS1 (STOP 2): de naam zoals op de tekening (de code van de plaat: DZ, niet DZL)
        plaatNaam = keus.blok.code || naamOpTekening(c.alle, keus.blok.id);
        bezet.set(keus.blok.id, new Set([...(bezet.get(keus.blok.id) ?? []), keus.index]));
      }
      // (alleen een recht vlak: een schuin vlak (D3) blijft staan)
      // (een wand met een schuine rand, een prisma langs een liggende as (D3), draait niet mee: daar steekt het papier
      // in de tussenstanden door het karton)
      const recht = n.some((x) => Math.abs(Math.abs(x) - 1) < 1e-6) && !kartonE.some((bl) => bl.prisma && bl.prisma.as !== 1);
      if (recht && !openKlep && dot(n, doelN) < 0.999) {
        const h = omhulling(skeletE);
        const as0: Vec3 = [n[1] * doelN[2] - n[2] * doelN[1], n[2] * doelN[0] - n[0] * doelN[2], n[0] * doelN[1] - n[1] * doelN[0]];
        const l = Math.hypot(...as0);
        const as: Vec3 = l < 1e-6 ? [1, 0, 0] : [as0[0] / l, as0[1] / l, as0[2] / l];
        const R = draaiMat([(h.min[0] + h.max[0]) / 2, (h.min[1] + h.max[1]) / 2, (h.min[2] + h.max[2]) / 2], as, Math.acos(Math.max(-1, Math.min(1, dot(n, doelN)))));
        const dy = -Math.min(...skeletE.map((b) => transformeer(b, R).min[1]));
        stand0 = matMaal([1, 0, 0, 0, 0, 1, 0, dy, 0, 0, 1, 0] as unknown as Mat, R);
        skeletD = skeletE.map((b) => transformeer(b, stand0));
        kartonD = skeletD.filter((b) => kartonE.some((k) => k.id === b.id));
        // na het draaien op precies dezelfde zijde
        // H17.7 (STOP 2): een strook om meer wanden ook op de vrije zijden ernaast; het basispaneel op de zijde onder
        const metWand = [...rolVan(g0, soort, u, v.type).values()].includes("wand");
        const alleen = keus ? (metWand ? new Map([...opDoel(vrij()), [keus.blok.id, new Set([...(vrij().get(keus.blok.id) ?? []), keus.index])]]) : new Map([[keus.blok.id, new Set([keus.index])]])) : opDoel(zijden);
        const g = vouw(u, kartonD, alleen, soort, c.t, kies, metWand ? doelN : voorkeuren[0], undefined, omslagMis(skeletD.filter((b) => b.materiaal === "karton")));
        // (steekt het papier na het draaien in karton (een schuin prisma, D3), dan blijft het onderdeel staan)
        const proef: BeeldPapier[] = g.map((y) => ({ id: y.paneel.id, punten: y.paneel.punten.map((pt) => matPunt(y.gevouwen, lokaal(pt))), materiaal: mat }));
        papierBuitenKarton(proef, kartonD);
        if (g.length && !proef.some((q) => papierInKarton(q.punten, kartonD))) g0 = g;
        else {
          skeletD = skeletE;
          kartonD = kartonE;
          stand0 = EENHEID;
        }
      }
    }
    if (g0.length === 0) continue;
    // H27.31, RP5, V523 (0.9.6, stap E; V594): bij een wand die helemaal opening is, houdt de uitslag in de hoeken van de
    // ontbrekende zijomslag een driehoekje over dat nergens aan vastzit: snijafval, dat los in het beeld bleef hangen.
    // In de losse doos van een romp hoort het niet bij het vel (de dozen van vóór 0.9.6 blijven zoals zij waren, G22)
    if (losseRomp) {
      const vast = new Set(g0.flatMap((y) => (y.ouder ? [y.ouder, y.paneel.id] : [])));
      const heelVel = g0.reduce((som, y) => som + Math.abs(oppervlak2(y.paneel.punten)), 0);
      if (vast.size) g0 = g0.filter((y) => vast.has(y.paneel.id) || Math.abs(oppervlak2(y.paneel.punten)) > 0.02 * heelVel);
    }
    if (strookMetLade) g0 = bandOmslagen(g0, kartonD, u, c.t);
    // V439 (O-094-15; BE4, blinde lezer g2 003): het bedvel ligt op de bodem van het bed, in het gat. vouw() legt een vel in
    // het midden van zijn zijde (de bovenkant van PV1) en kiest de draaiing op de maat alleen (een vel kleiner dan de plaat
    // past in beide standen even goed): het lag dan naast het gat of dwars. Nu: het midden van het vel op het midden van
    // het gat, de lengte van het vel langs de lengte van de plaat (x). De omtrek van het vel is in de assen van het vel
    // (bedvelVan), die van het gat in de assen van de plaat: daarom de middens van beide. Alleen het bedvel van een
    // plateau, niet in een omgedraaide, gekantelde of gedraaide stand (G22).
    if (v.extra?.plaat?.omtrek && !c.stap.aanzicht.omgedraaid && !kantel && stand0 === EENHEID) {
      const pl = (c.r.modulair?.plateaus ?? []).find((z) => v.id === `${z.id}.bedvel`);
      const laag1 = pl ? kartonE.find((b) => b.id === `${pl.id}.laag1`) : undefined;
      const gat = pl?.maten.gat;
      const recht = !!laag1 && !!pl && Math.abs(laag1.max[0] - laag1.min[0] - pl.maten.plaat.lengte) < 0.01 && Math.abs(laag1.max[2] - laag1.min[2] - pl.maten.plaat.breedte) < 0.01;
      if (pl && laag1 && gat && recht) {
        const tussen = (xs: number[]) => (Math.min(...xs) + Math.max(...xs)) / 2;
        const gx = tussen(gat.omtrek.map((q) => q[0]));
        const gy = tussen(gat.omtrek.map((q) => q[1]));
        const cx = tussen(u.contour.map((q) => q.x));
        const cy = tussen(u.contour.map((q) => q.y));
        // (x van het gat vanaf links: +X; y vanaf de voorrand: tegen Z in, zoals de plaat (vTegen); het vel: Y = breedte − y)
        const M = [1, 0, 0, laag1.min[0] + gx - cx, 0, 1, 0, laag1.max[1], 0, 0, 1, laag1.max[2] - gy - cy] as unknown as Mat;
        g0 = g0.map((y) => ({ ...y, plat: M, gevouwen: M }));
      }
    }
    // CH4 (STOP 2): een strook binnenlinnen ligt over zijn eigen dunne plaat (de strook heet naar de plaat: S1, S2, E1),
    // niet op het midden van alle binnenvlakken samen
    if (v.type === "binnenlinnen") {
      const plaat = kartonE.find((b) => b.id === deel.naam) ?? kartonE.find((b) => b.code === deel.naam);
      if (plaat) {
        const n = eenheid(matRichting(g0[0]!.gevouwen, [0, 1, 0]));
        const c0 = midden(g0[0]!.paneel.punten.map((p) => matPunt(g0[0]!.gevouwen, lokaal(p))));
        const d = min(maal(plus(plaat.min, plaat.max), 0.5), c0);
        const schuif = min(d, maal(n, dot(d, n)));
        const verschuif = (m: Mat): Mat => m.map((x, i) => (i === 3 ? x + schuif[0] : i === 7 ? x + schuif[1] : i === 11 ? x + schuif[2] : x)) as unknown as Mat;
        g0 = g0.map((y) => ({ ...y, plat: verschuif(y.plat), gevouwen: verschuif(y.gevouwen) }));
      }
    }
    const rol = plaatVeelhoek ? new Map(g0.map((y): [string, Rol] => [y.paneel.id, y.ouder ? "omslag" : "plaat"])) : rolVan(g0, soort, u, v.type);
    // BR1a (plan 0.8.1, P5, V7): één hoofdpaneel: geen rolnaam. Meer hoofdpanelen: de code van de plaat eronder
    // (de plaats van het paneel na het vouwen), zodat de lezer de panelen van een kruis of een strook herkent.
    const hoofdPanelen = g0.filter((y) => HOOFDROL.has(rol.get(y.paneel.id)!));
    const plaatOnder = new Map<string, string>();
    if (hoofdPanelen.length > 1) {
      const delenK = kartonE.map((b) => ({ blok: b, rol: "rest" as const }));
      for (const y of hoofdPanelen) {
        const onder = vlakOnderPaneel(y.paneel.punten.map((p) => matPunt(y.gevouwen, lokaal(p))), delenK);
        // (alleen een plaat die haar code op de tekening draagt: delenVan in recept.ts)
        if (onder && onder.blok.materiaal === "karton" && !onder.blok.volgt && /^[A-Z]{1,3}[0-9]*(\.\d+)?$/.test(onder.blok.code ?? "")) plaatOnder.set(y.paneel.id, onder.blok.code);
      }
    }
    // V879 (0.9.7, stap E; BR1, TS1): bij een vierkante bodem zegt de vouwlijn niet welke wand lang heet. De naam komt dan van de plaat
    // onder het paneel, zoals in "Nodig" (C "Korte wand bak"); de volgorde van de rondes blijft
    const platenVan = (rl: Rol) => hoofdPanelen.filter((y) => rol.get(y.paneel.id) === rl).flatMap((y) => plaatOnder.get(y.paneel.id) ?? []);
    // V883 (0.9.7, stap F; vraag 4): kort of lang volgt de lengte van de plaat, zoals in de stuklijst; ook als de vouwlijnen minder
    // schelen dan de twee diktes karton
    const isKort = (code: string) => isKorteWand(c.r.karton, code) ?? KORTE_WAND.test(code);
    const omgewisseld = platenVan("langeWand").some(isKort) && platenVan("langeWand").every(isKort) && !platenVan("korteWand").some(isKort);
    const rolNaam = (rl: Rol): Rol => (!omgewisseld ? rl : rl === "langeWand" ? "korteWand" : rl === "korteWand" ? "langeWand" : rl);
    const metRolNaam = (z: ReturnType<typeof zin>): ReturnType<typeof zin> =>
      !omgewisseld || !z.sleutels ? z : { ...z, sleutels: Object.fromEntries(Object.entries(z.sleutels).map(([k, w]) => [k, w === "rol.langeWand" ? "rol.korteWand" : w === "rol.korteWand" ? "rol.langeWand" : w])) };
    // BR1a (O17): een paneel dat al op zijn plaat ligt (zijn stand na het vouwen), heeft geen label
    const opPlaats = (m: Mat, y: Geplaatst) => m.every((w, i) => Math.abs(w - y.gevouwen[i]!) < 1e-6);
    const labelVan = (id: string): Pick<BeeldPapier, "op" | "kaal"> => (hoofdPanelen.length === 1 && hoofdPanelen[0]!.paneel.id === id ? { kaal: true } : plaatOnder.has(id) ? { op: plaatOnder.get(id)! } : {});
    // H18.5, N50, BR1 (plan 0.8.1, P3): het paneel in het verlengde van de achterwand ligt op de klep (D7: MK)
    const klepCode = v.extra?.klep ? (c.alle.find((z) => z.id === v.extra!.klep!.blok)?.code || v.extra.klep.blok) : undefined;
    if (klepCode) for (const [id, rl] of rol) if (rl === "paneel") rol.set(id, "klep");
    // BR1, N56 d: een vel zonder doel uit de template. Alleen voor de controle (BC19).
    //  1. het deel heet naar een plaat ("S1", "SZ.1", "KV.2"): die platen;
    //     (zijn dat exemplaren van één plaat, "× 2", dan ligt het vel op één ervan: `doelEen`);
    //  2. het vlak heeft één vel per exemplaar (kruis, strook): alle platen van het vlak (de blokzijden) in dit exemplaar;
    //  3. anders (band, stuk per stuk: "wandB1"): geen doel, de controle oordeelt niet.
    const opVlak = [...zijden.keys()].filter((id) => [...kartonE, ...bodemErbij].some((z) => z.id === id));
    const opCode = opVlak.filter((id) => kartonE.find((z) => z.id === id)?.code === velPlaat(deel));
    const vellen = keuze.optie.delen.filter((d) => d.uitslag && (d.uitslag.naam !== "scharnier" || v.id === "scharnier")).length;
    // V474, V276 (0.9.5, stap F): bij een LK-groep zonder strook boven ligt de kopse rand van de bodem bloot in de opening
    // (de wand ervoor ontbreekt). Het vel bedekt die rand niet (de opening begint aan de onderrand): een plaat waarvan
    // het vlak alleen een kopse rand noemt, is geen doel van het vel
    const alleenRand = (id: string): boolean => {
      const blok = kartonE.find((z) => z.id === id);
      if (!blok) return false;
      const opp = (f: { punten: Vec3[] }) => {
        const d = [0, 1, 2].map((i) => Math.max(...f.punten.map((q) => q[i]!)) - Math.min(...f.punten.map((q) => q[i]!))).sort((a, b) => b - a);
        return d[0]! * d[1]!;
      };
      const vl = vlakkenVan(blok);
      const max = Math.max(...vl.map(opp));
      const hier = vl.filter((f) => zijden.get(id)?.has(f.index));
      return hier.length > 0 && hier.every((f) => opp(f) < 0.5 * max);
    };
    const opVlakDoel = v.openingen?.some((o) => o.weg) ? opVlak.filter((id) => !alleenRand(id)) : opVlak;
    const doelVlak = deel.doel ?? (opCode.length ? opCode : vellen === Math.max(1, x?.exemplaren.length ?? 1) ? opVlakDoel : []);
    // H15.3 (besluit 2 december 2026): een binnenkruis zonder armen (arm lager dan 3) is alleen een bodemvel. Zijn doel
    // is de plaat waar het op ligt (de bodem), niet de wanden: de omslag van het buitenvel dekt die.
    const alleenBodem = v.type === "binnen-kruis" && g0.length === 1;
    // BV3, O-096-50 (0.9.7, V679): zo'n vel van een lage lade met een lusje heeft één arm, op de voorwand: zijn doel is de
    // bodem en die wand (twee panelen: de bodem en de arm)
    const bodemEnVoor = v.type === "binnen-kruis" && !!u.lusjeArm && g0.length === 2;
    const doelVel = alleenBodem ? naastePlaat(g0[0]!, kartonE.filter((z) => doelVlak.includes(z.id))) : bodemEnVoor ? g0.flatMap((y) => naastePlaat(y, kartonE.filter((z) => doelVlak.includes(z.id)))) : doelVlak;
    const doelEen = !deel.doel && opCode.length > 1;
    // HL6, H25 (V788; 0.9.7, stap C2; O-096-83 (1); ZN2, V602): het vel om een arm van de zwenkdoos is smal en om 6 dik: de twee
    // lange zijden in één beeld lagen met hun geest, vouwlijnen en pijlen over elkaar. Elke lange zijde haar eigen beeld
    const omArm = herzien(c.r) && soort === "plaat" && kartonE.length > 0 && kartonE.every((z) => z.groep === GROEP_ARM);
    // V891: het vel op de plaat van een veelhoek: eerst elke rand tegen zijn wand, dan de hoekjes op de wand ernaast
    const wortelV = g0.find((y) => !y.ouder)?.paneel.id;
    const r = plaatVeelhoek ? new Map(g0.map((y) => [y.paneel.id, !y.ouder ? 0 : y.ouder === wortelV ? 1 : 2])) : omArm ? zijdePerRonde(g0, receptRondes(g0, soort, rol, u, strookMetLade)) : receptRondes(g0, soort, rol, u, strookMetLade);
    const ringen = gatRingen(u);
    // Stap G (0.9.5, blinde lezer G-5; BK1): de sneden van 45° bij een opening maken losse hoekjes (geen vouwlijn naar de
    // rest). Zij vallen eraf; zij bleven plat op de tafel liggen. Alleen bij een lade met een nieuwe keuze van 0.9.5 (G22)
    const losHoekje = new Set(ladeOfDrie ? g0.filter((y) => !y.ouder && y !== g0[0] && y.paneel.punten.length === 3 && Math.abs(opp(y.paneel.punten)) < LOS_HOEKJE).map((y) => y.paneel.id) : []);
    const max = Math.max(0, ...r.values());
    // VH8, TS3b, V751 (0.9.7, stap C2): om een ring van vijf of meer wanden met één letter noemt de zin de wand met het nummer
    // dat zij bij het bouwen kreeg (B5), niet haar plaats in de strook ("wand 7" was daar B5)
    const ringWand = (y: Geplaatst): string | undefined => {
      if (!herzien(c.r) || !ringOmVeelhoek(kartonD)) return undefined;
      const w = ringWandBij(y, kartonD);
      return w && naamOpTekening(c.alle, w.id);
    };
    // G-13, BR1a, BT12 (V929): de platen waar deze panelen op komen: `plaatVanVel` (stappen.ts) zet hun code in het beeld als zij daar
    // achter het papier liggen of doorzichtig zijn
    const platenOnder = (ys: readonly Geplaatst[]): string[] => {
      if (!herzien(c.r)) return [];
      const groot = Math.max(0, ...ys.map((y) => Math.abs(opp(y.paneel.punten))));
      const ring = ringOmVeelhoek(kartonD);
      return [...new Set(ys.filter((y) => Math.abs(opp(y.paneel.punten)) > 0.5 * groot).flatMap((y) => (ring ? ringWandBij(y, kartonD)?.id : wandBij(y, kartonD)?.id) ?? []))];
    };
    // V980, V1000 (0.9.7, STOP 3, antwoord 10; H11.2, SC6; O-097-79): het vel van een schot, steun, richel, aanslag, magneetsteun, geleider of
    // magneetvlak: de flappen aan de uiteinden blijven droog tot het plaatsen. Het strookje ertussen is al uitgesneden (de snijlijn van het vel).
    // V1001 (KP4): bij een scharniersteun gaan de flappen om de kopse kant: die krijgen lijm, zoals een omslag
    const schotVel = soort === "schot" && u.naam === "schot" && !u.kopseFlap && [...rol.values()].includes("flap");
    const papier = (sel: (y: Geplaatst) => Mat, opties: { actie?: (y: Geplaatst) => boolean; lijm?: boolean; schuif?: Vec3; contour?: boolean; tot?: number } = {}): BeeldPapier[] =>
      // BR7b (besluit gebruiker): wat later wordt gevouwen of aangedrukt, ligt erover: de vellen in de volgorde van
      // de rondes (de tekenvolgorde van papier in hetzelfde vlak volgt de volgorde in de lijst, TV2)
      [...g0].sort((p0, q0) => (r.get(p0.paneel.id) ?? 0) - (r.get(q0.paneel.id) ?? 0)).flatMap((y) => {
        if (losHoekje.has(y.paneel.id) && !opties.lijm) return [];
        const m = sel(y);
        const heel = opties.contour && y === g0[0] ? rechthoek(y.paneel.punten) : y.paneel.punten;
        // BB6: een lange strook afgebroken bij x = tot (de rest van de strook is nog niet gevouwen)
        // (het actiedeel wordt nooit afgebroken: de overlap van een strook, BB6)
        const tot = opties.actie?.(y) ? undefined : opties.tot;
        const pts = tot !== undefined ? knip(heel, tot) : heel;
        if (pts.length < 3) return [];
        const breuk = tot !== undefined && voorbij(heel, tot) ? breukVan(pts, tot, m, opties.schuif) : undefined;
        const punten = pts.map((p) => plus(matPunt(m, lokaal(p)), opties.schuif ?? [0, 0, 0]));
        // VN3 (stap J): het gat van een spiegel ligt in het paneel (het vel blijft één paneel; het gat is uitgesneden)
        const gaten = tot === undefined ? ringen.filter((g) => g.punten.every((q) => binnenVeelhoek(heel, q.x, q.y))).map((g) => g.punten.map((q) => plus(matPunt(m, lokaal(q)), opties.schuif ?? [0, 0, 0]))) : [];
        return [{ id: `${code}:${y.paneel.id}`, punten, materiaal: mat, ...(gaten.length ? { gaten } : {}), ...(doelVel.length ? { doel: doelVel } : {}), ...(doelEen ? { doelEen: true } : {}), rol: NAMEN[rolNaam(rol.get(y.paneel.id)!)] ?? "paneel", ...(opPlaats(m, y) ? { kaal: true } : labelVan(y.paneel.id)), lijmkant: eenheid(matRichting(m, [0, -1, 0])), vouw: vouwRanden(pts, u), ...(breuk ? { breuk } : {}), ...(opties.actie?.(y) ? { actie: true } : {}), ...(opties.lijm && !(schotVel && rol.get(y.paneel.id) === "flap") ? { lijm: true } : {}) }];
      });
    // kast, plaat: het vel vóór het knippen is één rechthoek (de hoeken komen er in de knipstap af)
    const heelVel = (sel: (y: Geplaatst) => Mat, opties: { actie?: boolean; lijm?: boolean }): BeeldPapier[] => {
      const m = sel(g0[0]!);
      // VN3 (stap J): het gat van een spiegel staat ook in het hele vel
      const gaten = ringen.map((g) => g.punten.map((q) => matPunt(m, lokaal(q))));
      return [{ id: `${code}:vel`, punten: rechthoek(u.contour).map((p) => matPunt(m, lokaal(p))), materiaal: mat, ...(gaten.length ? { gaten } : {}), ...(opties.actie ? { actie: true } : {}), ...(opties.lijm ? { lijm: true } : {}) }];
    };
    // BC10: staat nog niets van het onderdeel (de schotten, waarvan elk vel een eigen beeld krijgt), dan het skelet zelf
    const vast = skeletD.filter(bestaat).length ? skeletD.filter(bestaat) : skeletD.filter((b) => b.materiaal === "karton");
    const plat = stand(g0, r, -1);
    // VK4, VK5 (plan 0.8.1, P3): de kraag van de veelhoekbak wordt op het papier gemaakt. a. het vel plat, lijmkant
    // boven · b. de kraagdelen op het vel, de buitenkant op het papier · c. oprollen tot een n-hoek en de overlap
    // vastlijmen · d. het papier over de bovenrand naar binnen. Het papier is het scharnier: elk kraagdeel rijdt mee
    // met zijn wandpaneel. Het eerste wandpaneel blijft op de tafel liggen.
    if (soort === "veelhoekKraag") {
      const basis = g0[0]!;
      const xs = u.contour.map((q) => q.x);
      const ys = u.contour.map((q) => q.y);
      // (het vel op de tafel: lokaal x → −x, de lijmkant (lokaal −y) naar boven, de bovenrand naar de kijker (+z))
      const naarTafel: Mat = [-1, 0, 0, (Math.min(...xs) + Math.max(...xs)) / 2, 0, -1, 0, 0, 0, 0, 1, -(Math.min(...ys) + Math.max(...ys)) / 2];
      const T = matMaal(naarTafel, inverseMat(basis.gevouwen));
      const wanden = g0.filter((y) => rol.get(y.paneel.id) === "wand").sort((p0, q0) => (r.get(p0.paneel.id) ?? 0) - (r.get(q0.paneel.id) ?? 0));
      const kWand = (i: number) => r.get(wanden[Math.min(i, wanden.length - 1)]!.paneel.id) ?? 0;
      const kDicht = kWand(wanden.length - 1);
      const middenP = (y: Geplaatst, m: Mat) => midden(y.paneel.punten.map((p) => matPunt(m, lokaal(p))));
      const st0 = stand(g0, r, 0);
      const spleetG = v.extra?.veelhoekKraag?.g ?? 0;
      // VK4b: de plaats van elk deel op het platte vel. Het deel van het eerste paneel ligt zoals in de eindstand. Elk
      // ander deel is hetzelfde deel, gedraaid om de as van de ring en een heel aantal steken (breedte + spleet g)
      // verschoven: de delen liggen plat, op één lijn, met precies g ertussen.
      const as = eenheid(matRichting(basis.gevouwen, [0, 0, 1]));
      const kern = midden(skeletD.map((b) => middenVan([b])));
      const straal = (b: Blok3D): Vec3 => {
        const d = min(middenVan([b]), kern);
        return min(d, maal(as, dot(d, as)));
      };
      const kruisV = (p0: Vec3, q0: Vec3): Vec3 => [p0[1] * q0[2] - p0[2] * q0[1], p0[2] * q0[0] - p0[0] * q0[2], p0[0] * q0[1] - p0[1] * q0[0]];
      const dichtstBij = (y: Geplaatst, uit0: Blok3D[]) => [...uit0].sort((p0, q0) => lengte(min(middenVan([p0]), middenP(y, y.gevouwen))) - lengte(min(middenVan([q0]), middenP(y, y.gevouwen))))[0]!;
      const basisBlok = dichtstBij(basis, skeletD);
      // (de hoek waarover een deel om de as draait tot het op de plaats van het eerste deel ligt, en het aantal zijden dat dat is)
      const hoekVan = (b: Blok3D) => Math.atan2(dot(as, kruisV(straal(b), straal(basisBlok))), dot(straal(b), straal(basisBlok)));
      const nZ = skeletD.length;
      const zijdenVan = (b: Blok3D) => Math.round(hoekVan(b) / ((2 * Math.PI) / nZ));
      const xVlak = (y: Geplaatst) => middenP(y, matMaal(T, st0(y)))[0];
      const opRij = [...wanden].sort((p0, q0) => xVlak(p0) - xVlak(q0));
      const iBasis = Math.max(0, opRij.indexOf(basis));
      // (de draairichting van de strook: het deel naast het eerste deel dat bij het volgende wandpaneel hoort)
      const buur = opRij[iBasis + 1] ?? opRij[iBasis - 1];
      const buurBlok = buur ? dichtstBij(buur, skeletD.filter((b) => Math.abs(zijdenVan(b)) === 1)) : undefined;
      const zin0 = buur && buurBlok ? (opRij.indexOf(buur) - iBasis) * zijdenVan(buurBlok) : 1;
      const plaatsVan = (b: Blok3D) => {
        // (het aantal steken vanaf het eerste deel, binnen de rij van de wandpanelen)
        let d = (((zijdenVan(b) * zin0) % nZ) + nZ) % nZ;
        if (iBasis + d > opRij.length - 1) d -= nZ;
        return Math.min(opRij.length - 1, Math.max(0, iBasis + d));
      };
      // (de steek in 3D: de breedte van het deel op het vel + g; de ring in 3D telt het papier mee, VH7)
      const b0T = transformeer(basisBlok, T);
      const steek = b0T.max[0] - b0T.min[0] + spleetG;
      const platVan = new Map(skeletD.map((b) => [b.id, matMaal([1, 0, 0, (plaatsVan(b) - iBasis) * steek, 0, 1, 0, 0, 0, 0, 1, 0], matMaal(T, draaiMat(kern, as, hoekVan(b))))] as const));
      const wandVanBlok = new Map(skeletD.map((b) => [b.id, opRij[plaatsVan(b)] ?? basis]));
      const rondeVan = (b: Blok3D) => r.get(wandVanBlok.get(b.id)!.paneel.id) ?? 0;
      const inStand = (k: number) => {
        const st = stand(g0, r, k);
        // (het laatste deel dat al op zijn plaats in de ring staat: de rest van de rij ligt nog recht in zijn verlengde)
        const laatste = [...skeletD].filter((b) => rondeVan(b) <= k).sort((p0, q0) => rondeVan(q0) - rondeVan(p0))[0] ?? basisBlok;
        const mee = matMaal(T, inverseMat(platVan.get(laatste.id)!));
        return {
          m: (y: Geplaatst): Mat => matMaal(T, st(y)),
          // (de delen rollen als een ketting om hun ribben: een deel dat om is, staat op zijn plaats in de ring)
          blokken: skeletD.map((b) => transformeer(b, rondeVan(b) <= k ? T : matMaal(mee, platVan.get(b.id)!))),
        };
      };
      const vlak = inStand(0);
      const nHoek = String(wanden.length);
      // a. het vel plat, lijmkant boven
      const a0 = uit.voeg({ soort: "lijmen", zin: zin("beeld.velLijm", { code }), noemt: [code], delen: [], symbolen: [{ soort: "lijm" }], eigenSchaal: true });
      a0.papier = papier(vlak.m, { actie: () => true, lijm: true });
      // b. de kraagdelen op het vel
      const til = 25;
      const boven = verplaats(vlak.blokken, [0, til, 0]);
      const b0 = uit.voeg({ soort: "plaatsen", zin: spleetG > 0.05 ? zin("beeld.kraagDelenSpleet", { g: g(spleetG) }, { actie: naam }) : zin("beeld.kraagDelen", {}, { actie: naam }), noemt: [naam], delen: delenVan(boven, () => "actie") });
      b0.papier = papier(vlak.m, { lijm: true });
      b0.beweging = { actie: boven.map((z) => z.id), richting: [0, -1, 0], afstand: til, begin: middenVan(boven), eind: middenVan(vlak.blokken) };
      const vp = voorPunt(boven, [0, -1, 0]);
      b0.pijlen.push({ soort: "recht", van: vp, naar: plus(vp, [0, -1, 0]), vast: "begin" });
      // c. oprollen (halverwege) en sluiten met de overlap
      const rolBeeld = (k: number, vanaf: number, z: ReturnType<typeof zin>) => {
        const nu = inStand(k);
        const voor = inStand(vanaf);
        const bb = uit.voeg({ soort: "vouwen", zin: z, noemt: [naam], delen: delenVan(nu.blokken, () => "rest") });
        const actief = (y: Geplaatst) => (r.get(y.paneel.id) ?? 0) > vanaf && (r.get(y.paneel.id) ?? 0) <= k;
        bb.papier = papier(nu.m, { actie: actief });
        const laatste = wanden.filter(actief).at(-1);
        if (laatste) {
          const van = middenP(laatste, voor.m(laatste));
          const naar = middenP(laatste, nu.m(laatste));
          const via = plus(maal(plus(van, naar), 0.5), [0, lengte(min(naar, van)) * 0.35 + 10, 0]);
          bb.pijlen.push({ soort: "boog", van, naar, via });
          // VT1, VT2 (0.9.0): elke wand die in dit beeld om een hoek gaat, heeft haar vouwlijn
          for (const y of wanden.filter(actief)) voegVouw(bb, y, g0, nu.m, eigenPlat(y, g0, r, k), nu.m(y), y === laatste ? via : plus(maal(plus(middenP(y, voor.m(y)), middenP(y, nu.m(y))), 0.5), [0, 10, 0]));
          bb.papier.push({ id: `${code}:${laatste.paneel.id}:voor`, punten: laatste.paneel.punten.map((p) => matPunt(voor.m(laatste), lokaal(p))), materiaal: mat, geest: true });
        }
        return bb;
      };
      const kHalf = kWand(Math.floor(wanden.length / 2));
      const metHalf = kHalf > 0 && kHalf < kDicht;
      if (metHalf) rolBeeld(kHalf, 0, zin("beeld.kraagRollen", { n: nHoek }));
      // (VK4c: de overlap is wat het laatste wandpaneel breder is dan een wandpaneel in het midden, zonder de halve spleet)
      const breedtes = wanden.map((y) => breedteVan(y.paneel));
      const overlapMaat = breedtes.length > 2 ? breedtes.at(-1)! - Math.min(...breedtes.slice(1, -1)) - spleetG / 2 : 15;
      rolBeeld(kDicht, metHalf ? kHalf : 0, zin("beeld.kraagSluiten", { n: nHoek, maat: g(overlapMaat > 1 ? overlapMaat : 15) }));
      // d. het papier over de bovenrand naar binnen
      if (max > kDicht) {
        const nu = inStand(max);
        const voor = inStand(kDicht);
        const d0 = uit.voeg({ soort: "vouwen", zin: zin("beeld.omslagBoven"), noemt: [naam, rolSleutel("omslag")], delen: delenVan(nu.blokken, () => "rest"), symbolen: [{ soort: "aandrukken" }] });
        const actief = (y: Geplaatst) => (r.get(y.paneel.id) ?? 0) > kDicht;
        d0.papier = papier(nu.m, { actie: actief });
        // (de grootste panelen die bovenaan liggen: de pijlen staan op wat te zien is)
        const grote = g0.filter((y) => actief(y) && Math.abs(y.hoek) > 1e-6 && Math.abs(opp(y.paneel.punten)) > 400);
        // VT1 (0.9.0): elk paneel dat vouwt, heeft zijn vouwlijn (ook de kleine)
        for (const y of g0.filter((z) => actief(z) && Math.abs(z.hoek) > 1e-6)) {
          const van = middenP(y, voor.m(y));
          const naar = middenP(y, nu.m(y));
          voegVouw(d0, y, g0, nu.m, eigenPlat(y, g0, r, max), nu.m(y), plus(maal(plus(van, naar), 0.5), [0, 0, lengte(min(naar, van)) * 0.5 + 6]));
        }
        for (const y of grote.sort((p0, q0) => middenP(q0, voor.m(q0))[1] - middenP(p0, voor.m(p0))[1]).slice(0, 3)) {
          const van = middenP(y, voor.m(y));
          const naar = middenP(y, nu.m(y));
          d0.pijlen.push({ soort: "boog", van, naar, via: plus(maal(plus(van, naar), 0.5), [0, 0, lengte(min(naar, van)) * 0.5 + 6]) });
          d0.papier.push({ id: `${code}:${y.paneel.id}:voor`, punten: y.paneel.punten.map((p) => matPunt(voor.m(y), lokaal(p))), materiaal: mat, geest: true });
        }
      }
      const nuK = papier((y) => y.gevouwen);
      for (const q of nuK) klaarVan.set(q, exemplaar);
      klaar.push(...nuK);
      if (delen.length > 1) for (const b of uit.lijst.slice(eerste)) if (!Object.values(b.zin.waarden ?? {}).includes(code)) b.zin = { ...b.zin, vel: code };
      continue;
    }
    // BB6: een strook die langer is dan twee wanden + 30 mm wordt afgebroken getekend
    const strookAchtig = soort === "strook";
    const midX = (p: Paneel) => p.punten.reduce((s0, q) => s0 + q.x, 0) / p.punten.length;
    const wandenX = g0.filter((y) => rol.get(y.paneel.id) === "wand" && !losHoekje.has(y.paneel.id)).map((y) => ({ y, x0: Math.min(...y.paneel.punten.map((q) => q.x)), x1: Math.max(...y.paneel.punten.map((q) => q.x)) })).sort((a, b) => a.x0 - b.x0);
    // BR7c: begint de strook rechts (bij de overlap), dan wordt hij aan de linkerkant afgebroken
    const vanRechts = strookAchtig && wandenX.length > 1 && midX(g0.find((y) => !y.ouder)!.paneel) > (wandenX[0]!.x0 + wandenX.at(-1)!.x1) / 2;
    const totNa = (k: number): number | undefined => {
      if (!strookAchtig || wandenX.length < 3) return undefined;
      const gevouwen = wandenX.filter((w) => (r.get(w.y.paneel.id) ?? 0) <= k);
      if (vanRechts) {
        const t = Math.min(wandenX.at(-1)!.x0, ...gevouwen.map((w) => w.x0)) - 30;
        return t > Math.min(...u.contour.map((q) => q.x)) + 1 ? t : undefined;
      }
      const eind = Math.max(wandenX[0]!.x1, ...gevouwen.map((w) => w.x1));
      const t = eind + 30;
      return t < u.breedte - 1 ? t : undefined;
    };
    const knip = (pts: { x: number; y: number }[], tot: number) => (vanRechts ? knipX(pts.map((q) => ({ x: -q.x, y: q.y })), -tot).map((q) => ({ x: -q.x, y: q.y })) : knipX(pts, tot));
    const voorbij = (pts: { x: number; y: number }[], tot: number) => (vanRechts ? Math.min(...pts.map((q) => q.x)) < tot - 1e-6 : Math.max(...pts.map((q) => q.x)) > tot + 1e-6);
    const eersteTot = strookAchtig && wandenX.length >= 3 ? (vanRechts ? wandenX.at(-1)!.x0 - 30 : wandenX[0]!.x1 + 30) : undefined;
    const basisVlak = eenheid(matRichting(g0[0]!.gevouwen, [0, 1, 0]));
    const liggend = Math.abs(basisVlak[1]) > 0.9;
    const kastAchtig = soort === "kast" || soort === "plaat";
    // V435 (stap G, blinde lezer G-3): het bedvel (BE4) heeft een eigen omtrek en geen omslag: geen hoeken af te knippen
    const hoeken = kastAchtig && Math.abs(opp(u.contour)) < u.breedte * u.hoogte - 1 && !v.extra?.plaat?.omtrek;
    // BR4: a. het echte vel plat op de tafel, lijmkant boven; het skelet ernaast
    // W10 (STOP 2): een binnenvlak dat ligt (de binnenkant van de bodemdriehoek) krijgt het vel erop, niet eronder
    // FP3, N10 (0.9.5, stap H; paginacontrole): het vel van een frontplaat ligt achter de plaat; het is heel tot "Knip de
    // hoeken af" (de hoeken waren al in de eerste twee beelden weg)
    // (V957, 0.9.7, stap H, H-9: ook het vel van de kartonnen binnenbodem van de Kraagdoos)
    const heelTot = hoeken && (!!v.extra?.front?.frontplaat || (herzien(c.r) && v.type === "binnenbodem"));
    // G-22, BR4 (V940): ligt de plaat van dit vel boven (de bovenste DD van een deur van D2) en het vel erop, dan gaat het werkstuk
    // niet "op het vel": het vel lag dan midden in het werkstuk en was nergens te zien. Het vel komt op de plaat: "Leg vel … op DD"
    const velHoog = midden(g0[0]!.paneel.punten.map((p) => matPunt(g0[0]!.gevouwen, lokaal(p))));
    const plaatDeel = herzien(c.r) && liggend && soort === "polygoon" ? kartonE.find((z) => z.id === naastePlaat(g0[0]!, kartonE)[0]) : undefined;
    const vanBoven = !!plaatDeel && plaatDeel.max[1] - plaatDeel.min[1] < 2 * c.t && velHoog[1] > (plaatDeel.min[1] + plaatDeel.max[1]) / 2 && kartonE.some((z) => z.min[1] < plaatDeel.min[1] - 1);
    const opVel = liggend && !vanBoven && soort !== "binnen" && v.groep !== "binnen";
    // H27.31, LO1, V597 (0.9.6, stap E): het middendeel en de romp van de ladetoren worden stuk per stuk bekleed: wat al
    // geplakt is, staat ook in het beeld met het volgende platte vel (anders leek het karton weer kaal; WS1)
    const stukkenLadetoren = v.groep !== "binnen" && (!!vormVan(c.r).stukVoorStuk || !!v.extra?.scharnierHoek);
    // (G-23, V935: een gelijke losse plaat die wacht, op de tafel naast het vel, in elk beeld van dit vel)
    const wachtend = new Map<string, Blok3D>();
    // V956 (0.9.7, stap H; H-8; WS1): bij de oude kaarten staat wat al geplakt is ook in het beeld met het volgende platte vel: het
    // werkstuk leek weer kaal. Niet als dat papier door karton gaat (BR5: een bekende fout van dat vel, die er dan een beeld bij kreeg)
    const toonKlaar = () => herzien(c.r) && (!c.r.modulair || schaal) && !kartonD.some((z) => z.prisma && z.prisma.as !== 1) /* D3: het schuine deel dekt het vel dan af */ && !klaarD().some((q) => papierInKarton(q.punten, kartonD));
    if (opVel) {
      // G-23, WS1 (V935): gelijke losse platen (de twee MD van D2) liggen op een stapel naast het vel; de bovenste hing op haar plaats in de doos
      const ligt = (z: Blok3D) => z.max[1] - z.min[1] <= Math.min(z.max[0] - z.min[0], z.max[2] - z.min[2]);
      const lossePlaten = herzien(c.r) && !kastAchtig && vast.length > 1 && vast.every((z) => z.materiaal === "karton" && z.code === vast[0]!.code && ligt(z)) && !klaarD().length;
      let hoogte = 0;
      const ernaast = lossePlaten ? [...vast].sort((p, q) => p.min[1] - q.min[1]).flatMap((z) => { const d = hoogte - z.min[1]; hoogte += z.max[1] - z.min[1]; return verplaats([z], [0, d, 0]); }) : vast;
      const naast = ernaast.length ? naastVel(ernaast, papier(plat)) : [0, 0, 0];
      const a = uit.voeg({ soort: "lijmen", zin: zin(schotVel ? "beeld.velLijmSchot" : "beeld.velLijm", { code }), noemt: [code], delen: delenVan(verplaats(ernaast, naast as Vec3), () => "rest"), symbolen: [{ soort: "lijm" }], eigenSchaal: true }); // SH1b
      a.papier = hoeken ? heelVel(plat, { actie: true, lijm: true }) : papier(plat, { actie: () => true, lijm: true });
      // (herstel na de controle van stap G, P9; WS1: het bodemvel van een bak met een lade van 0.9.5: de strook die er al om
      // zit, staat ook in dit beeld; de bak leek weer kaal. Andere ontwerpen: zoals het was, G22)
      if (bodemMetLade || stukkenLadetoren || (toonKlaar() && !lossePlaten)) a.papier.unshift(...klaarD().map((q) => ({ ...q, punten: q.punten.map((pt) => plus(pt, naast as Vec3)) })));
    } else {
      const op = opTafelNaast(g0, skeletD, eersteTot, vanRechts);
      const a = uit.voeg({ soort: "lijmen", zin: zin(schotVel ? "beeld.velNaastSchot" : "beeld.velNaast", { code }, { actie: naam }), noemt: [code, naam], delen: delenVan(vast, () => "rest"), symbolen: [{ soort: "lijm" }], eigenSchaal: true }); // SH1b
      const tot = eersteTot;
      a.papier = heelTot ? [{ id: `${code}:vel`, punten: rechthoek(u.contour).map((p) => op(p)), materiaal: mat, rol: "paneel", actie: true, lijm: true }] : g0.flatMap((y) => {
        const pts = tot !== undefined ? knip(y.paneel.punten, tot) : y.paneel.punten;
        if (pts.length < 3) return [];
        const breuk = tot !== undefined && voorbij(y.paneel.punten, tot) ? ([op({ x: tot, y: Math.min(...pts.map((q) => q.y)) }), op({ x: tot, y: Math.max(...pts.map((q) => q.y)) })] as [Vec3, Vec3]) : undefined;
        // VN3 (stap J): het gat van een spiegel ook in het vel naast het werkstuk
        const gaten = tot === undefined ? ringen.filter((g) => g.punten.every((q) => binnenVeelhoek(pts, q.x, q.y))).map((g) => g.punten.map((q) => op(q))) : [];
        return [{ id: `${code}:${y.paneel.id}`, punten: pts.map((p) => op(p)), materiaal: mat, ...(gaten.length ? { gaten } : {}), rol: NAMEN[rolNaam(rol.get(y.paneel.id)!)] ?? "paneel", ...labelVan(y.paneel.id), vouw: vouwRanden(pts, u), ...(breuk ? { breuk } : {}), actie: true, ...(schotVel && rol.get(y.paneel.id) === "flap" ? {} : { lijm: true }) }]; // (V983)
      });
      if (stukkenLadetoren || toonKlaar()) a.papier.unshift(...klaarD()); // (V956)
    }
    // BR6: binnen: een paneel dat nog niet is aangedrukt, staat losjes (2 mm van zijn wand, naar binnen); de bodem
    // ligt los op de bodem
    // BR6a, BR7b (besluit gebruiker): een paneel dat nog niet is aangedrukt, helt naar binnen (70° om zijn vouwlijn),
    // zodat wat ervoor wordt aangedrukt (de flapjes van de lange wand) zichtbaar blijft tot het paneel erover komt.
    // Een kind volgt zijn ouder (de flap van een losse lange wand helt mee).
    const HELLING = (70 * Math.PI) / 180;
    const perId = new Map(g0.map((y) => [y.paneel.id, y]));
    // V94: alleen het binnenvel van een lade
    const inLade = /^lade\d*$/.test(c.stap.onderdeel ?? "");
    const hellingen = new Map<string, Mat>();
    const hellingVast = (y: Geplaatst): Mat => {
      const al = hellingen.get(y.paneel.id);
      if (al) return al;
      const m = hellingVan(y);
      hellingen.set(y.paneel.id, m);
      return m;
    };
    const hellingVan = (y: Geplaatst): Mat => {
      if (!y.scharnier) return y.gevouwen;
      const a = matPunt(y.gevouwen, lokaal(y.scharnier.van));
      const e = matPunt(y.gevouwen, lokaal(y.scharnier.naar));
      const as = eenheid(min(e, a));
      const n = eenheid(matRichting(y.gevouwen, [0, 1, 0]));
      const c0 = midden(y.paneel.punten.map((p) => matPunt(y.gevouwen, lokaal(p))));
      const teken = [1, -1].find((s) => dot(min(matPunt(draaiMat(a, as, s * HELLING), c0), c0), n) > 0);
      if (teken === undefined) return EENHEID;
      // V94 (stap M, MT12): in een smalle, hoge lade komt een lange wand die 70° helt (met zijn flappen) tegen de
      // overkant, in het karton. Dan helt hij minder (stappen van 10°), tot het papier vrij is. Alleen die beelden veranderen.
      // (een kind helt mee met zijn ouder en om zijn eigen vouwlijn, zoals in `standK`)
      const vrijMet = (z: Geplaatst, R: Mat): boolean =>
        !papierInKarton(z.paneel.punten.map((q) => matPunt(R, matPunt(z.gevouwen, lokaal(q)))), vast) &&
        g0.filter((x) => x.ouder === z.paneel.id && x.scharnier).every((x) => vrijMet(x, matMaal(R, hellingVast(x))));
      for (const graad of inLade ? [70, 60, 50, 40, 30, 20, 10] : [70]) {
        const R = draaiMat(a, as, (teken * graad * Math.PI) / 180);
        if (vrijMet(y, R)) return R;
      }
      return draaiMat(a, as, teken * HELLING);
    };
    // G-24, BR6 b (V941): boven de opening staan de wanden van het vel bijna rechtop, zoals het door de opening gaat (BR6: "op de hoek waarbij
    // het vel juist door de opening past"). Met de 70° van BR7b (voor het aandrukken) lagen de panelen over elkaar en kruisten hun randen
    const BOVEN = (8 * Math.PI) / 180;
    const steil = (y: Geplaatst): Mat => {
      if (!y.scharnier) return y.gevouwen;
      const a = matPunt(y.gevouwen, lokaal(y.scharnier.van));
      const as = eenheid(min(matPunt(y.gevouwen, lokaal(y.scharnier.naar)), a));
      const n = eenheid(matRichting(y.gevouwen, [0, 1, 0]));
      const c0 = midden(y.paneel.punten.map((p) => matPunt(y.gevouwen, lokaal(p))));
      const teken = [1, -1].find((s) => dot(min(matPunt(draaiMat(a, as, s * BOVEN), c0), c0), n) > 0);
      return teken === undefined ? EENHEID : draaiMat(a, as, teken * BOVEN);
    };
    const standK = (k: number, helling: (y: Geplaatst) => Mat = hellingVast) => {
      const cache = new Map<string, Mat>();
      const M = (y: Geplaatst): Mat => {
        const al = cache.get(y.paneel.id);
        if (al) return al;
        let m: Mat;
        if ((r.get(y.paneel.id) ?? 0) <= k || y === g0[0]) m = y.gevouwen;
        else {
          const ouder = y.ouder ? perId.get(y.ouder) : undefined;
          // de stand van de ouder × de helling om de eigen vouwlijn (in de gevouwen wereld)
          const mo = ouder ? matMaal(M(ouder), inverseMat(ouder.gevouwen)) : EENHEID;
          m = matMaal(mo, matMaal(helling(y), y.gevouwen));
        }
        cache.set(y.paneel.id, m);
        return m;
      };
      return M;
    };
    // BR6b (plan 0.8.1, P7, O2): een strook binnenlinnen, een kraag en het binnenvel van een kast hebben geen opening:
    // de zin noemt de plaats van het vel, niet "de opening"
    const zonderOpening = v.type === "binnenlinnen" || v.type === "kraag" || v.type === "kast-binnen";
    // (V944: zonder opening blijft het vel op 70°: op 8° lag de omslag van de kraag vrijwel tegen het vel)
    const los = herzien(c.r) && !zonderOpening ? standK(-1, steil) : standK(-1);
    // V991 (O-097-66; BR6, BR7b): bij "Strijk vel … glad op de bodem" staan de losse wanden nog zoals het vel door de opening ging (8°);
    // op 70° hingen zij over de bodem en kruisten hun randen. De 70° begint bij de lange wand
    const opBodemSteil = (k: number) => k === 0 && herzien(c.r) && !zonderOpening;
    const binnenStand = (k: number, bodem = false) => (bodem && opBodemSteil(k) ? standK(k, steil) : standK(k));
    // b. het skelet op het vel (liggend) of het vel tegen de eerste wand (staand)
    if (soort === "binnen") {
      // BR6: het vel losjes voorgevouwen boven de opening; de voorste wanden worden geest (camera.ts, KH5)
      const h = omhulling(kartonD);
      const til = h.max[1] - h.min[1] + 12;
      // G-14, BR6b (V930): is het vel in het beeld plat, dan zegt de zin niets over voorvouwen: zij noemt de plaat waar het vel op of
      // tegen komt; het vouwen staat in de volgende beelden
      const losP = g0.map((y) => y.paneel.punten.map((p) => matPunt(los(y), lokaal(p))));
      const n0 = eenheid(matRichting(los(g0[0]!), [0, 1, 0]));
      const vlakVel = losP.flat().every((p) => Math.abs(dot(min(p, losP[0]![0]!), n0)) < 1);
      const onderVel = zonderOpening && herzien(c.r) && vlakVel ? (kartonE.find((z) => z.id === deel.naam) ?? kartonE.find((z) => z.code === deel.naam) ?? kartonE.find((z) => z.id === naastePlaat(g0[0]!, kartonE)[0])) : undefined;
      const zinPlat = onderVel?.code ? zin(Math.abs(n0[1]) > 0.9 ? "beeld.velBovenOver" : "beeld.velBovenTegen", { code, plaat: onderVel.code }) : undefined;
      const b = uit.voeg({ soort: "plaatsen", zin: zinPlat ?? zin(zonderOpening ? "beeld.velBovenPlaats" : alleenBodem ? "beeld.velBovenPlat" : "beeld.velBoven", { code }), noemt: [code], delen: delenVan(vast, () => "rest"), ...(herzien(c.r) && !vlakVel ? { eigenSchaal: true } : {}) });
      b.papier = [...klaarD(), ...papier(los, { actie: () => true, schuif: [0, til, 0] })];
      const m0 = midden(b.papier.filter((p) => p.actie).flatMap((p) => p.punten));
      const laag = Math.min(...b.papier.filter((p) => p.actie).flatMap((p) => p.punten.map((q) => q[1])));
      b.pijlen.push({ soort: "recht", van: [m0[0], laag, m0[2]], naar: [m0[0], laag - 1, m0[2]], vast: "begin" });
    } else if (opVel) {
      const til = 25;
      // V827 (0.9.7, stap C3; O-097-7; BC10): zitten de platen van de kast al aan elkaar met linnen onder het papier, dan
      // gaat de kast in één stuk op het vel, met de stroken eraan; geen losse platen op afstand
      const eenStuk = herzien(c.r) && soort === "kast" && !nieuw.size && skeletD.some((b) => isStrook(b) && bestaat(b));
      const doel = kastAchtig && nieuw.size ? skeletD.filter((b) => nieuw.has(b.id) && b.materiaal === "karton") : eenStuk ? skeletD.filter((b) => kartonD.includes(b) || (isStrook(b) && bestaat(b))) : kartonD;
      const boven = verplaats(doel, [0, til, 0]);
      const rest = vast.filter((b) => !doel.includes(b));
      // G-23, WS1 (V935): een gelijke losse plaat die wacht (de tweede MD van D2), ligt op de tafel naast het vel, zoals in het beeld ervoor;
      // zij hing op haar plaats in de doos boven de tafel
      const los1 = herzien(c.r) && !kastAchtig && rest.length > 0 && doel.length === 1 && rest.every((z) => z.materiaal === "karton" && z.code === doel[0]!.code) && !klaarD().length;
      const wacht = los1 ? verplaats(rest, naastVel(rest, papier(plat))) : rest;
      if (los1) for (const z of wacht) wachtend.set(z.id, z);
      const ligt = (z: { min: Vec3; max: Vec3 }) => z.max[1] - z.min[1] <= Math.min(z.max[0] - z.min[0], z.max[2] - z.min[2]);
      // (V398: een schot met een vrij gat bestaat uit smalle stukken van één plaat: ook dat is een plaat, geen "schotten met de bodem")
      const plaatAlleen = !kastAchtig && doel.length > 0 && (doel.every(ligt) || (soort === "schot" && !!doel[0]!.stuk && doel.every((z) => z.stuk === doel[0]!.stuk) && ligt(omhulling(doel))));
      const plek = plekOpVel(g0, doel, true);
      const opHetVel = (sleutel: string, waarden: Record<string, string | number>, sleutels: Record<string, string>) => zin(sleutel, { ...waarden, ...plek.waarden }, { ...sleutels, plek: plek.sleutel }); // (V1003)
      // V989 (Z3 van de nakijker na STOP 3): een los deksel op zijn kop heeft geen bodem: "Zet het deksel met F op het vel"
      const dekselPlaat = naam === "lid.deksel" && !kastAchtig && !kantel ? doel.filter((z) => z.code && z.max[1] - z.min[1] < 0.5 * Math.min(z.max[0] - z.min[0], z.max[2] - z.min[2])).sort((p, q) => p.min[1] - q.min[1])[0]?.code : undefined;
      const b = uit.voeg({
        soort: "plaatsen",
        // W10 (STOP 2): een losse plaat (schot, legplank) heeft geen bodem: "Leg SK plat op het vel"
        // H27.31, ZN2, V602 (0.9.6): een arm (drie gelijmde lagen) is één plaat op papier, geen platen op linnen
        // SI3, V606: het bord van een etiketvak ook
        // TS1 (plan 0.8.1, P5): meer dan vijf platen (chitsu B): het aantal, niet elke code (de codes staan op de platen)
        zin: eenStuk ? opHetVel("beeld.kastOmOpVel", {}, { actie: naam }) : doel.length > 0 && doel.every((z) => z.groep === "arm" || z.venster) ? opHetVel("beeld.plaatOpVel", { actie: doel[0]!.venster ? doel[0]!.code : lijstNamen(doel.slice(0, 1)) }, {}) : kastAchtig ? (new Set(doel.map((z) => z.id)).size > 5 ? zin("beeld.platenOpVelN", { n: new Set(doel.map((z) => z.id)).size, j: g(spleet(doel)) }) : platenZin(doel, herzien(c.r))) : plaatAlleen ? opHetVel("beeld.plaatOpVel", { actie: lijstNamen(doel) }, {}) : soort === "polygoon" && plaatNaam ? opHetVel("beeld.opVelMet", { plaat: plaatNaam }, { actie: naam }) : dekselPlaat ? opHetVel("beeld.opVelMet", { plaat: dekselPlaat }, { actie: naam }) : opHetVel(kantel ? "beeld.opVelRug" : "beeld.opVelSkelet", {}, { actie: naam }),
        noemt: eenStuk ? [naam] : kastAchtig || plaatAlleen ? doel.map((z) => z.code) : [naam],
        delen: [...delenVan(wacht, () => "rest"), ...delenVan(boven, () => "actie")],
      });
      // WS1, HM3: de vellen die al op het onderdeel zitten, gaan mee omhoog (ze hangen niet los onder het opgetilde
      // onderdeel); bij een kast (losse platen) liggen ze op de platen die al liggen
      const mee = kastAchtig ? klaarD() : klaarD().map((q) => ({ ...q, ...(herzien(c.r) ? { opActie: true as const } : {}), punten: q.punten.map((pt) => plus(pt, [0, til, 0])) }));
      b.papier = [...mee, ...(hoeken ? heelVel(plat, { lijm: true }) : papier(plat, { lijm: true }))];
      // KH5, O-096-96 c, PH-095-17 (0.9.7, stap C1; V742): het papier dat al op de bak zit, hoort bij de bak die op het vel gaat:
      // het wordt geen geest (de beklede wand was grijs na blauw)
      if (herzien(c.r)) b.papierMetActie = true;
      // O-096-74 (1), BR1a (0.9.7, stap C2; V802): "Zet de helft met WL op het vel": het vel draagt dan geen "op WK", de plaat
      // van het andere paneel; dat las als "zet WK op het vel"
      if (b.zin.sleutel === "beeld.opVelMet" && herzien(c.r)) {
        b.papier = b.papier.map(({ op, ...q }) => (op === undefined ? q : op === b.zin.waarden!.plaat ? { ...q, op } : { ...q, kaal: true }));
      }
      b.beweging = { actie: doel.map((z) => z.id), richting: [0, -1, 0], afstand: til, begin: middenVan(boven), eind: middenVan(doel) };
      const vp = voorPunt(boven, [0, -1, 0]);
      b.pijlen.push({ soort: "recht", van: vp, naar: plus(vp, [0, -1, 0]), vast: "begin" });
      // O-096-93 (4) (0.9.7, stap C2; V805): een plaat uit drie gelijmde lagen (een arm, ZN2) op haar vel: vier streeplijnen en de
      // contour van elke laag samen lazen als een holle bak. Zij is één plaat, zoals in de zin; de pijl toont waar zij naartoe gaat
      b.richtlijnen = herzien(c.r) && boven.length > 1 && boven.every((z) => z.groep === GROEP_ARM) ? [] : richtlijnenNaar(boven, doel);
      if (kastAchtig && doel.length > 1 && !eenStuk) {
        // HS23 (bouwplan 0.8.8, blinde lezer H-2; V233): de platen zijn opgetild; de maat van de spleet ligt op het vel, tussen
        // de omtrekken van de platen op hun plaats (richtlijnen): de twee einden van de maat zijn getekend
        b.richtlijnen.push(...doel.flatMap((z) => {
          const h = omhulling([z]);
          const q: Vec3[] = [[h.min[0], h.min[1], h.min[2]], [h.max[0], h.min[1], h.min[2]], [h.max[0], h.min[1], h.max[2]], [h.min[0], h.min[1], h.max[2]]];
          return q.map((p, i) => ({ van: p, naar: q[(i + 1) % 4]! }));
        }));
        b.maten.push(...spleetMaten(doel, true));
      }
    } else {
      // W10 (STOP 2): een vel dat geen strook is (één plaat met omslagen) ligt op zijn plaat: "Leg vel P13 op WK"
      const c0 = midden(g0[0]!.paneel.punten.map((p) => matPunt(g0[0]!.gevouwen, lokaal(p))));
      const afstand = (z: Blok3D) => Math.hypot(...[0, 1, 2].map((i) => Math.max(z.min[i]! - c0[i]!, 0, c0[i]! - z.max[i]!)));
      // BR1, N56: heeft het vel een doel, dan is de plaat in de zin een doelplaat (bij een gedraaide deur ligt het midden
      // van het vel ook in de omhulling van de buurwand)
      const opDoelplaat = doelIds ? kartonD.filter((z) => doelIds.has(z.id)) : [];
      const naast = [...(opDoelplaat.length ? opDoelplaat : kartonD)].sort((p, q) => afstand(p) - afstand(q));
      // V434 (stap G, blinde lezer G-4): ligt het midden van het vel boven een gat (de bovenlaag van een plateau met een
      // vrij gat), dan is geen plaat op afstand 0: de plaat waar de omtrek van het vel op ligt (niet de laag onder het gat)
      const omtrekV = g0[0]!.paneel.punten.map((p) => matPunt(g0[0]!.gevouwen, lokaal(p)));
      const opOmtrek = (z: Blok3D) => Math.min(...omtrekV.map((q) => Math.hypot(...[0, 1, 2].map((i) => Math.max(z.min[i]! - q[i]!, 0, q[i]! - z.max[i]!)))));
      // (alleen een laag van een plateau, BE4: een vel boven een deur of een venster van een oudere kaart houdt zijn plaat, G22)
      const opLaag = naast.length && afstand(naast[0]!) > 1e-6 ? [...naast].sort((p, q) => opOmtrek(p) - opOmtrek(q) || afstand(p) - afstand(q))[0] : undefined;
      // BE4: het bedvel ligt op de bodem van het bed, de onderste laag (bij drie lagen raakt het ook de bolle stukken van
      // de laag erboven)
      const bodem = v.extra?.plaat?.omtrek ? naast.find((z) => z.id === "plateau.laag1") : undefined;
      const onder = bodem ?? (opLaag?.id.startsWith("plateau.") ? opLaag : naast[0]);
      // LO1, V597 (0.9.6): een stuk van een geknipte strook heeft soms maar één wand: lang of kort naar de maat van de bak
      const eersteWand = (): Rol => {
        const w = wandNr([g0[0]!], g0, rol, losHoekje, false, c.t);
        if (!u.scharnierRand || w.aantal > 1) return w.rol;
        const h = omhulling(kartonD);
        return breedteVan(g0[0]!.paneel) > Math.max(h.max[0] - h.min[0], h.max[2] - h.min[2]) - 6 ? "langeWand" : "korteWand";
      };
      const plek = plekOpVel(g0, kartonD); // (V1003)
      const b = strookAchtig || !onder
        ? uit.voeg({ soort: "plaatsen", zin: bandMetLade && onder ? zin("beeld.bandBegin", { code, plaat: onder.code || naamOpTekening(c.alle, onder.id), ...plek.waarden }, { plek: plek.sleutel }) : ringWand(g0[0]!) ? zin("beeld.strookBeginWand", { n: ringWand(g0[0]!)! }, { actie: naam }) : onder && wandNr([g0[0]!], g0, rol, losHoekje, false, c.t).gelijk ? zin("beeld.strookBeginGelijk", { plaat: onder.code || naamOpTekening(c.alle, onder.id) }) : zin("beeld.strookBegin", onder ? { plaat: onder.code || naamOpTekening(c.alle, onder.id) } : {}, { rol: rolSleutel(eersteWand()), actie: naam }), noemt: [naam], delen: delenVan(vast, () => "rest") })
        : uit.voeg({ soort: "plaatsen", zin: zin("beeld.velOpPlaat", { code, plaat: onder.code || naamOpTekening(c.alle, onder.id), ...plek.waarden }, { plek: plek.sleutel }), noemt: [code, onder.code || naamOpTekening(c.alle, onder.id)], delen: delenVan(vast, () => "rest") });
      // N39, BT1 (V789; 0.9.7, stap C2; O-3): in "Leg vel … op …" beweegt het hele vel: ook de flappen zijn actiedeel. Alleen het
      // middenpaneel was dat; zijn randen zijn vouwlijnen, dus het vel had geen contour
      if (herzien(c.r) && onder) b.plaatVanVel = strookAchtig ? platenOnder([g0[0]!]) : [onder.id]; // G-13 (V929)
      const heelVelActie = herzien(c.r) && !strookAchtig && !!onder && totNa(0) === undefined;
      const tb = totNa(0);
      b.papier = [...klaarD(), ...(heelTot ? heelVel(plat, { actie: true }) : papier(plat, { actie: (y) => (r.get(y.paneel.id) ?? 0) === 0, ...(tb !== undefined ? { tot: tb } : {}) }))];
      if (heelVelActie) for (const q of b.papier) if (!q.actie && !q.geest && g0.some((y) => q.id === `${code}:${y.paneel.id}`)) q.actieNaCamera = true;
      if (strookMetLade) contourStrook(b, g0, u);
      // HM6c (plan 0.8.1, P7, blinde lezer ronde 3): het vel of het begin van de strook ligt al op zijn plaats; een pijl
      // van buiten, haaks op het vlak, tot op het midden van het paneel toont de handeling "leggen"
      const pts = g0[0]!.paneel.punten.map((p) => matPunt(g0[0]!.gevouwen, lokaal(p)));
      const drager = onder ?? [...kartonD].sort((p, q) => afstand(p) - afstand(q))[0];
      if (pts.length >= 3) {
        const e1 = min(pts[1]!, pts[0]!);
        const e2 = min(pts[2]!, pts[0]!);
        let n = eenheid([e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]]);
        // V636 (8) (0.9.6, stap G, blinde lezer G-8; LO1, V597): het vel op de bovenplaat van het middendeel heeft zes
        // hoeken en de eerste drie liggen op één lijn: de normaal was nul en de pijl had geen lengte (de lezer zag geen
        // handeling). Dan de normaal van de hele omtrek. Alleen in de nieuwe vormen (G22)
        if (Math.hypot(n[0], n[1], n[2]) < 0.5 && nieuweVorm096(c)) {
          const nw: Vec3 = [0, 0, 0];
          for (let i = 0; i < pts.length; i++) {
            const [p, q] = [pts[i]!, pts[(i + 1) % pts.length]!];
            nw[0] += (p[1] - q[1]) * (p[2] + q[2]);
            nw[1] += (p[2] - q[2]) * (p[0] + q[0]);
            nw[2] += (p[0] - q[0]) * (p[1] + q[1]);
          }
          n = eenheid(nw);
        }
        // van de drager af: de pijl komt van de kant waar het vel ligt, niet door het karton
        if (drager && dot(n, min(c0, middenVan([drager]))) < 0) n = maal(n, -1);
        // niet op het midden: daar staat de code van de plaat of van het vel (BT12); halverwege het midden en een rand
        const doel = plus(c0, maal(min(maal(plus(pts[0]!, pts[1]!), 0.5), c0), 0.5));
        b.pijlen.push({ soort: "recht", van: plus(doel, n), naar: doel, vast: "eind" });
        // V734 (0.9.7, stap C1; PC5:116; TS1): komt het vel van onder tegen een liggende plaat (de onderkant van een
        // tussenbodem of een dek; de pijl wijst omhoog), dan zegt de zin dat; niet "Leg … op"
        if (herzien(c.r) && n[1] < -0.9 && b.zin.sleutel === "beeld.velOpPlaat") b.zin = { ...b.zin, sleutel: "beeld.velOnderPlaat" };
      }
    }
    const alle = vast.length ? vast : skeletD;
    const doelDelen = () => delenVan(skeletD.filter((b) => alle.includes(b) || nieuw.has(b.id)).map((b) => wachtend.get(b.id) ?? b), () => "rest");
    // c. hoeken afknippen (kast, plaat), met de hoekmarge
    if (hoeken) {
      const hm0 = v.extra?.hm ?? 1.5 * c.t + 0.5;
      // V636 (4) (0.9.6, stap G, blinde lezer G-4; ZN2, V602): de arm van de zwenkdoos is 6 dik met een omslag van 13: de knip
      // van het vel loopt van hoek tot hoek van de omslag en ligt dichter bij de plaat dan 1,5 × de dikte + 0,5. De zin en
      // de maat noemen de knip van het vel (het snijvel), gemeten op het vel: van de hoek van de plaat haaks op de knip
      // V957 (H-9): het linnen om een kast met kopkleppen (Chitsu B en C) is een kruis: ook de vier grote hoekvakken gaan eraf
      const kruisVel = herzien(c.r) && soort === "kast" && Math.abs(opp(u.contour)) < 0.9 * u.breedte * u.hoogte;
      const armKnip = skeletD[0]?.groep === "arm" ? knipBijHoek(g0.map((y) => y.paneel.punten.map((q) => matPunt(plat(y), lokaal(q)))), omhulling(skeletD.filter((z) => z.materiaal === "karton"))) : undefined;
      // V709 (0.9.7, stap C1; O-095-6; N10, BK2; vervolg op V479): een vel zonder hoekmarge van N10 (de frontplaat van een O5 of
      // D2: de knip op t × √2, BK2) zei 3,5; de zin en de maat noemen de knip van het vel zelf (2,8 bij bord van 2)
      const hmVel = hoekmargeVanVel(u);
      const hm = armKnip?.afstand ?? (hmVel !== undefined && Math.abs(hmVel - hm0) > 0.05 ? Math.round(hmVel * 10) / 10 : hm0);
      const b = uit.voeg({ soort: "snijden", zin: zin(kruisVel ? "beeld.hoekenKruis" : "beeld.hoeken", { hm: g(armKnip ? Math.round(hm * 10) / 10 : hm) }), delen: doelDelen(), symbolen: [{ soort: "snijden" }] });
      // (plan 0.8.1, P3: de knip is in de omslag: de omslagen zijn het actiedeel, niet het vel onder de grootste plaat;
      // dat lag met het label "plaat" op die plaat en verborg haar code)
      const metOmslag = g0.some((y) => rol.get(y.paneel.id) === "omslag");
      // (stap G, tweede lezing, blinde lezer G-18; FP3: bij een frontplaat van 3 of 4 is het hoekje tussen twee omslagen geen
      // omslag; de knip zelf stond dan dun zwart in plaats van in de actiekleur)
      const isFrontplaat = /^frontplaat\d*$/.test(c.stap.onderdeel ?? "");
      b.papier = [...klaarD(), ...papier(plat, { actie: (y) => (isFrontplaat ? y !== g0[0] : metOmslag ? rol.get(y.paneel.id) === "omslag" : y === g0[0]) })];
      // N10, BT8a: de hoekmarge op een hoek van de platen: van de hoek van de plaat langs de diagonaal tot de knip
      const hp = omhulling(skeletD.filter((z) => z.materiaal === "karton"));
      // V780 (0.9.7, stap C2; N10, BT8a): op die hoek ligt niet altijd een plaat (Chitsu B en C: een kruis van platen); dan de hoek
      // van de plaat die er het dichtst bij ligt. De maat stond naast het vel en de loep toonde een lege tafel
      const inHoek = (z: Blok3D) => hp.max[0] - z.max[0] + hp.max[2] - z.max[2];
      const hoekPlaat = herzien(c.r) ? skeletD.filter((z) => z.materiaal === "karton").sort((a, z) => inHoek(a) - inHoek(z))[0] : undefined;
      // G-26 (V936), BT8a: de maat ligt op de hoogte van het papier: ligt het vel op de plaat (de binnenbodem van de Kraagdoos), dan
      // lag zij op de tafel, buiten de knip
      const velY = herzien(c.r) ? midden(g0[0]!.paneel.punten.map((p) => matPunt(plat(g0[0]!), lokaal(p))))[1] : hp.min[1];
      const hoekP: Vec3 = hoekPlaat ? [hoekPlaat.max[0], velY, hoekPlaat.max[2]] : [hp.max[0], velY, hp.max[2]];
      const diag: Vec3 = [Math.SQRT1_2, 0, Math.SQRT1_2];
      if (isFrontplaat) {
        // Stap G (0.9.5, blinde lezer G-3; FP3, V479): de frontplaat staat rechtop: de maat ligt in het vlak van het vel, van
        // een bovenhoek van de plaat onder 45° naar buiten (was: haaks op het vel), op 0,1 zoals in de zin. (Een
        // bovenhoek: van een onderhoek achter het karton stond de maat in het karton, in elke camera van boven)
        const as = (hp.max[0] - hp.min[0] < hp.max[2] - hp.min[2] ? 0 : 2) as 0 | 2;
        const langs = (as === 0 ? 2 : 0) as 0 | 2;
        const van: Vec3 = [...hp.max];
        van[as] = midden(g0[0]!.paneel.punten.map((p) => matPunt(plat(g0[0]!), lokaal(p))))[as]!;
        const schuin = (y: number): Vec3 => {
          const v: Vec3 = [0, y * Math.SQRT1_2, 0];
          v[langs] = Math.SQRT1_2;
          return v;
        };
        b.maten.push({ van, naar: plus(van, maal(schuin(1), hm)), waarde: Math.round(hm * 10) / 10, naam: "hm", hoofd: true, opzij: schuin(-1) });
      } else if (armKnip) b.maten.push({ van: armKnip.hoek, naar: plus(armKnip.hoek, maal(diag, hm)), waarde: Math.round(hm * 10) / 10, naam: "hm", hoofd: true, opzij: [Math.SQRT1_2, 0, -Math.SQRT1_2] });
      else b.maten.push({ van: hoekP, naar: plus(hoekP, maal(diag, hm)), waarde: hm, naam: "hm", hoofd: true, opzij: [Math.SQRT1_2, 0, -Math.SQRT1_2] });
    }
    // de rondes: alles tot en met ronde k gevouwen
    for (let k = soort === "binnen" ? 0 : 1; k <= max; k++) {
      const hier = g0.filter((y) => (r.get(y.paneel.id) ?? 0) === k);
      if (hier.length === 0) continue;
      const rollen = [...new Set(hier.map((y) => rol.get(y.paneel.id)!))];
      // V714 (0.9.7, stap C1; PH-095-11): het hoekstukje van een binnenvel dat om een staande hoek gaat, is een flap. Aan een laag
      // bakje heette het "de omslag" (de vouwlijn loopt evenwijdig aan die van de wand ernaast)
      const hoekstukje = soort === "binnen" && rollen[0] === "omslag" && hier.every((y) => vouwStaat(y));
      const hoofdRol = hoekstukje ? "flap" : rollen[0]!;
      // BC11, BR7: zou de zin gelijk zijn aan een eerdere zin van dit vel, dan noemt hij de wand waaraan de omslag of
      // flap vastzit; is ook die gelijk, dan de lange of de korte zijden (de lengte van de vouwlijn)
      const gelijk = (z: ReturnType<typeof zin>) => uit.lijst.slice(eerste).some((x) => JSON.stringify(x.zin) === JSON.stringify(metRolNaam(z)));
      let zinR = zinVan(soort, hoofdRol, k, max, naam, u, code, wandNr(hier, g0, rol, losHoekje, strookMetLade, c.t));
      const ring = zinR.sleutel === "beeld.strookWandN" ? ringWand(hier[0]!) : undefined;
      if (ring) zinR = zin("beeld.strookWandN", { n: ring });
      // H2, BK1 (stap I, blinde lezer I2 3c): een strook om een wand met openingen vouwt als kruis vanaf een wand; elke
      // vouwlijn is dan zo lang als de wand hoog is, dus de rol zegt niet of de wand lang of kort is. De zin noemt de
      // wand naar de breedte van de panelen langs de strook (de rondes en de stand blijven gelijk).
      if (zinR.sleutel === "beeld.vouwOp" && soort === "kruis" && u.naam === "strook" && (u.sneden?.length || u.gatRanden?.length) && (hoofdRol === "langeWand" || hoofdRol === "korteWand")) {
        const wandB = (rl: Rol) => Math.max(0, ...g0.filter((y) => rol.get(y.paneel.id) === rl).map((y) => breedteVan(y.paneel)));
        const lang = Math.max(...hier.map((y) => breedteVan(y.paneel))) > Math.max(wandB("langeWand"), wandB("korteWand"), breedteVan(g0.find((y) => !y.ouder)!.paneel)) - 0.5;
        zinR = zin("beeld.vouwOp", {}, { rol: rolSleutel(lang ? "langeWand" : "korteWand"), actie: naam });
      }
      // Stap G (0.9.5, blinde lezer G-4, G-17; LN1): de band om een losse bak met een lade gaat om de hoek van de bak; de zin
      // noemt de wand met haar code (de stukken naast de opening telden mee als wand: "wand 5" bestaat niet)
      // (ook de band om een andere losse bak van dit ontwerp, die nog als kruis vouwt: G-4)
      // F-2 met O-1 (0.9.7, stap C1; V672; blinde lezer 0.9.0, g2 027): ook de strook om de bak van een modulaire doos die als kruis
      // vouwt (een opening onder een strook: de Ladedoos). Elke wand na de eerste gaat om een staande hoek; "omhoog" paste niet
      const strookAlsKruis = zinR.sleutel === "beeld.vouwOp" && soort === "kruis" && u.naam === "strook" && (hoofdRol === "langeWand" || hoofdRol === "korteWand");
      const bakAlsKruis = !bandMetLade && strookAlsKruis && c.stap.onderdeel === "bak" && !!c.r.modulair;
      const bandHoek = bandMetLade
        ? /^beeld\.strookWand/.test(zinR.sleutel)
        : bakAlsKruis || (strookAlsKruis && !!(u.sneden?.length || u.gatRanden?.length) && /^losseBak/.test(c.stap.onderdeel ?? "") && (c.r.lades ?? []).some((l) => l.naBak));
      // O-096-92 (5), LO1 (0.9.7, stap C2; V807): het middendeel ligt op zijn achterwand: het vel komt daar op NA, niet "op de bodem"
      if (zinR.sleutel === "beeld.binnenBodem" && v.id === "midden.binnen") {
        const na = kartonE.find((z) => z.id === naastePlaat(g0[0]!, kartonE)[0]);
        if (na?.code) zinR = zin("beeld.binnenOpPlaat", { code, plaat: na.code });
      }
      // O-096-75, O-096-92 (2), TS1 (0.9.7, stap C2; V798): "wand 2" was een kale teller: de zin noemt de plaat waar dit stuk op komt
      if (zinR.sleutel === "beeld.strookWand" || zinR.sleutel === "beeld.strookWandGelijk") {
        const deelW = hier.find((y) => rol.get(y.paneel.id) === "wand") ?? hier[0]!;
        const m1 = midden(deelW.paneel.punten.map((p) => matPunt(deelW.gevouwen, lokaal(p))));
        const af = (z: Blok3D) => Math.hypot(...[0, 1, 2].map((i) => Math.max(z.min[i]! - m1[i]!, 0, m1[i]! - z.max[i]!)));
        const wand = [...kartonD].sort((p0, q0) => af(p0) - af(q0))[0];
        if (wand) zinR = { ...zinR, waarden: { ...zinR.waarden, plaat: wand.code || naamOpTekening(c.alle, wand.id) } };
      }
      if (bandHoek) {
        const m1 = midden(hier[0]!.paneel.punten.map((p) => matPunt(hier[0]!.gevouwen, lokaal(p))));
        const af = (z: Blok3D) => Math.hypot(...[0, 1, 2].map((i) => Math.max(z.min[i]! - m1[i]!, 0, m1[i]! - z.max[i]!)));
        const wand = [...kartonD].sort((p0, q0) => af(p0) - af(q0))[0];
        // F-2 (V672): alleen om een staande hoek. Ligt de plaat het dichtst bij (bodem A: de omslag onder de bodem van de wand
        // waar de strook begint, een smal stuk naast een opening), dan blijft de zin zoals hij was ("om de hoek tegen A" klopt niet)
        const ligt = (z: Blok3D) => z.max[1]! - z.min[1]! < Math.min(z.max[0]! - z.min[0]!, z.max[2]! - z.min[2]!);
        if (wand && !(bakAlsKruis && ligt(wand))) zinR = zin("beeld.bandOmHoek", { plaat: wand.code || naamOpTekening(c.alle, wand.id) });
        // (slot van stap G, blinde lezer G-26: twee wanden met dezelfde code: de zin noemt de andere, niet "de lange zijden")
        if (bandMetLade && gelijk(zinR)) zinR = { ...zinR, sleutel: "beeld.bandOmHoekAnder" };
      }
      // G2-2, H16.3 (0.9.7, stap G; V943): de omslag van het kraagvel gaat over de rand naar buiten: de zin noemt die kant en de wand
      if (herzien(c.r) && v.type === "kraag" && zinR.sleutel === "beeld.binnenWand" && hoofdRol === "omslag") {
        const op = wandBij(hier[0]!, kartonD)?.code;
        if (op) zinR = zin("beeld.omslagBuitenWand", { code, plaat: op }, { rol: rolSleutel(hoofdRol) });
      }
      // V955 (0.9.7, stap H; H-7; H16.3, BR1): het kraagvel heeft geen lange of korte wand: wat over de bovenrand gaat, wat om de hoek
      // gaat (de flap van 3; V988: aan de buitenzijde, na de omslag) krijgen hun eigen zin
      else if (herzien(c.r) && v.type === "kraag" && zinR.sleutel === "beeld.binnenWand") {
        const overRand = hier.some((y) => Math.abs(matRichting(y.gevouwen, [0, 1, 0])[1]) > 0.9);
        zinR = overRand ? zin("beeld.kraagRand", { code }, { rol: rolSleutel(hoofdRol) }) : zin("beeld.kraagFlap", { code }, { rol: rolSleutel(hoofdRol) });
      }
      const hoogte = (y: Geplaatst) => midden(y.paneel.punten.map((p) => matPunt(y.gevouwen, lokaal(p))))[1];
      // V717 (0.9.7, stap C1; O-096-53, F-2, V673; H2, B7, GP3): de strook om een bak of lade die als kruis vouwt, begint op
      // een wand. Wat onder de bodem gaat, is een omslag (de zin zei "Vouw de korte wand omhoog"); wat om een staande hoek
      // van een lade met een halve maan gaat, gaat niet omhoog maar om de hoek
      const wandZin = zinR.sleutel === "beeld.vouwOp" || zinR.sleutel === "beeld.vouwOm";
      if (wandZin && soort === "kruis" && u.naam === "strook" && !klepCode) {
        // (gaat er in dezelfde ronde ook een omslag over de bovenrand, dan noemt de zin beide)
        const bodemY = Math.min(...kartonD.map((z) => z.min[1]));
        const onder = hier.filter((y) => hoogte(y) < bodemY + c.t);
        const plat = hier.every((y) => Math.abs(matRichting(y.gevouwen, [0, 1, 0])[1]) > 0.9);
        const beide = zin("beeld.omslagOnderEnBoven");
        if (plat && onder.length === hier.length) {
          zinR = zin("beeld.omslagOnderBodem");
          if (gelijk(zinR)) zinR = zin("beeld.omslagOnderBodemVolgende");
        } else if (plat && onder.length && !gelijk(beide)) zinR = beide;
        else if (zinR.sleutel === "beeld.vouwOp" && metBoog(u) && hier.every((y) => vouwStaat(y))) zinR = zin(hier.length > 1 ? "beeld.bandOmHoeken" : "beeld.bandOmHoekVan", {}, { actie: naam });
      }
      if (omArm && k <= 2) zinR = zin(k === 1 ? "beeld.omslagLangEen" : "beeld.omslagLangAnder");
      // DT6, N54 (blinde lezer J): het buitenvel van een deurtje heeft één omslag aan de vrije rand; de zin noemt die rand
      const wortel = g0.find((y) => !y.ouder)?.paneel.id;
      if (soort === "plaat" && u.vouwlijnen.length === 3 && hier.filter((y) => y.ouder === wortel).length === 1 && hoofdRol === "omslag" && (zinR.sleutel === "beeld.omslagLang" || zinR.sleutel === "beeld.omslagKort")) {
        zinR = zin(zinR.sleutel === "beeld.omslagKort" ? "beeld.omslagVrijeRandHoek" : "beeld.omslagVrijeRand");
      }
      // V1001 (0.9.7, STOP 3, antwoord 10; KP4): de flappen van een scharniersteun gaan om de kopse kant
      if (u.kopseFlap && hoofdRol === "omslag" && hier.every((y) => vouwStaatOpVel(y))) zinR = zin("beeld.flappenKops", { f: g(SCHOT_FLAP) }, { rol: rolSleutel(hoofdRol) });
      // KP4 (blinde lezer F): de scharniersteun hangt onder de klep; zijn vel gaat om de vrije rand, onderaan
      if (zinR.sleutel === "beeld.vouwOverRand" && (c.r.modulair?.kleppen ?? []).some((k) => v?.id === `${k.id}.scharniersteun`)) zinR = { ...zinR, sleutel: "beeld.vouwOverOnderrand" };
      // Stap G (0.9.5, blinde lezer G-6; LK1): het vel om een ladeplank gaat om haar voorrand (de plank ligt plat)
      // V958 (0.9.7, stap H; H-13): ook het vel van een legplank van de O5 en D2: de lezer zocht een bovenrand
      if (zinR.sleutel === "beeld.vouwOverRand" && herzien(c.r) && !c.r.modulair && x?.soort === "legplank") zinR = { ...zinR, sleutel: "beeld.vouwOmVoorrandPlank" };
      if (zinR.sleutel === "beeld.vouwOverRand" && vanLadeplank(c)) zinR = { ...zinR, sleutel: "beeld.vouwOmVoorrand" };
      const perId0 = new Map(g0.map((y) => [y.paneel.id, y]));
      // BR7d (plan 0.8.1, P8): een flap aan een flap noemt het paneel waar de eerste flap aan vastzit (nooit "de flap
      // van de flap")
      let ouderId = hier[0]?.ouder;
      while (ouderId && rol.get(ouderId) === "flap" && perId0.get(ouderId)?.ouder) ouderId = perId0.get(ouderId)!.ouder;
      const ouderRol = ouderId ? rol.get(ouderId) : undefined;
      if (gelijk(zinR) && hoofdRol === "omslag") {
        // een omslag onder of boven de wand waaraan hij vastzit (een plaat met twee omslagen, schotten)
        const o = hier[0]?.ouder ? perId0.get(hier[0].ouder) : undefined;
        const z = o && hoogte(hier[0]!) < hoogte(o) ? zin("beeld.omslagOnderRand") : zin("beeld.omslagBoven");
        zinR = gelijk(z) ? zinR : z;
      }
      if (gelijk(zinR) && (hoofdRol === "omslag" || hoofdRol === "flap") && ouderRol && ouderRol !== "plaat" && ouderRol !== "omslag" && ouderRol !== "flap") {
        zinR = zin(hoofdRol === "omslag" ? "beeld.vouwBinnenVan" : "beeld.vouwOmVan", {}, { rol: rolSleutel(hoofdRol), wand: rolSleutel(ouderRol) });
      }
      if (gelijk(zinR) && hoofdRol === "flap") zinR = zin("beeld.flapOmslag");
      // V714 (0.9.7, stap C1; PH-095-11): een binnenvel wordt aangedrukt, niet omgevouwen: is de zin gelijk aan een eerdere,
      // dan noemt hij de wand met haar code (was: "Vouw de lange zijden om", het recept van een plaat met omslag)
      if (soort === "binnen" && k > 0 && gelijk(zinR)) {
        const naamVan = (z: Blok3D) => z.code || naamOpTekening(c.alle, z.id);
        const wanden = hier.flatMap((y) => wandBij(y, kartonD) ?? []);
        const codes = [...new Set(wanden.map(naamVan))];
        // (een eerdere ronde met dezelfde rol op de overliggende wand met dezelfde code: "tegen de andere MC1")
        const eerder = g0.filter((y) => rol.get(y.paneel.id) === hoofdRol && (r.get(y.paneel.id) ?? 0) < k).flatMap((y) => wandBij(y, kartonD) ?? []);
        const ander = codes.length === 1 && eerder.some((z) => naamVan(z) === codes[0] && !wanden.includes(z));
        const rolZin: Rol = codes.length > 1 && /Wand$/.test(hoofdRol) ? "wand" : hoofdRol;
        if (codes.length) zinR = zin(ander ? "beeld.binnenTegenAnder" : "beeld.binnenTegen", { code, plaat: opsomming(codes) }, { rol: rolSleutel(rolZin) });
      }
      if (gelijk(zinR)) {
        const lengte = (ys: Geplaatst[]) => Math.max(0, ...ys.map(lijnLengte));
        const ander = g0.filter((y) => rol.get(y.paneel.id) === hoofdRol && (r.get(y.paneel.id) ?? 0) < k);
        zinR = zin(lengte(hier) >= lengte(ander) ? "beeld.omslagLang" : "beeld.omslagKort");
      }
      // H17.7 (STOP 2): een strook om meer wanden noemt de plaat waar het vel of de omslag op komt
      // VH8, TS1 (plan 0.8.1, P3): een strook binnen in een veelhoek (meer dan 4 wanden): wand na wand; het smalle eind
      // is de overlap op het begin van de strook
      const veelWanden = soort === "polygoon" && [...rol.values()].filter((x) => x === "wand").length > 4;
      if (veelWanden && (hoofdRol === "wand" || (hoofdRol === "omslag" && graden(hier[0]!.hoek) < 135))) {
        zinR = zin(hoofdRol === "wand" ? "beeld.strookBinnenWanden" : "beeld.overlapBinnen");
      } else if (soort === "polygoon" && (hoofdRol === "wand" || (hoofdRol === "omslag" && [...rol.values()].includes("wand") && graden(hier[0]!.hoek) < 135))) {
        const c1 = midden(hier[0]!.paneel.punten.map((p) => matPunt(hier[0]!.gevouwen, lokaal(p))));
        const afst = (z: Blok3D) => Math.hypot(...[0, 1, 2].map((i) => Math.max(z.min[i]! - c1[i]!, 0, c1[i]! - z.max[i]!)));
        const op = [...kartonD].sort((p0, q0) => afst(p0) - afst(q0))[0];
        if (op) zinR = zin(hoofdRol === "wand" ? "beeld.velOmHoek" : "beeld.omslagOp", { plaat: op.code || naamOpTekening(c.alle, op.id) });
      } else if (soort === "polygoon" && hoofdRol === "omslag" && [...rol.values()].includes("wand") && hier.every((y) => richtingVan(y) !== (u.breedte >= u.hoogte ? "x" : "y"))) {
        // K8 (STOP 2): de korte omslagen van een strook om twee wanden gaan om de open randen naar binnen
        zinR = zin("beeld.omslagOpenRand");
      }
      // V993 (0.9.7, stap H; H18.4): de Molenwiek: tegen HW blijft de omslag buiten, in de opening gaat hij om de rand van de plaat
      if (soort === "polygoon" && u.overgangen && hoofdRol === "omslag") zinR = graden(hier[0]!.hoek) < 135 ? zin("beeld.omslagTegenWand", { plaat: wandBij(hier[0]!, kartonD)?.code ?? "" }) : zin("beeld.omslagInOpening");
      if (plaatVeelhoek) zinR = zin(k === 1 ? "beeld.veelhoekRanden" : "beeld.veelhoekHoeken");
      // G4, BK1 (plan 0.8.1, P3): de omslagen van een opening in een wand zijn geen onderrand: ze liggen niet onderaan
      if (zinR.sleutel === "beeld.omslagOnder" && v.openingen?.length) {
        // (slot van stap G, controle B: de losse hoekjes van twee openingen liggen plat onder de bak: zij tellen niet)
        const onderY = Math.min(...g0.filter((y) => !losHoekje.has(y.paneel.id)).flatMap((y) => y.paneel.punten.map((p) => matPunt(y.gevouwen, lokaal(p))[1])));
        if (hier.some((y) => hoogte(y) > onderY + 5)) zinR = zin("beeld.omslagOpening");
        // Stap G, tweede lezing (0.9.5, blinde lezer G-19): bij een LK-groep en bij een losse bak met een lade gaan in deze ronde
        // ook de omslagen onder de bodem om: de zin noemt beide
        if (zinR.sleutel === "beeld.omslagOpening" && strookMetLade && hier.some((y) => Math.abs(matRichting(y.gevouwen, [0, 1, 0])[1]) > 0.9)) zinR = zin(v.openingen.filter((o) => !o.boog).length > 1 ? "beeld.omslagOnderOpeningen" : "beeld.omslagOnderOpening");
      }
      // OP6 (stap I): een ronde omslagen die ook om de randen van een gedeeltelijke opening gaat, noemt de opening. Zo'n
      // omslag raakt de bovenrand van de wand niet en ligt niet op de bodem.
      // (GP3, stap K: een halve maan heeft geen omslag; het papier in de boog komt na het bekleden, boogPapierNaBekleden)
      if (hoofdRol === "omslag" && !/^beeld\.omslag(Onder)?Opening(en)?$/.test(zinR.sleutel) && v.openingen?.some((o) => o.x0 !== undefined && !o.boog)) {
        const ys = g0.filter((y) => !losHoekje.has(y.paneel.id)).flatMap((y) => y.paneel.punten.map((p) => matPunt(y.gevouwen, lokaal(p))[1]));
        const [laag, hoog] = [Math.min(...ys), Math.max(...ys)];
        const bijOpening = (y: Geplaatst) => {
          // (stap H, paginacontrole P2: de bovenrand zelf telde ook, 2 onder het hoogste punt)
          if (strookMetLade) return inOpening(y, g0, rol);
          const top = Math.max(...y.paneel.punten.map((p) => matPunt(y.gevouwen, lokaal(p))[1]));
          return top > laag + 5 && top < hoog - 1;
        };
        if (hier.some(bijOpening)) zinR = zin(hier.every(bijOpening) ? "beeld.omslagOpening" : v.openingen.filter((o) => o.x0 !== undefined && !o.boog).length > 1 ? "beeld.omslagBinnenOpeningen" : "beeld.omslagBinnenOpening");
      }
      // HS4 (bouwplan 0.8.7), V134 (voorlopig): twee openingen in twee rondes (beide tot de bovenrand): de tweede ronde
      // heet "de volgende opening" (geen twee gelijke zinnen, BC11)
      if (zinR.sleutel === "beeld.omslagOpening" && uit.lijst.some((y) => y.zin.sleutel === "beeld.omslagOpening")) zinR = zin("beeld.omslagOpeningVolgende");
      // (stap H, P2: twee openingen in één ronde)
      if (zinR.sleutel === "beeld.omslagOpening" && strookMetLade && v.openingen!.filter((o) => !o.boog).length > 1) zinR = zin("beeld.omslagOpeningen");
      // O-092-8 (3), BR7c, TS1 (0.9.7, stap C2; V808): in de ronde van de tweede wanden gaat ook de omslag van de eerste wanden naar
      // binnen (naadloos). De zin noemde hem niet: zijn pijl over de rand las alsof de wand naar binnen gaat
      if (herzien(c.r) && soort === "kruis" && zinR.sleutel === "beeld.vouwOp" && !(klepCode && rollen.includes("klep"))) {
        const omslag = hier.find((y) => rol.get(y.paneel.id) === "omslag" && y.ouder && !hier.some((o) => o.paneel.id === y.ouder) && /Wand$/.test(rol.get(y.ouder) ?? ""));
        if (omslag) zinR = { ...zinR, sleutel: "beeld.vouwOpEnOmslag", sleutels: { ...zinR.sleutels, wand: rolSleutel(rol.get(omslag.ouder!)!) } };
      }
      // H18.5, N50 (plan 0.8.1, P3): de zin noemt de klep als het vel in deze ronde ook op of om de klep gaat
      if (klepCode && rollen.includes("klep") && zinR.sleutel === "beeld.vouwOp") zinR = zin("beeld.vouwOpKlep", { klep: klepCode }, { rol: rolSleutel(hoofdRol), actie: naam });
      if (klepCode && zinR.sleutel === "beeld.vouwBinnen" && hier.some((y) => y.ouder && rol.get(y.ouder) === "klep")) zinR = zin("beeld.vouwBinnenKlep", { klep: klepCode }, { rol: rolSleutel(hoofdRol) });
      // O-096-52 (0.9.7, stap C1; V662, V675): de omslag van het bodemvel gaat om de rand van de bodem in de opening en komt
      // op haar bovenkant; de zin noemt de plaat (de liggende plaat het dichtst bij de omslag)
      const omRand = u.naam === "bodem" && !!u.omslagOmRand && zinR.sleutel === "beeld.vouwBinnen";
      if (omRand) {
        const m1 = midden(hier[0]!.paneel.punten.map((p) => matPunt(hier[0]!.gevouwen, lokaal(p))));
        const af = (z: Blok3D) => Math.hypot(...[0, 1, 2].map((i) => Math.max(z.min[i]! - m1[i]!, 0, m1[i]! - z.max[i]!)));
        const plaat = [...kartonD].filter((z) => z.max[1]! - z.min[1]! < Math.min(z.max[0]! - z.min[0]!, z.max[2]! - z.min[2]!)).sort((p0, q0) => af(p0) - af(q0))[0];
        if (plaat) zinR = zin("beeld.bodemOmRand", { plaat: plaat.code || naamOpTekening(c.alle, plaat.id) });
      }
      let klepPijl: { stuk: Geplaatst; klep: Blok3D } | undefined;
      // G-19, VH8 (V932): de strook binnen in een veelhoek wordt aangedrukt: pijlen van het midden naar de wanden, geen vouw van buiten
      const binnenRing = herzien(c.r) && zinR.sleutel === "beeld.strookBinnenWanden";
      const b = uit.voeg({ soort: soort === "binnen" || binnenRing ? "aandrukken" : "vouwen", zin: metRolNaam(zinR), noemt: [naam, rolSleutel(rolNaam(hoofdRol))], delen: doelDelen() });
      // O5-1, V406 (herstel na de controle van stap F, MT53, BC2c): het buitenvel van de bak van een doos met een lade met
      // de nieuwe keuzes van 0.9.5 (frontplaat, ruimte, LK1, LN1): elk vouwbeeld kiest de camera waarin de wand te zien
      // is als de geest afdekt (`kiesZicht`, zoals V312). De oude ontwerpen houden hun beelden (G22; BEKEND_094).
      // (O-097-1, 0.9.7, V693: in een oud ontwerp kiest alleen het beeld dat BC2c niet haalt de camera met zicht: het vangnet
      // in camera.ts, `vangnetZicht`. `kiesZicht` op elk vouwbeeld zet daar bekende beelden van BC2c om in BC2b: de nullijn stijgt)
      // HS25, O-095-23 (0.9.7, stap C1; V745; `herzien`): de zin noemt de bodem: de liggende plaat onderaan houdt haar code, ook
      // als zij doorzichtig is
      if (herzien(c.r) && /^beeld\.omslagOnder(Bodem|EnBoven|Opening|$)/.test(b.zin.sleutel)) {
        const plat = kartonD.filter((z) => z.code && z.max[1]! - z.min[1]! < Math.min(z.max[0]! - z.min[0]!, z.max[2]! - z.min[2]!));
        const laag = Math.min(...plat.map((z) => z.min[1]!));
        b.codeGeest = plat.filter((z) => z.min[1]! < laag + 0.5).map((z) => z.id);
      }
      // G-13 (V929): "tegen WK", "naar wand B1", "tegen de wand": de plaat waar het paneel op komt, houdt haar code; bij een binnenvel ook
      // de plaat waar het vel al op ligt (de bodem van een bak die op zijn kant staat)
      if (PLAAT_ZINNEN.test(b.zin.sleutel)) b.plaatVanVel = platenOnder(hier);
      // G-21, H18.5, N50 (V934): "en tegen klep MK": de klep houdt haar code, en een pijl drukt het stuk van het vel op de klep
      // tegen haar aan (het leek al te staan)
      if (herzien(c.r) && b.zin.sleutel === "beeld.vouwOpKlep") {
        b.plaatVanVel = [v.extra!.klep!.blok];
        const stuk = hier.find((y) => rol.get(y.paneel.id) === "klep");
        const klep = c.alle.find((z) => z.id === v.extra!.klep!.blok);
        if (stuk && klep) klepPijl = { stuk, klep };
      }
      if (b.zin.sleutel === "beeld.binnenWand" || b.zin.sleutel === "beeld.omslagBuitenWand") b.plaatVanVel = [...(b.plaatVanVel ?? []), ...(herzien(c.r) ? naastePlaat(g0[0]!, kartonE) : [])];
      if (soort !== "binnen" && c.stap.onderdeel === "bak" && (c.r.lades ?? []).some((l) => l.vrijVanDeksel || l.naBak)) b.kiesZicht = true;
      // (V675: de omslag ligt in de opening; de camera kijkt de opening in)
      if (omRand) Object.assign(b, { kiesZicht: true, buitenGroep: true });
      // BB6: afgebroken na de laatste gevouwen wand; de overlap (het eind van de strook) blijft heel (W10: actiedeel)
      const tk = totNa(k);
      // V982 (0.9.7, stap H, herstel na de nakijker; V955, BR1, VT1): "Vouw vel … over de bovenrand": wat over de rand meegaat (de omslag) is ook
      // het actiedeel, en het vouwsymbool staat op de rand. Alleen het strookje op de rand (2 mm) was oranje, en dat was niet te zien
      const overRand = b.zin.sleutel === "beeld.kraagRand" ? hier : [];
      const mee = new Set(overRand.length ? g0.filter((y) => overRand.some((o) => o.paneel.id === y.ouder) && (r.get(y.paneel.id) ?? 0) > k && breedteVan(y.paneel) > 20 && hoogteVan(y.paneel) > 5).map((y) => y.paneel.id) : []);
      b.papier = [...klaarD(), ...papier(soort === "binnen" ? binnenStand(k, zinR.sleutel === "beeld.binnenBodem" && hoofdRol === "bodem") : stand(g0, r, k), { actie: (y) => (r.get(y.paneel.id) ?? 0) === k || mee.has(y.paneel.id), ...(tk !== undefined ? { tot: tk } : {}) })];
      // G-20, H25.2.3, HS15 (V933): "Knip de inkepingen en vouw …": het teken "snijden", zoals bij "Knip de hoeken af"
      if (herzien(c.r) && KNIP_ZINNEN.includes(b.zin.sleutel)) b.symbolen.push({ soort: "snijden" });
      if (strookMetLade) contourStrook(b, g0, u);
      // H25.5, HK (V790; 0.9.7, stap C2; O-4): "stop de hoekvouw in": een loep op één hoek. De schuine hoekvouw is een paar mm
      // groot en werd niet gelezen
      if (herzien(c.r) && !omArm && zinR.sleutel === "beeld.omslagKort") {
        // (het kleinste paneel: de hoekvouw zelf. Bij een kast is dat de hele strook van de korte zijde: dan alleen haar eind)
        const hoek = hier.filter((y) => y.ouder && y.ouder !== wortel && Math.abs(opp(y.paneel.punten)) > 1).sort((p, q) => Math.abs(opp(p.paneel.punten)) - Math.abs(opp(q.paneel.punten)))[0];
        if (hoek) {
          const q = hoek.paneel.punten.map((p) => matPunt(hoek.gevouwen, lokaal(p)));
          const span = [0, 1, 2].map((i) => Math.max(...q.map((p) => p[i]!)) - Math.min(...q.map((p) => p[i]!)));
          const as = span.indexOf(Math.max(...span));
          const eind = Math.max(...q.map((p) => p[as]!));
          b.loepPunten = span[as]! > 40 ? q.filter((p) => p[as]! > eind - 20) : q;
          b.loepMax = 5;
        }
      }
      if (soort === "binnen") b.symbolen.push({ soort: "aandrukken" });
      // BR6: binnen: aandrukken (zigzag op het paneel), geen vouwboog
      if (soort === "binnen") {
        // (geen zigzag op een klein paneel, zoals de flapjes: de pijl zou het paneel bedekken; het symbool blijft)
        for (const y of hier.filter((z) => Math.abs(opp(z.paneel.punten)) > 400).slice(0, 4)) {
          const pts = y.paneel.punten.map((p) => matPunt(y.gevouwen, lokaal(p)));
          const m0 = midden(pts);
          const n = eenheid(matRichting(y.gevouwen, [0, 1, 0]));
          const langs = eenheid(min(pts[1]!, pts[0]!));
          const l4 = Math.max(4, lengte(min(pts[1]!, pts[0]!)) * 0.2);
          const c0 = plus(m0, maal(n, 2));
          b.pijlen.push({ soort: "zigzag", van: plus(c0, maal(langs, -l4)), naar: plus(c0, maal(langs, l4)) });
        }
      }
      // V988 (O-097-76; H4, H16.3): de flap van 3 om de kopse kant van D is klein: een loep op het eind aan de kant van de kijker (links)
      if (b.zin.sleutel === "beeld.kraagFlap") {
        const eind = hier.map((y) => y.paneel.punten.map((p) => matPunt(y.gevouwen, lokaal(p)))).sort((p, q) => midden(p)[0] - midden(q)[0])[0]!;
        b.loepPunten = eind;
        b.loepMax = 5;
        // (de twee flappen, elk aan een eind, telden zwaar in de keuze: bij een andere maat stond de kraag ineens van achter in beeld)
        b.buitenGroep = true;
      }
      for (const y of overRand) for (const z of g0.filter((o) => mee.has(o.paneel.id) && o.ouder === y.paneel.id && y.scharnier)) {
        // (de vouwlijn is de rand waar het strookje over gaat; de boog volgt de omslag)
        const op = (M: Mat, p: { x: number; y: number }) => matPunt(M, lokaal(p));
        const [voor, na] = [k - 1, k].map((n) => midden(z.paneel.punten.map((p) => op(binnenStand(n)(z), p)))) as [Vec3, Vec3];
        const vw = vouwVan(op(binnenStand(k)(y), y.scharnier!.van), op(binnenStand(k)(y), y.scharnier!.naar), voor, na);
        if (vw) Object.assign(b, { soort: "vouwen", vouwen: [...(b.vouwen ?? []), vw] });
      }
      if (binnenRing) {
        const mid = midden(hier.flatMap((y) => y.paneel.punten.map((p) => matPunt(y.gevouwen, lokaal(p)))));
        for (const y of hier.filter((z) => rol.get(z.paneel.id) === "wand")) {
          const m0 = midden(y.paneel.punten.map((p) => matPunt(y.gevouwen, lokaal(p))));
          // (alleen de wanden waarvan de lezer de binnenkant ziet: de kijker staat rechtsvoor)
          if (mid[0] - m0[0] + mid[2] - m0[2] < 1) continue;
          b.pijlen.push({ soort: "recht", van: plus(m0, eenheid(min(mid, m0))), naar: m0, vast: "eind" });
        }
      }
      for (const [nr, y] of hier.filter((z) => soort !== "binnen" && !binnenRing && Math.abs(z.hoek) > 1e-6).entries()) {
        const voorM = platBij(y, g0, r, k - 1);
        const van = midden(y.paneel.punten.map((p) => matPunt(voorM, lokaal(p))));
        const naar = midden(y.paneel.punten.map((p) => matPunt(y.gevouwen, lokaal(p))));
        // VT1 (0.9.0): elk paneel dat vouwt, heeft zijn vouwlijn; de boogpijl (en de geest) alleen de eerste zes
        // (ligt het scharnier op de ouder, zoals die in dit beeld staat, niet aan het paneel – de ouder vouwt later en
        // het paneel staat al in zijn eindstand – dan is de vouwlijn het scharnier op de ouder in diens eindstand)
        voegVouw(b, y, g0, stand(g0, r, k), eigenPlat(y, g0, r, k), y.gevouwen, boogPunt(y, g0, van, naar), { m: (x) => x.gevouwen, voorM: eigenPlat(y, g0, r, Number.MAX_SAFE_INTEGER) });
        if (nr >= 6) continue;
        b.pijlen.push({ soort: "boog", van, naar, via: boogPunt(y, g0, van, naar) });
        // W10 (STOP 2): het paneel in zijn stand vóór de vouw, doorzichtig: de pijl begint bij iets wat je ziet
        b.papier.push({ id: `${code}:${y.paneel.id}:voor`, punten: y.paneel.punten.map((p) => matPunt(voorM, lokaal(p))), materiaal: mat, geest: true });
      }
      if (klepPijl) {
        // G-21 (V934): een pijl die het stuk op de klep tegen haar aan drukt (het heeft geen eigen vouwlijn: het gaat mee met de wand)
        const pts = klepPijl.stuk.paneel.punten.map((p) => matPunt(klepPijl!.stuk.gevouwen, lokaal(p)));
        const m0 = midden(pts);
        const n = eenheid(matRichting(klepPijl.stuk.gevouwen, [0, 1, 0]));
        const buiten = dot(n, min(m0, middenVan([klepPijl.klep]))) < 0 ? maal(n, -1) : n;
        const doel = plus(m0, maal(min(midden(pts.slice(2, 4)), m0), 0.4));
        b.pijlen.push({ soort: "recht", van: plus(doel, buiten), naar: doel, vast: "eind" });
      }
      if (soort === "strook" && hoofdRol === "overlap") {
        const breed = Math.min(...hier.map((y) => breedteVan(y.paneel)));
        b.zin = zin("beeld.overlap", { maat: g(breed) });
        // SH3b, V925 (0.9.7, stap G, blinde lezer G-12): de breedte van de overlap staat op het gevouwen flapje, van de vouw tot de rand
        const y = hier.reduce((p, q) => (breedteVan(q.paneel) < breedteVan(p.paneel) ? q : p));
        if (herzien(c.r)) {
          const [xs, ys] = [y.paneel.punten.map((q) => q.x), y.paneel.punten.map((q) => q.y)];
          const [x0, x1, h0, h1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
          const P = (px: number, py: number): Vec3 => matPunt(y.gevouwen, lokaal({ x: px, y: py }));
          // (boven of onder het midden: op het midden ligt de boogpijl)
          const naast = Math.min(breed >= 10 ? 15 : 10, (h1 - h0) * 0.35);
          b.kiesMaten = [-naast, naast].map((d) => (h0 + h1) / 2 + d).map((py) => [{ van: P(x0, py), naar: P(x1, py), waarde: Math.round(breed * 10) / 10, naam: "overlap", ...(breed >= 10 ? { toon: true } : { hoofd: true }), opzij: eenheid(min(P(x0, h1), P(x0, h0))) }]);
          // (een breed flapje, 15 bij de veelhoek, heeft plaats voor zijn maat in het beeld zelf: een loep dekte de tekening af)
          if (breed >= 10) b.zonderLoep = true;
          else b.loepMin = 4; // (op 2:1 is een flapje van 5 smaller dan zijn getal)
        }
      }
      if (k === max && soort !== "binnen") b.symbolen.push({ soort: "aandrukken" });
      // H11.2, SC6 c (plan 0.8.1, P3): de flappen van de twee zijden van een schot wijzen elk een kant op. Het schot
      // staat in dit beeld rechtop op zijn onderrand (de maker houdt het vast): bij een liggend schot wijzen de onderste
      // flappen door de tafel.
      if (soort === "schot" && u.naam === "schot" && hoofdRol === "flap") {
        const rand = g0.find((y) => rol.get(y.paneel.id) === "rand");
        const h0 = omhulling(b.delen.map((d) => d.blok));
        // O-097-5 (0.9.7, stap C2; V755): een schot dat hoger is dan lang (de Pennenbak) ligt met zijn bovenrand links of rechts:
        // eerst een kwart draaien op de tafel (x wordt z), zodat het op zijn onderrand komt te staan en niet op zijn zijkant
        const randP = rand?.paneel.punten.map((q) => matPunt(rand.gevouwen, lokaal(q)));
        const pRand = randP && midden(randP);
        const [xm0, zm0] = [(h0.min[0] + h0.max[0]) / 2, (h0.min[2] + h0.max[2]) / 2];
        const uitslagRand = (i: 0 | 2) => Math.max(...randP!.map((q) => q[i])) - Math.min(...randP!.map((q) => q[i]));
        // (een plaat die in de doos ligt, het magneetvlak MV1 van een klep, is geen schot: die wordt opgetild, zoals zij was)
        const inDoos = c.r.blokken.find((z) => b.delen.some((d) => d.blok.id === z.id && z.materiaal === "karton"));
        const ligtInDoos = !!inDoos && inDoos.max[1] - inDoos.min[1] < Math.min(inDoos.max[0] - inDoos.min[0], inDoos.max[2] - inDoos.min[2]);
        const langZ = !!randP && uitslagRand(2) > uitslagRand(0) + 1;
        // (KP4, V816: de scharniersteun ligt naast haar klep, en de klep staat in hetzelfde beeld. Rechtop staat het geheel alleen
        // als de onderranden samen 100 mm² beslaan (V102, BC31); een smalle klep komt anders op haar rand: dan tilt de maker het op)
        const vanKlep = (c.r.modulair?.kleppen ?? []).some((k) => v.id === `${k.id}.scharniersteun`);
        const klepStaat = (): boolean => {
          const as = langZ ? 0 : 2;
          const pts = b.delen.filter((d) => d.blok.materiaal === "karton").flatMap((d) => vlakkenVan(d.blok).flatMap((q) => q.punten));
          const uiterste = pRand && pRand[as] > (h0.min[as] + h0.max[as]) / 2 ? Math.min(...pts.map((q) => q[as])) : Math.max(...pts.map((q) => q[as]));
          const onder = pts.filter((q) => Math.abs(q[as] - uiterste) < 0.5);
          const breed = (i: number) => Math.max(...onder.map((q) => q[i]!)) - Math.min(...onder.map((q) => q[i]!));
          return breed(1) * breed(langZ ? 2 : 0) >= 100;
        };
        const plat = vanKlep && !klepStaat();
        const dwars = langZ && !ligtInDoos && !plat;
        const kwart: Mat = dwars ? [0, 0, 1, xm0 - zm0, 0, 1, 0, 0, -1, 0, 0, zm0 + xm0] : EENHEID;
        const h = dwars ? omhulling(b.delen.map((d) => transformeer(d.blok, kwart))) : h0;
        const zRand = pRand ? matPunt(kwart, pRand)[2] : h.max[2];
        const [ym, zm] = [(h.min[1] + h.max[1]) / 2, (h.min[2] + h.max[2]) / 2];
        // V278 (bouwplan 0.9, stap G): een plaat met een vorm (de aanslag met een uitstek, een T) staat op het stuk van
        // haar omtrek dat onder komt: de rand waar zij het langst is (de strook, de kale rand van HS18), niet het eind
        // van het uitstek (20 × 2 = 40 mm²: dan blijft zij liggen, V102)
        const vormen = dwars ? [] : b.delen.filter((d) => d.blok.materiaal === "karton" && d.blok.prisma?.as === 1).map((d) => d.blok.prisma!.punten);
        const voetOp = (zr: number) => Math.max(0, ...vormen.map((pts) => { const xs = pts.filter((q) => Math.abs(q[1] - zr) < 1e-6).map((q) => q[0]); return xs.length ? Math.max(...xs) - Math.min(...xs) : 0; }));
        const opMin = vormen.length ? voetOp(h.min[2]) >= voetOp(h.max[2]) : zRand > zm;
        // (de bovenrand komt boven: +z of −z wordt +y; het schot blijft op zijn plaats boven de tafel)
        const staand: Mat = opMin ? [1, 0, 0, 0, 0, 0, 1, -h.min[2], 0, -1, 0, zm + ym] : [1, 0, 0, 0, 0, 0, -1, h.max[2], 0, 1, 0, zm - ym];
        // V102 (stap J, BC31): een korte steun of aanslag (een laag deurtje) kan niet op zijn onderrand staan (minder dan
        // 100 mm²). Hij blijft liggen; de maker houdt hem op, zo hoog als de flappen naar beneden wijzen.
        const k0 = omhulling(b.delen.filter((d) => d.blok.materiaal === "karton").map((d) => (dwars ? transformeer(d.blok, kwart) : d.blok)));
        const laagVel = Math.min(...b.papier.flatMap((q) => q.punten.map((pt) => pt[1])));
        const voet = vormen.length ? voetOp(opMin ? h.min[2] : h.max[2]) : k0.max[0] - k0.min[0];
        const kan = !plat && voet * (k0.max[1] - k0.min[1]) >= 100;
        const M: Mat = kan ? (dwars ? matMaal(staand, kwart) : staand) : [1, 0, 0, 0, 0, 1, 0, Math.max(0, k0.min[1] - laagVel), 0, 0, 1, 0];
        // (V985: een deel dat ligt, krijgt "Til het deel op": de flappen gaan op en neer)
        if (!kan) b.zin = { ...b.zin, sleutel: "beeld.schotFlappenPlat" };
        // J-4 (blinde lezer 0.8.5 punt 3 en J-4, stap M2): "haaks naar buiten": de boogpijlen om de kopse kant lazen als
        // "om de kopse kant vouwen". Per flap (in haar eindstand, haaks) een rechte pijl van de vouwlijn af, naar buiten.
        const kb = omhulling(b.delen.filter((d) => d.blok.materiaal === "karton").map((d) => d.blok));
        const afst = (q: Vec3) => Math.hypot(...[0, 1, 2].map((i) => Math.max(kb.min[i]! - q[i]!, 0, q[i]! - kb.max[i]!)));
        const rechtUit = b.papier
          .filter((q) => q.actie && q.punten.length >= 4)
          .flatMap((q) => {
            const pts = [...q.punten].sort((a, c) => afst(a) - afst(c));
            const vouwlijn = midden(pts.slice(0, 2));
            const vrij = midden(pts.slice(-2));
            const d = min(vrij, vouwlijn);
            return lengte(d) < 1 ? [] : [{ soort: "recht" as const, van: plus(vouwlijn, maal(d, 0.15)), naar: plus(vrij, maal(d, 0.35)), vast: "begin" as const }];
          });
        // HT8, V243 (0.9.0): op een kaart met `herzien` toont het vouwsymbool (een kwartboog per vouwlijn) de vouw: geen
        // rechte pijlen en geen "aandrukken" (dat las als "glad trekken", F-1)
        if (herzien(c.r) && b.vouwen?.length) {
          b.pijlen = b.pijlen.filter((q) => q.soort !== "boog");
          b.symbolen = b.symbolen.filter((q) => q.soort !== "aandrukken");
          // V277 (stap G, blinde lezer G-1; de schets van STOP 1): de plaat blijft dicht, met haar code; alleen de
          // flappen in hun beginstand zijn doorzichtig.
          // (V755: een schot dat hoger is dan lang: de flappen in hun beginstand dekken dan de gevouwen flappen af; het vouwsymbool
          // toont de vouw)
          // (V983: ook bij een plaat die ligt, het magneetvlak, en bij een scharniersteun: zonder het strookje was minder dan 60 % te zien)
          if (dwars || (schotVel && (!kan || vanKlep))) b.papier = b.papier.filter((q) => !q.geest || !/:voor$/.test(q.id));
          // (KH5, V821; 0.9.7, stap C2: de klep naast haar scharniersteun is niet de plaat van dit vel: dekt zij de flappen af, dan
          // wordt zij doorzichtig)
          // (V1001: de twee flappen van een magneetvlak zitten onder de plaat: dekt zij ze af, dan wordt zij ook doorzichtig)
          b.dicht = u.openFlap?.plaats === "boven" ? [] : [...b.delen.filter((d) => d.blok.materiaal === "karton" && !(vanKlep && d.blok.groep === "dek")).map((d) => d.blok.id), ...b.papier.filter((q) => !q.actie && !q.geest).map((q) => q.id)];
          b.codeNaast = [...new Set([...(b.codeNaast ?? []), ...b.delen.filter((d) => d.blok.materiaal === "karton" && d.blok.code).map((d) => d.blok.code!)])];
        } else if (rechtUit.length) b.pijlen = [...b.pijlen.filter((q) => q.soort !== "boog"), ...rechtUit];
        b.delen = b.delen.map((d) => ({ ...d, blok: transformeer(d.blok, M), ...(d.vol ? { vol: transformeer(d.vol, M) } : {}) }));
        b.papier = b.papier.map((q) => ({ ...q, punten: q.punten.map((pt) => matPunt(M, pt)) }));
        b.pijlen = b.pijlen.map((q) => ({ ...q, van: matPunt(M, q.van), naar: matPunt(M, q.naar), ...(q.via ? { via: matPunt(M, q.via) } : {}) }));
        if (b.vouwen) b.vouwen = vouwenMet(b.vouwen, M)!;
        // V277: de maat van de flap (8) staat op één flap, zoals in de schets van STOP 1
        if (b.dicht) {
          const kb2 = omhulling(b.delen.filter((d) => d.blok.materiaal === "karton" && !(vanKlep && d.blok.groep === "dek")) /* (V983: de maat hoort bij KS, niet bij de klep ernaast) */.map((d) => d.blok));
          const afst2 = (q: Vec3) => Math.hypot(...[0, 1, 2].map((i) => Math.max(kb2.min[i]! - q[i]!, 0, q[i]! - kb2.max[i]!)));
          const flap = b.papier
            .filter((q) => q.actie && q.punten.length >= 4)
            .map((q) => {
              const pts = [...q.punten].sort((a, c) => afst2(a) - afst2(c));
              return { vouwlijn: pts.slice(0, 2), vrij: pts.slice(-2) };
            })
            .map((q) => ({ ...q, maat: lengte(min(midden(q.vrij), midden(q.vouwlijn))) }))
            .filter((q) => q.maat > 3 && lengte(min(q.vouwlijn[1]!, q.vouwlijn[0]!)) > 3)
            .sort((a, c) => c.maat - a.maat)[0];
          if (flap) {
            // (aan het eind van de flap dat het dichtst bij de kijker ligt: +x, −y, +z; de maatlijn steekt langs de vouwlijn uit)
            const voor = (q: Vec3) => q[0] - q[1] + q[2];
            const [e0, e1] = voor(flap.vouwlijn[0]!) >= voor(flap.vouwlijn[1]!) ? [0, 1] : [1, 0];
            const d = min(midden(flap.vrij), midden(flap.vouwlijn));
            const van = flap.vouwlijn[e0]!;
            b.maten.push({ van, naar: plus(van, d), waarde: flap.maat, naam: "flap", hoofd: true, opzij: eenheid(min(flap.vouwlijn[e0]!, flap.vouwlijn[e1]!)) });
            // HT8, V287 (stap I, besluit 1 van STOP 3): staat de plaat op haar rand (de vouwlijnen rechtop), dan toont de
            // inzet "van boven" naar welke kant elke flap vouwt
            if (kan && b.vouwen?.some((v) => Math.abs(eenheid(min(v.naar, v.van))[1]) > 0.99)) b.inzet = "vanBoven";
            // V791 (0.9.7, stap C2; O-10): de inzet toont de beginstand (gestreept) en de draai van elke flap. In het hoofdbeeld lagen
            // contour, vouwlijn en gestreepte omtrek over elkaar: daar staan de flappen alleen in hun eindstand
            if (b.inzet) b.papier = b.papier.filter((q) => !(q.geest && q.id.endsWith(":voor")));
          }
        }
      }
    }
    // V788 (O-096-83 (1); BC2b): de arm ligt op het vel (zoals in "Leg … op het vel") en blijft zo liggen: het knippen en elke
    // vouw naar boven, over de arm. Het recept van de plaat toonde de arm zonder "draai om" op zijn kop: de vouw zat eronder
    const naLeggen = omArm ? uit.lijst.findIndex((b, i) => i >= eerste && b.zin.sleutel === "beeld.plaatOpVel") : -1;
    if (naLeggen >= 0) {
      const h = omhulling(kartonE);
      const om: Mat = [1, 0, 0, 0, 0, -1, 0, h.min[1] + h.max[1], 0, 0, -1, h.min[2] + h.max[2]];
      for (let i = naLeggen + 1; i < uit.lijst.length; i++) Object.assign(uit.lijst[i]!, draaiBeeld(uit.lijst[i]!, om, new Set(uit.lijst[i]!.delen.map((d) => d.blok.id))));
    }
    // SC6 c, BC2b (0.9.7, stap C2; V820): ook een steun of schot dat plat op zijn vel ligt, blijft bij het vouwen over de rand op het vel
    // liggen: het vel onder, de omslag erover. Het recept toonde het vel boven: de omslag vouwde er onzichtbaar onderdoor (0 tot 16 %).
    // De plaat draait om haar lengte in z: de rand waar het vel over vouwt, blijft aan de kant waar de omslag in "Leg … op het vel" lag
    if (soort === "schot" && herzien(c.r)) {
      const leg = uit.lijst.findIndex((b, i) => i >= eerste && b.zin.sleutel === "beeld.plaatOpVel");
      const h = omhulling(kartonE);
      const om: Mat = [-1, 0, 0, h.min[0] + h.max[0], 0, -1, 0, h.min[1] + h.max[1], 0, 0, 1, 0];
      // V999 (V190): een vel met één flap minder ligt in "Leg vel … plat" en "Leg … op het vel" echt met de lijmkant boven, onder de plaat: een
      // halve slag om, zoals in het beeld erna. (Elk ander vel is daar gelijk aan zijn spiegelbeeld)
      if (u.openFlap) for (let i = eerste; i <= leg; i++) uit.lijst[i]!.papier = uit.lijst[i]!.papier.map((q) => (q.id.startsWith(`${code}:`) ? { ...q, punten: q.punten.map((pt) => matPunt(om, pt)), ...(q.lijmkant ? { lijmkant: matRichting(om, q.lijmkant) } : {}) } : q));
      if (leg >= 0) for (let i = leg + 1; i < uit.lijst.length; i++) {
        const b = uit.lijst[i]!;
        if (b.zin.sleutel === "beeld.vouwOverRand" || b.zin.sleutel === "beeld.vouwOp") Object.assign(b, draaiBeeld(b, om, new Set(b.delen.map((d) => d.blok.id))));
      }
    }
    // Stap G, tweede lezing (G-17; BC2b): elk beeld van de band kiest de camera waarin het vel te zien is (V312, V406)
    if (bandMetLade) for (const b of uit.lijst.slice(eerste)) if (b.soort !== "lijmen") b.kiesZicht = true;
    // V276, O-096-35 (0.9.7, stap C1; V670; BC2b): ook elk beeld van de strook om drie wanden van een doos met één romp (het begin
    // van de strook en de omslagen lagen achter een wand). De lades met een keuze van 0.9.5 houden hun beelden
    if (strookDrieOud(c, v) && strookMetLade) for (const b of uit.lijst.slice(eerste)) if (b.soort !== "lijmen") b.kiesZicht = true;
    // PH-095-3 (0.9.7, stap C1; V677; BC2b): ook elk beeld van een strook waarvan de naad is verlegd: zij begint op een andere
    // wand dan de achterwand, en de camera van de groep kijkt daar niet altijd naar. Zo'n beeld telt niet mee voor de camera
    // van de groep (de andere beelden houden hun camera)
    if (u.wandVolgorde) for (const b of uit.lijst.slice(eerste)) if (b.soort !== "lijmen") Object.assign(b, { kiesZicht: true, buitenGroep: true });
    // O-095-22 (0.9.7, stap C2; V793; BC2b): ook elk beeld van de strook die nu per wand vouwt (`deelOpen`)
    if (deelOpen && !nieuweLade && !wandWeg && strookMetLade) for (const b of uit.lijst.slice(eerste)) if (b.soort !== "lijmen") Object.assign(b, { kiesZicht: true, buitenGroep: true });
    // O-096-53 (0.9.7, stap C1; V680; BC2b, BC31): ook elk beeld van de strook om een lade met een halve maan in een doos met één
    // romp: de strook begint op een zijwand van de lade, en lag die aan de kant van de camera af, dan werden bijna alle platen van
    // de lade doorzichtig (bij een front smaller dan 50 "stond" de lade dan op de rand van haar front). De ladetoren houdt haar
    // beelden (G22)
    if (ladeBoog && u.naam === "strook" && c.o.modulair?.losVan === undefined) for (const b of uit.lijst.slice(eerste)) if (b.soort !== "lijmen") Object.assign(b, { kiesZicht: true, buitenGroep: true, voetVast: true });
    // Stap H (0.9.5, paginacontrole P1; BC2): ook het binnenvel van een bakje of losse bak: bij een laag bakje lagen de flappen
    // van enkele mm achter de voorste wand
    if ((nieuweLade || bakjeMetLade) && soort === "binnen" && /^(losseBak|schuifbak)/.test(c.stap.onderdeel ?? "")) for (const b of uit.lijst.slice(eerste)) if (b.soort === "aandrukken") Object.assign(b, { kiesZicht: true, fijnZicht: true });
    // Stap G, tweede lezing (0.9.5, blinde lezer G-6; LK1): het vel om de ladeplank
    // V954 (H-4; O-096-52, V675): het vel met een omslag aan een deel van de randen kiest zijn eigen zicht, ook op een staand deel
    if (soort === "polygoon" && stand0 === EENHEID && omslagMis([]) && omslagAan(g0)) for (const b of uit.lijst.slice(eerste)) if (b.soort !== "lijmen") Object.assign(b, { kiesZicht: true, buitenGroep: true });
    if (kruisvak) for (const b of uit.lijst.slice(eerste)) if (b.zin.sleutel === "beeld.binnenBodem") Object.assign(b, { zin: zin("beeld.binnenOpPlaat", { code, plaat: "KS" }), noemt: [code, "KS"] }); // (niet de bodem: het kruisschot)
    if (kruisvak) for (const b of uit.lijst.slice(eerste)) if (b.soort === "aandrukken") Object.assign(b, { inBak: true, snijTotZicht: "gedraaid", kiesZicht: true, buitenGroep: true }); // (V969: diep in een vak: elk beeld zijn eigen zicht)
    // V1007 (KH5, BC2b; na STOP 3; V1001, V993): het vel met flappen om de kopse kant en de omslagen van de Molenwiek kiezen hun eigen zicht: in
    // de camera van de groep dekt de plaat ze af
    const eigenZicht = u.kopseFlap ? /^beeld\.(flappenKops|velOpPlaat)$/ : v.id === "koker.buiten" ? /^beeld\.(omslagTegenWand|omslagInOpening|vouwBinnen)$/ : undefined;
    if (eigenZicht) for (const b of uit.lijst.slice(eerste)) if (eigenZicht.test(b.zin.sleutel)) Object.assign(b, { kiesZicht: true, buitenGroep: true });
    if (kantel && stand0 !== EENHEID) for (const b of uit.lijst.slice(eerste)) staand.add(b);
    if (vanLadeplank(c)) plankOpVel(uit.lijst.slice(eerste), g0, kartonD, papier(plat, { lijm: true }), code);
    // HL8 (STOP 2): de gelijke (gespiegelde) vellen van "× n" bezetten hun eigen zijde (P7 op de bovenste driehoek): het
    // volgende andere vel zoekt een vrije zijde (de driehoek van de rechterdeur op de rechterdeur)
    if (soort === "polygoon") {
      for (const d of keuze.optie.delen.filter((d0) => d0 !== deel && d0.uitslag && sleutel(d0.uitslag) === sleutel(u))) {
        const g = vouw(vanDeGoedeKant(d.uitslag!), kartonE, vrij(), soort, c.t);
        if (!g.length || pasVorm(g, kartonE, vrij()) > 0.5) continue;
        const z = zijdeVan(midden(g[0]!.paneel.punten.map((p) => matPunt(g[0]!.gevouwen, lokaal(p)))), kartonE, zijden);
        if (z) bezet.set(z.blok.id, new Set([...(bezet.get(z.blok.id) ?? []), z.index]));
        // V981: het papier van dit gelijke vel op zijn plaat, voor het laatste beeld van de stap (de omslagen niet: die gingen ook niet mee naar
        // latere beelden, en daar zou BC32 ze missen)
        if (z && kantel) gelijken.push(...g.filter((y) => !y.ouder).map((y) => ({ id: `${d.label ?? d.naam}:${y.paneel.id}`, punten: y.paneel.punten.map((p) => matPunt(y.gevouwen, lokaal(p))), materiaal: mat, rol: "paneel" as const })));
      }
    }
    // V778 (0.9.7, stap C2; H2.1, BC18): in het linnen van een kast vouwt niets op de randen van de spleten. Een kast met kopkleppen
    // (Chitsu B en C) lag er in 57 tot 79 stukjes: wat in één vlak aan elkaar vast zit, is één stuk linnen
    if (soort === "kast" && herzien(c.r)) for (const b of uit.lijst.slice(eerste)) if (b.papier.filter((p) => !p.geest).length > VEEL_PANELEN) b.papier = eenStuk(b.papier);
    const n = aantal(u);
    if (n > 1) for (const b of uit.lijst.slice(eerste)) if (!b.symbolen.some((x) => x.soort === "herhaal")) b.symbolen.push({ soort: "herhaal", tekst: `× ${n}` });
    // (in de stand van het onderdeel zonder draaiing bewaard)
    const terug = stand0 === EENHEID ? undefined : inverseMat(stand0);
    const nu = papier((y) => y.gevouwen).map((q) => (terug ? { ...q, punten: q.punten.map((pt) => matPunt(terug, pt)) } : q));
    for (const q of nu) klaarVan.set(q, exemplaar);
    klaar.push(...nu);
    // (V744: in "schuif de lade erin" hoort dit papier bij zijn lade; anders keert de camera naar de achterkant)
    if (perLade) for (const b of uit.lijst.slice(eerste)) for (const p of b.papier) if (p.id.startsWith(`${code}:`)) p.eigenLade = true;
    // Stap G (0.9.5, blinde lezer G-4; LK1, V488): de strook om de bak van een LK-groep las als de wand zelf: elk beeld van
    // de strook noemt het vel met zijn code, in de zin en in het beeld (BT13)
    if (strookMetLade) for (const b of uit.lijst.slice(eerste)) if (/strook|band/i.test(b.zin.sleutel)) {
      b.actieNaam = { code };
      if (!Object.values(b.zin.waarden ?? {}).includes(code)) b.zin = { ...b.zin, vel: code };
    }
    // BR8, BC11: met meer vellen noemt elke zin van dit vel de P-code (zinnen die de code al hebben niet)
    if (delen.length > 1) for (const b of uit.lijst.slice(eerste)) if (!Object.values(b.zin.waarden ?? {}).includes(code)) b.zin = { ...b.zin, vel: code };
  }
  // V970 (H-19): "Leg de romp op de achterkant" komt pas vóór het eerste beeld waarin hij zo ligt; ligt hij in geen beeld van deze stap zo
  // (elk vel draait hem met zijn eigen plaat op het vel), dan is het de laatste handeling: de volgende stap begint gekanteld
  if (herzien(c.r) && staand.size && uit.lijst[0]?.zin.sleutel === "beeld.kantel") {
    const n = uit.lijst.findIndex((b, i) => i > 0 && !staand.has(b));
    // (de vellen die deze stap plakte, zitten er dan op: van de gekantelde stand terug naar de rechte)
    const recht = uit.lijst[0].delen.find((d) => d.blok.materiaal === "karton")?.blok;
    const ligt = recht && skelet.find((b) => b.id === recht.id);
    const M = ligt && standTussen(ligt, recht);
    if (n < 0 && M) uit.lijst[0].papier = [...klaar, ...gelijken].map((q) => ({ ...q, kaal: true as const, opActie: true as const, punten: q.punten.map((p) => matPunt(M, p)) }));
    return n < 0 ? [...uit.lijst.slice(1), uit.lijst[0]] : [...uit.lijst.slice(1, n), uit.lijst[0], ...uit.lijst.slice(n)];
  }
  return uit.lijst;
}

/** V778: met meer panelen in één beeld (BC18) worden de stukken van een kastlinnen samengevoegd. */
const VEEL_PANELEN = 35;

/**
 * V778: de panelen van een vel die in één vlak met een hele rand aan elkaar vast zitten en in het beeld hetzelfde zijn (rol, actie,
 * lijm), als één paneel. De randen tussen de stukken vervallen. Zou er een gat in het stuk komen, dan blijven de stukken los.
 */
function eenStuk(papier: BeeldPapier[]): BeeldPapier[] {
  const punt = (p: Vec3) => p.map((w) => Math.round(w * 50)).join(",");
  const normaal = (q: Vec3[]): Vec3 => {
    const n: Vec3 = [0, 0, 0];
    q.forEach((a, i) => {
      const b = q[(i + 1) % q.length]!;
      n[0] += a[1] * b[2] - a[2] * b[1];
      n[1] += a[2] * b[0] - a[0] * b[2];
      n[2] += a[0] * b[1] - a[1] * b[0];
    });
    return eenheid(n);
  };
  const soort = (p: BeeldPapier) => {
    const { id, punten: _q, vouw: _v, ...rest } = p;
    void _q;
    void _v;
    return `${id.split(":")[0]}|${JSON.stringify(rest)}`;
  };
  /** De omtrek van a en b samen, of undefined: niet in één vlak, geen hele rand gemeen, of een gat. */
  const samen = (a: BeeldPapier, b: BeeldPapier): BeeldPapier | undefined => {
    const na = normaal(a.punten);
    const nb = normaal(b.punten);
    if (Math.abs(dot(na, nb)) < 0.9999) return undefined;
    const ringen = [a, b].map((p, k) => {
      const om = k === 1 && dot(na, nb) < 0;
      const q = om ? [...p.punten].reverse() : p.punten;
      const n = q.length;
      // (rand i van de omgekeerde ring is rand n − 2 − i van de oude)
      return q.map((van, i) => ({ van, naar: q[(i + 1) % n]!, vouw: p.vouw?.[om ? (2 * n - 2 - i) % n : i] ?? false })).filter((r) => punt(r.van) !== punt(r.naar));
    });
    const sleutel = (r: { van: Vec3; naar: Vec3 }) => `${punt(r.van)}>${punt(r.naar)}`;
    const terug = (r: { van: Vec3; naar: Vec3 }) => `${punt(r.naar)}>${punt(r.van)}`;
    const [sa, sb] = ringen.map((r) => new Set(r.map(sleutel))) as [Set<string>, Set<string>];
    const over = [...ringen[0]!.filter((r) => !sb.has(terug(r))), ...ringen[1]!.filter((r) => !sa.has(terug(r)))];
    if (over.length === ringen[0]!.length + ringen[1]!.length) return undefined;
    const vanaf = new Map(over.map((r) => [punt(r.van), r]));
    if (vanaf.size !== over.length) return undefined;
    const rond = [over[0]!];
    while (rond.length <= over.length) {
      const r = vanaf.get(punt(rond.at(-1)!.naar));
      if (!r) return undefined;
      if (r === rond[0]) break;
      rond.push(r);
    }
    if (rond.length !== over.length) return undefined;
    return { ...a, punten: rond.map((r) => r.van), vouw: rond.map((r) => r.vouw) };
  };
  const uit: BeeldPapier[] = [];
  for (const p of papier) {
    let nu = p;
    for (let i = 0; i < uit.length; i++) {
      const m = !nu.geest && !uit[i]!.geest && soort(uit[i]!) === soort(nu) ? samen(uit[i]!, nu) : undefined;
      if (!m) continue;
      uit.splice(i, 1);
      nu = m;
      i = -1;
    }
    uit.push(nu);
  }
  return uit;
}

/** De oppervlakte van een vlakke veelhoek in de ruimte. */
function vlakOpp(q: Vec3[]): number {
  let c: Vec3 = [0, 0, 0];
  for (let i = 0; i < q.length; i++) {
    const a = q[i]!;
    const b = q[(i + 1) % q.length]!;
    c = [c[0] + a[1] * b[2] - a[2] * b[1], c[1] + a[2] * b[0] - a[0] * b[2], c[2] + a[0] * b[1] - a[1] * b[0]];
  }
  return Math.hypot(...c) / 2;
}

/** W10 (STOP 2): het zijvlak (van de te bekleden zijden) door een punt: de plaat waar een vel op ligt. */
function zijdeVan(c0: Vec3, karton: Blok3D[], zijden: Map<string, Set<number>>): { blok: Blok3D; index: number; d: number } | undefined {
  let keus: { blok: Blok3D; index: number; d: number } | undefined;
  for (const bl of karton) {
    for (const vl of vlakkenVan(bl).filter((x) => zijden.get(bl.id)?.has(x.index))) {
      const d = Math.abs(dot(vl.normaal, min(c0, vl.punten[0]!)));
      const binnenVlak = [0, 1, 2].every((k) => c0[k]! >= Math.min(...vl.punten.map((q) => q[k]!)) - 1.5 && c0[k]! <= Math.max(...vl.punten.map((q) => q[k]!)) + 1.5);
      if (binnenVlak && (!keus || d < keus.d)) keus = { blok: bl, index: vl.index, d };
    }
  }
  return keus;
}

/** HL8 (STOP 2): hoe goed een gevouwen vel op het karton ligt: de gemiddelde afstand (mm) van het midden van elk paneel tot het karton. */
function pasVorm(g: Geplaatst[], karton: Blok3D[], zijden?: Map<string, Set<number>>): number {
  if (!g.length || !karton.length) return Infinity;
  // (het basispaneel op een zijvlak van ongeveer zijn eigen grootte: een driehoek past ook op een grotere rechthoek)
  let maat = 0;
  if (zijden) {
    const b = g[0]!;
    const z = zijdeVan(midden(b.paneel.punten.map((p) => matPunt(b.gevouwen, lokaal(p)))), karton, zijden);
    const vl = z ? vlakkenVan(z.blok).find((x) => x.index === z.index) : undefined;
    const pOpp = Math.abs(opp(b.paneel.punten));
    maat = !vl ? 10 : Math.abs(vlakOpp(vl.punten) - pOpp) / Math.max(pOpp, 1) > 0.25 ? 10 : 0;
  }
  const af = (c0: Vec3) => Math.min(...karton.map((z) => Math.hypot(...[0, 1, 2].map((i) => Math.max(z.min[i]! - c0[i]!, 0, c0[i]! - z.max[i]!)))));
  // (een gespiegeld vel past even goed, maar met de lijmkant van het karton af)
  const verkeerd = lijmkantNaast(g, karton);
  return maat + verkeerd + g.reduce((s0, y) => s0 + af(midden(y.paneel.punten.map((p) => matPunt(y.gevouwen, lokaal(p))))), 0) / g.length;
}

/** V969 (H-18): het liggende kruisschot van de D6 in twee helften; alleen de helft onder het open vak doet mee als doel van het midden. */
function vakBoven(karton: Blok3D[], zijden: ReadonlyMap<string, ReadonlySet<number>>): { karton: Blok3D[]; zijden: Map<string, Set<number>>; op: (p: Vec3) => boolean } | undefined {
  const ligt = karton.find((z) => /^KS/.test(z.code) && z.max[1] - z.min[1] < 5);
  if (!ligt) return undefined;
  const as = ligt.max[0] - ligt.min[0] > ligt.max[2] - ligt.min[2] ? 0 : 2;
  const dwars = karton.find((z) => z !== ligt && /^KS/.test(z.code));
  if (!dwars) return undefined;
  const { vorm: _v, ...kaal } = ligt;
  void _v;
  const helft = (een: boolean): Blok3D => { const [min, max] = [[...ligt.min] as Vec3, [...ligt.max] as Vec3]; if (een) max[as] = dwars.min[as]; else min[as] = dwars.max[as]; return { ...kaal, min, max }; };
  const open = (h: Blok3D) => !karton.some((z) => z !== ligt && z !== dwars && z.min[1] > h.max[1] + 5 && z.max[1] - z.min[1] < 5 && Math.min(z.max[as], h.max[as]) - Math.max(z.min[as], h.min[as]) > 10);
  const eigen = [helft(true), helft(false)].find(open);
  // (tot de binnenkant van de halve wand die aan het eind op de helft staat)
  if (eigen) for (const z of karton) if (z !== ligt && z !== dwars && z.max[as] - z.min[as] < 5 && z.min[1] > eigen.max[1] - 0.1) {
    if (Math.abs(z.max[as] - eigen.max[as]) < 0.1) eigen.max[as] = z.min[as];
    else if (Math.abs(z.min[as] - eigen.min[as]) < 0.1) eigen.min[as] = z.max[as];
  }
  const boven = eigen && vlakkenVan(eigen).filter((f) => f.normaal[1] > 0.99).map((f) => f.index);
  // (`ligt` is gekanteld: haar vlakken hebben andere nummers dan die van de rechte helft)
  return eigen && boven?.length && vlakkenVan(ligt).some((f) => f.normaal[1] > 0.99 && zijden.get(ligt.id)?.has(f.index)) ? { op: (p) => Math.abs(p[1] - eigen.max[1]) < 0.6, karton: karton.map((z) => (z === ligt ? eigen : z)), zijden: new Map([...[...zijden].map(([id, set]) => [id, new Set(set)] as const), [ligt.id, new Set(boven)] as const]) } : undefined;
}

/** Per rand van het basispaneel (20 mm of langer): ligt er een omslag aan? Niets als elke rand gelijk is. */
function omslagAan(g: Geplaatst[]): (boolean | undefined)[] | undefined {
  const b0 = g[0];
  if (!b0) return undefined;
  const P = b0.paneel.punten;
  const heeft = P.map((p, i) => {
    const q = P[(i + 1) % P.length]!;
    const l = Math.hypot(q.x - p.x, q.y - p.y);
    if (l < 20) return undefined;
    return g.some((y) => y.ouder === b0.paneel.id && y.scharnier && Math.abs(((q.x - p.x) * (y.scharnier.van.y - p.y) - (q.y - p.y) * (y.scharnier.van.x - p.x)) / l) < 1 && Math.hypot((y.scharnier.van.x + y.scharnier.naar.x - p.x - q.x) / 2, (y.scharnier.van.y + y.scharnier.naar.y - p.y - q.y) / 2) < l / 2);
  });
  return heeft.includes(true) && heeft.includes(false) ? heeft : undefined;
}

/**
 * V954 (0.9.7, stap H; H-4; H17.7, N54, H18.3): een vel om één plaat met een omslag aan maar een deel van de randen (BZL van D3: geen
 * omslag aan de scharnierrand; SZ en SV van D4) past ook een halve slag gedraaid even goed. Een omslag om de rand met het scharnier, en
 * een vrije rand zonder omslag, telt als 1000. `dicht` zijn de platen in het gesloten model (daar ligt de as van het scharnier).
 */
function omslagNaast(g: Geplaatst[], karton: Blok3D[], dicht: Blok3D[], scharnieren: { punt: Vec3; as: Vec3 }[]): number {
  const b0 = g[0];
  if (!b0) return 0;
  const P = b0.paneel.punten;
  const heeft = omslagAan(g);
  if (!heeft) return 0;
  const n = eenheid(matRichting(b0.gevouwen, [0, -1, 0]));
  const c = midden(P.map((p) => matPunt(b0.gevouwen, lokaal(p))));
  const in3 = (z: Blok3D, p: Vec3) => [0, 1, 2].every((i) => p[i]! > z.min[i]! - 0.05 && p[i]! < z.max[i]! + 0.05);
  const onder = plus(c, maal(n, 1));
  const eigen = karton.find((z) => in3(z, onder));
  const model = eigen && dicht.find((z) => z.id === eigen.id);
  const T = model && standTussen(eigen, model);
  if (!eigen || !T) return 0;
  /** De rand (midden m, richting e) ligt langs de as van een scharnier. */
  const bijAs = (m: Vec3, e: Vec3) => {
    const [q, r] = [matPunt(T, m), matRichting(T, e)];
    return scharnieren.some((x) => { const a = eenheid(x.as); const v = min(q, x.punt); return Math.abs(dot(r, a)) > 0.99 && Math.hypot(...min(v, maal(a, dot(v, a)))) < 5; });
  };
  let fout = 0;
  for (const [i, om] of heeft.entries()) {
    if (om === undefined) continue;
    const [a, b] = [P[i]!, P[(i + 1) % P.length]!].map((p) => matPunt(b0.gevouwen, lokaal(p))) as [Vec3, Vec3];
    const m = maal(plus(a, b), 0.5);
    const e = eenheid(min(b, a));
    const uit0 = min(m, c);
    const uit = eenheid(min(uit0, maal(e, dot(uit0, e))));
    // (naast de rand, tot 3 mm voor de spleet van een scharnier, of tegen de binnenkant van de plaat langs de rand)
    const proef = [1, 2, 3].map((d) => plus(plus(m, maal(uit, d)), maal(n, 1))).concat([plus(plus(m, maal(uit, -1)), maal(n, 5))]);
    const bezet = karton.some((z) => z !== eigen && proef.some((p) => in3(z, p)));
    if (om ? bijAs(m, e) : !bezet && !bijAs(m, e)) fout += 1000;
  }
  return fout;
}

/** De lijmkant van het basispaneel: 1 mm voorbij het paneel moet karton zijn (0 = goed, 10 = een gespiegeld vel). */
function lijmkantNaast(g: Geplaatst[], karton: Blok3D[]): number {
  const b0 = g[0]!;
  const lijm = plus(midden(b0.paneel.punten.map((p) => matPunt(b0.gevouwen, lokaal(p)))), maal(eenheid(matRichting(b0.gevouwen, [0, -1, 0])), 1));
  return karton.some((z) => [0, 1, 2].every((i) => lijm[i]! >= z.min[i]! - 1e-6 && lijm[i]! <= z.max[i]! + 1e-6)) ? 0 : 10;
}

/** V788 (O-096-83 (1)): ronde 1 (de twee lange zijden van een plaat) wordt twee rondes, één per zijde; de rest schuift op. */
function zijdePerRonde(g0: Geplaatst[], r: Map<string, number>): Map<string, number> {
  const wortel = g0.find((y) => !y.ouder)?.paneel.id;
  const eerste = g0.filter((y) => r.get(y.paneel.id) === 1);
  const zijden = eerste.filter((y) => y.ouder === wortel);
  if (zijden.length !== 2) return r;
  // (een hoek die in dezelfde ronde omgaat, hoort bij de lange zijde waar hij aan grenst)
  const kier = (a: Geplaatst, b: Geplaatst) => Math.min(...a.paneel.punten.flatMap((p) => b.paneel.punten.map((q) => Math.hypot(p.x - q.x, p.y - q.y))));
  const tweede = new Set(eerste.filter((y) => kier(y, zijden[1]!) < kier(y, zijden[0]!)).map((y) => y.paneel.id));
  return new Map([...r].map(([id, k]) => [id, k > 1 || tweede.has(id) ? k + 1 : k]));
}

/** V1001: de vouwlijn van dit paneel loopt op het vel van boven naar beneden: een flap aan een uiteinde. */
const vouwStaatOpVel = (y: Geplaatst) => !!y.scharnier && Math.abs(y.scharnier.van.x - y.scharnier.naar.x) < 0.01;

/** De zin van een ronde (TS2: uit de rol van het actiedeel, geen tekst per index). */
function zinVan(soort: VouwSoort, rol: Rol, k: number, max: number, naam: string, u: Uitslagdeel, code: string, wand: { n: number; rol: Rol; aantal: number; gelijk?: boolean }) {
  // O3: het basispaneel ligt op de bodem, op een wand of op een plaat (een strook binnenlinnen: op de plaat)
  if (soort === "binnen" && (rol === "bodem" || rol === "wand" || rol === "plaat" || rol === "strook")) return zin("beeld.binnenBodem", { code }, { rol: rolSleutel(rol === "strook" ? "plaat" : rol) });
  if (soort === "binnen") return zin("beeld.binnenWand", { code }, { rol: rolSleutel(rol) });
  // V55: de spiegel op een strook boven of onder een volle opening heeft één inslag, om de rand bij de opening
  if (soort === "plaat" && u.naam === "spiegel") return zin("beeld.inslagOpening");
  if (soort === "kast" || soort === "plaat") return zin(k === max ? "beeld.omslagKort" : "beeld.omslagLang");
  if (soort === "strook" || soort === "veelhoekKraag") {
    if (rol === "omslag") return zin(k === max ? "beeld.omslagBoven" : "beeld.omslagOnder");
    // VH8, TS1 (plan 0.8.1, P3): een veelhoek heeft geen lange en korte wanden: de zin noemt alleen het nummer
    if (wand.aantal > 4) return zin("beeld.strookWandN", { n: wand.n });
    if (wand.gelijk) return zin("beeld.strookWandGelijk", { n: wand.n });
    return zin("beeld.strookWand", { n: wand.n }, { rol: rolSleutel(wand.rol) });
  }
  // H11.2 (plan 0.8.1, P3): het vel van een schot of kraagdeel gaat over de bovenrand naar de andere zijde
  if (rol === "rand") return zin("beeld.vouwOverRand");
  // H11.2, SC6 c: de flappen komen later op de wanden van de bak
  if (soort === "schot" && rol === "flap" && u.naam === "schot") return zin("beeld.schotFlappen", { f: g(SCHOT_FLAP) });
  if (rol === "omslag") return zin("beeld.vouwBinnen", {}, { rol: rolSleutel(rol) });
  if (rol === "flap") return zin("beeld.vouwOm", {}, { rol: rolSleutel(rol) });
  return zin("beeld.vouwOp", {}, { rol: rolSleutel(rol), actie: naam });
}

/** Strook: het nummer van de wand (1 = de eerste wand, het basispaneel) en lang of kort. */
function wandNr(hier: Geplaatst[], g0: Geplaatst[], rol: Map<string, Rol>, los: ReadonlySet<string> = new Set(), vanafBegin = false, t = 2): { n: number; rol: Rol; aantal: number; gelijk: boolean } {
  const midX = (p: Paneel) => p.punten.reduce((s, q) => s + q.x, 0) / p.punten.length;
  // (de losse hoekjes van een opening zijn geen wand: zij vallen eraf, G-5)
  const wanden = g0.filter((y) => rol.get(y.paneel.id) === "wand" && !los.has(y.paneel.id)).sort((a, b) => midX(a.paneel) - midX(b.paneel));
  // Stap G, herstel na de controle (P7; bak met een lade van 0.9.5): begint de strook rechts, dan telt hij van rechts naar
  // links: het begin is wand 1, de volgende wand om de hoek wand 2, dan 3 en 4
  if (vanafBegin && wanden.length > 1 && wanden.at(-1) === g0[0]) wanden.reverse();
  const w = hier.find((y) => rol.get(y.paneel.id) === "wand") ?? hier[0]!;
  const i = wanden.indexOf(w);
  // TS1 (0.9.7, stap C2; V798): twee wanden tegenover elkaar zijn even lang: de rol komt uit het paar. Het laatste paneel van de strook is
  // 2 mm breder dan de wand ertegenover, en dan heette de ene wand kort en de andere lang. Schelen de paren (of, bij minder dan
  // vier wanden, alle wanden) niet meer dan 3 mm, dan zegt lang of kort niets: `gelijk`. (Om drie wanden van een vierkante
  // bak is de middelste t breder: bij 4 mm karton is de marge dus t + 0,5)
  const breed = wanden.map((y) => breedteVan(y.paneel));
  const paar = breed.length === 4 ? breed.map((b, j) => Math.max(b, breed[(j + 2) % 4]!)) : breed;
  const marge = Math.max(3, t + 0.5);
  const max = Math.max(...paar);
  const eigen = i >= 0 ? paar[i]! : breedteVan(w.paneel);
  return { n: i + 1, rol: eigen > max - marge ? "langeWand" : "korteWand", aantal: wanden.length, gelijk: wanden.length > 1 && max - Math.min(...paar) <= marge };
}

/**
 * H2, B7: de overlap van een strook: een smal, hoog stuk aan een eind van de strook. Een smal, hoog stuk midden in de
 * strook (de zij-omslag van een opening, BK1) is geen overlap.
 */
function isOverlap(p: Paneel, u: Uitslagdeel): boolean {
  if (!wandHoog(p, u) || breedteVan(p) >= 20) return false;
  const xs = p.punten.map((q) => q.x);
  return Math.min(...xs) < 0.5 || Math.max(...xs) > u.breedte - 0.5;
}

/**
 * Stap G, tweede lezing (0.9.5, blinde lezer G-17; LN1, BK1): hoeveel van het gevouwen papier niet op karton ligt (mm²,
 * op een raster van 8 × 8 punten per paneel; dichter dan 1,5 mm telt als op het karton).
 */
function naastKarton(g0: Geplaatst[], karton: Blok3D[]): number {
  const N = 8;
  let som = 0;
  for (const y of g0) {
    const xs = y.paneel.punten.map((p) => p.x);
    const ys = y.paneel.punten.map((p) => p.y);
    const [x0, y0, b, h] = [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)];
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const [u, v] = [x0 + ((i + 0.5) / N) * b, y0 + ((j + 0.5) / N) * h];
      if (!binnenVeelhoek(y.paneel.punten, u, v)) continue;
      const q = matPunt(y.gevouwen, lokaal({ x: u, y: v }));
      if (!karton.some((z) => [0, 1, 2].every((k) => q[k]! > z.min[k]! - 1.5 && q[k]! < z.max[k]! + 1.5))) som += (b * h) / (N * N);
    }
  }
  return som;
}

/**
 * H27.31, LO1, V597 (0.9.6, stap E): een stuk van de strook die op de hoek van het scharnier geknipt is, past op meer dan één
 * wand (de zijwanden zijn gelijk). De stand telt waarbij elk wandpaneel op zijn eigen wand ligt; elke andere is 1e5 slechter.
 */
function opVerkeerdeWand(g0: Geplaatst[], karton: Blok3D[], wanden: Uitslagdeel["scharnierWanden"]): number {
  if (!wanden?.length || !g0.length || !karton.length) return 0;
  const maat = (y: Geplaatst, as: "x" | "y") => Math.max(...y.paneel.punten.map((p) => p[as])) - Math.min(...y.paneel.punten.map((p) => p[as]));
  const hoog = Math.max(...g0.map((y) => maat(y, "y")));
  const midX = (y: Geplaatst) => y.paneel.punten.reduce((som, p) => som + p.x, 0) / y.paneel.punten.length;
  const panelen = g0.filter((y) => maat(y, "y") > 0.7 * hoog).sort((a, b) => maat(b, "x") - maat(a, "x")).slice(0, wanden.length).sort((a, b) => midX(a) - midX(b));
  const h = omhulling(karton);
  const plaats = { achter: [2, h.min[2]], voor: [2, h.max[2]], links: [0, h.min[0]], rechts: [0, h.max[0]] } as const;
  const langs: Record<string, Vec3> = { achter: [1, 0, 0], rechts: [0, 0, 1], voor: [-1, 0, 0], links: [0, 0, -1] };
  return panelen.reduce((som, y, i) => {
    const [as, waarde] = plaats[wanden[i]!];
    const m = midden(y.paneel.punten.map((p) => matPunt(y.gevouwen, lokaal(p))));
    // (V49: het vel is van binnen gezien: links op het vel is links voor wie in de bak kijkt; zo ligt de omslag om de kop van
    // een wand bij de opening en stopt de andere rand op het linnen)
    const dx = dot(matRichting(y.gevouwen, [1, 0, 0]), langs[wanden[i]!]!);
    return som + (Math.abs(m[as] - waarde) > 3 ? 1e5 : 0) + (dx < 0.5 ? 1e5 : 0);
  }, 0);
}

/**
 * LO1, V623 (0.9.6; BK4, BR1): de strook om een lade met een halve maan: de boog van het vel hoort bij het front (LH), niet bij de
 * achterwand ertegenover (1e5), en elk wandpaneel ligt op het vlak van zijn wand, met de onderrib op de onderrand (elke 0,01 mm
 * ernaast telt als 1: gerekend vanaf een zijwand, 2t korter dan het vel, lag de strook 1 verschoven; een lage strook 1,5 te laag).
 */
function boogNaastFront(g0: Geplaatst[], karton: Blok3D[], u: Uitslagdeel, alle: Blok3D[]): number {
  const front = karton.find((z) => z.code.startsWith("LH")) ?? alle.find((z) => z.code.startsWith("LH"));
  const boog = (u.gatRanden ?? []).filter((l) => Math.abs(l.van.x - l.naar.x) > 1e-6 && Math.abs(l.van.y - l.naar.y) > 1e-6).flatMap((l) => [l.van, l.naar]);
  if (!front || !boog.length || !g0.length) return 0;
  const [x, y] = [(Math.min(...boog.map((q) => q.x)) + Math.max(...boog.map((q) => q.x))) / 2, Math.max(...boog.map((q) => q.y)) + 1];
  const wand = g0.find((z) => binnenVeelhoek(z.paneel.punten, x, y));
  if (!wand) return 1e5;
  const h = omhulling(karton);
  // (de wandpanelen: dezelfde baan als het paneel met de boog; bij een lage lade zijn de omslagen bijna even hoog)
  const baan = (z: Geplaatst) => [Math.min(...z.paneel.punten.map((p) => p.y)), Math.max(...z.paneel.punten.map((p) => p.y))] as const;
  const [y0, y1] = baan(wand);
  const naast = g0
    .filter((z) => Math.abs(baan(z)[0] - y0) < 0.5 && Math.abs(baan(z)[1] - y1) < 0.5 && breedteVan(z.paneel) > 20)
    .reduce((som, z) => {
      const q = z.paneel.punten.map((p) => matPunt(z.gevouwen, lokaal(p)));
      const m = midden(q);
      const zij = Math.min(...[0, 2].flatMap((i) => [Math.abs(m[i]! - h.min[i]!), Math.abs(m[i]! - h.max[i]!)]));
      return som + 100 * (zij + Math.abs(Math.min(...q.map((r) => r[1])) - h.min[1]));
    }, 0);
  const q = matPunt(wand.gevouwen, lokaal({ x, y }));
  return naast + ([0, 1, 2].every((i) => q[i]! > front.min[i]! - 1.5 && q[i]! < front.max[i]! + 1.5) ? 0 : 1e5);
}

/**
 * BV3, O-096-50 (0.9.7, stap C1; V679): het binnenvel van een lage lade met een lusje heeft één langere arm (voor, + y in de
 * uitslag). Het kruis past ook een halve slag gedraaid (en bij een vierkante bodem een kwart): de lange arm hoort op de
 * voorwand, waar de einden van het lusje liggen.
 */
function naastLusje(g0: Geplaatst[], karton: Blok3D[], voorwanden: readonly string[]): number {
  const wand = karton.find((b) => voorwanden.includes(b.id));
  if (!g0.length || !wand) return 0;
  const maat = wand.max.map((m, i) => m - wand.min[i]!);
  const dikte = maat.indexOf(Math.min(...maat));
  // (de bodem van het kruis is het eerste paneel: van zijn midden naar de voorwand)
  const bodem = g0[0]!;
  const n = bodem.paneel.punten.length;
  const mid = matPunt(bodem.gevouwen, lokaal({ x: bodem.paneel.punten.reduce((s, q) => s + q.x, 0) / n, y: bodem.paneel.punten.reduce((s, q) => s + q.y, 0) / n }));
  const naar = Math.sign((wand.min[dikte]! + wand.max[dikte]!) / 2 - mid[dikte]!);
  // (+ y van de uitslag, de kant van de arm "voor")
  const y = min(matPunt(bodem.gevouwen, lokaal({ x: 0, y: 1 })), matPunt(bodem.gevouwen, lokaal({ x: 0, y: 0 })));
  return y[dikte]! * naar > 0.5 ? 0 : 1e5;
}

/**
 * H27.31, LO1, V625 (0.9.6): het binnenvel van het middendeel heeft links en rechts een langere arm, over het linnen van het
 * scharnier. Bij een vierkante achterwand past het kruis ook een kwart gedraaid; dan lagen de lange armen op de bodem en het
 * dak. De x-richting van de uitslag (van arm links naar arm rechts) staat haaks op de wanden `platen`.
 */
function naastScharnier(g0: Geplaatst[], karton: Blok3D[], platen: readonly string[]): number {
  const wand = karton.find((b) => platen.includes(b.id));
  if (!g0.length || !wand) return 0;
  const maat = wand.max.map((m, i) => m - wand.min[i]!);
  const dikte = maat.indexOf(Math.min(...maat));
  return Math.abs(matRichting(g0[0]!.gevouwen, [1, 0, 0])[dikte]!) > 0.5 ? 0 : 1e5;
}

/**
 * Stap G, slot (0.9.5, controle A; LK1, V499): een strook om drie wanden is op 2 mm na gelijk boven en onder (omslag o + t
 * boven, o onder): `naastKarton` ziet het verschil niet, en de strook lag soms ondersteboven ("Vouw de bovenrand" vouwde
 * dan de onderrand). De bovenrand van de uitslag (y = 0) hoort boven: een stand met de bovenrand onder telt alleen als er
 * geen andere is.
 */
function ondersteboven(g0: Geplaatst[]): number {
  return g0.length && matRichting(g0[0]!.gevouwen, [0, 0, 1])[1] > 0.5 ? 1e6 : 0;
}

/**
 * Stap H (0.9.5, paginacontrole P1; H2): de onderrib van de band ligt op de onderkant van het karton. Een paneel met een
 * duimuitsparing past ook 0,3 tot 1,3 hoger of lager (`naastKarton` telt pas vanaf 1,5); de onderrand vouwde dan langs de
 * binnenkant van de wand omhoog in plaats van onder de bodem. Elke 0,01 mm telt als 1.
 */
function naastOnderrand(g0: Geplaatst[], karton: Blok3D[], u: Uitslagdeel): number {
  const baan = baanVan(u);
  if (!baan || !g0.length || !karton.length) return 0;
  const y = matPunt(g0[0]!.gevouwen, lokaal({ x: g0[0]!.paneel.punten[0]!.x, y: baan[1] }))[1];
  return Math.abs(y - Math.min(...karton.map((z) => z.min[1]))) * 100;
}

/**
 * Stap G, slot (0.9.5, blinde lezer G-25; MH1, H25.2): een wand van de strook ligt tussen vouwlijnen, en een vouwlijn
 * kreeg geen contour: het deel dat beweegt had een halve oranje lijn of geen, en de lezer nam de verkeerde wand. De hele
 * omtrek van wat in dit beeld vouwt, is nu contour, behalve de vouwlijn zelf (het scharnier, streep-punt) en de vouwen
 * tussen twee panelen die samen bewegen.
 */
function contourStrook(b: Beeld, g0: Geplaatst[], u: Uitslagdeel): void {
  const actie = new Map(b.papier.filter((p) => p.actie).map((p) => [p, g0.find((y) => p.id.endsWith(`:${y.paneel.id}`))] as const));
  const ids = new Set([...actie.values()].map((y) => y?.paneel.id));
  const op = (q: Paneel["punten"][number], van: Paneel["punten"][number], naar: Paneel["punten"][number]) => {
    const [dx, dy] = [naar.x - van.x, naar.y - van.y];
    const l = Math.hypot(dx, dy);
    if (l < 1e-6) return false;
    const k = ((q.x - van.x) * dx + (q.y - van.y) * dy) / (l * l);
    return k > -1e-3 && k < 1 + 1e-3 && Math.abs((q.x - van.x) * dy - (q.y - van.y) * dx) / l < 1e-2;
  };
  for (const [p, y] of actie) {
    const pts = y?.paneel.punten;
    if (!y || !pts || pts.length !== p.punten.length) continue;
    const samen = g0.filter((z) => z !== y && ids.has(z.paneel.id));
    p.vouw = vouwRanden(pts, u).map((vouw, i) => {
      const [a, e] = [pts[i]!, pts[(i + 1) % pts.length]!];
      const m = { x: (a.x + e.x) / 2, y: (a.y + e.y) / 2 };
      if (!vouw) return false;
      if (y.scharnier && op(m, y.scharnier.van, y.scharnier.naar)) return true;
      return samen.some((z) => z.paneel.punten.some((q, j) => op(m, q, z.paneel.punten[(j + 1) % z.paneel.punten.length]!)));
    });
  }
}


/**
 * V276, O-096-35 (0.9.7, stap C1; V662, V670): de bak van een modulaire doos waarvan één wand helemaal ontbreekt (`weg`: de
 * opening loopt van de onderrand tot de bovenrand). Zijn buitenvel is de strook om de drie andere wanden (27.29).
 */
export function wandWegVan(c: ReceptContext, v: Bekledingsvlak): boolean {
  // (precies één wand, zoals `strookRondom`: ontbreken er twee, dan blijft het vel de strook om vier wanden)
  return c.stap.onderdeel === "bak" && !!c.r.modulair && v.openingen?.filter((o) => o.weg).length === 1;
}

/**
 * V276, O-096-35 (0.9.7, stap C1; V670; BC2b): die bak in een doos met één romp, zonder een lade met een keuze van 0.9.5: zij
 * had tot 0.9.7 de strook om vier wanden. Elk beeld van haar strook kiest de camera waarin het vel te zien is (V312,
 * `kiesZicht`). De lades van 0.9.5 en de rompen van 0.9.6 houden hun beelden.
 */
export function strookDrieOud(c: ReceptContext, v: Bekledingsvlak): boolean {
  return wandWegVan(c, v) && !(c.r.lades ?? []).some((l) => l.vrijVanDeksel || l.naBak || (c.o.modulair?.losVan !== undefined && l.richting[1] === 0));
}

/**
 * Slot van stap G (0.9.5, controle E, G-35; H2, LK1): ontbreekt de wand van de opening, dan is het bodemvel aan die kant t
 * korter. Het past dan niet meer om het midden van A, en bij een vierkante bodem lag het een kwart gedraaid. Het ligt recht
 * en even ver (1) binnen de rand, rondom: de rand van de bak, en aan de kant van de opening de rand van A (bij links en
 * rechts steken de koppen van de wanden B daar t voorbij A). Sinds V675 (0.9.7) gaat het vel aan de kant van de opening om
 * de rand van A: daar ligt de vouwlijn op de rand (`omRand`).
 */
function bodemvelOpRand(g0: Geplaatst[], karton: Blok3D[], weg: readonly string[], omRand = false): Geplaatst[] {
  const y = g0[0]!;
  const bodemA = karton.find((z) => z.id === "A");
  if (!bodemA) return g0;
  const om = omhulling(karton.filter((z) => z.groep === "bak"));
  const h: { min: Vec3; max: Vec3 } = { min: [...om.min], max: [...om.max] };
  if (weg.includes("links")) h.min[0] = bodemA.min[0];
  if (weg.includes("rechts")) h.max[0] = bodemA.max[0];
  if (weg.includes("achter")) h.min[2] = bodemA.min[2];
  if (weg.includes("voor")) h.max[2] = bodemA.max[2];
  // O-096-52 (0.9.7, stap C1; V675): gaat het vel om de rand van A in de opening, dan loopt het basispaneel daar tot de rand
  // van A (de vouwlijn ligt op de rand); aan de andere kanten blijft het 1 binnen de rand
  if (omRand) {
    if (weg.includes("links")) h.min[0] -= 1;
    if (weg.includes("rechts")) h.max[0] += 1;
    if (weg.includes("achter")) h.min[2] -= 1;
    if (weg.includes("voor")) h.max[2] += 1;
  }
  const doos = (m: Mat) => {
    const q = y.paneel.punten.map((p) => matPunt(m, lokaal(p)));
    return { min: [0, 1, 2].map((i) => Math.min(...q.map((r) => r[i]!))) as Vec3, max: [0, 1, 2].map((i) => Math.max(...q.map((r) => r[i]!))) as Vec3 };
  };
  const d0 = doos(y.gevouwen);
  if (d0.max[1] - d0.min[1] > 0.5) return g0;
  // (hoe ver de lucht rondom niet gelijk is, in x en in z)
  const scheef = (d: { min: Vec3; max: Vec3 }) => Math.abs(h.max[0] - h.min[0] - (d.max[0] - d.min[0]) - (h.max[2] - h.min[2] - (d.max[2] - d.min[2])));
  const kwart = matMaal(draaiMat(maal(plus(d0.min, d0.max), 0.5), [0, 1, 0], Math.PI / 2), y.gevouwen);
  // (V675: het vel met de omslag om de rand ligt al in zijn stand, de omslag aan de kant van de opening; het schuift alleen)
  const m = g0.length === 1 && scheef(doos(kwart)) < scheef(d0) - 0.5 ? kwart : y.gevouwen;
  const d = doos(m);
  const af = [0, 2].map((i) => (h.min[i]! + h.max[i]! - d.min[i]! - d.max[i]!) / 2);
  const schuif: Mat = [1, 0, 0, af[0]!, 0, 1, 0, 0, 0, 0, 1, af[1]!];
  if (g0.length > 1) return g0.map((x) => ({ ...x, plat: matMaal(schuif, x.plat), gevouwen: matMaal(schuif, x.gevouwen) }));
  return [{ ...y, gevouwen: matMaal(schuif, m) }];
}

/**
 * Stap G, tweede lezing (0.9.5, blinde lezer G-17; LN1, BK1): de omslagen van de band om een losse bak met een lade. De
 * vouwreeks weegt "plat om" (180°) en "haaks" (90°) hier even zwaar. De onderste omslag gaat haaks onder de bodem (niet door de
 * bodem heen langs de binnenkant van de wand); de zijomslag van de opening gaat haaks om de kopse kant van de wand
 * ernaast naar binnen (niet door die wand naar buiten). Slot (controle C; H2, B7): de overlap van 5 gaat haaks om de hoek
 * op de volgende wand; ligt daar de opening, dan vouwde zij plat om de kop van de wand naar binnen.
 */
function bandOmslagen(g0: Geplaatst[], karton: Blok3D[], u: Uitslagdeel, t: number): Geplaatst[] {
  const h = omhulling(karton);
  const m0: Vec3 = maal(plus(h.min, h.max), 0.5);
  const perId = new Map(g0.map((y) => [y.paneel.id, y]));
  const nieuw = new Map<string, Mat>();
  const uit = new Map<string, Geplaatst>();
  for (const y0 of [...g0].sort((a, b) => a.diepte - b.diepte)) {
    const y = omOpening(y0);
    const o = y.ouder ? perId.get(y.ouder) : undefined;
    const mee = o && nieuw.get(o.paneel.id);
    if (mee) nieuw.set(y.paneel.id, mee);
    uit.set(y.paneel.id, mee ? { ...y, gevouwen: matMaal(mee, y.gevouwen) } : y);
    const overlap = isOverlap(y.paneel, u) && !u.drieWanden && !!o && !o.ouder && graden(y.hoek) > 135;
    if (!o || !y.scharnier || mee || (graden(y.hoek) < 175 && !overlap)) continue;
    const [a, e] = [matPunt(o.gevouwen, lokaal(y.scharnier.van)), matPunt(o.gevouwen, lokaal(y.scharnier.naar))];
    const pts = y.paneel.punten.map((p) => matPunt(y.gevouwen, lokaal(p)));
    const onder = Math.abs(a[1] - h.min[1]) < 0.5 && Math.abs(e[1] - h.min[1]) < 0.5;
    const eruit = pts.some((q) => [0, 2].some((i) => q[i]! < h.min[i]! - 3 || q[i]! > h.max[i]! + 3));
    if (!onder && !eruit && !overlap) continue;
    // (haaks: de kant op waar het midden van de bak ligt)
    const as = eenheid(min(e, a));
    const c0 = midden(y.paneel.punten.map((p) => matPunt(o.gevouwen, lokaal(p))));
    const standen = [1, -1].map((teken) => ({ teken, m: matMaal(draaiMat(a, as, (teken * Math.PI) / 2), o.gevouwen), c: matPunt(draaiMat(a, as, (teken * Math.PI) / 2), c0) }));
    const beste = standen.sort((p, q) => lengte(min(p.c, m0)) - lengte(min(q.c, m0)))[0]!;
    nieuw.set(y.paneel.id, matMaal(beste.m, inverseMat(y.gevouwen)));
    uit.set(y.paneel.id, { ...y, gevouwen: beste.m, hoek: (beste.teken * Math.PI) / 2 });
  }
  return g0.map((y) => uit.get(y.paneel.id)!);

  // Stap H (0.9.5, paginacontrole P2; BK1): vouwreeks legt het vel op de hele plaat (OP6: `heleStukken`), en de omslagen
  // om een gedeeltelijke opening (twee lades naast elkaar) bleven daarom plat in de opening staan. Ligt zo'n omslag niet
  // op karton, dan gaat hij plat om de rand naar binnen, om de dikte van de plaat
  function omOpening(y: Geplaatst): Geplaatst {
    const o = y.ouder ? perId.get(y.ouder) : undefined;
    if (!o || !y.scharnier || graden(y.hoek) > 1 || graden(o.hoek) > 135) return y;
    const c0 = midden(y.paneel.punten.map((p) => matPunt(o.gevouwen, lokaal(p))));
    const buiten = (z: Blok3D) => Math.hypot(...[0, 1, 2].map((i) => Math.max(z.min[i]! - c0[i]!, 0, c0[i]! - z.max[i]!)));
    if (karton.some((z) => buiten(z) < 0.5)) return y;
    const [a, e] = [matPunt(o.gevouwen, lokaal(y.scharnier.van)), matPunt(o.gevouwen, lokaal(y.scharnier.naar))];
    // (de normaal van de wand naar de binnenkant van de bak; het karton is daar t dik)
    const n0 = eenheid(matRichting(o.gevouwen, [0, 1, 0]));
    const n = maal(n0, dot(n0, min(m0, a)) < 0 ? -1 : 1);
    const M = matMaal(draaiMat(plus(a, maal(n, t / 2)), eenheid(min(e, a)), Math.PI), o.gevouwen);
    return { ...y, gevouwen: M, hoek: Math.PI };
  }
}

/**
 * Stap G, tweede lezing (0.9.5, blinde lezer G-20; LK1, B10): het vel van een ladeplank past in twee standen even goed: met
 * de vouw aan de zichtbare rand (de kant van de lades) of aan de rand ertegenover. De vouw hoort aan de zichtbare rand:
 * ligt zij aan de andere kant, dan draait het hele vel een halve slag om de verticale as door het midden van de plank.
 */
function omZichtbareRand(g0: Geplaatst[], karton: Blok3D[], zijden: Map<string, Set<number>>): Geplaatst[] {
  const plank = karton[0];
  const rug = g0.find((y) => y.ouder === g0[0]!.paneel.id && y.scharnier);
  if (karton.length !== 1 || !plank || !rug) return g0;
  const kant = vlakkenVan(plank).filter((f) => zijden.get(plank.id)?.has(f.index) && Math.abs(f.normaal[1]) < 0.5);
  if (kant.length !== 1) return g0;
  const m0 = middenVan([plank]);
  const naar = min(midden(rug.paneel.punten.map((p) => matPunt(rug.gevouwen, lokaal(p)))), m0);
  const n = kant[0]!.normaal;
  if (naar[0] * n[0] + naar[2] * n[2] > 0) return g0;
  const M = draaiMat(m0, [0, 1, 0], Math.PI);
  return g0.map((y) => ({ ...y, plat: matMaal(M, y.plat), gevouwen: matMaal(M, y.gevouwen) }));
}

/**
 * Stap G, tweede lezing (0.9.5, blinde lezer G-6; LK1): het vel om een ladeplank. Het vel lag boven op de plank en ging
 * onder de plank door: elk beeld is van boven gezien (KH1), dus dat las als "vouw het vel dubbel", zonder plank. Nu ligt het
 * vel met de lijmkant boven, komt de plank op de achterste helft, en gaat de voorste helft om de voorrand over de plank.
 * De plank is aan beide kanten geheel bekleed: het werkstuk is hetzelfde, een halve slag om de as van voor naar achter.
 */
function plankOpVel(beelden: Beeld[], g0: Geplaatst[], karton: Blok3D[], vel: BeeldPapier[], code: string): void {
  const leg = beelden.find((b) => b.zin.sleutel === "beeld.velOpPlaat" || b.zin.sleutel === "beeld.velOnderPlaat");
  const om = beelden.find((b) => b.zin.sleutel === "beeld.vouwOmVoorrand");
  const kind = g0.find((y) => y.ouder === g0[0]!.paneel.id && y.scharnier);
  if (!leg || !om || !kind || karton.length !== 1) return;
  const plank = karton[0]!;
  const [a, e] = [matPunt(g0[0]!.gevouwen, lokaal(kind.scharnier!.van)), matPunt(g0[0]!.gevouwen, lokaal(kind.scharnier!.naar))];
  const langs = eenheid(min(e, a));
  // (de as staat plat, haaks op de voorrand)
  const M = draaiMat(middenVan([plank]), [-langs[2], 0, langs[0]], Math.PI);
  const richting = (n: Vec3): Vec3 => eenheid(matRichting(M, n));
  const draai = (q: BeeldPapier): BeeldPapier => ({ ...q, punten: q.punten.map((p) => matPunt(M, p)), ...(q.lijmkant ? { lijmkant: richting(q.lijmkant) } : {}) });
  const TIL = 25;
  const boven = verplaats([plank], [0, TIL, 0]);
  leg.zin = zin("beeld.plankOpVel", { plaat: plank.code, code }, { plek: "plek.vouwlijn" });
  leg.noemt = [plank.code, code];
  leg.delen = delenVan(boven, () => "actie");
  // (slot van stap G, blinde lezer G-28: het vrije deel van het vel draagt zijn code, niet "omslag")
  leg.papier = vel.map(draai).map((q) => (q.rol === "omslag" ? { ...q, code } : q));
  delete leg.actieNaam;
  leg.beweging = { actie: [plank.id], richting: [0, -1, 0], afstand: TIL, begin: middenVan(boven), eind: middenVan([plank]) };
  const vp = voorPunt(boven, [0, -1, 0]);
  leg.pijlen = [{ soort: "recht", van: vp, naar: plus(vp, [0, -1, 0]), vast: "begin" }];
  leg.richtlijnen = richtlijnenNaar(boven, [plank]);
  om.zin = zin("beeld.vouwOmVoorrand", { plaat: plank.code });
  om.papier = om.papier.map(draai);
  om.pijlen = om.pijlen.map((q) => ({ ...q, van: matPunt(M, q.van), naar: matPunt(M, q.naar), ...(q.via ? { via: matPunt(M, q.via) } : {}) }));
  if (om.vouwen) om.vouwen = vouwenMet(om.vouwen, M)!;
  // (de plank ligt tussen de twee helften: haar code staat ernaast, met de lijn op haar rand)
  om.codeNaast = [plank.code];
}

/** De strook begint aan zijn eerste volle wand (de wand rechts van de overlap). */
function eersteWand(p: Paneel[], u: Uitslagdeel): Paneel | undefined {
  const hoog = p.filter((x) => wandHoog(x, u) && breedteVan(x) >= 20);
  // BR7c, BB10 (STOP 2): heeft de strook een overlap (een smal stuk aan een eind), dan begint hij bij de wand naast
  // de overlap: de overlap gaat eerst om de hoek en de laatste wand dekt hem af (naadloos)
  const overlap = p.find((x) => isOverlap(x, u));
  const mx = (x: Paneel) => x.punten.reduce((s0, q) => s0 + q.x, 0) / x.punten.length;
  if (overlap) return [...hoog].sort((a, b) => Math.abs(mx(a) - mx(overlap)) - Math.abs(mx(b) - mx(overlap)))[0];
  return [...hoog].sort((a, b) => Math.min(...a.punten.map((q) => q.x)) - Math.min(...b.punten.map((q) => q.x)))[0];
}

/**
 * VT1 (bouwplan 0.9, ronde 0.9.0): de vouw van paneel `y` in dit beeld: de vouwlijn is zijn scharnier op de ouder, in de
 * stand `m` van het beeld; `van` en `naar` zijn het midden van het paneel vóór en ná de vouw.
 */
/**
 * VT2: de stand van een paneel vóór zijn eigen vouw, met alles wat tot en met ronde k vouwt al gevouwen (ook zijn
 * ouder, als die in hetzelfde beeld vouwt): zo is de hoek de vouw om de eigen vouwlijn.
 */
function eigenPlat(y: Geplaatst, g0: Geplaatst[], r: Map<string, number>, k: number): Mat {
  return platBij(y, g0, new Map(r).set(y.paneel.id, Number.POSITIVE_INFINITY), k);
}

function voegVouw(b: Beeld, y: Geplaatst, g0: Geplaatst[], m: (x: Geplaatst) => Mat, voorM: Mat, naM: Mat, via: Vec3, anders?: { m: (x: Geplaatst) => Mat; voorM: Mat }): void {
  const o = g0.find((z) => z.paneel.id === y.ouder);
  if (!y.scharnier || !o) return;
  let [l0, l1] = [matPunt(m(o), lokaal(y.scharnier.van)), matPunt(m(o), lokaal(y.scharnier.naar))];
  if (anders) {
    // het scharnier aan het paneel zelf, zoals het in het beeld staat (de dikte van het bord en een hoekvouw mogen ertussen liggen: een hoekvouw verschuift ten hoogste twee keer de omslag, 45 mm)
    const [e0, e1] = [matPunt(naM, lokaal(y.scharnier.van)), matPunt(naM, lokaal(y.scharnier.naar))];
    if (Math.max(lengte(min(l0, e0)), lengte(min(l1, e1))) > 45) {
      [l0, l1] = [matPunt(anders.m(o), lokaal(y.scharnier.van)), matPunt(anders.m(o), lokaal(y.scharnier.naar))];
      voorM = anders.voorM;
    }
  }
  // de hoek is de draaiing van het vlak van het paneel (niet van zijn midden: om een rand van karton verschuift het
  // paneel ook de dikte van het bord, en dan is "plat om" geen 180° tussen de twee middens)
  const lm = maal(plus(l0, l1), 0.5);
  const uitLijn = min(midden(y.paneel.punten.map(lokaal)), maal(plus(lokaal(y.scharnier.van), lokaal(y.scharnier.naar)), 0.5));
  const na = midden(y.paneel.punten.map((p) => matPunt(naM, lokaal(p))));
  // plat om (180°): de kant van de boog is de kant waar het paneel komt te liggen (het ligt de dikte van het bord naast
  // de vouwlijn: op de plaat, niet eronder); alleen zonder dikte kiest `via`
  const as = eenheid(min(l1, l0));
  const u0 = matRichting(voorM, uitLijn);
  const e0 = eenheid(min(u0, maal(as, dot(u0, as))));
  const w = min(na, lm);
  const zij = min(min(w, maal(as, dot(w, as))), maal(e0, dot(w, e0)));
  const v = vouwVan(l0, l1, plus(lm, u0), plus(lm, matRichting(naM, uitLijn)), lengte(zij) > 0.05 ? plus(lm, zij) : via);
  // VT2, BC41 (0.9.7, stap C2; V819): een hoekvouw die met de omslag ernaast meegaat, draait in dit beeld niet om zijn eigen lijn. Zijn
  // boog wees dan van het paneel af (de Kubus met diagonale klep bij 4 mm, 7d: boog "2"); het paneel gaat mee, zonder eigen boog
  if (v && dot(eindRichting(v), min(na, lm)) > 0) (b.vouwen ??= []).push({ ...v, paneel: na });
}

/** Een punt op de boog van een vouw: weg van de vouwlijn, tussen begin en eind. */
function boogPunt(y: Geplaatst, g0: Geplaatst[], van: Vec3, naar: Vec3): Vec3 {
  const o = g0.find((z) => z.paneel.id === y.ouder);
  if (!y.scharnier || !o) return maal(plus(van, naar), 0.5);
  const f = maal(plus(matPunt(o.gevouwen, lokaal(y.scharnier.van)), matPunt(o.gevouwen, lokaal(y.scharnier.naar))), 0.5);
  const a = min(van, f);
  const b = min(naar, f);
  const r = (lengte(a) + lengte(b)) / 2;
  return plus(f, maal(eenheid(plus(a, b)), r));
}

function opp(p: { x: number; y: number }[]): number {
  let a = 0;
  p.forEach((q, i) => {
    const r = p[(i + 1) % p.length]!;
    a += q.x * r.y - r.x * q.y;
  });
  return a / 2;
}

/** BB6: een veelhoek (uitslag) geknipt op x ≤ tot (Sutherland–Hodgman). */
function knipX(p: { x: number; y: number }[], tot: number): { x: number; y: number }[] {
  const uit: { x: number; y: number }[] = [];
  p.forEach((a, i) => {
    const b = p[(i + 1) % p.length]!;
    const ina = a.x <= tot + 1e-9;
    const inb = b.x <= tot + 1e-9;
    if (ina) uit.push(a);
    if (ina !== inb) {
      const t = (tot - a.x) / (b.x - a.x);
      uit.push({ x: tot, y: a.y + (b.y - a.y) * t });
    }
  });
  return uit;
}

/** BB6: de breuklijn van een geknipt paneel (de rand op x = tot), in de wereld. */
function breukVan(pts: { x: number; y: number }[], tot: number, m: Mat, schuif?: Vec3): [Vec3, Vec3] | undefined {
  const op = pts.filter((q) => Math.abs(q.x - tot) < 1e-6);
  if (op.length < 2) return undefined;
  const ys = op.map((q) => q.y);
  const w = (y: number) => plus(matPunt(m, lokaal({ x: tot, y })), schuif ?? [0, 0, 0]);
  return [w(Math.min(...ys)), w(Math.max(...ys))];
}

/** Per rand van een paneel: ligt hij op een vouwlijn (en niet op de snijrand van het vel)? */
function vouwRanden(p: { x: number; y: number }[], u: Uitslagdeel): boolean[] {
  const op = (a: { x: number; y: number }, b: { x: number; y: number }, c: { x: number; y: number }) => {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const l2 = dx * dx + dy * dy;
    if (l2 < 1e-9) return false;
    const t = ((c.x - a.x) * dx + (c.y - a.y) * dy) / l2;
    return t > -1e-4 && t < 1 + 1e-4 && Math.abs((c.x - a.x) * dy - (c.y - a.y) * dx) / Math.sqrt(l2) < 1e-3;
  };
  const contour = u.contour;
  return p.map((a, i) => {
    const b = p[(i + 1) % p.length]!;
    const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    return !contour.some((c, j) => op(c, contour[(j + 1) % contour.length]!, m));
  });
}

function rechthoek(p: { x: number; y: number }[]): { x: number; y: number }[] {
  const xs = p.map((q) => q.x);
  const ys = p.map((q) => q.y);
  return [
    { x: Math.min(...xs), y: Math.min(...ys) },
    { x: Math.max(...xs), y: Math.min(...ys) },
    { x: Math.max(...xs), y: Math.max(...ys) },
    { x: Math.min(...xs), y: Math.max(...ys) },
  ];
}

/** Het skelet naast het vel (rechts, 20 mm vrij), zodat het vel vrij ligt. */
function naastVel(skelet: Blok3D[], vel: BeeldPapier[]): Vec3 {
  const h = omhulling(skelet);
  const xs = vel.flatMap((p) => p.punten.map((q) => q[0]));
  return [Math.max(...xs) + 20 - h.min[0], -h.min[1], 0];
}

/** Een staand vel (strook) plat op de tafel vóór het skelet, lijmkant boven. */
function opTafelNaast(g0: Geplaatst[], skelet: Blok3D[], tot?: number, vanRechts = false): (p: { x: number; y: number }) => Vec3 {
  const h = omhulling(skelet);
  const pts = g0.flatMap((y) => y.paneel.punten);
  const x0 = vanRechts ? Math.max(tot ?? -Infinity, Math.min(...pts.map((p) => p.x))) : Math.min(...pts.map((p) => p.x));
  const x1 = vanRechts ? Math.max(...pts.map((p) => p.x)) : Math.min(tot ?? Infinity, Math.max(...pts.map((p) => p.x)));
  const y0 = Math.min(...pts.map((p) => p.y));
  const midX = (h.min[0] + h.max[0]) / 2;
  return (p) => [midX + p.x - (x0 + x1) / 2, h.min[1], h.max[2] + 20 + (p.y - y0)];
}

// TS3b (plan 0.8.1, P8): de zin noemt een plaat zoals de tekening, nooit met de naam van het segment ("lade1.SK1"):
// één plaat bij haar code (SK), meer platen bij code en volgnummer (SK1 en SK2)
const lijstNamen = (b: Blok3D[]) => {
  const uniek = [...new Map(b.map((x) => [x.id, x])).values()];
  const ids = uniek.length === 1 && !uniek[0]!.toon && uniek[0]!.code && !uniek[0]!.id.startsWith(uniek[0]!.code) ? [uniek[0]!.code] : [...new Set(uniek.map((x) => naamOpTekening(uniek, x.id)))];
  return ids.length <= 1 ? (ids[0] ?? "") : `${ids.slice(0, -1).join(", ")} en ${ids.at(-1)}`;
};

/**
 * V959 (0.9.7, stap H; H-5; H11.2, S2): "Leg … op het linnen, 3 mm uit elkaar". Is één spleet anders (K3–K4 van de O4: 2), dan noemt
 * de zin haar; de lezer legde anders ook die plaat op 3 mm.
 */
function platenZin(platen: Blok3D[], herzienKaart: boolean) {
  const j = spleet(platen);
  const maten = spleetMaten(platen);
  const anders = [...new Map(maten.filter((m) => Math.abs(m.waarde - j) > 0.05).map((m) => [g(m.waarde), m])).values()];
  const hoogste = Math.max(...maten.map((m) => maten.filter((n) => Math.abs(n.waarde - m.waarde) < 0.05).length));
  const gewoon = maten.find((m) => maten.filter((n) => Math.abs(n.waarde - m.waarde) < 0.05).length === hoogste)?.waarde ?? j;
  const los = maten.filter((m) => Math.abs(m.waarde - gewoon) > 0.05);
  if (!herzienKaart || !anders.length || los.length !== 1) return zin("beeld.platenOpVel", { actie: lijstNamen(platen), j: g(j) });
  const bij = (p: Vec3) => [...platen].sort((a, b) => afstandTot(a, p) - afstandTot(b, p))[0]!;
  const [een, twee] = [bij(los[0]!.van), bij(los[0]!.naar)].sort((a, b) => platen.indexOf(a) - platen.indexOf(b)) as [Blok3D, Blok3D];
  return zin("beeld.platenOpVelAnders", { n: new Set(platen.map((z) => z.id)).size, j: g(gewoon), a: naamOpTekening(platen, een.id), b: naamOpTekening(platen, twee.id), k: g(los[0]!.waarde) });
}
const afstandTot = (z: Blok3D, p: Vec3): number => Math.hypot(...[0, 1, 2].map((i) => Math.max(z.min[i]! - p[i]!, 0, p[i]! - z.max[i]!)));

/** De spleet tussen naburige platen (kast plat, mm). */
function spleet(platen: Blok3D[]): number {
  const s = spleetMaten(platen);
  return s.length ? s[0]!.waarde : 0;
}

/** BT8: maatlijnen van de spleten tussen naburige platen (plat op de tafel). */
function spleetMaten(platen: Blok3D[], opVel = false): { van: Vec3; naar: Vec3; waarde: number; naam: string; hoofd?: boolean; opzij?: Vec3 }[] {
  const uit: { van: Vec3; naar: Vec3; waarde: number; naam: string; hoofd?: boolean; opzij?: Vec3 }[] = [];
  const dozen = platen.map((b) => omhulling([b]));
  for (let i = 0; i < platen.length; i++) for (let j = 0; j < platen.length; j++) {
    if (i === j) continue;
    for (const as of [0, 2] as const) {
      const a = dozen[i]!;
      const b = dozen[j]!;
      const gat = b.min[as] - a.max[as];
      if (gat <= 0.05 || gat > 20) continue;
      const ander = as === 0 ? 2 : 0;
      const lo = Math.max(a.min[ander], b.min[ander]);
      const hi = Math.min(a.max[ander], b.max[ander]);
      if (hi - lo < 5) continue;
      // H14, BT8 (V861; O-097-36, KD-L11): met een smalle plaat ertussen (S1 van Chitsu bij een boekdikte van 8) zijn het geen
      // buren: de maat 19 liep over S1 en haar twee spleten heen
      if (dozen.some((d, k) => k !== i && k !== j && d.min[as] >= a.max[as] - 0.05 && d.max[as] <= b.min[as] + 0.05 && Math.min(d.max[ander], hi) - Math.max(d.min[ander], lo) > 5)) continue;
      // BT8a: aan het eind van de spleet, op het bovenvlak; de hulplijnen naar buiten, langs de spleet (in het vlak)
      // HS23: of op het vel (onder de platen), als de platen erboven hangen
      const y = opVel ? a.min[1] : a.max[1];
      const van: Vec3 = [0, y, 0];
      const naar: Vec3 = [0, y, 0];
      van[as] = a.max[as];
      naar[as] = b.min[as];
      van[ander] = naar[ander] = hi;
      const opzij: Vec3 = [0, 0, 0];
      opzij[ander] = 1;
      uit.push({ van, naar, waarde: Math.round(gat * 10) / 10, naam: "j", hoofd: true, opzij });
    }
  }
  return uit;
}

/** BT7: richtlijnen van de onderste hoeken van het zwevende deel naar dezelfde hoeken op zijn plaats. */
function richtlijnenNaar(boven: Blok3D[], doel: Blok3D[]): { van: Vec3; naar: Vec3 }[] {
  const hb = omhulling(boven);
  const hd = omhulling(doel);
  const hoek = (h: { min: Vec3; max: Vec3 }, i: number): Vec3 => [i & 1 ? h.max[0] : h.min[0], h.min[1], i & 2 ? h.max[2] : h.min[2]];
  // G-23 (V935): een driehoek of een veelhoek heeft geen hoek in elke hoek van haar rechthoek: dan van haar eigen hoeken
  if (boven.some((b) => b.prisma)) {
    const d = min(hd.min, hb.min);
    const onder = boven.flatMap((b) => vlakkenVan(b).flatMap((f) => f.punten)).filter((p) => p[1] < hb.min[1] + 0.05);
    return hoekenVanOmtrek(onder).map((p) => ({ van: p, naar: plus(p, d) }));
  }
  return [0, 1, 2, 3].map((i) => ({ van: hoek(hb, i), naar: hoek(hd, i) }));
}

/**
 * W10 (STOP 2): een binnenstrook over de naad tussen twee platen (zonder 3D-strook in het model): op de binnenzijde van
 * elke plaat een band van 10 mm langs de rand naar de andere plaat. a. lijmen en leggen (erboven, pijl) · b. aanwrijven.
 */
function binnenStrook(c: ReceptContext, uit: Beelden, skelet: Blok3D[], platen: [string, string], code: string, mat: Exclude<BeeldPapier["materiaal"], { soort: "karton" }>, smal?: number): Beeld[] {
  const S = 10;
  const [A, B] = platen.map((id) => skelet.find((b) => b.id === id)!) as [Blok3D, Blok3D];
  const C = middenVan(skelet.filter((b) => b.materiaal === "karton"));
  const ext = (b: Blok3D, i: number) => b.max[i]! - b.min[i]!;
  // de as van de naad: de as waarlangs beide platen het langst samen lopen
  const samen = (i: number) => Math.min(A.max[i]!, B.max[i]!) - Math.max(A.min[i]!, B.min[i]!);
  const L = ([0, 1, 2] as const).reduce((k, i) => (samen(i) > samen(k) ? i : k), 0 as 0 | 1 | 2);
  const band = (P: Blok3D, Q: Blok3D): Vec3[] => {
    const t = ([0, 1, 2] as const).filter((i) => i !== L).reduce((k, i) => (ext(P, i) < ext(P, k) ? i : k));
    const u = ([0, 1, 2] as const).find((i) => i !== L && i !== t)!;
    const m = (P.min[t]! + P.max[t]!) / 2;
    const f = C[t]! > m ? P.max[t]! + 0.1 : P.min[t]! - 0.1;
    const qm = (Q.min[u]! + Q.max[u]!) / 2;
    const e = Math.abs(P.max[u]! - qm) < Math.abs(P.min[u]! - qm) ? P.max[u]! : P.min[u]!;
    const e2 = e === P.max[u]! ? e - S : e + S;
    const l0 = Math.max(A.min[L]!, B.min[L]!);
    const l1 = Math.min(A.max[L]!, B.max[L]!);
    const pt = (l: number, w: number): Vec3 => {
      const q: [number, number, number] = [0, 0, 0];
      q[L] = l;
      q[t] = f;
      q[u] = w;
      return q;
    };
    return [pt(l0, e), pt(l1, e), pt(l1, e2), pt(l0, e2)];
  };
  const halven = [band(A, B), band(B, A)];
  const papier = (actie: boolean, lijm = false): BeeldPapier[] => halven.map((punten, i) => ({ id: `${code}:${i}`, punten, materiaal: mat, ...(actie ? { actie: true } : {}), ...(lijm ? { lijm: true } : {}) }));
  const a = uit.voeg({ soort: "lijmen", zin: zin(smal === undefined ? "beeld.strookBinnenEvenwijdig" : "beeld.strookBinnenSmal", { code, maat: String(S), a: naamOpTekening(c.alle, A.id), b: naamOpTekening(c.alle, B.id) }), noemt: [code], delen: delenVan(skelet, (z) => (z === A || z === B ? "gastheer" : "rest")), symbolen: [{ soort: "lijm" }] });
  a.papier = papier(true, true);
  const mid = midden(halven.flat());
  a.pijlen.push({ soort: "recht", van: [mid[0], mid[1] + 12, mid[2]], naar: mid, vast: "eind" });
  a.maten.push(...halven.map((h, i) => ({ van: h[1]!, naar: h[2]!, waarde: S, ...(smal === undefined ? {} : { getoond: smal }), naam: i ? "b" : "a", ...(i ? {} : { hoofd: true }) })));
  const b = uit.voeg({ soort: "aandrukken", zin: zin("beeld.strookAanBinnen", { code }), noemt: [code], delen: delenVan(skelet, () => "rest"), symbolen: [{ soort: "aandrukken" }] });
  b.papier = papier(true);
  b.pijlen.push({ soort: "zigzag", van: halven[0]![0]!, naar: halven[0]![1]! });
  return uit.lijst;
}
