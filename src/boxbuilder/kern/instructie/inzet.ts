// H29, IZ10 (bouwplan 0.8.7, stap D): het eigen recept van de gevouwen inzet (niet de vouwreeks van de bekleding).
// Een stap van de soort `vouwkarton`, één handeling per beeld: (a) snijd de omtrek · (b) snijd de uitsnedes · (c) ril de
// vouwlijnen · (d) vouw de zijden om · (e) lijm de vier lijmlippen. De samenvoeging "inzet plaatsen" doet (f) zet de
// inzet in de cel en (g) controleer (met een voorwerp: leg het erin). Zonder uitsnede vervalt (b) (voorlopig, V156).
// Het vel ligt plat op de tafel (x langs de lengte van de uitslag, −z = achter); bij (d) en (e) ligt het plateau op de
// tafel en staan de zijden omhoog. Geen DOM.
import { gevouwenHoogte, stukken, uitsnedeGeometrie, type Punt } from "../bouwstenen/inzet";
import { inzetBlokken, lipBlok, type InzetSoort } from "../modulair/module/inzet";
import type { Ontwerp } from "../ontwerp";
import { vouwkartonVan } from "../vouwkarton";
import { prismaBlok, type Blok3D, type Vec3 } from "../ruimte";
import { standVan, tafelHoeken } from "../stand";
import { afstandVan, baanVrij, contactVlakken, middenVan, plus, voorPunt } from "./geometrie";
import { vlakkenVan } from "../zicht";
import type { Beeld, BeeldDeel, BeeldMaat, DeelRol, Materiaal, Richtlijn } from "./handeling";
import { Beelden, delenVan, g, richtlijnen, zijvlakMet, zin, type ReceptContext } from "./recept";
import { vouwVan } from "./vouw";

/** Iets boven het vel: zo liggen de lijnen op het vel vóór het vlak (TV2). */
const ZICHT = 0.05;

/** IZ10 (g): de kleur van een voorwerp in de beelden (geen materiaal van de doos). */
export const VOORWERP_KLEUR = "#8fa9bf";

/** Het vouwkarton van een inzet als materiaal van elk zijvlak (IZ2: de kleur van het materiaal is de kleur van de inzet). */
function deel(b: Blok3D, rol: DeelRol, stap: number, kleur: string): BeeldDeel {
  const materiaal: Materiaal = { soort: "papier", rol: "vouwkarton", kleur, vlak: "", stap };
  return { blok: b, rol, bekleed: vlakkenVan(b).map((v) => ({ index: v.index, materiaal })) };
}

/** De soort inzet van een stap (het onderdeel) of van een samenvoeging (het laatste deel). */
export function inzetVan(c: ReceptContext): InzetSoort | undefined {
  const id = c.stap.onderdeel ?? c.samenvoegingen.find((x) => x.id === c.stap.samenvoeging)?.delen.at(-1);
  return c.r.modulair?.inzetten?.find((z) => z.id === id);
}

/** MD21: de kleur van het vouwkarton van een inzet (uit de papiersoorten van het ontwerp, anders de standaard). */
export function vouwkartonKleur(o: Ontwerp, z: Pick<InzetSoort, "materiaal">): string {
  // (BC13, BT3: gebroken wit ligt dicht bij karton: de beelden krijgen een patroon)
  return vouwkartonVan(o, z.materiaal).kleur;
}
export const kleurVan = (c: ReceptContext, z: InzetSoort): string => vouwkartonKleur(c.o, z);

/** De blokken van het eerste exemplaar, omgekeerd op de tafel: het plateau onder, de zijden en de lippen omhoog, de hoek op de oorsprong. */
function omgekeerd(z: InzetSoort): Blok3D[] {
  return inzetBlokken(z.id, z.code, z.maten, z.uitsnedes, [0, 0, 0], "omgekeerd");
}

/** H29, IZ10 (a)–(e): de beelden van de stap "inzet maken". */
export function inzetStap(c: ReceptContext): Beeld[] {
  const z = inzetVan(c);
  if (!z) throw new Error(`H29, IZ10: geen inzet bij de stap ${c.stap.id}`);
  const stap = c.stap.nummer;
  const kleur = kleurVan(c, z);
  const uit = new Beelden(c, `${z.id}.maken`);
  const u = z.uitslag;
  const d = z.maten.dikte;
  // het vel op de tafel: (u, v) van de uitslag → (x, −z); de voorrand (v = 0) vóór
  const W = (p: [number, number], y = d + ZICHT): Vec3 => [p[0], y, u.breedte - p[1]];
  const vel = prismaBlok(`${z.id}.vel`, z.code, "inzet", 1, u.omtrek.map(([x, y]) => [x, u.breedte - y]), 0, d);
  const velDeel = (rol: DeelRol) => [deel(vel, rol, stap, kleur)];
  // een open lijn (een gesloten lijn herhaalt haar eerste punt)
  const lijnen = (punten: Punt[], ril = false): Richtlijn[] => punten.slice(0, -1).map((p, i) => ({ van: W(p), naar: W(punten[i + 1]!), ...(ril ? { ril: true as const } : {}) }));
  const sneden = u.uitsnedes.flatMap((x) => x.snij.flatMap((l) => lijnen(l)));
  // het vel met de gaten die eruit zijn (IZ4: open uitsnede, vingeruitsparing, open midden): stukken van één vel
  const velMet = (gaten: Punt[][]) =>
    gaten.length === 0 ? [vel] : stukken(u.omtrek, gaten).map((p, k) => ({ ...prismaBlok(`${z.id}.vel.${k + 1}`, z.code, "inzet", 1, p.map(([x, y]) => [x, u.breedte - y] as [number, number]), 0, d), stuk: `${z.id}.vel` }));
  const uitGaten = u.uitsnedes.flatMap((x) => x.gaten);
  // IZ6: na (b) zijn de lippen los gesneden: zij liggen plat in hun gat, elk een eigen deel (de sneden zijn hun randen)
  const platteLippen = u.uitsnedes.flatMap((x, i) => x.lippen.map((l, k) => prismaBlok(`${z.id}.lip${i + 1}.${k + 1}`, z.code, "inzet", 1, l.vlak.map(([px, py]) => [px, u.breedte - py] as [number, number]), 0, d)));
  const gesneden = platteLippen.length ? [...velMet(u.uitsnedes.map((x) => x.omtrek)), ...platteLippen] : velMet(uitGaten);
  // HS20: de zin noemt de inzet met zijn code (VK1), zoals elk ander deel
  const naam = { naam: z.code };

  // a. de omtrek snijden (IZ9: snijlijn vol): de maat van de uitslag
  // KH2 (blinde lezer E2): tot het omdraaien ligt de inzet met zijn bovenkant (het plateau) op de tafel: de kubus toont B onder
  // V718 (0.9.7, stap C1; O-091-2 nr. 14): l × b is de omtrek over alles, met de zijden
  const a = uit.voeg({ omgedraaid: true, soort: "snijden", zin: zin("beeld.inzetOmtrek", { l: g(u.lengte), b: g(u.breedte), ...naam }), noemt: [z.code], delen: velDeel("actie"), symbolen: [{ soort: "snijden" }] });
  // HS23 (bouwplan 0.8.8, blinde lezer; V233): de uitslag is een kruis; de hoeken van de omhulling zijn weggesneden. De maten
  // lopen tussen echte randen: l van de linker- tot de rechterzijde (op de voorste hoek van de zijden), b van de voor- tot
  // de achterzijde (op de rechter hoek van de voorzijde)
  const opRand = (as: 0 | 1, w: number) => u.omtrek.filter((p) => Math.abs(p[as] - w) < 1e-6);
  const vL = Math.min(...opRand(0, 0).map((p) => p[1]));
  const uV = Math.max(...opRand(1, 0).map((p) => p[0]));
  a.maten = [
    { van: W([0, vL], d), naar: W([u.lengte, vL], d), waarde: u.lengte, naam: "l", hoofd: true, opzij: [0, 0, 1] },
    { van: W([uV, 0], d), naar: W([uV, u.breedte], d), waarde: u.breedte, naam: "b", opzij: [1, 0, 0] },
  ];
  a.actieNaam = { code: z.code };

  // b. de uitsnedes snijden (IZ9, V148): twee plaatsmaten vanaf de rillijnen en de maat
  if (u.uitsnedes.length) {
    // de maten van de grootste uitsnede (blinde lezer: bij een kleine uitsnede vallen de getallen op elkaar)
    const s = u.uitsnedes.reduce((a, x) => (x.l * x.b > a.l * a.b ? x : a));
    const meer = u.uitsnedes.length > 1;
    // wat eruit gaat, ligt opgetild boven zijn gat (BC11: het beeld verschilt van a); de lippen blijven in het vel
    const til = 12;
    const los = uitGaten.map((x, i) => prismaBlok(`${z.id}.uitsnede${i + 1}`, z.code, "inzet", 1, x.map(([px, py]) => [px, u.breedte - py] as [number, number]), til, til + d));
    // V718 (0.9.7, stap C1; O-091-2 nr. 7, 12): x en y lopen vanaf de linker en de voorste rillijn (niet vanaf de rand van het vel)
    const b = uit.voeg({ omgedraaid: true, soort: "snijden", zin: zin(meer ? "beeld.inzetUitsnedes" : s.svgNaam !== undefined ? "beeld.inzetUitsnedeSvg" : "beeld.inzetUitsnede", { n: u.uitsnedes.length, l: g(s.l), b: g(s.b), x: g(s.links), y: g(s.voor) }), noemt: [z.code], delen: [...gesneden.map((x) => deel(x, "actie", stap, kleur)), ...los.map((x) => deel(x, "actie", stap, kleur))], symbolen: [{ soort: "snijden" }] });
    b.pijlen = los.map((x) => {
      const m: Vec3 = [(x.min[0] + x.max[0]) / 2, d, (x.min[2] + x.max[2]) / 2];
      return { soort: "recht" as const, van: m, naar: [m[0], til - 1, m[2]] as Vec3, vast: "begin" as const };
    });
    // blinde lezer D-6: de rillijnen al gestreept in (b), zodat de plaatsmaten een beginlijn hebben (V148)
    b.richtlijnen = [...u.ril.slice(0, 4).map((l) => ({ van: W(l.a), naar: W(l.b), ril: true as const })), ...sneden];
    const p0 = u.plateau;
    const hoek: [number, number] = [p0.x + s.links, p0.y + s.voor];
    // blinde lezer (stap D): de maten komen samen in de hoek linksvoor van het gat, elk getal aan een eigen kant: x links
    // (het getal vóór de lijn), y voor en b langs de linkerrand (het getal rechts van de lijn), l langs de voorrand. De loep toont de hoek.
    const maten: BeeldMaat[] = [
      { van: W([p0.x, hoek[1]]), naar: W(hoek), waarde: s.links, naam: "x", opzij: [0, 0, 1] },
      { van: W([hoek[0], p0.y]), naar: W(hoek), waarde: s.voor, naam: "y", hoofd: true, opzij: [1, 0, 0] },
      { van: W(hoek), naar: W([hoek[0], hoek[1] + s.b]), waarde: s.b, naam: "b", opzij: [1, 0, 0] },
      // blinde lezer (stap E): l langs de achterrand van het gat, weg van y (bij een smalle uitsnede lagen 52 en 82 op elkaar)
      { van: W([hoek[0], hoek[1] + s.b]), naar: W([hoek[0] + s.l, hoek[1] + s.b]), waarde: s.l, naam: "l", opzij: [0, 0, -1] },
    ];
    b.maten = maten;
    if (s.svgNaam !== undefined && s.omtrek.length >= 3) {
      // H27.27, VV7 (V368): een ingelezen vorm (bron "svg"): de echte omtrek (de punten van de parser, al getekend als
      // snede) vervangt de omvattende rechthoek als richtlijn. BC37 (HS23, V233): elke maat eindigt op een rillijn of op
      // een korte peillijn uit een uiterst punt van de omtrek.
      // V437 (O-094-16, akkoord bij STOP 3): x, y en b vormen één ketting (SH3b), zoals bij de rechthoek (0.9.2): de hoek is
      // (linkse punt, voorste punt). x van de linker rillijn tot de hoek, y van de voorste rillijn tot de hoek, b van de hoek
      // tot de hoogte van het achterste punt. Dan staat x in dezelfde loep als y en b (in de print 1:1 viel x, korter dan
      // 8 mm op papier, buiten de loep). l blijft zoals in V368: van het linkse punt tot een peillijn uit het rechtse punt
      // (langs de achterkant gaf BC39 meer bevindingen in modulair-svg-009 en -010). Langs de voorste rillijn gemeten werd
      // de ketting te lang voor de loep bij 2:1.
      const uiterst = (f: (p: Punt) => number) => s.omtrek.reduce((a, p) => (f(p) < f(a) - 1e-9 ? p : a));
      const lp = uiterst((p) => p[0]);
      const rp = uiterst((p) => -p[0]);
      const vp = uiterst((p) => p[1]);
      const ap = uiterst((p) => -p[1]);
      const hoekV: Punt = [lp[0], vp[1]];
      const hoekA: Punt = [lp[0], ap[1]];
      const hoekR: Punt = [rp[0], lp[1]];
      b.maten = [
        { van: W([p0.x, hoekV[1]]), naar: W(hoekV), waarde: s.links, naam: "x", opzij: [0, 0, 1] },
        { van: W([hoekV[0], p0.y]), naar: W(hoekV), waarde: s.voor, naam: "y", hoofd: true, opzij: [1, 0, 0] },
        { van: W(hoekV), naar: W(hoekA), waarde: s.b, naam: "b", opzij: [1, 0, 0] },
        { van: W(lp), naar: W(hoekR), waarde: s.l, naam: "l", opzij: [0, 0, -1] },
      ];
      // de peillijnen: van het voorste, het achterste en het rechtse punt tot de maat (het linkse punt ligt op de lijn van b)
      for (const [van, naar] of [[vp, hoekV], [ap, hoekA], [rp, hoekR]] as [Punt, Punt][])
        if (Math.hypot(naar[0] - van[0], naar[1] - van[1]) > 1e-6) b.richtlijnen.push({ van: W(van), naar: W(naar) });
    } else if (s.vorm !== "rechthoek" && s.vorm !== "afgerond") {
      // HS23, BC37 (bouwplan 0.8.8; V233): bij een uitsnede die geen rechthoek is (ovaal, cirkel, veelhoek)
      // liggen de hoek en de zijden van de maten niet op de snede: de omvattende rechthoek is een richtlijn (hoek naar hoek)
      const q: [number, number][] = [hoek, [hoek[0] + s.l, hoek[1]], [hoek[0] + s.l, hoek[1] + s.b], [hoek[0], hoek[1] + s.b]];
      b.richtlijnen.push(...q.map((p, i) => ({ van: W(p), naar: W(q[(i + 1) % 4]!) })));
    }
    b.actieNaam = { code: z.code };
  }

  // c. de vouwlijnen rillen (IZ9: rillijnen gestreept), met de maat van een zijde
  const cc = uit.voeg({ omgedraaid: true, soort: "aandrukken", zin: zin("beeld.inzetRillen", { z: String(z.maten.zijde).replace(".", ",") }), noemt: [z.code], delen: (u.uitsnedes.length ? gesneden : [vel]).map((x) => deel(x, "actie", stap, kleur)), symbolen: [{ soort: "ril" }] });
  // de rillijnen gestreept (ook die van de lippen, IZ6); de sneden van (b) blijven zichtbaar
  cc.richtlijnen = [...u.ril.map((l) => ({ van: W(l.a), naar: W(l.b), ril: true as const })), ...u.uitsnedes.flatMap((x) => x.ril.flatMap((l) => lijnen(l, true))), ...sneden];
  cc.maten = [{ van: W([u.plateau.x + u.plateau.lengte / 2, 0], d), naar: W([u.plateau.x + u.plateau.lengte / 2, u.plateau.y]), waarde: z.maten.zijde, naam: "z", hoofd: true, opzij: [1, 0, 0] }];
  cc.actieNaam = { code: z.code };

  // IZ10, IZ6: met lippen, tussen (c) en (d): vouw de lippen om, naar dezelfde kant als de zijden (op de tafel: omhoog)
  const lippen = u.uitsnedes.flatMap((x, i) => x.lippen.map((l, k) => ({ l, id: `${z.id}.lip${i + 1}.${k + 1}` })));
  if (lippen.length) {
    const naarVel = ([px, py]: Punt): [number, number] => [px, u.breedte - py];
    const staand = lippen.map(({ l, id }) => lipBlok(id, z.code, l, naarVel, d, false, d));
    const open = velMet(u.uitsnedes.map((x) => x.omtrek));
    const lp = uit.voeg({ omgedraaid: true, soort: "vouwen", zin: zin("beeld.inzetLippen", { n: lippen.length }), noemt: [], delen: [...open.map((x) => deel(x, "gastheer", stap, kleur)), ...staand.map((x) => deel(x, "actie", stap, kleur))] });
    // per uitsnede één pijl: van plat in het vel naar haaks omhoog, bij de eerste lip
    lp.pijlen = u.uitsnedes.flatMap((x) => {
      const l = x.lippen[0];
      if (!l) return [];
      const [A, B] = l.vouw;
      const M: Punt = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
      const c0 = l.vlak.reduce((m, p) => [m[0] + p[0] / l.vlak.length, m[1] + p[1] / l.vlak.length], [0, 0]);
      const dl = Math.hypot(c0[0] - M[0], c0[1] - M[1]) || 1;
      const n: Punt = [(c0[0] - M[0]) / dl, (c0[1] - M[1]) / dl];
      const k = l.lengte;
      const op = (f: number): [number, number] => naarVel([M[0] + n[0] * k * f, M[1] + n[1] * k * f]);
      const [vx, vz] = op(0.8);
      const [wx, wz] = op(0.55);
      const [nx, nz] = op(0.08);
      return [{ soort: "boog" as const, van: [vx, d, vz] as Vec3, via: [wx, k * 0.55, wz] as Vec3, naar: [nx, k * 0.85, nz] as Vec3 }];
    });
    lp.actieNaam = { code: z.code };
    // VT1 (0.9.0): elke lip heeft haar vouwlijn: van plat in het vel naar haaks omhoog
    lp.vouwen = lippen.flatMap(({ l }) => {
      const [A, B] = l.vouw;
      const M: Punt = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
      const c0 = l.vlak.reduce((m, p) => [m[0] + p[0] / l.vlak.length, m[1] + p[1] / l.vlak.length], [0, 0]);
      const [ax, az] = naarVel(A);
      const [bx, bz] = naarVel(B);
      const [mx, mz] = naarVel(M);
      const [cx, cz] = naarVel(c0 as Punt);
      const v = vouwVan([ax, d, az], [bx, d, bz], [cx, d, cz], [mx, d + l.lengte / 2, mz]);
      return v ? [v] : [];
    });
  }

  // d. de vier zijden omvouwen langs de rillijnen; het plateau ligt plat op de tafel
  const om = omgekeerd(z);
  const L = z.maten.plateau.lengte;
  const B = z.maten.plateau.breedte;
  // HS15, V205: de echte hoogte van de gevouwen inzet
  const H = gevouwenHoogte(z.maten);
  const dd = uit.voeg({ omgedraaid: true, soort: "vouwen", zin: zin("beeld.inzetVouwen", naam), noemt: [], delen: om.map((b) => deel(b, "actie", stap, kleur)) });
  // de pijlen: de voorzijde en de rechterzijde gaan van plat (op de tafel) naar haaks omhoog
  dd.pijlen = [
    { soort: "boog", van: [L / 2, d, B + H * 0.8], via: [L / 2, H * 0.6, B + H * 0.6], naar: [L / 2, H * 0.85, B + 1] },
    { soort: "boog", van: [L + H * 0.8, d, B / 2], via: [L + H * 0.6, H * 0.6, B / 2], naar: [L + 1, H * 0.85, B / 2] },
  ];
  dd.actieNaam = { code: z.code };
  // VT1 (0.9.0): de vier rillijnen rond het plateau: elke zijde gaat van plat naar haaks omhoog
  dd.vouwen = (
    [
      [[0, d, B], [L, d, B], [L / 2, d, B + H / 2], [L / 2, H / 2, B]],
      [[L, d, 0], [L, d, B], [L + H / 2, d, B / 2], [L, H / 2, B / 2]],
      [[0, d, 0], [L, d, 0], [L / 2, d, -H / 2], [L / 2, H / 2, 0]],
      [[0, d, 0], [0, d, B], [-H / 2, d, B / 2], [0, H / 2, B / 2]],
    ] as [Vec3, Vec3, Vec3, Vec3][]
  ).flatMap(([p, q, voor, na]) => {
    const v = vouwVan(p, q, voor, na);
    return v ? [v] : [];
  });

  // e. de vier lijmlippen lijmen: aan de binnenkant van de korte zijden (V143), en aandrukken
  const lang = L >= B;
  const kort = om.filter((b) => (lang ? /\.(links|rechts)$/ : /\.(achter|voor)$/).test(b.id));
  const lip = z.maten.lijmlip;
  const lijm = kort.flatMap((b) => {
    const binnen: Vec3 = lang ? (b.id.endsWith(".links") ? [1, 0, 0] : [-1, 0, 0]) : b.id.endsWith(".achter") ? [0, 0, 1] : [0, 0, -1];
    const index = zijvlakMet(b, binnen);
    if (index === undefined) return [];
    const vlak = lang ? (binnen[0] > 0 ? b.max[0] : b.min[0]) : binnen[2] > 0 ? b.max[2] : b.min[2];
    const y0 = H - lip.lengte;
    const y1 = H;
    const strook = (a0: number, a1: number): Vec3[] => (lang ? [[vlak, y0, a0], [vlak, y0, a1], [vlak, y1, a1], [vlak, y1, a0]] : [[a0, y0, vlak], [a1, y0, vlak], [a1, y1, vlak], [a0, y1, vlak]]);
    const [p, q] = lang ? [b.min[2], b.max[2]] : [b.min[0], b.max[0]];
    return [{ blok: b.id, index, punten: strook(p, p + lip.breedte) }, { blok: b.id, index, punten: strook(q - lip.breedte, q) }];
  });
  const e = uit.voeg({ omgedraaid: true, soort: "lijmen", zin: zin("beeld.inzetLijmlippen", { l: g(lip.lengte), b: g(lip.breedte) }), noemt: [], delen: om.map((b) => deel(b, kort.includes(b) ? "gastheer" : "actie", stap, kleur)), symbolen: [{ soort: "lijm" }, { soort: "aandrukken" }] });
  e.lijm = lijm;
  e.doel = lijm.map((x) => ({ blok: x.blok, index: x.index }));
  // HS24 (bouwplan 0.8.8, blinde lezer D-1, L-4): de loep staat op één lijmlip (een punt van het vlak), ten minste 3:1,
  // met de arcering van de lijm en "× 4"
  e.loepPunten = lijm[0]?.punten;
  e.loepMin = 3;
  e.loepAantal = lijm.length;

  // f. omdraaien: het plateau komt boven, de zijden omlaag (blinde lezer, stap D: zonder dit beeld staat de inzet in
  // "inzet in vak" ineens omgekeerd)
  const rechtop = inzetBlokken(z.id, z.code, z.maten, z.uitsnedes, [0, 0, 0], "dicht");
  uit.voeg({
    soort: "omdraaien",
    zin: zin("beeld.inzetOmdraaien", naam),
    noemt: [],
    delen: rechtop.map((b) => deel(b, "actie", stap, kleur)),
    symbolen: [{ soort: "omdraaien" }],
    // blinde lezer (stap E): de pijl vóór de inzet, zodat "180°" niet over een uitsnede valt
    pijlen: [{ soort: "draai", van: [0, H * 0.3, B + 20], naar: [L, H * 0.3, B + 20], tekst: "180°" }],
  }).actieNaam = { code: z.code };
  return uit.lijst;
}

/** Een blok verschoven (ook zijn prisma). */
function verschuifBlok(b: Blok3D, v: Vec3): Blok3D {
  return { ...b, min: plus(b.min, v), max: plus(b.max, v), ...(b.prisma ? { prisma: { as: b.prisma.as, punten: b.prisma.punten.map(([p, q]) => [p + v[0], q + v[2]] as [number, number]) } } : {}) };
}

/** IZ10 (g): een voorwerp heeft zijn eigen kleur (het is geen vouwkarton). */
function voorwerpDeel(b: Blok3D, stap: number): BeeldDeel {
  const materiaal: Materiaal = { soort: "papier", rol: "voorwerp", kleur: VOORWERP_KLEUR, vlak: "", stap };
  return { blok: b, rol: "actie", bekleed: vlakkenVan(b).map((v) => ({ index: v.index, materiaal })) };
}

/**
 * IZ5, IZ7, IZ10 (g): de voorwerpen in de inzetten, in de dichte stand: de vorm van het voorwerp (zonder speling) in het
 * midden van zijn uitsnede. Met lippen hangt het half in het plateau (V144); open zakt het tot de vloer van de cel.
 */
function voorwerpBlokken(z: InzetSoort, actie: Blok3D[]): { blok: Blok3D; naam: string }[] {
  const d = z.maten.dikte;
  return z.exemplaren.flatMap((e, ei) => {
    const eigen = actie.filter((b) => e.blokken.includes(b.id));
    if (eigen.length === 0) return [];
    const x0 = Math.min(...eigen.map((b) => b.min[0]));
    const z1 = Math.max(...eigen.map((b) => b.max[2]));
    const vloer = Math.min(...eigen.map((b) => b.min[1]));
    const top = Math.max(...eigen.map((b) => b.max[1]));
    return z.uitsnedes.flatMap((u, i) => {
      const v = u.voorwerp;
      if (!v) return [];
      const vorm = v.vorm === "veelhoek" ? "rechthoek" : v.vorm;
      const voet = uitsnedeGeometrie({ vorm, x: u.x, y: u.y, l: v.l, b: v.b, soort: "open", ...(u.draai ? { draai: u.draai } : {}), ...(u.straal && vorm === "afgerond" ? { straal: u.straal } : {}) }, z.maten.hoogte).omtrek;
      const onder = u.soort === "lippen" && u.vorm !== "veelhoek" ? top - v.h / 2 : vloer;
      const punten = voet.map(([px, py]) => [x0 + d / 2 + px, z1 - d / 2 - py] as [number, number]);
      return [{ blok: { ...prismaBlok(`voorwerp.${z.id}.${ei + 1}.${i + 1}`, "", "voorwerp", 1, punten, onder, onder + v.h), materiaal: "papier" as const }, naam: v.naam }];
    });
  });
}

const OMHOOG: Vec3 = [0, 1, 0];
const OMLAAG: Vec3 = [0, -1, 0];

/**
 * H29, IZ10 (f), (g), IZ14: de samenvoeging "inzet plaatsen". (f) De inzet (rechtop) komt van boven recht in zijn vak,
 * zonder lijm: pijl, richtlijnen, het doel is de vloer van de cel; de wanden die het doel bedekken zijn laag afgesneden
 * (KH5a). (g) Controleer of hij vlak staat (met een voorwerp, stap E: leg het erin).
 */
export function inzetPlaatsen(c: ReceptContext): Beeld[] {
  const z = inzetVan(c);
  if (!z) throw new Error(`H29, IZ10: geen inzet bij de stap ${c.stap.id}`);
  const stap = c.stap.nummer;
  const kleur = kleurVan(c, z);
  const uit = new Beelden(c, `samen.inzetPlaatsen.${z.id}`);
  const zicht = new Set(c.stap.zichtbaar);
  // een scharnierdoos ligt open op de tafel (zoals "bak passen", MR24); alleen de scharnieren van de doos zelf
  const hangt = (c.r.scharnieren ?? []).some((x) => !x.module);
  const stand = standVan(c.r, hangt ? { open: 1, lades: {}, deksel: 0, scharnieren: tafelHoeken(c.r, c.alle) } : { open: 0, lades: {}, deksel: 0 }, c.alle).filter((b) => zicht.has(b.id));
  const ids = new Set(z.exemplaren.flatMap((e) => e.blokken));
  const actie = stand.filter((b) => ids.has(b.id));
  const rest = stand.filter((b) => !ids.has(b.id));
  if (actie.length === 0) return [];
  const d = afstandVan(actie, rest, OMHOOG);
  const botst = baanVrij(actie, rest, OMHOOG, d);
  if (botst) throw new Error(`HM2: geen vrije baan (${botst}) voor inzet plaatsen ${z.id}`);
  const begin = actie.map((b) => ({ ...b, min: plus(b.min, [0, d, 0]), max: plus(b.max, [0, d, 0]) }));
  const meer = z.exemplaren.length > 1;
  // HS20: de zin noemt de inzet met zijn code
  const naam = { actie: z.code };
  const vak = [...new Set(z.exemplaren.map((e) => e.vak))].join(", ");
  // f. de inzet recht in het vak, zonder lijm
  const f = uit.voeg({
    soort: "plaatsen",
    zin: zin(meer ? "beeld.inzetInVakken" : "beeld.inzetInVak", { vak, s: g(z.maten.speling), ...naam }),
    noemt: [],
    delen: [...delenVan(rest, () => "rest"), ...begin.map((b) => deel(b, "actie", stap, kleur))],
  });
  f.beweging = { actie: actie.map((b) => b.id), richting: OMLAAG, afstand: d, begin: middenVan(begin), eind: middenVan(actie) };
  // het doel: de vloer van de cel onder elke inzet
  const rust = contactVlakken(actie, rest, false, 1).filter((k) => k.normaal[1] > 0.5);
  f.doel = rust.map((k) => ({ blok: k.gastheer.blok, index: k.gastheer.index }));
  f.inBak = true;
  for (const e of z.exemplaren) {
    const boven = begin.filter((b) => e.blokken.includes(b.id));
    const op = actie.filter((b) => e.blokken.includes(b.id));
    const vp = voorPunt(boven, OMLAAG);
    f.pijlen.push({ soort: "recht", van: vp, naar: plus(vp, OMLAAG), vast: "begin" });
    f.richtlijnen.push(...richtlijnen(boven, op, OMLAAG));
  }
  f.actieNaam = { code: z.code };
  // g. IZ10: met een voorwerp: leg het erin en controleer; zonder: controleer dat de inzet vlak op de vloer staat
  const voorwerpen = voorwerpBlokken(z, actie);
  if (voorwerpen.length) {
    const vb = voorwerpen.map((x) => x.blok);
    // blinde lezer (stap E): de voorwerpen beginnen boven de rand van de doos (een laag voorwerp leek anders plat in het gat)
    const dv = Math.max(afstandVan(vb, stand, OMHOOG), Math.max(...stand.map((b) => b.max[1])) - Math.min(...vb.map((b) => b.min[1])) + 10);
    const boven = vb.map((b) => verschuifBlok(b, [0, dv, 0]));
    const per = voorwerpen.length / z.exemplaren.length;
    const gv = uit.voeg({
      soort: "plaatsen",
      zin: per > 1 ? zin("beeld.inzetVoorwerpen", { n: per }) : zin("beeld.inzetVoorwerp", { voorwerp: voorwerpen[0]!.naam }),
      noemt: [],
      delen: [...delenVan(rest, () => "rest"), ...actie.map((b) => deel(b, "gastheer", stap, kleur)), ...boven.map((b) => voorwerpDeel(b, stap))],
    });
    gv.beweging = { actie: vb.map((b) => b.id), richting: OMLAAG, afstand: dv, begin: middenVan(boven), eind: middenVan(vb) };
    for (let i = 0; i < vb.length; i++) {
      const vp = voorPunt([boven[i]!], OMLAAG);
      gv.pijlen.push({ soort: "recht", van: vp, naar: plus(vp, OMLAAG), vast: "begin" });
      gv.richtlijnen.push(...richtlijnen([boven[i]!], [vb[i]!], OMLAAG));
    }
    // het doel: de bovenkant van het plateau rond de uitsnede (KH4: open zakt het voorwerp tot de vloer, die ligt onder het plateau)
    gv.doel = actie.filter((b) => /\.plateau(\.\d+)?$/.test(b.id)).flatMap((b) => {
      const index = zijvlakMet(b, OMHOOG);
      return index === undefined ? [] : [{ blok: b.id, index }];
    });
    gv.inBak = true;
    gv.actieNaam = { sleutel: "rolkort.voorwerp" };
    return uit.lijst;
  }
  const gg = uit.voeg({ soort: "controleren", zin: zin("beeld.inzetControle", naam), noemt: [], delen: [...delenVan(rest, () => "rest"), ...actie.map((b) => deel(b, "actie", stap, kleur))], symbolen: [{ soort: "haaks" }] });
  gg.inBak = true;
  gg.actieNaam = { code: z.code };
  return uit.lijst;
}
