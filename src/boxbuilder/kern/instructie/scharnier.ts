// H25.6.3 (plan 0.8, SN1–SN5): linnen scharnieren. Per strook: b. lijm op de platen, de strook boven de spleet met
// de maten "15 · j · 15" · c. de strook neergelegd en aangewreven, ook in de spleet. Een strook over een andere
// strook (SN4) heeft dekking 0,7 en een maat voor de overlap. De strook ligt op de ribbe van zijn twee platen (SN3).
// Geen DOM.
import { vormVan } from "../contract/vormen";
import type { Blok3D, Vec3 } from "../ruimte";
import type { LinnenScharnier } from "../scharnieren";
import type { Beeld, BeeldMaat } from "./handeling";
import { contactVlakken, dot, eenheid, lengte, maal, middenVan, min, plus, verplaats, voorPunt } from "./geometrie";
import { hoekenVan, omhulling } from "../ruimte";
import { vlakkenVan } from "../zicht";
import { Beelden, delenVan, g, zin, type ReceptContext } from "./recept";

/** De buitennormaal van het zijvlak van de plaat waar de strook op ligt. */
function plaatNormaal(strook: Blok3D, plaat: Blok3D): Vec3 {
  const c = contactVlakken([strook], [plaat], true);
  return c[0]?.normaal ?? [0, 1, 0];
}

/** De richting dwars over de spleet (van plaat A naar plaat B), in het vlak van de strook. */
function dwars(a: Blok3D, b: Blok3D): Vec3 {
  return eenheid(min(middenVan([b]), middenVan([a])));
}

/** De breedte van een blok langs een richting. */
function breedteLangs(b: Blok3D, r: Vec3): number {
  const w = hoekenVan(b).map((p) => dot(p, r));
  return Math.max(...w) - Math.min(...w);
}

/**
 * SN2, SN3: de beelden van de scharnieren van een stap. `blokken` = het werkstuk in de stand van de stap (met de
 * stroken op hun plaats); de stroken van `scharnieren` worden in volgorde gelegd.
 */
/**
 * TS3 (W10, blinde lezer): een plaat heet in de zin zoals op de tekening, met zijn code (WL, niet het blok-id WB2).
 * TS3a (besluit gebruiker, STOP 2): hebben twee stroken hetzelfde codepaar (de twee deuren van D2: DZ–Z), dan krijgen
 * die platen "L" of "R" achter hun code (links of rechts, van voren gezien: de kleinste x is links), in de zin en op
 * de tekening. Geeft per blok-id de naam; zonder vermelding is de naam de code.
 */
export function plaatNamen(r: { linnenScharnieren?: readonly LinnenScharnier[] }, blokken: readonly Blok3D[]): Map<string, string> {
  const blok = (x: string) => blokken.find((b) => b.id === x);
  const code = (x: string) => blok(x)?.code ?? x;
  const paar = (p: readonly string[]) => p.map(code).join("–");
  const stroken = (r.linnenScharnieren ?? []).filter((s) => !s.vast); // (27.35, FA36: een vaste strook noemt haar platen niet)
  const uit = new Map<string, string>();
  // TS3a (stap M, paginacontrole): alleen stroken op andere platen tellen; de strook buiten en binnen van één deurtje
  // (dezelfde twee platen) zijn geen twee deuren
  const zelfde = (p: readonly string[], q: readonly string[]) => p.length === q.length && p.every((x, i) => x === q[i]);
  const dubbel = stroken.filter((s) => stroken.some((t) => paar(t.platen) === paar(s.platen) && !zelfde(t.platen, s.platen)));
  const ids = [...new Set(dubbel.flatMap((s) => s.platen))];
  for (const c of new Set(ids.map(code))) {
    const groep = ids.filter((x) => code(x) === c).map((x) => ({ x, b: blok(x) })).filter((y): y is { x: string; b: Blok3D } => !!y.b);
    if (groep.length !== 2) {
      for (const y of groep) uit.set(y.x, y.x);
      continue;
    }
    const m = (b: Blok3D) => (b.min[0] + b.max[0]) / 2;
    const [l, rr] = [...groep].sort((p, q) => m(p.b) - m(q.b));
    uit.set(l!.x, `${c} L`);
    uit.set(rr!.x, `${c} R`);
  }
  return uit;
}

export function plaatCode(r: { linnenScharnieren?: readonly LinnenScharnier[] }, blokken: readonly Blok3D[], id: string): string {
  return plaatNamen(r, blokken).get(id) ?? blokken.find((b) => b.id === id)?.code ?? id;
}

export function scharnierBeelden(c: ReceptContext, blokken: Blok3D[], scharnieren: string[], uit: Beelden): Beeld[] {
  const perId = new Map((c.r.linnenScharnieren ?? []).map((s) => [s.id, s]));
  const strookIds = new Set(scharnieren.flatMap((id) => perId.get(id)?.stroken.map((b) => b.id) ?? []));
  const gelegd = new Set<string>();
  // de strook is linnen (N34), ook in zijn eigen stap
  const linnen = (o: { blok: Blok3D }) => {
    const sch = perId.get(o.blok.id.slice(0, o.blok.id.lastIndexOf(":")));
    const rol = (sch && c.materiaalVan(sch.vlak, c.stap.nummer)) || undefined;
    const p = rol?.soort === "linnen" ? rol : (() => {
      const l = c.o.papiersoorten?.find((x) => x.soort === "linnen");
      return l ? { soort: "linnen" as const, rol: l.id, kleur: l.kleur, vlak: sch?.vlak ?? "", stap: c.stap.nummer } : undefined;
    })();
    return p ? vlakkenVan(o.blok).map((v) => ({ index: v.index, materiaal: p })) : undefined;
  };
  const metLinnen = <T extends { blok: Blok3D }>(x: T): T => (strookIds.has(x.blok.id) ? { ...x, ...(linnen(x) ? { bekleed: linnen(x) } : {}) } : x);
  const vorigeOp = new Map<string, string>();
  const gedaan = new Set<string>();
  for (const id of scharnieren) {
    const s = perId.get(id);
    if (!s || gedaan.has(id)) continue;
    // BB12: een doorlopende strook (één vel over een plaat en twee spleten) is één handeling
    const vel = s.stroken[0].vel;
    const groep = vel ? scharnieren.map((x) => perId.get(x)).filter((x): x is NonNullable<typeof x> => !!x && x.stroken[0].vel === vel) : [s];
    for (const x of groep) gedaan.add(x.id);
    if (s.evenwijdig) {
      evenwijdigeStrook(s, blokken, strookIds, gelegd, uit, metLinnen, (id) => plaatCode(c.r, blokken, id), opElkePlaat(c.t, !!vormVan(c.r).korteStrook));
      continue;
    }
    if (groep.length > 1) {
      doorlopendeStrook(groep, blokken, strookIds, gelegd, uit, metLinnen, (id) => plaatCode(c.r, blokken, id));
      continue;
    }
    const [ida, idb] = s.stroken.map((b) => b.id) as [string, string];
    const A = blokken.find((b) => b.id === ida);
    const B = blokken.find((b) => b.id === idb);
    const PA = blokken.find((b) => b.id === s.platen[0]);
    const PB = blokken.find((b) => b.id === s.platen[1]);
    if (!A || !B || !PA || !PB) continue;
    const rest = blokken.filter((b) => !strookIds.has(b.id) || gelegd.has(b.id));
    // SN4: ligt deze strook op een plaat waar al een strook ligt? (o2: twee stroken op K2)
    const over = [...gelegd].map((x) => blokken.find((b) => b.id === x)!).find((x) => x.volgt && (x.volgt === s.platen[0] || x.volgt === s.platen[1]) && omhullingRaakt(x, x.volgt === s.platen[0] ? A : B));
    const dekking = over ? 0.7 : undefined;
    const nA = plaatNormaal(A, PA);
    const til = 12;
    const boven = verplaats([A, B], maal(nA, til));
    const [ca, cb] = [plaatCode(c.r, blokken, s.platen[0]), plaatCode(c.r, blokken, s.platen[1])];
    const naam = `${ca}–${cb}`;
    const d = dwars(PA, PB);
    const j = spleetTussen(PA, PB, d);
    const maten: BeeldMaat[] = [];
    // SN2: "15 · j · 15": de strook op plaat A, de spleet, de strook op plaat B
    // de maten uit de geometrie: het deel van elke helft op zijn plaat
    const wa = overlapLangs(A, PA, d);
    const wb = overlapLangs(B, PB, d);
    // BT8a: de maten als één ketting aan het eind van de strook, op het vlak van de platen; de hulplijnen lopen
    // langs de strook naar buiten (in het vlak, dus onder de hoek van de plaat)
    const langs0 = langsVan(A);
    const eindVan = plus(middenVan([A, B]), maal(nA, -breedteLangs(A, nA) / 2));
    const basis = plus(eindVan, maal(langs0, breedteLangs(A, langs0) / 2));
    const randPA = Math.max(...hoekenVan(PA).map((p) => dot(p, d)));
    const op = (w: number): Vec3 => plus(basis, maal(d, w - dot(basis, d)));
    const kett = [randPA - wa, randPA, randPA + j, randPA + j + wb];
    maten.push({ van: op(kett[0]!), naar: op(kett[1]!), waarde: Math.round(wa * 10) / 10, naam: "strook", opzij: langs0 });
    maten.push({ van: op(kett[1]!), naar: op(kett[2]!), waarde: Math.round(j * 10) / 10, naam: "j", hoofd: true, opzij: langs0 });
    maten.push({ van: op(kett[2]!), naar: op(kett[3]!), waarde: Math.round(wb * 10) / 10, naam: "strook", opzij: langs0 });
    if (over) {
      const opPl = over.volgt === s.platen[0] ? A : B;
      const ha = hoekenVan(over).map((p) => dot(p, d));
      const hb = hoekenVan(opPl).map((p) => dot(p, d));
      const lo = Math.max(Math.min(...ha), Math.min(...hb));
      const hi = Math.min(Math.max(...ha), Math.max(...hb));
      if (hi - lo > 0.05) maten.push({ van: plus(op(lo), maal(langs0, 6)), naar: plus(op(hi), maal(langs0, 6)), waarde: Math.round((hi - lo) * 10) / 10, naam: "overlap", opzij: langs0 });
    }
    const b = uit.voeg({
      soort: "lijmen",
      zin: zin(over ? "beeld.strookOver" : vormVan(c.r).korteStrook ? "beeld.strookLijmKort" : "beeld.strookLijm", { code: naam, a: ca, b: cb, j: g(j), ...(over ? { maat: g(overlapLangs(over, over.volgt === s.platen[0] ? A : B, d)) } : {}) }),
      noemt: [s.platen[0], s.platen[1], "rol.strook"],
      delen: [...delenVan(rest.filter((x) => x.id !== ida && x.id !== idb), (x) => (x.id === PA.id || x.id === PB.id ? "gastheer" : "rest")), ...delenVan(boven, () => "actie").map((x) => ({ ...x, ...(dekking ? { dekking } : {}) }))].map(metLinnen),
      symbolen: [{ soort: "lijm" }],
      maten,
    });
    b.lijm = contactVlakken([A, B], [PA, PB, ...rest.filter((x) => strookIds.has(x.id))], true).map((k) => ({ blok: k.gastheer.blok, index: k.gastheer.index, punten: k.actie.punten }));
    b.beweging = { actie: [ida, idb], richting: maal(nA, -1), afstand: til, begin: middenVan(boven), eind: middenVan([A, B]) };
    const vp = voorPunt(boven, maal(nA, -1));
    b.pijlen.push({ soort: "recht", van: vp, naar: plus(vp, maal(nA, -1)), vast: "begin" });
    gelegd.add(ida);
    gelegd.add(idb);
    const nu = blokken.filter((x) => !strookIds.has(x.id) || gelegd.has(x.id));
    const cc = uit.voeg({ soort: "aandrukken", zin: over ? zin("beeld.strookAanOver", { code: naam, maat: g(overlapLangs(over, over.volgt === s.platen[0] ? A : B, d)) }) : zin("beeld.strookAan", { code: naam }), noemt: [ca, "rol.strook"], delen: delenVan(nu, (x) => (x.id === ida || x.id === idb ? "actie" : "rest")).map((x) => (dekking && (x.blok.id === ida || x.blok.id === idb) ? { ...x, dekking } : x)).map(metLinnen), symbolen: [{ soort: "aandrukken" }] });
    if (over) cc.maten = maten.filter((m) => m.naam === "overlap");
    // aanwrijven langs de strook (zijn lange richting), boven de spleet
    const langs = langsVan(A);
    const l4 = breedteLangs(A, langs) * 0.2;
    const m0 = plus(middenVan([A, B]), maal(nA, 2));
    cc.pijlen.push({ soort: "zigzag", van: plus(m0, maal(langs, -l4)), naar: plus(m0, maal(langs, l4)) });
    vorigeOp.set(ida, id);
  }
  // LO1, V596 (0.9.6), BC2b: de linker en de rechter romp zijn elkaars spiegelbeeld: elk beeld kiest de camera waarin de
  // strook te zien is (één camera voor de groep ziet er altijd een niet)
  if (vormVan(c.r).korteStrook) for (const b of uit.lijst) b.kiesCamera = true;
  return uit.lijst;
}

/**
 * BB12: een doorlopende strook over de platen van een keten (K1 · K2 · K3): b. lijm op de platen, de strook erboven
 * met de maten "10 · g · K2 · g · 10" · c. neergelegd en aangewreven, ook in beide spleten.
 */
function doorlopendeStrook(groep: LinnenScharnier[], blokken: Blok3D[], strookIds: Set<string>, gelegd: Set<string>, uit: Beelden, metLinnen: <T extends { blok: Blok3D }>(x: T) => T, naamVan: (id: string) => string): void {
  const ids = groep.flatMap((s) => s.stroken.map((b) => b.id));
  const helften = ids.map((x) => blokken.find((b) => b.id === x)).filter((b): b is Blok3D => !!b);
  const platenIds = [groep[0]!.platen[0], ...groep.map((s) => s.platen[1])];
  const platen = platenIds.map((x) => blokken.find((b) => b.id === x)).filter((b): b is Blok3D => !!b);
  if (helften.length !== ids.length || platen.length !== platenIds.length) return;
  const A = helften[0]!;
  const PA = platen[0]!;
  const PB = platen[platen.length - 1]!;
  const B = helften[helften.length - 1]!;
  const rest = blokken.filter((b) => !strookIds.has(b.id) || gelegd.has(b.id));
  const nA = plaatNormaal(A, PA);
  const til = 12;
  const boven = verplaats(helften, maal(nA, til));
  const naam = platenIds.map((id) => naamVan(id)).join("–");
  const midden = platenIds.slice(1, -1).map((id) => naamVan(id)).join(", ");
  const d = dwars(PA, PB);
  // BT8a: één ketting aan het eind van de strook: strook op PA · spleet · middelste plaat · spleet · strook op PB
  const langs0 = langsVan(A);
  const eindVan = plus(middenVan(helften), maal(nA, -breedteLangs(A, nA) / 2));
  const basis = plus(eindVan, maal(langs0, breedteLangs(A, langs0) / 2));
  const op = (w: number): Vec3 => plus(basis, maal(d, w - dot(basis, d)));
  const randen = platen.flatMap((p) => {
    const w = hoekenVan(p).map((q) => dot(q, d));
    return [Math.min(...w), Math.max(...w)];
  });
  const alle = helften.flatMap((h) => hoekenVan(h).map((q) => dot(q, d)));
  const punten = [Math.min(...alle), ...randen.slice(1, -1), Math.max(...alle)];
  const maten: BeeldMaat[] = [];
  for (let i = 0; i + 1 < punten.length; i++) {
    const w = punten[i + 1]! - punten[i]!;
    const spleet = i % 2 === 1;
    const naamMaat = spleet ? "j" : i === 0 || i === punten.length - 2 ? "strook" : "plaat";
    maten.push({ van: op(punten[i]!), naar: op(punten[i + 1]!), waarde: Math.round(w * 10) / 10, naam: naamMaat, ...(i === 1 ? { hoofd: true } : {}), opzij: langs0 });
  }
  const j = spleetTussen(platen[0]!, platen[1]!, d);
  const b = uit.voeg({
    soort: "lijmen",
    zin: zin("beeld.strookDoor", { code: naam, midden, w: g(maten.filter((m) => m.naam === "plaat").reduce((s, m) => s + m.waarde, 0)), per: g(maten[0]!.waarde), a: naamVan(PA.id), b: naamVan(PB.id), j: g(j) }),
    noemt: [...platenIds, "rol.strook"],
    delen: [...delenVan(rest, (x) => (platenIds.includes(x.id) ? "gastheer" : "rest")), ...delenVan(boven, () => "actie")].map(metLinnen),
    symbolen: [{ soort: "lijm" }],
    maten,
  });
  // HS6, V928 (0.9.7, stap G, blinde lezer G-28): de middelste plaat ligt onder de strook; de zin noemt haar, dus haar code staat ernaast
  b.codeNaast = platenIds.slice(1, -1).map(naamVan);
  b.lijm = contactVlakken(helften, [...platen, ...rest.filter((x) => strookIds.has(x.id))], true).map((k) => ({ blok: k.gastheer.blok, index: k.gastheer.index, punten: k.actie.punten }));
  b.beweging = { actie: ids, richting: maal(nA, -1), afstand: til, begin: middenVan(boven), eind: middenVan(helften) };
  const vp = voorPunt(boven, maal(nA, -1));
  b.pijlen.push({ soort: "recht", van: vp, naar: plus(vp, maal(nA, -1)), vast: "begin" });
  for (const x of ids) gelegd.add(x);
  const nu = blokken.filter((x) => !strookIds.has(x.id) || gelegd.has(x.id));
  const cc = uit.voeg({ soort: "aandrukken", zin: zin("beeld.strookAanDoor", { code: naam }), noemt: [naamVan(PA.id), "rol.strook"], delen: delenVan(nu, (x) => (ids.includes(x.id) ? "actie" : "rest")).map(metLinnen), symbolen: [{ soort: "aandrukken" }] });
  const langs = langsVan(A);
  const l4 = breedteLangs(A, langs) * 0.2;
  const m0 = plus(middenVan(helften), maal(nA, 2));
  cc.pijlen.push({ soort: "zigzag", van: plus(m0, maal(langs, -l4)), naar: plus(m0, maal(langs, l4)) });
  void B;
}

/**
 * V1002 (0.9.7, STOP 3, antwoord 13; O-097-84; BB15, BB16): de binnenstrook is 20 breed. Ligt de klep, deur of romp open, dan gaat zij ook
 * over de rand van een plaat (t; bij de ladetoren ook over de speling c + 2p = 1,4). Op elke plaat blijft (20 − t) / 2 over: 9 bij karton van
 * 2, bij de ladetoren 8,3. De zin zegt "8 tot 9 mm"; het getal in het beeld is die maat, op hele millimeters.
 */
export function opElkePlaat(t: number, ladetoren = false): number {
  return Math.min(9, Math.max(8, Math.round((20 - t - (ladetoren ? 1.4 : 0)) / 2)));
}

/**
 * BB15: een strook tussen twee evenwijdige platen (D4). Binnen: 10 mm op de zijkant van de bak en 10 mm op de
 * binnenkant van de deksel (de deksel open); buiten: 10 mm op de buitenkant van de deksel, onder de dikte door, en
 * 10 mm op de onderkant van de bak (de deksel dicht). b. lijm, de strook erboven, maten 10 · 10 · c. aandrukken.
 */
function evenwijdigeStrook(s: LinnenScharnier, blokken: Blok3D[], strookIds: Set<string>, gelegd: Set<string>, uit: Beelden, metLinnen: <T extends { blok: Blok3D }>(x: T) => T, naamVan: (id: string) => string, smal: number): void {
  const [ida, idb] = s.stroken.map((b) => b.id) as [string, string];
  const A = blokken.find((b) => b.id === ida);
  const B = blokken.find((b) => b.id === idb);
  if (!A || !B) return;
  const rest = blokken.filter((b) => !strookIds.has(b.id) || gelegd.has(b.id));
  // de strook komt van de kant waar hij zichtbaar is: van de kijker af gezien de normaal van zijn grootste vlak
  const vlak = (x: Blok3D) => {
    const m = [0, 1, 2].map((i) => x.max[i]! - x.min[i]!);
    const n: Vec3 = [0, 0, 0];
    n[m.indexOf(Math.min(...m))] = 1;
    return n;
  };
  const nA = vlak(A);
  const mA = middenVan([A]);
  const plaat = blokken.find((b) => b.id === s.platen[0])!;
  const naarBuiten = dot(min(mA, middenVan([plaat])), nA) >= 0 ? nA : maal(nA, -1);
  const til = 12;
  const boven = verplaats([A, B], maal(naarBuiten, til));
  const naam = `${naamVan(s.platen[0])}–${naamVan(s.platen[1])}`;
  const S = 10;
  const grootte = (p: Vec3[]) => lengte(min(p[1]!, p[0]!)) * lengte(min(p[2]!, p[1]!));
  const contact = contactVlakken([A, B], rest, true);
  /** Het lijmvlak van een helft op haar plaat: de normaal van die plaat (naar de strook toe). */
  const vlakBij = (h: Blok3D): Vec3 | undefined => [...contact].filter((k) => k.actie.blok === h.id).sort((x, y) => y.oppervlak - x.oppervlak)[0]?.gastheer.normaal;
  const [nVoor, nAchter] = [vlakBij(A), vlakBij(B)];
  // KH3, D-3, V927 (0.9.7, stap G, blinde lezer G-10): de camera kijkt in de hoek (of tegen de rand) tussen de twee platen, zodat beide
  // lijmvlakken te zien zijn; alleen tegen de eerste plaat aan lag de tweede achter de doos. De onderkant is van boven nooit te zien
  const kijk = eenheid(plus(nVoor ?? naarBuiten, nAchter ?? [0, 0, 0]));
  const teZien = (n: Vec3 | undefined): boolean => !n || n[1] > -0.5;
  const maten: BeeldMaat[] = [];
  for (const [h, n] of [[A, nVoor], [B, nAchter]] as const) {
    // V927: alleen een maat op een helft die in dit beeld te zien is; de zin noemt de andere ("op elke plaat")
    if (!teZien(n)) continue;
    // (ook een helft die met een open deur is meegedraaid: gemeten op haar eigen vlak, van rand tot rand)
    const f = vlakkenVan(h).map((v) => v.punten).filter((p) => p.length === 4).sort((x, y) => grootte(y) - grootte(x))[0];
    if (!f) continue;
    const zij = [0, 1, 2, 3].map((i) => ({ i, l: lengte(min(f[i]!, f[(i + 1) % 4]!)) })).sort((x, y) => x.l - y.l);
    const kort = zij[0]!.i;
    const half = (i: number): Vec3 => maal(plus(f[i % 4]!, f[(i + 1) % 4]!), 0.5);
    let [van, naar] = [half(kort + 3), half(kort + 1)];
    // de buitenstrook onder de bak: alleen het deel onder de bak (zonder de dikte van de deksel)
    // (V764, 0.9.7: niet bij de binnenstrook: beide helften liggen 10 op hun plaat, zoals de zin zegt; de maat toonde 8)
    const as = ([0, 1, 2] as const).find((i) => Math.abs(naar[i] - van[i]) > 0.5);
    if (h === B && s.zijde === "buiten" && as !== undefined && !h.vorm && plaat.max[as] - plaat.min[as] < 5) {
      if (van[as] > naar[as]) [van, naar] = [naar, van];
      if (plaat.max[as] > van[as] && plaat.max[as] < naar[as]) van[as] = plaat.max[as];
      else if (plaat.min[as] < naar[as] && plaat.min[as] > van[as]) naar[as] = plaat.min[as];
    }
    maten.push({ van, naar, waarde: Math.round(lengte(min(van, naar)) * 10) / 10, ...(s.zijde === "binnen" ? { getoond: smal } : {}), naam: "strook", ...(maten.length ? {} : { hoofd: true }), opzij: eenheid(min(f[(kort + 2) % 4]!, f[(kort + 1) % 4]!)) });
  }
  const b = uit.voeg({
    soort: "lijmen",
    // de plaat waar de tweede helft op ligt (binnen: de wand van de bak; buiten: de bodem of de achterwand)
    // L11-3 (0.9.7, stap G; V945): ligt de tweede helft onder de doos (D4), dan ligt zij deels op de bodem en deels op de rand van een wand
    // ernaast (8 + 2): de zin noemt "onder de doos", niet één plaat
    zin: zin(s.zijde === "binnen" ? "beeld.strookBinnenSmal" : teZien(nAchter) ? "beeld.strookBuitenEvenwijdig" : "beeld.strookBuitenOnder", { code: naam, a: naamVan(s.platen[0]), b: naamVan(opPlaat(B, rest, s.platen[0]) ?? s.platen[1]), maat: S }),
    noemt: [s.platen[0], s.platen[1], "rol.strook"],
    delen: [...delenVan(rest, (x) => (x.id === s.platen[0] || x.id === s.platen[1] ? "gastheer" : "rest")), ...delenVan(boven, () => "actie")].map(metLinnen),
    symbolen: [{ soort: "lijm" }],
    maten,
  });
  b.lijm = contact.map((k) => ({ blok: k.gastheer.blok, index: k.gastheer.index, punten: k.actie.punten }));
  b.beweging = { actie: [ida, idb], richting: maal(naarBuiten, -1), afstand: til, begin: middenVan(boven), eind: middenVan([A, B]) };
  const vp = voorPunt(boven, maal(naarBuiten, -1));
  b.pijlen.push({ soort: "recht", van: vp, naar: plus(vp, maal(naarBuiten, -1)), vast: "begin" });
  // V768 (0.9.7, stap C2; KH3, D-3): de camera kijkt tegen de kant aan waar de buitenstrook op komt (D2: de linker strook lag
  // achter de doos; alleen haar bovenrand was te zien en de loep toonde een lege plaat)
  // V927 (G-10): bij beide zijden, tegen beide platen aan
  b.kijkOp = kijk;
  gelegd.add(ida);
  gelegd.add(idb);
  const nu = blokken.filter((x) => !strookIds.has(x.id) || gelegd.has(x.id));
  const cc = uit.voeg({ soort: "aandrukken", zin: zin(s.zijde === "binnen" ? "beeld.strookAanBinnen" : "beeld.strookAanBuiten", { code: naam }), noemt: [naamVan(s.platen[0]), "rol.strook"], delen: delenVan(nu, (x) => (x.id === ida || x.id === idb ? "actie" : "rest")).map(metLinnen), symbolen: [{ soort: "aandrukken" }] });
  cc.kijkOp = kijk;
  const langs = langsVan(A);
  const l4 = breedteLangs(A, langs) * 0.2;
  const m0 = plus(middenVan([A]), maal(naarBuiten, 2));
  cc.pijlen.push({ soort: "zigzag", van: plus(m0, maal(langs, -l4)), naar: plus(m0, maal(langs, l4)) });
}

/** BB15: de kartonplaat (niet `niet`) waar een strookhelft het meest op ligt. */
function opPlaat(h: Blok3D, rest: Blok3D[], niet: string): string | undefined {
  const k = contactVlakken([h], rest.filter((x) => x.materiaal === "karton" && x.id !== niet && !x.volgt), true);
  const opp = (pts: Vec3[]) => {
    const lo = [0, 1, 2].map((i) => Math.min(...pts.map((p) => p[i]!)));
    const hi = [0, 1, 2].map((i) => Math.max(...pts.map((p) => p[i]!)));
    const m = [0, 1, 2].map((i) => hi[i]! - lo[i]!).sort((x, y) => y - x);
    return m[0]! * m[1]!;
  };
  return [...k].sort((x, y) => opp(y.actie.punten) - opp(x.actie.punten))[0]?.gastheer.blok;
}

/** De lange richting van een dun blok (zijn langste ribbe). */
function langsVan(b: Blok3D): Vec3 {
  const h = hoekenVan(b);
  let best: Vec3 = [1, 0, 0];
  let l = 0;
  for (const p of h) for (const q of h) {
    const d = min(q, p);
    const n = Math.hypot(...d);
    // alleen ribben (twee van de drie coördinaten in de eigen assen gelijk); de langste afstand tussen hoeken langs één as
    if (n > l && [0, 1, 2].filter((i) => Math.abs(d[i]!) < 1e-6).length >= 1) {
      l = n;
      best = eenheid(d);
    }
  }
  return best;
}

function omhullingRaakt(a: Blok3D, b: Blok3D): boolean {
  const ha = omhulling([a]);
  const hb = omhulling([b]);
  return [0, 1, 2].every((i) => ha.max[i]! > hb.min[i]! - 0.05 && ha.min[i]! < hb.max[i]! + 0.05);
}

/** De spleet tussen twee platen langs een richting (de kleinste afstand tussen hun hoeken langs d). */
function spleetTussen(a: Blok3D, b: Blok3D, d: Vec3): number {
  const wa = hoekenVan(a).map((p) => dot(p, d));
  const wb = hoekenVan(b).map((p) => dot(p, d));
  return Math.max(0, Math.min(...wb) - Math.max(...wa));
}

function overlapLangs(a: Blok3D, b: Blok3D, d: Vec3): number {
  const wa = hoekenVan(a).map((p) => dot(p, d));
  const wb = hoekenVan(b).map((p) => dot(p, d));
  return Math.min(Math.max(...wa), Math.max(...wb)) - Math.max(Math.min(...wa), Math.min(...wb));
}
