// H25.6.2 (plan 0.8, BR1–BR9): de recepten voor bekleden. Eén recept per vlaktype (BR3), met handelingen op rollen
// (BR1, BR2). Het eerste beeld is het echte vel (BR4); papier gaat nooit door karton (BR5); binnen bekleden met een
// voorgevouwen vel (BR6); elk beeld verandert iets (BR7); elk vel zijn eigen beelden (BR8). Geen opvulbeeld.
// De rondes en vouwstanden komen uit vouw() en platBij() (AR3). Geen DOM.
//
// Let op (W2, plan 0.8 risico's): de rol van een paneel komt nu nog uit de geometrie van de vouw (rolVan). BR1 zet
// de rol in de uitslaggenerator (W7); dan vervalt rolVan.
import { platBij, rondes as vouwRondes, vouw, lokaal, VOUWSOORT, type Geplaatst, type Paneel, type VouwSoort } from "../../bekleding/vouwreeks";
import { context, handleidingBlokken, stapBlokken } from "../../handleiding";
import { kantelen, omdraaien } from "../../onderdelen";
import { draaiMat, EENHEID, matMaal, matPunt, matRichting, omhulling, type Blok3D, type Mat, type Vec3 } from "../../ruimte";
import type { Uitslagdeel } from "../../uitslag";
import { vlakIndexen } from "../../zicht";
import type { Beeld, BeeldPapier } from "../handeling";
import { doorsnedeOppervlak, dot, eenheid, lengte, maal, midden, middenVan, min, plus, verplaats, voorPunt } from "../geometrie";
import { Beelden, delenVan, g, naamOpTekening, zin, type ReceptContext } from "../recept";
import { kastBinnenVel } from "./kastbinnen";

/** BR3: de vlaktypen met een recept (alle soorten van VOUWSOORT). */
export const RECEPTEN: ReadonlySet<string> = new Set(Object.keys(VOUWSOORT));

type Rol = "bodem" | "langeWand" | "korteWand" | "wand" | "flap" | "omslag" | "plaat" | "strook" | "overlap" | "inkeping" | "paneel";

const graden = (h: number) => Math.abs((h * 180) / Math.PI);
const breedteVan = (p: Paneel) => Math.max(...p.punten.map((q) => q.x)) - Math.min(...p.punten.map((q) => q.x));
const hoogteVan = (p: Paneel) => Math.max(...p.punten.map((q) => q.y)) - Math.min(...p.punten.map((q) => q.y));
const lijnLengte = (x: Geplaatst) => (x.scharnier ? Math.hypot(x.scharnier.naar.x - x.scharnier.van.x, x.scharnier.naar.y - x.scharnier.van.y) : 0);
const richting = (x: Geplaatst) => (x.scharnier ? (Math.abs(x.scharnier.naar.x - x.scharnier.van.x) >= Math.abs(x.scharnier.naar.y - x.scharnier.van.y) ? "x" : "y") : "geen");

/** BR1 (tijdelijk, W7): de rol van elk paneel uit de vouw. */
export function rolVan(g0: Geplaatst[], soort: VouwSoort, u: Uitslagdeel): Map<string, Rol> {
  const perId = new Map(g0.map((x) => [x.paneel.id, x]));
  const uit = new Map<string, Rol>();
  const basis = g0.find((x) => !x.ouder);
  const kinderen = g0.filter((x) => x.ouder === basis?.paneel.id && graden(x.hoek) > 45 && graden(x.hoek) < 135);
  const langste = Math.max(0, ...kinderen.map(lijnLengte));
  for (const x of g0) {
    if (!x.ouder) {
      uit.set(x.paneel.id, soort === "kruis" || soort === "binnen" ? "bodem" : soort === "strook" || soort === "veelhoekKraag" ? "wand" : "plaat");
      continue;
    }
    const o = perId.get(x.ouder)!;
    const h = graden(x.hoek);
    if (h < 1) uit.set(x.paneel.id, uit.get(o.paneel.id) === "omslag" ? "omslag" : soort === "kast" || soort === "plaat" || soort === "polygoon" ? "plaat" : "paneel");
    // W10 (STOP 2): een veelhoekig vel (de wanden en driehoeken van de bakkentoren) is één plaat met omslagen
    else if (soort === "polygoon") uit.set(x.paneel.id, "omslag");
    else if (h > 135) uit.set(x.paneel.id, "omslag");
    else if (soort === "strook" || soort === "veelhoekKraag") {
      const hoog = hoogteVan(x.paneel) > u.hoogte * 0.4;
      uit.set(x.paneel.id, hoog ? (breedteVan(x.paneel) < 20 ? "overlap" : "wand") : "omslag");
    } else if (o === basis) {
      // W10 (STOP 2): een vierkante bodem: de wanden langs de as van de eerste wand zijn "lang", de andere "kort"
      const vierkant = kinderen.every((k) => lijnLengte(k) > langste - 0.5);
      uit.set(x.paneel.id, vierkant ? (richting(x) === richting(kinderen[0]!) ? "langeWand" : "korteWand") : lijnLengte(x) > langste - 0.5 ? "langeWand" : "korteWand");
    }
    else if (richting(x) !== richting(o)) uit.set(x.paneel.id, "flap");
    else uit.set(x.paneel.id, "omslag");
  }
  return uit;
}

/** BR2: de rondes van het recept per soort. Kruis: bodem · lange wanden · flappen · korte wanden · omslag. Strook: wand na wand, overlap vóór de laatste wand, dan onder en boven omslaan. */
function receptRondes(g0: Geplaatst[], soort: VouwSoort, rol: Map<string, Rol>, u: Uitslagdeel): Map<string, number> {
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
      else ruw.set(x.paneel.id, ys(x.paneel) > u.hoogte / 2 ? max + 1 : max + 2);
    }
    // kinderen van een omslag of overmaat: met hun ouder
    for (const x of g0) {
      const o = x.ouder ? perId.get(x.ouder) : undefined;
      if (o && Math.abs(x.hoek) < 1e-6 && ruw.get(o.paneel.id)! > ruw.get(x.paneel.id)!) ruw.set(x.paneel.id, ruw.get(o.paneel.id)!);
    }
  } else if (soort === "kruis" || soort === "binnen") {
    const r0: Partial<Record<Rol, number>> = { bodem: 0, langeWand: 1, korteWand: 3, omslag: 5, paneel: 0 };
    const ronde = (x: Geplaatst): number => {
      if (ruw.has(x.paneel.id)) return ruw.get(x.paneel.id)!;
      const rl = rol.get(x.paneel.id)!;
      const o = x.ouder ? perId.get(x.ouder) : undefined;
      let r = rl === "flap" && o ? ronde(o) + 1 : (r0[rl] ?? 0);
      if (rl === "paneel" && o) r = ronde(o);
      if (rl === "omslag" && o && rol.get(o.paneel.id) === "omslag") r = ronde(o);
      ruw.set(x.paneel.id, r);
      return r;
    };
    for (const x of g0) ronde(x);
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
  bodem: "bodem", langeWand: "langeWand", korteWand: "korteWand", wand: "wand", flap: "flap", omslag: "omslag", plaat: "plaat", overlap: "overlap" };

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
  const naam = x ? `lid.${x.soort}` : "lid.bak";
  // KH2, OM1: binnenkant van een omgekeerd deel: eerst een beeld "Draai om"
  if (c.stap.aanzicht.omgedraaid) {
    const h = omhulling(skelet);
    const m = middenVan(skelet);
    uit.voeg({ soort: "omdraaien", zin: zin("beeld.omdraaien", {}, { actie: naam }), noemt: [naam], delen: delenVan(skelet, () => "actie"), symbolen: [{ soort: "omdraaien" }], pijlen: [{ soort: "draai", van: [h.min[0], m[1], h.max[2] + 5], naar: [h.max[0], m[1], h.max[2] + 5], tekst: "180°" }] });
    skelet = omdraaien(skelet);
  }
  // KH2b (besluit gebruiker, STOP 2): een kast is een bak op zijn zij: eerst op de achterkant leggen, de opening boven
  const kantel = c.stap.aanzicht.kantel;
  if (kantel) {
    const h = omhulling(skelet);
    const m = middenVan(skelet);
    uit.voeg({ soort: "omdraaien", zin: zin("beeld.kantel", {}, { actie: naam }), noemt: [naam], delen: delenVan(skelet, () => "actie"), symbolen: [{ soort: "omdraaien" }], pijlen: [{ soort: "draai", van: [h.min[0], h.max[1] + 6, m[2]], naar: [h.max[0], h.max[1] + 6, m[2]], tekst: "90°" }] }); // de pijl boven de kast
    skelet = kantelen(skelet, kantel);
  }
  // BB9: de binnenkant van een kast als één vel
  // (de kast ligt dan plat op de tafel: geen scharnier open, BB9)
  if (v.extra?.binnenVel) return kastBinnenVel(c, v, stapBlokken(c.r, { ...c.stap, aanzicht: { omgedraaid: false, stand: {} } }, ctx), mat, uit, keuze.optie.delen.map((d) => d.label ?? ""));
  const karton = skelet.filter((b) => b.materiaal === "karton" && !b.volgt && b.groep !== "pen");
  const nieuw = new Set(c.stap.bouw.length ? (x?.exemplaren[0] ?? x?.blokken ?? []) : []);
  const bestaat = (b: Blok3D) => !nieuw.has(b.id) && (c.voor.blokken.has(b.id) || !c.stap.onderdeel);
  const zijden = vlakIndexen(v, handleidingBlokken(c.r));
  const soort = VOUWSOORT[v.type] ?? "kruis";
  // HL8, BR8: herhaalde delen één keer; elk ander vel zijn eigen beelden
  const gezien = new Set<string>();
  const sleutel = (u: NonNullable<(typeof keuze.optie.delen)[number]["uitslag"]>) => `${u.naam}|${Math.round(u.breedte * 10)}|${Math.round(u.hoogte * 10)}|${u.contour.length}`;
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
  for (const deel of delen) {
    const u = deel.uitslag!;
    const code = deel.label ?? "";
    const eerste = uit.lijst.length;
    const kies = soort === "strook" || soort === "veelhoekKraag" ? (p: Paneel[]) => eersteWand(p, u) : undefined;
    // de strook begint aan de wand aan de kant van de kijker (voor, rechts)
    const g0 = vouw(u, karton, zijden, soort, c.t, kies, [0.45, 0, 1]);
    if (g0.length === 0) continue;
    const rol = rolVan(g0, soort, u);
    const r = receptRondes(g0, soort, rol, u);
    const max = Math.max(0, ...r.values());
    const papier = (sel: (y: Geplaatst) => Mat, opties: { actie?: (y: Geplaatst) => boolean; lijm?: boolean; schuif?: Vec3; contour?: boolean; tot?: number } = {}): BeeldPapier[] =>
      // BR7b (besluit gebruiker): wat later wordt gevouwen of aangedrukt, ligt erover: de vellen in de volgorde van
      // de rondes (de tekenvolgorde van papier in hetzelfde vlak volgt de volgorde in de lijst, TV2)
      [...g0].sort((p0, q0) => (r.get(p0.paneel.id) ?? 0) - (r.get(q0.paneel.id) ?? 0)).flatMap((y) => {
        const m = sel(y);
        const heel = opties.contour && y === g0[0] ? rechthoek(y.paneel.punten) : y.paneel.punten;
        // BB6: een lange strook afgebroken bij x = tot (de rest van de strook is nog niet gevouwen)
        const pts = opties.tot !== undefined ? knip(heel, opties.tot) : heel;
        if (pts.length < 3) return [];
        const breuk = opties.tot !== undefined && voorbij(heel, opties.tot) ? breukVan(pts, opties.tot, m, opties.schuif) : undefined;
        const punten = pts.map((p) => plus(matPunt(m, lokaal(p)), opties.schuif ?? [0, 0, 0]));
        return [{ id: `${code}:${y.paneel.id}`, punten, materiaal: mat, rol: NAMEN[rol.get(y.paneel.id)!] ?? "paneel", lijmkant: eenheid(matRichting(m, [0, -1, 0])), vouw: vouwRanden(pts, u), ...(breuk ? { breuk } : {}), ...(opties.actie?.(y) ? { actie: true } : {}), ...(opties.lijm ? { lijm: true } : {}) }];
      });
    // kast, plaat: het vel vóór het knippen is één rechthoek (de hoeken komen er in de knipstap af)
    const heelVel = (sel: (y: Geplaatst) => Mat, opties: { actie?: boolean; lijm?: boolean }): BeeldPapier[] => {
      const m = sel(g0[0]!);
      return [{ id: `${code}:vel`, punten: rechthoek(u.contour).map((p) => matPunt(m, lokaal(p))), materiaal: mat, ...(opties.actie ? { actie: true } : {}), ...(opties.lijm ? { lijm: true } : {}) }];
    };
    const vast = skelet.filter(bestaat);
    const plat = stand(g0, r, -1);
    // BB6: een strook die langer is dan twee wanden + 30 mm wordt afgebroken getekend
    const strookAchtig = soort === "strook" || soort === "veelhoekKraag";
    const midX = (p: Paneel) => p.punten.reduce((s0, q) => s0 + q.x, 0) / p.punten.length;
    const wandenX = g0.filter((y) => rol.get(y.paneel.id) === "wand").map((y) => ({ y, x0: Math.min(...y.paneel.punten.map((q) => q.x)), x1: Math.max(...y.paneel.punten.map((q) => q.x)) })).sort((a, b) => a.x0 - b.x0);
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
    const hoeken = kastAchtig && Math.abs(opp(u.contour)) < u.breedte * u.hoogte - 1;
    // BR4: a. het echte vel plat op de tafel, lijmkant boven; het skelet ernaast
    // W10 (STOP 2): een binnenvlak dat ligt (de binnenkant van de bodemdriehoek) krijgt het vel erop, niet eronder
    const opVel = liggend && soort !== "binnen" && v.groep !== "binnen";
    if (opVel) {
      const naast = vast.length ? naastVel(vast, papier(plat)) : [0, 0, 0];
      const a = uit.voeg({ soort: "lijmen", zin: zin("beeld.velLijm", { code }), noemt: [code], delen: delenVan(verplaats(vast, naast as Vec3), () => "rest"), symbolen: [{ soort: "lijm" }], eigenSchaal: true }); // SH1b
      a.papier = hoeken ? heelVel(plat, { actie: true, lijm: true }) : papier(plat, { actie: () => true, lijm: true });
    } else {
      const op = opTafelNaast(g0, skelet, eersteTot, vanRechts);
      const a = uit.voeg({ soort: "lijmen", zin: zin("beeld.velNaast", { code }, { actie: naam }), noemt: [code, naam], delen: delenVan(vast, () => "rest"), symbolen: [{ soort: "lijm" }], eigenSchaal: true }); // SH1b
      const tot = eersteTot;
      a.papier = g0.flatMap((y) => {
        const pts = tot !== undefined ? knip(y.paneel.punten, tot) : y.paneel.punten;
        if (pts.length < 3) return [];
        const breuk = tot !== undefined && voorbij(y.paneel.punten, tot) ? ([op({ x: tot, y: Math.min(...pts.map((q) => q.y)) }), op({ x: tot, y: Math.max(...pts.map((q) => q.y)) })] as [Vec3, Vec3]) : undefined;
        return [{ id: `${code}:${y.paneel.id}`, punten: pts.map((p) => op(p)), materiaal: mat, rol: NAMEN[rol.get(y.paneel.id)!] ?? "paneel", vouw: vouwRanden(pts, u), ...(breuk ? { breuk } : {}), actie: true, lijm: true }];
      });
    }
    // BR6: binnen: een paneel dat nog niet is aangedrukt, staat losjes (2 mm van zijn wand, naar binnen); de bodem
    // ligt los op de bodem
    // BR6a, BR7b (besluit gebruiker): een paneel dat nog niet is aangedrukt, helt naar binnen (70° om zijn vouwlijn),
    // zodat wat ervoor wordt aangedrukt (de flapjes van de lange wand) zichtbaar blijft tot het paneel erover komt.
    // Een kind volgt zijn ouder (de flap van een losse lange wand helt mee).
    const HELLING = (70 * Math.PI) / 180;
    const perId = new Map(g0.map((y) => [y.paneel.id, y]));
    const helling = (y: Geplaatst): Mat => {
      if (!y.scharnier) return y.gevouwen;
      const a = matPunt(y.gevouwen, lokaal(y.scharnier.van));
      const e = matPunt(y.gevouwen, lokaal(y.scharnier.naar));
      const as = eenheid(min(e, a));
      const n = eenheid(matRichting(y.gevouwen, [0, 1, 0]));
      const c0 = midden(y.paneel.punten.map((p) => matPunt(y.gevouwen, lokaal(p))));
      const kies = [HELLING, -HELLING].map((h) => draaiMat(a, as, h)).find((R) => dot(min(matPunt(R, c0), c0), n) > 0) ?? EENHEID;
      return kies;
    };
    const standK = (k: number) => {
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
    const los = standK(-1);
    const binnenStand = (k: number) => standK(k);
    // b. het skelet op het vel (liggend) of het vel tegen de eerste wand (staand)
    if (soort === "binnen") {
      // BR6: het vel losjes voorgevouwen boven de opening; de voorste wanden worden geest (camera.ts, KH5)
      const h = omhulling(karton);
      const til = h.max[1] - h.min[1] + 12;
      const b = uit.voeg({ soort: "plaatsen", zin: zin("beeld.velBoven", { code }), noemt: [code], delen: delenVan(vast, () => "rest") });
      b.papier = [...klaar, ...papier(los, { actie: () => true, schuif: [0, til, 0] })];
      const m0 = midden(b.papier.filter((p) => p.actie).flatMap((p) => p.punten));
      const laag = Math.min(...b.papier.filter((p) => p.actie).flatMap((p) => p.punten.map((q) => q[1])));
      b.pijlen.push({ soort: "recht", van: [m0[0], laag, m0[2]], naar: [m0[0], laag - 1, m0[2]], vast: "begin" });
    } else if (opVel) {
      const til = 25;
      const doel = kastAchtig && nieuw.size ? skelet.filter((b) => nieuw.has(b.id) && b.materiaal === "karton") : karton;
      const boven = verplaats(doel, [0, til, 0]);
      const rest = vast.filter((b) => !doel.includes(b));
      const plaatAlleen = !kastAchtig && doel.length > 0 && doel.every((z) => z.max[1] - z.min[1] <= Math.min(z.max[0] - z.min[0], z.max[2] - z.min[2]));
      const b = uit.voeg({
        soort: "plaatsen",
        // W10 (STOP 2): een losse plaat (schot, legplank) heeft geen bodem: "Leg SK plat op het vel"
        zin: kastAchtig ? zin("beeld.platenOpVel", { actie: lijstNamen(doel), j: g(spleet(doel)) }) : plaatAlleen ? zin("beeld.plaatOpVel", { actie: lijstNamen(doel) }) : zin(kantel ? "beeld.opVelRug" : "beeld.opVelSkelet", {}, { actie: naam }),
        noemt: kastAchtig || plaatAlleen ? doel.map((z) => z.code) : [naam],
        delen: [...delenVan(rest, () => "rest"), ...delenVan(boven, () => "actie")],
      });
      b.papier = [...klaar, ...(hoeken ? heelVel(plat, { lijm: true }) : papier(plat, { lijm: true }))];
      b.beweging = { actie: doel.map((z) => z.id), richting: [0, -1, 0], afstand: til, begin: middenVan(boven), eind: middenVan(doel) };
      const vp = voorPunt(boven, [0, -1, 0]);
      b.pijlen.push({ soort: "recht", van: vp, naar: plus(vp, [0, -1, 0]), vast: "begin" });
      b.richtlijnen = richtlijnenNaar(boven, doel);
      if (kastAchtig && doel.length > 1) b.maten.push(...spleetMaten(doel));
    } else {
      // W10 (STOP 2): een vel dat geen strook is (één plaat met omslagen) ligt op zijn plaat: "Leg vel P13 op WK"
      const c0 = midden(g0[0]!.paneel.punten.map((p) => matPunt(g0[0]!.gevouwen, lokaal(p))));
      const afstand = (z: Blok3D) => Math.hypot(...[0, 1, 2].map((i) => Math.max(z.min[i]! - c0[i]!, 0, c0[i]! - z.max[i]!)));
      const onder = [...karton].sort((p, q) => afstand(p) - afstand(q))[0];
      const b = strookAchtig || !onder
        ? uit.voeg({ soort: "plaatsen", zin: zin("beeld.strookBegin", {}, { rol: rolSleutel(wandNr([g0[0]!], g0, rol).rol), actie: naam }), noemt: [naam], delen: delenVan(vast, () => "rest") })
        : uit.voeg({ soort: "plaatsen", zin: zin("beeld.velOpPlaat", { code, plaat: naamOpTekening(c.alle, onder.id) }), noemt: [code, naamOpTekening(c.alle, onder.id)], delen: delenVan(vast, () => "rest") });
      const tb = totNa(0);
      b.papier = [...klaar, ...papier(plat, { actie: (y) => (r.get(y.paneel.id) ?? 0) === 0, ...(tb !== undefined ? { tot: tb } : {}) })];
    }
    const alle = vast.length ? vast : skelet;
    const doelDelen = () => delenVan(skelet.filter((b) => alle.includes(b) || nieuw.has(b.id)), () => "rest");
    // c. hoeken afknippen (kast, plaat), met de hoekmarge
    if (hoeken) {
      const hm = v.extra?.hm ?? 1.5 * c.t + 0.5;
      const b = uit.voeg({ soort: "snijden", zin: zin("beeld.hoeken", { hm: g(hm) }), delen: doelDelen(), symbolen: [{ soort: "snijden" }] });
      b.papier = [...klaar, ...papier(plat, { actie: (y) => y === g0[0] })];
      // N10, BT8a: de hoekmarge op een hoek van de platen: van de hoek van de plaat langs de diagonaal tot de knip
      const hp = omhulling(skelet.filter((z) => z.materiaal === "karton"));
      const hoekP: Vec3 = [hp.max[0], hp.min[1], hp.max[2]];
      const diag: Vec3 = [Math.SQRT1_2, 0, Math.SQRT1_2];
      b.maten.push({ van: hoekP, naar: plus(hoekP, maal(diag, hm)), waarde: hm, naam: "hm", hoofd: true, opzij: [Math.SQRT1_2, 0, -Math.SQRT1_2] });
    }
    // de rondes: alles tot en met ronde k gevouwen
    for (let k = soort === "binnen" ? 0 : 1; k <= max; k++) {
      const hier = g0.filter((y) => (r.get(y.paneel.id) ?? 0) === k);
      if (hier.length === 0) continue;
      const rollen = [...new Set(hier.map((y) => rol.get(y.paneel.id)!))];
      const hoofdRol = rollen[0]!;
      // BC11, BR7: zou de zin gelijk zijn aan een eerdere zin van dit vel, dan noemt hij de wand waaraan de omslag of
      // flap vastzit; is ook die gelijk, dan de lange of de korte zijden (de lengte van de vouwlijn)
      const gelijk = (z: ReturnType<typeof zin>) => uit.lijst.slice(eerste).some((x) => JSON.stringify(x.zin) === JSON.stringify(z));
      let zinR = zinVan(soort, hoofdRol, k, max, naam, u, code, wandNr(hier, g0, rol));
      const ouderRol = hier[0]?.ouder ? rol.get(hier[0].ouder) : undefined;
      const perId0 = new Map(g0.map((y) => [y.paneel.id, y]));
      const hoogte = (y: Geplaatst) => midden(y.paneel.punten.map((p) => matPunt(y.gevouwen, lokaal(p))))[1];
      if (gelijk(zinR) && hoofdRol === "omslag") {
        // een omslag onder of boven de wand waaraan hij vastzit (een plaat met twee omslagen, schotten)
        const o = hier[0]?.ouder ? perId0.get(hier[0].ouder) : undefined;
        const z = o && hoogte(hier[0]!) < hoogte(o) ? zin("beeld.omslagOnderRand") : zin("beeld.omslagBoven");
        zinR = gelijk(z) ? zinR : z;
      }
      if (gelijk(zinR) && (hoofdRol === "omslag" || hoofdRol === "flap") && ouderRol && ouderRol !== "plaat" && ouderRol !== "omslag") {
        zinR = zin(hoofdRol === "omslag" ? "beeld.vouwBinnenVan" : "beeld.vouwOmVan", {}, { rol: rolSleutel(hoofdRol), wand: rolSleutel(ouderRol) });
      }
      if (gelijk(zinR) && hoofdRol === "flap") zinR = zin("beeld.flapOmslag");
      if (gelijk(zinR)) {
        const lengte = (ys: Geplaatst[]) => Math.max(0, ...ys.map(lijnLengte));
        const ander = g0.filter((y) => rol.get(y.paneel.id) === hoofdRol && (r.get(y.paneel.id) ?? 0) < k);
        zinR = zin(lengte(hier) >= lengte(ander) ? "beeld.omslagLang" : "beeld.omslagKort");
      }
      const b = uit.voeg({ soort: soort === "binnen" ? "aandrukken" : "vouwen", zin: zinR, noemt: [naam, rolSleutel(hoofdRol)], delen: doelDelen() });
      // BB6: afgebroken na de laatste gevouwen wand; de overlap (het eind van de strook) blijft heel (W10: actiedeel)
      const tk = hoofdRol === "overlap" ? undefined : totNa(k);
      b.papier = [...klaar, ...papier(soort === "binnen" ? binnenStand(k) : stand(g0, r, k), { actie: (y) => (r.get(y.paneel.id) ?? 0) === k, ...(tk !== undefined ? { tot: tk } : {}) })];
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
      for (const y of hier.filter((z) => soort !== "binnen" && Math.abs(z.hoek) > 1e-6).slice(0, 6)) {
        const van = midden(y.paneel.punten.map((p) => matPunt(platBij(y, g0, r, k - 1), lokaal(p))));
        const naar = midden(y.paneel.punten.map((p) => matPunt(y.gevouwen, lokaal(p))));
        b.pijlen.push({ soort: "boog", van, naar, via: boogPunt(y, g0, van, naar) });
      }
      if (soort === "strook" && hoofdRol === "overlap") {
        const breed = Math.min(...hier.map((y) => breedteVan(y.paneel)));
        b.zin = zin("beeld.overlap", { maat: g(breed) });
      }
      if (k === max && soort !== "binnen") b.symbolen.push({ soort: "aandrukken" });
    }
    const n = aantal(u);
    if (n > 1) for (const b of uit.lijst.slice(eerste)) if (!b.symbolen.some((x) => x.soort === "herhaal")) b.symbolen.push({ soort: "herhaal", tekst: `× ${n}` });
    klaar.push(...papier((y) => y.gevouwen));
    // BR8, BC11: met meer vellen noemt elke zin van dit vel de P-code (zinnen die de code al hebben niet)
    if (delen.length > 1) for (const b of uit.lijst.slice(eerste)) if (!Object.values(b.zin.waarden ?? {}).includes(code)) b.zin = { ...b.zin, vel: code };
  }
  return uit.lijst;
}

/** De zin van een ronde (TS2: uit de rol van het actiedeel, geen tekst per index). */
function zinVan(soort: VouwSoort, rol: Rol, k: number, max: number, naam: string, u: Uitslagdeel, code: string, wand: { n: number; rol: Rol }) {
  void u;
  if (soort === "binnen") return zin(rol === "bodem" ? "beeld.binnenBodem" : "beeld.binnenWand", { code }, { rol: rolSleutel(rol) });
  if (soort === "kast" || soort === "plaat") return zin(k === max ? "beeld.omslagKort" : "beeld.omslagLang");
  if (soort === "strook" || soort === "veelhoekKraag") {
    if (rol === "omslag") return zin(k === max ? "beeld.omslagBoven" : "beeld.omslagOnder");
    return zin("beeld.strookWand", { n: wand.n }, { rol: rolSleutel(wand.rol) });
  }
  if (rol === "omslag") return zin("beeld.vouwBinnen", {}, { rol: rolSleutel(rol) });
  if (rol === "flap") return zin("beeld.vouwOm", {}, { rol: rolSleutel(rol) });
  return zin("beeld.vouwOp", {}, { rol: rolSleutel(rol), actie: naam });
}

/** Strook: het nummer van de wand (1 = de eerste wand, het basispaneel) en lang of kort. */
function wandNr(hier: Geplaatst[], g0: Geplaatst[], rol: Map<string, Rol>): { n: number; rol: Rol } {
  const midX = (p: Paneel) => p.punten.reduce((s, q) => s + q.x, 0) / p.punten.length;
  const wanden = g0.filter((y) => rol.get(y.paneel.id) === "wand").sort((a, b) => midX(a.paneel) - midX(b.paneel));
  const w = hier.find((y) => rol.get(y.paneel.id) === "wand") ?? hier[0]!;
  const i = wanden.indexOf(w);
  const max = Math.max(...wanden.map((y) => breedteVan(y.paneel)));
  return { n: i + 1, rol: breedteVan(w.paneel) > max - 0.5 ? "langeWand" : "korteWand" };
}

/** De strook begint aan zijn eerste volle wand (de wand rechts van de overlap). */
function eersteWand(p: Paneel[], u: Uitslagdeel): Paneel | undefined {
  const hoog = p.filter((x) => hoogteVan(x) > u.hoogte * 0.4 && breedteVan(x) >= 20);
  // BR7c, BB10 (STOP 2): heeft de strook een overlap (een smal stuk aan een eind), dan begint hij bij de wand naast
  // de overlap: de overlap gaat eerst om de hoek en de laatste wand dekt hem af (naadloos)
  const overlap = p.find((x) => hoogteVan(x) > u.hoogte * 0.4 && breedteVan(x) < 20);
  const mx = (x: Paneel) => x.punten.reduce((s0, q) => s0 + q.x, 0) / x.punten.length;
  if (overlap) return [...hoog].sort((a, b) => Math.abs(mx(a) - mx(overlap)) - Math.abs(mx(b) - mx(overlap)))[0];
  return [...hoog].sort((a, b) => Math.min(...a.punten.map((q) => q.x)) - Math.min(...b.punten.map((q) => q.x)))[0];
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

const lijstNamen = (b: Blok3D[]) => {
  const ids = [...new Set(b.map((x) => x.id))];
  return ids.length <= 1 ? (ids[0] ?? "") : `${ids.slice(0, -1).join(", ")} en ${ids.at(-1)}`;
};

/** De spleet tussen naburige platen (kast plat, mm). */
function spleet(platen: Blok3D[]): number {
  const s = spleetMaten(platen);
  return s.length ? s[0]!.waarde : 0;
}

/** BT8: maatlijnen van de spleten tussen naburige platen (plat op de tafel). */
function spleetMaten(platen: Blok3D[]): { van: Vec3; naar: Vec3; waarde: number; naam: string; hoofd?: boolean; opzij?: Vec3 }[] {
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
      // BT8a: aan het eind van de spleet, op het bovenvlak; de hulplijnen naar buiten, langs de spleet (in het vlak)
      const van: Vec3 = [0, a.max[1], 0];
      const naar: Vec3 = [0, a.max[1], 0];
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
  return [0, 1, 2, 3].map((i) => ({ van: hoek(hb, i), naar: hoek(hd, i) }));
}

/** De inverse van een starre matrix (draaiing + verschuiving). */
function inverseMat(m: Mat): Mat {
  const r = [m[0], m[4], m[8], m[1], m[5], m[9], m[2], m[6], m[10]];
  const t = [m[3], m[7], m[11]];
  const ti = [0, 1, 2].map((i) => -(r[i * 3]! * t[0]! + r[i * 3 + 1]! * t[1]! + r[i * 3 + 2]! * t[2]!));
  return [r[0]!, r[1]!, r[2]!, ti[0]!, r[3]!, r[4]!, r[5]!, ti[1]!, r[6]!, r[7]!, r[8]!, ti[2]!];
}
