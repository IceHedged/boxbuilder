// H15.3: uitslagen van de nieuwe vlaktypen (vanaf 0.3): strook rondom met eigen wandmaten, verborgen
// onderrand en opening (BK1), strook om 3 wanden (wand-3), binnen-kruis (ook zonder arm), kast binnen,
// schotpapier, ladefront (BK2) en vrije plaat (BK3). Zuiver, geen DOM. Alle maten in mm.
// Coördinaten zoals in uitslag.ts: x naar rechts, y naar beneden, oorsprong linksboven.
import { STROOK_PER_KANT } from "../scharnieren";
import {
  armFlappen,
  armHulpvouwen,
  armOmtrek,
  armVouwen,
  bouwBodem,
  bouwKruis,
  bouwStrook,
  bouwStukPerStuk,
  NADEN,
  naarXY,
  normaliseer,
  spiegel as spiegelUV,
  STROOK_OVERLAP,
  STROOK_OVERMAAT,
  OVERMAAT,
  zijprofiel,
  zonderDubbel,
  type Arm,
  type Laag,
  type Lijn,
  type Maat,
  type Punt,
  type Uitslagdeel,
} from "../uitslag";
import type { Opening } from "./vlakken";
import { gatFlappen, gatLijnen, rechthoekLangsAssen, uitPunten, vrijeOpening, vrijeSneden, vrijGatLijnen } from "../bouwstenen/opening";
import { BOOG_VV2, omtrekVan, type Vorm } from "../bouwstenen/vorm";
import { BOOGSTAP } from "../templates/d7-middenklep";

/** Wandmaten van een bak, in de volgorde van de strook: achter, rechts, voor, links (F5: elk zijn eigen maat). */
export type Wandmaten = [number, number, number, number];

const rechthoek = (b: number, h: number): Punt[] => [
  { x: 0, y: 0 },
  { x: b, y: 0 },
  { x: b, y: h },
  { x: 0, y: h },
];

/**
 * H2 strook rondom, uitgebreid (H15.3): eigen lengte per wand (F5), onderrand met omslag of verborgen
 * (alleen 2 mm overmaat, na drogen gelijk snijden; geen losse bodem) en openingen (BK1).
 * Zonder uitbreiding precies `bouwStrook`.
 */
export function strookRondom(
  laag: Laag,
  Lo: number,
  Wo: number,
  m: Maat,
  opties: { wanden?: Wandmaten; onder?: "omslag" | "verborgen"; openingen?: Opening[]; naadVast?: boolean } = {},
): Uitslagdeel[] {
  const onder = opties.onder ?? "omslag";
  // LK1, BK1 (0.9.5, herstel na de controle van stap G; V488): ontbreekt een wand helemaal (`weg`: de opening van een
  // LK-groep loopt van de onderrand tot de bovenrand), dan is het vel een strook om de drie andere wanden, vanaf de wand
  // na de opening, zonder naad; aan elk eind gaat het papier om de kopse kant van de wand (t) en o naar binnen
  const wegOp = opties.openingen?.filter((op) => op.weg).length === 1 ? opties.openingen.find((op) => op.weg) : undefined;
  const openingen = (opties.openingen ?? []).filter((op) => op !== wegOp);
  const gewoon = !wegOp && (!opties.wanden || opties.wanden.every((w, i) => w === [Lo, Wo, Lo, Wo][i]));
  if (gewoon && onder === "omslag" && openingen.length === 0) return bouwStrook(laag, Lo, Wo, m);

  const alle = opties.wanden ?? [Lo, Wo, Lo, Wo];
  const rondom = ["achter", "rechts", "voor", "links"] as const;
  // PH-095-3 (0.9.7, stap C1; V662, V677; H2, V505): de overlap van 5 gaat om de hoek van de naad op de laatste wand van de
  // strook. Begint daar binnen 5 van de hoek een opening (een volle opening: de kop van de wand is t breed), dan hing de
  // overlap in de opening. De naad gaat dan naar een hoek waar dat niet zo is: eerst achter-rechts, dan voor-links, dan
  // voor-rechts; de maat van het vel blijft. Heeft elke hoek zo'n opening, dan is de overlap t breed (de kop van de wand).
  // `naadVast`: het vel wordt daarna op de hoek met een scharnier geknipt (V597) en heeft dan geen overlap.
  const inOverlap = (w: Opening["wand"]) => openingen.some((op) => op.wand === w && (op.x0 === undefined ? m.t : op.x0) < STROOK_OVERLAP - 1e-6);
  const begin = wegOp || opties.naadVast ? 0 : [0, 1, 3, 2].find((k) => !inOverlap(rondom[(k + 3) % 4]!));
  const overlap = begin === undefined ? Math.min(STROOK_OVERLAP, m.t) : STROOK_OVERLAP;
  const kanten = wegOp ? [1, 2, 3].map((k) => rondom[(rondom.indexOf(wegOp.wand) + k) % 4]!) : rondom.map((_, k) => rondom[(k + (begin ?? 0)) % 4]!);
  // (een lange wand B loopt over de koppen van de wanden C: ontbreekt B, dan is het vel op beide wanden C t korter)
  const korter = wegOp && (wegOp.wand === "voor" || wegOp.wand === "achter") ? m.t : 0;
  const wanden = kanten.map((k, i) => alle[rondom.indexOf(k)]! - (i !== 1 ? korter : 0));
  const { Ho, t, o } = m;
  const rand = o + t; // H6, R2: eerste omslagvouw (buitenkant bovenrand)
  const rib = rand + Ho; // onderrib
  const eind = onder === "omslag" ? rib + o : rib + OVERMAAT;
  const ribben: number[] = [];
  let x = wegOp ? rand : overlap;
  for (const w of wanden) {
    ribben.push(x);
    x += w;
  }
  const sluit = x;
  const lengte = sluit + (wegOp ? rand : STROOK_OVERMAAT);
  // (om drie wanden: de omslagen boven en onder lopen van de eerste tot de laatste rib)
  const [x0, x1] = wegOp ? [rand, sluit] : [0, lengte];
  const d = Math.max(0, o - t);
  const sneden: Lijn[] = [];
  // GP3, BK4 (stap K): een boog (halve maan, duimuitsparing) in de bovenrand: x van … tot op de strook, midden op de rand
  const opStrook = (i: number, x: number) => ribben[i]! + wanden[i]! + (i === 2 ? korter : 0) - x;
  const WAND = { achter: kanten.indexOf("achter"), rechts: kanten.indexOf("rechts"), voor: kanten.indexOf("voor"), links: kanten.indexOf("links") };
  const bogen = openingen
    .filter((op) => op.boog && op.x0 !== undefined && op.x1 !== undefined)
    .map((op) => {
      const i = WAND[op.wand];
      return { xa: opStrook(i, op.x1!), xb: opStrook(i, op.x0!), r: op.boog!.straal };
    })
    .sort((a, b) => a.xa - b.xa);
  // HS16 (K9, O1): een opening (boven de onderrand) die tot de bovenrand van de wand loopt: het gat loopt in het vel
  // tot de bovenrand; de omslag van de bovenrand stopt aan beide kanten van de opening (V206)
  const totBoven = openingen
    .filter((op) => op.z0 > 0 && !op.boog && Math.abs(op.z1 - Ho) < 1e-6)
    .map((op) => {
      const i = WAND[op.wand];
      const deel = op.x0 !== undefined && op.x1 !== undefined;
      return deel ? { xa: opStrook(i, op.x1!), xb: opStrook(i, op.x0!) } : { xa: ribben[i]! + t, xb: ribben[i]! + wanden[i]! - t };
    })
    .sort((a, b) => a.xa - b.xa);
  const weg = [...bogen.map((b) => ({ xa: b.xa, xb: b.xb })), ...totBoven].sort((a, b) => a.xa - b.xa);
  // een lijn over de hele lengte op hoogte y, onderbroken waar een boog of een opening (HS16) de bovenrand wegneemt
  const onderbroken = (y: number): Lijn[] => {
    const uit: Lijn[] = [];
    let van = x0;
    for (const b of weg) {
      uit.push({ van: { x: van, y }, naar: { x: b.xa, y } });
      van = b.xb;
    }
    uit.push({ van: { x: van, y }, naar: { x: x1, y } });
    return uit;
  };
  const vouwlijnen: Lijn[] = [
    ...onderbroken(rand),
    ...ribben.map((rx) => ({ van: { x: rx, y: rand }, naar: { x: rx, y: rib } })),
  ];
  const naDrogenSnijden: Lijn[] = wegOp ? [] : [{ van: { x: sluit, y: 0 }, naar: { x: sluit, y: eind } }];
  // LK1: aan beide einden de vouw om de buitenrand en die om de binnenrand van de kopse kant
  if (wegOp) for (const rx of [x0 - t, sluit, sluit + t]) vouwlijnen.push({ van: { x: rx, y: rand }, naar: { x: rx, y: rx === sluit ? rib : rib - t } });
  if (onder === "omslag") vouwlijnen.push({ van: { x: x0, y: rib }, naar: { x: x1, y: rib } });
  // H15.3: verborgen onderrand: na drogen gelijk snijden op de onderrib
  else naDrogenSnijden.push({ van: { x: x0, y: rib }, naar: { x: x1, y: rib } });

  // LK1: aan een eind houdt de bovenste omslag een verstek (45° op het deel binnen), de zijomslag loopt door tot de
  // bovenrand; onder stopt de zijomslag t boven de onderrib (daar ligt de bodem A tegen de wand)
  const contour: Punt[] = wegOp ? [{ x: 0, y: rib - t }, { x: 0, y: rand }, { x: x0, y: rand }, { x: x0, y: o }, { x: x0 + o, y: 0 }] : [{ x: 0, y: 0 }];
  // boven: V-inkeping bij elke hoek (H3); GP3, BK4: boven een boog valt de omslag weg (tot de bovenrand)
  // HS16: grenst de opening aan een hoek (een opening tussen de zijwanden), dan loopt de V-inkeping van die hoek recht
  // over in de opening (de omslag tussen de hoek en de opening is niet breder dan t)
  const naHoek = (x: number) => ribben.some((rx) => Math.abs(x - rx - t) < 1e-6);
  const voorHoek = (x: number) => ribben.some((rx) => Math.abs(x - rx + t) < 1e-6);
  const boven = [
    ...ribben.slice(wegOp ? 1 : 0).map((rx) => {
      const rechtsOpen = totBoven.some((w) => Math.abs(w.xa - rx - t) < 1e-6);
      const linksOpen = totBoven.some((w) => Math.abs(w.xb - rx + t) < 1e-6);
      const punten = [...(linksOpen ? [] : [{ x: rx - t, y: 0 }, { x: rx - t, y: o }]), { x: rx, y: rand }, ...(rechtsOpen ? [] : [{ x: rx + t, y: o }, { x: rx + t, y: 0 }])];
      return { x: rx - t, punten };
    }),
    ...bogen.map((b) => ({ x: b.xa, punten: [{ x: b.xa, y: 0 }, { x: b.xa, y: rand }, { x: b.xb, y: rand }, { x: b.xb, y: 0 }] })),
    ...totBoven.map((w) => ({ x: w.xa, punten: [...(naHoek(w.xa) ? [] : [{ x: w.xa, y: 0 }]), { x: w.xa, y: rand }, { x: w.xb, y: rand }, ...(voorHoek(w.xb) ? [] : [{ x: w.xb, y: 0 }])] })),
  ].sort((a, b) => a.x - b.x);
  for (const b of boven) contour.push(...b.punten);
  if (wegOp) contour.push({ x: sluit - o, y: 0 }, { x: sluit, y: o }, { x: sluit, y: rand }, { x: lengte, y: rand }, { x: lengte, y: rib - t }, { x: sluit + t, y: rib - t }, { x: sluit + t, y: rib }, { x: sluit, y: rib }, { x: sluit, y: eind });
  else contour.push({ x: lengte, y: 0 }, { x: lengte, y: eind });

  // BK1: een opening in een wand krijgt de omslag o naar binnen, zoals een bovenrand; hoeken 45° ingesneden.
  // De opening loopt tussen de zijwanden (t van elke hoek) en begint aan de onderrand (z0 = 0).
  // H30, MD15: x0 … x1 vanaf de linkerrand van de wand, van buiten gezien. De strook loopt van de naad achter-links over
  // achter, rechts, voor en links: van buiten gezien van rechts naar links. De linkerrand ligt dus aan het eind van de wand.
  const aanOnderrand = openingen
    .filter((op) => op.z0 === 0 && !op.boog)
    .map((op) => {
      const i = WAND[op.wand];
      const deel = op.x0 !== undefined && op.x1 !== undefined;
      return { op, i, xa: deel ? opStrook(i, op.x1!) : ribben[i]! + t, xb: deel ? opStrook(i, op.x0!) : ribben[i]! + wanden[i]! - t };
    });
  // PH-095-6 (0.9.7, stap C1; V662, V676; BK1): de zijomslag is niet breder dan de stijl naast de opening, van binnen gezien
  // (het stuk wand tot de volgende opening, of tot de binnenkant van de wand om de hoek: t minder): o, of die breedte als zij
  // smaller is. Is er geen stijl (een volle opening: alleen de kop van de wand ernaast, t), dan gaat de omslag zoals altijd
  // om die kop op de wand ernaast (V53) en blijft hij o.
  const zijomslag = (stijl: number, aanHoek: boolean) => (stijl > t + 1e-6 ? Math.min(o, stijl - (aanHoek ? t : 0)) : o);
  const inkepingen = aanOnderrand
    .map(({ op, i, xa, xb }) => {
      const boven = rib - op.z1; // bovenrand van de opening
      const buren = aanOnderrand.filter((x) => x.i === i && x.op !== op);
      const [links, rechts] = [buren.filter((x) => x.xb <= xa + 1e-6).map((x) => x.xb), buren.filter((x) => x.xa >= xb - 1e-6).map((x) => x.xa)];
      // (om drie wanden: aan het begin en het eind van de strook staat geen wand om de hoek, daar is de kop van de wand)
      const wa = zijomslag(xa - Math.max(ribben[i]!, ...links), links.length === 0 && !(wegOp && i === 0));
      const wb = zijomslag(Math.min(ribben[i]! + wanden[i]!, ...rechts) - xb, rechts.length === 0 && !(wegOp && i === wanden.length - 1));
      vouwlijnen.push(
        { van: { x: xa, y: boven }, naar: { x: xb, y: boven } },
        { van: { x: xa, y: boven }, naar: { x: xa, y: rib } },
        { van: { x: xb, y: boven }, naar: { x: xb, y: rib } },
      );
      sneden.push({ van: { x: xa + wa, y: boven + wa }, naar: { x: xa, y: boven } }, { van: { x: xb - wb, y: boven + wb }, naar: { x: xb, y: boven } });
      // PH-095-6 (V676; LK1): binnen ligt bodem A tegen de wand: voorbij de dikte van de rand (t) stopt de zijomslag t boven
      // de onderrib. Alleen met een omslag onder (dan heeft de bak een bodem A tussen de wanden) en een opening die hoger is
      const vrij = onder === "omslag" && op.z1 > o + t + 1e-6;
      return { x0: xa + o, x1: xb - o, y: boven + o, xa, xb, wa, wb, boven, vrij };
    })
    .sort((a, b) => b.x0 - a.x0);

  // H30, OP6: een gat (een gedeeltelijke opening boven de onderrand) in een wand: de randen zijn vouwlijnen; het papier
  // in het gat wordt van hoek naar hoek ingesneden, de flappen (t + o, ten hoogste de halve opening) gaan naar binnen
  const gatRanden: Lijn[] = [];
  for (const op of openingen) {
    if (op.z0 === 0 || op.boog) continue;
    const i = WAND[op.wand];
    const deel = op.x0 !== undefined && op.x1 !== undefined;
    // besluit V53 (stap I): een volle opening boven de onderrand (een lade op niveau 2) is in het buitenvel een gat
    // tussen de zijwanden (t van elke hoek); de zijflappen gaan om de kopse kant van de zijwand (niet ingekort)
    const gat = deel
      ? { x: opStrook(i, op.x1!), y: rib - op.z1, l: op.x1! - op.x0!, b: op.z1 - op.z0 }
      : { x: ribben[i]! + t, y: rib - op.z1, l: wanden[i]! - 2 * t, b: op.z1 - op.z0 };
    // besluit V44: de flappen blijven binnen de wand (in de strook: van de bovenrand tot de onderrib); V47: de sneden
    // van het gat komen na het drogen
    const plaat = deel ? { x0: ribben[i]!, y0: rand, x1: ribben[i]! + wanden[i]!, y1: rib } : { x0: -Infinity, y0: rand, x1: Infinity, y1: rib };
    // N54 (stap J): de scharnierzijde van een deurtje zonder flap; in de strook ligt de linkerrand van de wand rechts
    // H27.25, VL1: en de onderrand van de wand boven (y = rib − z)
    const zonder = op.zonderFlap ? ({ links: "rechts", rechts: "links", onder: "boven", boven: "onder" } as const)[op.zonderFlap] : undefined;
    const naar = ([a, b]: [[number, number], [number, number]]): Lijn => ({ van: { x: a[0], y: a[1] }, naar: { x: b[0], y: b[1] } });
    // H27.27, VV3 (V365): een vrij gat met een vorm: de omtrek is de vouwlijn (en de rand van het gat); de inkepingen langs
    // een boog, de sneden naar de hoeken, de middensneden en de binnenrand komen na het drogen (V47). Een rechthoek langs
    // de assen (geen draai of een veelvoud van 90°) blijft OP6.
    if (deel && op.vorm && !rechthoekLangsAssen(op.vorm)) {
      // MD15: x van de linkerrand van de wand (van buiten gezien) naar de strook; y = de hoogte vanaf de onderrand
      const punten = omtrekVan(op.vorm, BOOG_VV2).map(([x, y]) => [opStrook(i, x), rib - y] as [number, number]);
      const v = vrijeOpening(punten, t, o, { plaat, kleinste: Math.min(op.vorm.l, op.vorm.b), svg: uitPunten(op.vorm), rond: op.vorm.vorm === "cirkel" || op.vorm.vorm === "ovaal" });
      vouwlijnen.push(...v.vouwlijnen.map(naar));
      gatRanden.push(...v.vouwlijnen.map(naar));
      naDrogenSnijden.push(...vrijeSneden(v).map(naar));
      continue;
    }
    const lijnen = gatLijnen(gat, gatFlappen(gat, t, o, plaat, zonder));
    vouwlijnen.push(...lijnen.vouwlijnen.map(naar));
    gatRanden.push(...lijnen.vouwlijnen.map(naar));
    naDrogenSnijden.push(...lijnen.sneden.map(naar));
  }
  // GP3, BK4: de boog is een vouwlijn (de rand van de plaat) in stappen van 10° (D7); het papier erin wordt van het midden
  // van de bovenrand uit ingesneden, om de 10°, tot t van de boog; de flappen gaan om de boog naar binnen
  for (const b of bogen) {
    const cx = (b.xa + b.xb) / 2;
    const punt = (g: number, r: number): Punt => ({ x: cx + r * Math.cos((g * Math.PI) / 180), y: rand + r * Math.sin((g * Math.PI) / 180) });
    for (let g = 0; g < 180; g += BOOGSTAP) {
      const l = { van: punt(g, b.r), naar: punt(g + BOOGSTAP, b.r) };
      vouwlijnen.push(l);
      gatRanden.push({ van: { ...l.van }, naar: { ...l.naar } });
    }
    for (let g = BOOGSTAP; g < 180; g += BOOGSTAP) naDrogenSnijden.push({ van: { x: cx, y: rand }, naar: punt(g, b.r - t) });
  }

  // onder, van rechts naar links: verstek bij elke hoek (H3) of recht (verborgen), met de openingen
  let links: Punt = { x: x0, y: eind };
  const uitsparing = (van: number, tot: number) => {
    for (const ink of inkepingen) {
      if (!(ink.x1 <= van && ink.x0 >= tot)) continue;
      // LC4 (bouwplan 0.8.6): met een omslag onder valt ook de hoek onder elke zij-omslag weg (o × o): hij zit aan de
      // zij-omslag (de opening in) én aan de omslag onder (onder de bodem) en kan niet gevouwen worden
      // PH-095-6 (V676): de zijomslag is `wb` (rechts) en `wa` (links) breed; het verstek boven loopt van de rand van de
      // zijomslag door tot de bovenste omslag (o); onder de inkeping van t waar de bodem ligt (`vrij`)
      const { xa, xb, wa, wb, boven } = ink;
      const rechts = wb < o - 1e-6 ? [{ x: xb - wb, y: boven + wb }] : [];
      const links_ = wa < o - 1e-6 ? [{ x: xa + wa, y: boven + wa }] : [];
      const voet = (rand: number, w: number, naarBinnen: 1 | -1): Punt[] => {
        const buiten = { x: rand + naarBinnen * w, y: rib - t };
        const trap = [{ x: rand + naarBinnen * t, y: rib }, { x: rand + naarBinnen * t, y: rib - t }, buiten];
        const p = ink.vrij && w > t + 1e-6 ? trap : [{ x: rand + naarBinnen * w, y: rib }];
        return naarBinnen === -1 ? p : [...p].reverse();
      };
      if (onder === "omslag") contour.push({ x: xb, y: eind }, { x: xb, y: rib }, ...voet(xb, wb, -1), ...rechts, { x: ink.x1, y: ink.y }, { x: ink.x0, y: ink.y }, ...links_, ...voet(xa, wa, 1), { x: xa, y: rib }, { x: xa, y: eind });
      else contour.push({ x: xb - wb, y: eind }, ...rechts, { x: ink.x1, y: ink.y }, { x: ink.x0, y: ink.y }, ...links_, { x: xa + wa, y: eind });
    }
  };
  let vorige = lengte;
  for (const rx of [...ribben].reverse()) {
    uitsparing(vorige, rx);
    if (onder === "omslag" && !(wegOp && rx === x0)) {
      contour.push({ x: rx + d, y: eind }, { x: rx, y: rib + t });
      if (rx - d >= 0) contour.push({ x: rx - d, y: eind });
      else links = { x: 0, y: rib + t + rx };
    }
    vorige = rx;
  }
  uitsparing(vorige, 0);
  contour.push(links);
  // O-096-31 (0.9.7, stap C1; V662, V671): geen driehoekje snijafval onder een hoek naast een opening. Alleen bij de strook om
  // drie wanden (zij vouwt als een strook). De strook om vier wanden houdt haar omtrek: zij vouwt als kruis, en met de andere
  // omtrek vouwde in één ontwerp van de matrix een paneel zonder vouwlijn (BC41) en steeg BC2b in drie (gemeten in stap C1)
  if (onder === "omslag" && wegOp) zonderSnijafval(contour, eind);
  if (wegOp) contour.push({ x: x0, y: rib }, { x: x0 - t, y: rib }, { x: x0 - t, y: rib - t });
  const strook = normaliseer({
    naam: "strook",
    laag,
    methode: "strook",
    contour: zonderDubbel(contour),
    vouwlijnen,
    hulpvouwen: onderbroken(o),
    naDrogenSnijden,
    ...(gatRanden.length ? { gatRanden } : {}),
    ...(wegOp ? { drieWanden: wegOp.wand } : {}),
    // (V133, voorlopig: een opening tot de bovenrand, HS4, telt niet: daar heeft de strook geen omslag boven de opening)
    ...(inkepingen.length ? { volleOpening: openingen.filter((op) => op.z0 === 0 && !op.boog && op.z1 < Ho - 1e-6).map((op) => op.wand) } : {}),
    // (PH-095-3, V677: de wanden van links naar rechts op het vel, als de strook niet bij de achterwand begint)
    ...(begin ? { wandVolgorde: [...kanten] } : {}),
    flappen: wegOp ? [] : [
      {
        naad: NADEN[begin ?? 0]!,
        vorm: [
          { x: 0, y: rand },
          { x: overlap, y: rand },
          { x: overlap, y: rib },
          { x: 0, y: rib },
        ],
      },
    ],
    looprichting: "y",
  });
  if (sneden.length) strook.sneden = sneden.map((l) => ({ van: { x: l.van.x, y: l.van.y }, naar: { x: l.naar.x, y: l.naar.y } }));
  if (onder === "verborgen") return [strook];
  // H2: losse bodem 1 mm kleiner rondom, op de grootste maat (F5)
  // LK1 (slot van stap G, controle E): ontbreekt een wand (`weg`), dan ligt de bodem A daar bloot, zonder de dikte van die
  // wand: het bodemvel is aan die kant t korter (1 kleiner dan de onderkant, rondom)
  // PH-095-4 (0.9.7, stap C1; V662, V674; H2, V508): ook bij een volle opening aan de onderrand met een strook erboven (een
  // lade op niveau 1) ligt de rand van bodem A t achter de buitenkant: het bodemvel is aan die kant t korter, zodat het ook
  // daar 1 binnen de rand ligt. Per wand met zo'n opening één keer (ook aan twee kanten tegenover elkaar).
  const open = new Set([...(wegOp ? [wegOp.wand] : []), ...openingen.filter((op) => op.z0 === 0 && !op.boog && op.x0 === undefined && op.x1 === undefined).map((op) => op.wand)]);
  const telt = (...ws: Opening["wand"][]) => ws.filter((w) => open.has(w)).length * t;
  const [kL, kW] = [telt("links", "rechts"), telt("voor", "achter")];
  const bodem = bouwBodem(laag, "strook", Math.max(alle[0], alle[2]) - kL, Math.max(alle[1], alle[3]) - kW);
  return [strook, wegOp ? metOmslagOmRand(bodem, wegOp.wand, t, o) : bodem];
}

/**
 * O-096-52 met O-095-27 (0.9.7, stap C1; V662, V675; LK1, V499): ontbreekt een wand helemaal, dan ligt de rand van bodem A in
 * de opening. Het bodemvel krijgt aan die kant een omslag: van 1 binnen de rand tot de rand, om de rand (t) en o op de
 * bovenkant van A. De omslag is zo breed als de rand van A (tussen de wanden: t − 1 smaller dan het vel aan elke kant, want
 * het vel ligt 1 binnen de buitenkant en de wanden zijn t dik). Het vel ligt met x langs de lengte en y langs de breedte:
 * de omslag zit aan de zijde van de wand die ontbreekt (achter = y 0, voor = y max, links = x 0, rechts = x max).
 */
function metOmslagOmRand(bodem: Uitslagdeel, wand: Opening["wand"], t: number, o: number): Uitslagdeel {
  const [b, h] = [Math.max(...bodem.contour.map((q) => q.x)), Math.max(...bodem.contour.map((q) => q.y))];
  const langsX = wand === "voor" || wand === "achter";
  // (in eigen assen: u langs de rand, v van het vel af naar buiten; de rand van het vel ligt op v = 0)
  const [lang, diep] = langsX ? [b, h] : [h, b];
  const in_ = Math.max(0, t - 1);
  const [rand, bovenkant, eind] = [1, 1 + t, 1 + t + o];
  const punt = (u: number, v: number): Punt => {
    const d = wand === "voor" || wand === "rechts" ? diep + v : -v;
    return langsX ? { x: u, y: d } : { x: d, y: u };
  };
  const omtrek = [punt(0, -diep), punt(0, 0), punt(in_, 0), punt(in_, eind), punt(lang - in_, eind), punt(lang - in_, 0), punt(lang, 0), punt(lang, -diep)];
  return normaliseer({
    ...bodem,
    contour: omtrek,
    // H6, R2: alleen de eerste vouw (de onderrand van A) is een vouwlijn; de vouw t verder (de bovenrand) is een hulpvouw
    vouwlijnen: [{ van: punt(in_, rand), naar: punt(lang - in_, rand) }],
    hulpvouwen: [{ van: punt(in_, bovenkant), naar: punt(lang - in_, bovenkant) }],
    omslagOmRand: wand,
  });
}

/**
 * O-096-31 (0.9.7, stap C1; V662, V671; H3, LC4): begint of eindigt een opening aan de onderrand dichter dan o − t bij een hoek
 * (een opening over de hele wand: t van de hoek), dan is de omslag onder daar smaller dan het verstek van de hoek. De omtrek
 * liep dan langs de onderrand terug, over het verstek heen, en hield een driehoekje over dat nergens aan vastzit: snijafval
 * (V594). Het verstek stopt nu op de rand van de opening. De maat van het vel blijft; alleen de omtrek verandert.
 * `contour` loopt onder van rechts naar links; hij wordt ter plekke aangepast.
 */
function zonderSnijafval(contour: Punt[], eind: number): void {
  const op = (q: Punt | undefined): q is Punt => !!q && Math.abs(q.y - eind) < 1e-9;
  for (let i = 1; i + 2 < contour.length; i++) {
    const [voor, p, q, na] = [contour[i - 1]!, contour[i]!, contour[i + 1]!, contour[i + 2]!];
    // (twee punten op de onderrand, het tweede rechts van het eerste: de omtrek loopt daar terug)
    if (!op(p) || !op(q) || q.x <= p.x + 1e-9) continue;
    // rechts van de hoek: van de rand van de opening (recht omlaag) terug naar het begin van het verstek
    if (Math.abs(voor.x - p.x) < 1e-9 && na.x < p.x && na.y < eind) contour.splice(i, 2, { x: p.x, y: na.y + ((eind - na.y) * (p.x - na.x)) / (q.x - na.x) });
    // links van de hoek: van het eind van het verstek terug naar de rand van de volgende opening (recht omhoog)
    else if (Math.abs(na.x - q.x) < 1e-9 && voor.x > q.x && voor.y < eind) contour.splice(i, 2, { x: q.x, y: voor.y + ((eind - voor.y) * (voor.x - q.x)) / (voor.x - p.x) });
  }
}

/** De helft van een veelhoek met x tussen `van` en `tot` (een verticale knip). */
export function knipX(punten: Punt[], van: number, tot: number): Punt[] {
  const half = (ps: Punt[], x: number, rechts: boolean): Punt[] => {
    const binnen = (q: Punt) => (rechts ? q.x >= x - 1e-9 : q.x <= x + 1e-9);
    return ps.flatMap((q, i) => {
      const n = ps[(i + 1) % ps.length]!;
      const uit = binnen(q) ? [q] : [];
      if (binnen(q) !== binnen(n) && Math.abs(n.x - q.x) > 1e-9 && Math.abs(q.x - x) > 1e-9 && Math.abs(n.x - x) > 1e-9) uit.push({ x, y: q.y + ((n.y - q.y) * (x - q.x)) / (n.x - q.x) });
      return uit;
    });
  };
  return zonderDubbel(half(half(punten, van, true), tot, false));
}

/**
 * 27.31, LO1, V597 (0.9.6, stap E; V544, N54, N55): het buitenvel van een romp van de ladetoren. Het linnen loopt van de
 * wand met het scharnier (achter) over de hoek naar het middendeel; het papier kan daar niet om de hoek. De strook van
 * 27.29 (om drie wanden, of rondom) wordt op die ribbe geknipt: elk stuk stopt op de scharnierrand (geen flap), boven een
 * halve V-inkeping en onder het verstek van stuk per stuk (H2). `Ho` = de hoogte van de wand.
 */
export function opScharnierHoek(delen: Uitslagdeel[], hoek: "achter-links" | "achter-rechts" | undefined, Ho: number): Uitslagdeel[] {
  if (!hoek) return delen;
  return delen.flatMap((u) => {
    if (u.naam !== "strook") return [u];
    if (u.flappen.length > 0) return [rondomVanScharnier(u, hoek, Ho)];
    // de ribben van de hoeken: de verticale vouwlijnen van de bovenrand tot de onderrib, van de eerste wand van de strook af
    const xs = [...new Set(u.vouwlijnen.filter((l) => Math.abs(l.van.x - l.naar.x) < 1e-9 && Math.abs(Math.abs(l.naar.y - l.van.y) - Ho) < 1e-6).map((l) => l.van.x))].sort((a, b) => a - b);
    const rondom = ["achter", "rechts", "voor", "links"] as const;
    const eerste = u.drieWanden ? (rondom.indexOf(u.drieWanden) + 1) % 4 : 0;
    const wandVan = (i: number) => rondom[(eerste + i) % 4]!;
    // achter-links = het begin van de achterwand, achter-rechts = haar eind
    const iAchter = (4 - eerste) % 4;
    const snij = xs[hoek === "achter-links" ? iAchter : iAchter + 1]!;
    const stukken: [number, number][] = [[0, snij], [snij, u.breedte]];
    // (het langste stuk eerst: zo hebben de linker en de rechter romp, elkaars spiegelbeeld, dezelfde volgorde)
    stukken.sort((p, q) => Math.round((q[1] - q[0] - (p[1] - p[0])) * 1e6));
    return stukken.map(([van, tot]): Uitslagdeel => {
      const lijn = (l: Lijn): Lijn[] => {
        const [a, b] = l.van.x <= l.naar.x ? [l.van, l.naar] : [l.naar, l.van];
        if (Math.abs(a.x - b.x) < 1e-9) return a.x > van + 1e-9 && a.x < tot - 1e-9 ? [l] : [];
        if (b.x <= van + 1e-9 || a.x >= tot - 1e-9) return [];
        const op = (x: number): Punt => ({ x, y: a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x) });
        const [p, q] = [a.x < van ? op(van) : a, b.x > tot ? op(tot) : b];
        return [l.van.x <= l.naar.x ? { van: p, naar: q } : { van: q, naar: p }];
      };
      const lijnen = (ls: Lijn[] | undefined) => (ls ?? []).flatMap(lijn);
      const flappen = u.flappen.filter((f) => f.vorm.every((q) => q.x >= van - 1e-9 && q.x <= tot + 1e-9));
      const { gatRanden, sneden, volleOpening, drieWanden, ...rest } = u;
      // (de wanden van dit stuk: een opening hoort bij haar eigen stuk)
      const wandenHier = new Set(xs.flatMap((x, i) => (x >= van - 1e-9 && x < tot - 1e-9 && !(drieWanden && i === 3) ? [wandVan(i)] : [])));
      const vol = volleOpening?.filter((w) => wandenHier.has(w));
      return normaliseer({
        ...rest,
        contour: knipX(u.contour, van, tot),
        vouwlijnen: lijnen(u.vouwlijnen),
        hulpvouwen: lijnen(u.hulpvouwen),
        naDrogenSnijden: lijnen(u.naDrogenSnijden),
        flappen,
        ...(gatRanden && lijnen(gatRanden).length ? { gatRanden: lijnen(gatRanden) } : {}),
        ...(lijnen(sneden).length ? { sneden: lijnen(sneden) } : {}),
        ...(vol?.length ? { volleOpening: vol } : {}),
        ...(drieWanden ? { drieWanden } : {}),
        scharnierRand: hoek,
        scharnierWanden: xs.flatMap((x, i) => (x >= van - 1e-9 && x < tot - 1e-9 && !(drieWanden && i === 3) ? [wandVan(i)] : [])),
      });
    });
  });
}

/**
 * 27.31, LO1, V597: de strook rondom een romp zonder open wand. De naad van de strook ligt op de hoek van het scharnier: zij
 * blijft één stuk, zonder overlap en overmaat, en begint en eindigt op de scharnierrand (een halve inkeping aan elk eind).
 * De strook van de linker romp begint met de wand rechts, die van de rechter romp met de wand achter: elkaars spiegelbeeld.
 */
function rondomVanScharnier(u: Uitslagdeel, hoek: "achter-links" | "achter-rechts", Ho: number): Uitslagdeel {
  const ribben = u.vouwlijnen.filter((l) => Math.abs(l.van.x - l.naar.x) < 1e-9 && Math.abs(Math.abs(l.naar.y - l.van.y) - Ho) < 1e-6).sort((a, b) => a.van.x - b.van.x);
  const xs = [...new Set(ribben.map((l) => l.van.x))];
  const eind = u.breedte - STROOK_OVERMAAT;
  const lang = eind - xs[0]!;
  // de verplaatsing van een punt: de strook begint bij de hoek van het scharnier; wat ervoor ligt, komt achteraan
  const begin = hoek === "achter-links" ? xs[0]! : xs[1]!;
  const naar = (x: number) => (x < begin - 1e-9 ? x + lang : x) - begin;
  const midden = u.hoogte / 2;
  const rand = Math.max(...ribben.flatMap((l) => [l.van.y, l.naar.y]).map((y) => Math.min(y, u.hoogte - y)));
  // de halve inkeping aan het begin van een wand (rechts van een ribbe), en haar spiegelbeeld aan het eind
  const half = u.contour.filter((q) => q.x >= xs[1]! - 1e-9 && q.x <= xs[1]! + rand + 1e-9).map((q) => ({ x: q.x - xs[1]!, y: q.y }));
  const boven = (ps: Punt[]) => ps.filter((q) => q.y < midden).sort((a, b) => b.y - a.y);
  const onder = (ps: Punt[]) => ps.filter((q) => q.y >= midden).sort((a, b) => a.y - b.y);
  // de contour: per wand de bovenrand van links naar rechts; daarna de onderrand terug. Een punt op een ribbe telt één keer
  const breed = xs.map((x, i) => (xs[i + 1] ?? eind) - x);
  const volgorde = hoek === "achter-links" ? [0, 1, 2, 3] : [1, 2, 3, 0];
  const top: Punt[] = [];
  const bodem: Punt[] = [];
  let x0 = 0;
  for (const i of volgorde) {
    const b = breed[i]!;
    const l = (ps: Punt[]) => ps.map((q) => ({ x: x0 + q.x, y: q.y }));
    const r = (ps: Punt[]) => ps.map((q) => ({ x: x0 + b - q.x, y: q.y })).reverse();
    // (wat er verder in de rand van deze wand staat: een gat of een boog)
    const eigen = u.contour.filter((q) => q.x > xs[i]! + rand + 1e-9 && q.x < xs[i]! + b - rand - 1e-9).map((q) => ({ x: x0 + q.x - xs[i]!, y: q.y }));
    top.push(...l(boven(half)), ...eigen.filter((q) => q.y < midden), ...r(boven(half)));
    bodem.push(...l(onder(half)), ...eigen.filter((q) => q.y >= midden).reverse(), ...r(onder(half)));
    x0 += b;
  }
  // de liggende lijnen lopen door over de hele strook; de ribben tussen de wanden
  const liggend = (ls: Lijn[] | undefined): Lijn[] => [...new Set((ls ?? []).filter((l) => Math.abs(l.van.y - l.naar.y) < 1e-9 && Math.abs(l.naar.x - l.van.x) > lang / 2).map((l) => l.van.y))].map((y) => ({ van: { x: 0, y }, naar: { x: lang, y } }));
  const rib = ribben[0]!;
  const staand = volgorde.slice(0, 3).map((_, k) => volgorde.slice(0, k + 1).reduce((som, i) => som + breed[i]!, 0)).map((x): Lijn => ({ van: { x, y: rib.van.y }, naar: { x, y: rib.naar.y } }));
  const verplaats = (ls: Lijn[]): Lijn[] => ls.map((l) => ({ van: { x: naar(l.van.x), y: l.van.y }, naar: { x: naar(l.naar.x), y: l.naar.y } }));
  const rondom = ["achter", "rechts", "voor", "links"] as const;
  return normaliseer({
    ...u,
    contour: zonderDubbel([...top, ...bodem.reverse()]),
    vouwlijnen: [...liggend(u.vouwlijnen), ...staand],
    hulpvouwen: liggend(u.hulpvouwen),
    naDrogenSnijden: [],
    flappen: [],
    ...(u.gatRanden ? { gatRanden: verplaats(u.gatRanden) } : {}),
    ...(u.sneden ? { sneden: verplaats(u.sneden) } : {}),
    scharnierRand: hoek,
    scharnierWanden: volgorde.map((i) => rondom[i]!),
  });
}

/** H2 stuk per stuk met een eigen maat per wand (F5). Zonder verschil precies `bouwStukPerStuk`. */
export function stukPerStuk(laag: Laag, Lo: number, Wo: number, m: Maat, wanden?: Wandmaten): Uitslagdeel[] {
  if (!wanden || wanden.every((w, i) => w === [Lo, Wo, Lo, Wo][i])) return bouwStukPerStuk(laag, Lo, Wo, m);
  const [achter, rechts, voor, links] = wanden;
  const a = bouwStukPerStuk(laag, achter, links, m);
  const b = bouwStukPerStuk(laag, voor, rechts, m);
  const bodem = bouwStukPerStuk(laag, Math.max(achter, voor), Math.max(links, rechts), m)[4]!;
  return [a[0]!, b[1]!, a[2]!, b[3]!, bodem];
}

/**
 * H15.3 wand-3 (dekselbak O3): één strook om de 3 wanden. Lengte 2(Wd + t) + (Ld + 2t) + 2 × 2 overmaat
 * (aan de rugkant na drogen gelijk snijden); hoogte (Hd + t) + o. De bovenrand zit onder K3: geen omslag.
 * De onderrand slaat o naar binnen om, met een V-inkeping bij de twee hoeken (H3).
 */
export function wand3(laag: Laag, Ld: number, Wd: number, Hd: number, t: number, o: number): Uitslagdeel {
  const zij = Wd + t;
  const voor = Ld + 2 * t;
  const lengte = 2 * zij + voor + 2 * OVERMAAT;
  const vouw = Hd + t;
  const eind = vouw + o;
  const hoeken = [OVERMAAT + zij, OVERMAAT + zij + voor];
  const contour: Punt[] = [{ x: 0, y: 0 }, { x: lengte, y: 0 }, { x: lengte, y: eind }];
  for (const hx of [...hoeken].reverse()) {
    contour.push({ x: hx + t, y: eind }, { x: hx + t, y: vouw + t }, { x: hx, y: vouw }, { x: hx - t, y: vouw + t }, { x: hx - t, y: eind });
  }
  contour.push({ x: 0, y: eind });
  return normaliseer({
    naam: "wand3",
    laag,
    methode: "strook",
    contour: zonderDubbel(contour),
    vouwlijnen: [{ van: { x: 0, y: vouw }, naar: { x: lengte, y: vouw } }, ...hoeken.map((hx) => ({ van: { x: hx, y: 0 }, naar: { x: hx, y: vouw } }))],
    naDrogenSnijden: [
      { van: { x: OVERMAAT, y: 0 }, naar: { x: OVERMAAT, y: eind } },
      { van: { x: lengte - OVERMAAT, y: 0 }, naar: { x: lengte - OVERMAAT, y: eind } },
    ],
    flappen: [],
    looprichting: "y",
  });
}

/** H15.3: de laagste arm van een binnenkruis. */
export const ARM_MINIMUM = 3;

/** H15.3 (besluit 2 december 2026): een binnenkruis heeft armen als Hi − o + 2 ≥ 3. */
export function binnenKruisMetArmen(Hi: number, o: number): boolean {
  return Hi - o + 2 >= ARM_MINIMUM;
}

/** 27.31, LO1, V625 (0.9.6; BB9, BK3): zo ver blijft het binnenpapier van een wand met een scharnier van de rand (zoals elke spiegel). */
export const RAND_SCHARNIER = 2;

/**
 * 27.31, LO1, V625 (0.9.6): de arm van het binnenkruis op een wand met linnen langs de open rand. Daar is geen omslag van
 * het buitenvel om over te vallen (N54, V597); het papier dekt het linnen (N49: onder het papier) tot 2 van de rand.
 */
export const armTotScharnier = (Hi: number): number => Hi - RAND_SCHARNIER;

/**
 * BV3, O-096-50 (0.9.7, stap C1; V662, V679): een lage lade met een lusje. De einden van het lusje liggen op de binnenkant van
 * de voorwand, op de omslag van het buitenvel; de gewone arm (Hi − o + 2, of geen arm) dekt het bovenste eind niet. Dan loopt
 * de arm op de voorwand door tot 2 van de rand (Hi − 2, zoals V625). `tot` = zo hoog boven de ladebodem ligt het bovenste eind.
 * H15.3, V682: is die arm lager dan 3 (Hi < 5), dan komt hij er niet.
 */
export function ladeArmTotRand(Hi: number, o: number, tot: number | undefined): boolean {
  if (tot === undefined) return false;
  const arm = binnenKruisMetArmen(Hi, o) ? Hi - o + 2 : 0;
  // H15.3, V682: een arm lager dan 3 wordt niet gemaakt (zoals de gewone armen): een lade met Hi < 5 houdt haar bodemvel
  return tot > arm + 1e-9 && armTotScharnier(Hi) > arm + 1e-9 && armTotScharnier(Hi) >= ARM_MINIMUM;
}

/** H2 punt 5, LC4: een kant van het binnenkruis (een arm). */
export type ArmKant = "achter" | "voor" | "links" | "rechts";

/**
 * H15.3 binnen-kruis: bodem Li × Wi + 4 armen Hi − o + 2 hoog (2 mm over de omslag, zoals H4), lange
 * armen met zijflap, geen omslag. H2 punt 5: zonder arm aan de open kant (dekselbak O3).
 * 27.31, LO1, V625 (0.9.6): `totScharnier` = de korte wanden met linnen langs hun open rand (geen omslag, N54): die arm
 * loopt over het linnen door tot `RAND_SCHARNIER` van die rand (`armTotScharnier`).
 * O-096-50 (0.9.7, V679): ook de arm "voor" van een lage lade met een lusje. Een lange arm (achter, voor) houdt zijn zijflappen
 * op de gewone hoogte (zij liggen onder de korte armen); het stuk erboven is recht.
 */
export function binnenKruis(
  laag: Laag,
  Li: number,
  Wi: number,
  Hi: number,
  o: number,
  f: number,
  zonderArm?: ArmKant | readonly ArmKant[],
  snede?: { openingen: readonly Opening[]; t: number },
  totScharnier?: readonly ArmKant[],
): Uitslagdeel {
  // H15.3 (besluit 2 december 2026): arm lager dan 3 → alleen de bodem; de omslag van het buitenvel dekt de wand
  if (!binnenKruisMetArmen(Hi, o)) {
    // LO1, V625: op een wand met het scharnier is er geen omslag die de wand dekt: alleen daar een arm
    if (totScharnier?.length) return binnenKruis(laag, Li, Wi, Hi, 0, f, (["achter", "voor", "links", "rechts"] as const).filter((k) => !totScharnier.some((x) => x === k)), undefined, totScharnier);
    return vlakDeel(laag, "binnenkruis", Li, Wi, [], "y");
  }
  const m: Maat = { Ho: Hi - o + 2, t: 0, o: 0, f, omslag: false };
  // LC4 (bouwplan 0.8.6): een of meer open kanten (twee lades: links en rechts)
  const open = new Set<ArmKant>(zonderArm === undefined ? [] : typeof zonderArm === "string" ? [zonderArm] : zonderArm);
  const A = m.Ho;
  // V93 (stap I): een gedeeltelijke opening in een wand met een arm: na het drogen gelijk met de rand afsnijden. Het kruis
  // met vier armen begint bij (0, 0) (de arm links en de arm achter), dus deze lijnen hoeven niet te verschuiven.
  const sneden = snede ? kruisSneden(A, Li, Wi, snede.openingen.filter((x) => !open.has(x.wand as ArmKant)), snede.t) : [];
  if (open.size === 0 && !totScharnier?.length) {
    const k = bouwKruis(laag, Li, Wi, m);
    return { ...k, naam: "binnenkruis", naDrogenSnijden: [...k.naDrogenSnijden, ...sneden] };
  }
  // de vier armen van bouwKruis (achter, rechts, voor, links); de arm aan de open kant vervalt. LC4 (bouwplan 0.8.6): een
  // lange arm heeft aan de kant van een open korte wand geen zijflap (de wand is daar open)
  const alle: (Arm & { kant: ArmKant })[] = [
    { kant: "achter", oorsprong: { x: A, y: A }, eu: { x: 1, y: 0 }, ev: { x: 0, y: -1 }, w: Li, ...(!open.has("links") ? { flapLinks: "achter-links" as const } : {}), ...(!open.has("rechts") ? { flapRechts: "achter-rechts" as const } : {}) },
    { kant: "rechts", oorsprong: { x: A + Li, y: A }, eu: { x: 0, y: 1 }, ev: { x: 1, y: 0 }, w: Wi },
    { kant: "voor", oorsprong: { x: A + Li, y: A + Wi }, eu: { x: -1, y: 0 }, ev: { x: 0, y: 1 }, w: Li, ...(!open.has("rechts") ? { flapLinks: "voor-rechts" as const } : {}), ...(!open.has("links") ? { flapRechts: "voor-links" as const } : {}) },
    { kant: "links", oorsprong: { x: A, y: A + Wi }, eu: { x: 0, y: -1 }, ev: { x: -1, y: 0 }, w: Wi },
  ];
  // LO1, V625: de maat van een arm: de arm op een wand met het scharnier is langer (die arm heeft geen zijflap)
  const mVan = (a: { kant: ArmKant }): Maat => (totScharnier?.some((k) => k === a.kant) ? { ...m, Ho: armTotScharnier(Hi) } : m);
  // O-096-50, V679: een lange arm met een zijflap: de flap houdt de gewone hoogte, het stuk tot 2 van de rand is recht
  const omtrekVan = (a: (typeof alle)[number]): Punt[] => {
    const lang = mVan(a);
    if (lang === m || (!a.flapLinks && !a.flapRechts) || lang.Ho <= m.Ho) return armOmtrek(a, lang);
    const zij = (flap: boolean): [number, number][] => [...zijprofiel(m, flap, 0).slice(0, -1), [0, lang.Ho]];
    return [...zij(a.flapLinks !== undefined), ...spiegelUV(a.w, zij(a.flapRechts !== undefined)).reverse()].map((q) => naarXY(a, q));
  };
  const metFlap = (a: (typeof alle)[number]): Maat => (a.flapLinks || a.flapRechts ? m : mVan(a));
  // de volgorde begint na de open kant (H2 punt 5: dekselbak O3 zonder arm achter: rechts, voor, links)
  const i0 = alle.findIndex((a) => open.has(a.kant));
  const armen = [1, 2, 3, 4].map((k) => alle[(i0 + k) % 4]!).filter((a) => !open.has(a.kant));
  const hoeken = [{ x: A, y: A }, { x: A + Li, y: A }, { x: A + Li, y: A + Wi }, { x: A, y: A + Wi }];
  const ribVan = (a: (typeof alle)[number]) => {
    const i = alle.indexOf(a);
    return { van: hoeken[i]!, naar: hoeken[(i + 1) % 4]! };
  };
  return normaliseer({
    naam: "binnenkruis",
    laag,
    methode: "kruis",
    // K5, LC4 (stap L, Ladedoos): twee open kanten naast elkaar (een lade voor en een opening rechts): de hoek van de
    // bodem tussen die twee kanten hoort bij de omtrek (zonder die hoek sneed de omtrek schuin over de bodem)
    contour: zonderDubbel(
      [1, 2, 3, 4].flatMap((k) => {
        const i = (i0 + k) % 4;
        if (!open.has(alle[i]!.kant)) return omtrekVan(alle[i]!);
        return open.has(alle[(i + 1) % 4]!.kant) ? [hoeken[(i + 1) % 4]!] : [];
      }),
    ),
    vouwlijnen: [...armen.map(ribVan), ...armen.flatMap((a) => armVouwen(a, metFlap(a)))],
    hulpvouwen: armen.flatMap((a) => armHulpvouwen(a, metFlap(a))),
    naDrogenSnijden: sneden,
    flappen: armen.flatMap((a) => armFlappen(a, metFlap(a))),
    looprichting: "y",
    // HS5 (bouwplan 0.8.7, V95): het vel begint op de bodem. Zonder arm aan een kant ligt het midden van het vel niet
    // meer in de bodem als een arm langer is dan de halve bodem (een smalle, hoge bak): de uitslag noemt de bodem.
    // Alleen zonder arm (een kruis met vier armen houdt zijn stand, G1)
    ...(zonderArm !== undefined && [zonderArm].flat().length ? { basis: { x: A + Li / 2, y: A + Wi / 2 } } : {}),
  });
}

/**
 * V93 (stap I): de rechthoek van elke gedeeltelijke opening op de arm van haar wand, vóór het verschuiven van de uitslag.
 * x0 … x1 en z0 … z1 zijn de buitenmaten van de wand (MD15: x vanaf de linkerrand van buiten gezien, z vanaf de
 * onderrand). De arm begint op de binnenkant van de bodem (t boven de onderrand) en loopt tot A; langs de arm is
 * u = w + t − x (de arm loopt van binnen gezien, de wand is t verder dan de binnenmaat).
 */
function kruisSneden(A: number, Li: number, Wi: number, openingen: readonly Opening[], t: number): Lijn[] {
  const arm: Record<ArmKant, { o: Punt; eu: Punt; ev: Punt; w: number }> = {
    achter: { o: { x: A, y: A }, eu: { x: 1, y: 0 }, ev: { x: 0, y: -1 }, w: Li },
    rechts: { o: { x: A + Li, y: A }, eu: { x: 0, y: 1 }, ev: { x: 1, y: 0 }, w: Wi },
    voor: { o: { x: A + Li, y: A + Wi }, eu: { x: -1, y: 0 }, ev: { x: 0, y: 1 }, w: Li },
    links: { o: { x: A, y: A + Wi }, eu: { x: 0, y: -1 }, ev: { x: -1, y: 0 }, w: Wi },
  };
  const klem = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));
  return openingen.flatMap((op) => {
    if (op.x0 === undefined || op.x1 === undefined) return [];
    const a = arm[op.wand as ArmKant];
    if (!a) return [];
    const u0 = klem(a.w + t - op.x1, 0, a.w);
    const u1 = klem(a.w + t - op.x0, 0, a.w);
    const v0 = klem(op.z0 - t, 0, A);
    const v1 = klem(op.z1 - t, 0, A);
    if (u1 - u0 < 1e-9 || v1 - v0 < 1e-9) return [];
    const P = (u: number, v: number): Punt => ({ x: a.o.x + u * a.eu.x + v * a.ev.x, y: a.o.y + u * a.eu.y + v * a.ev.y });
    // H27.27, VV5, V93: een vrij gat met een vorm (geen rechthoek langs de assen): gelijk met de omtrek van het gat
    if (op.vorm && !rechthoekLangsAssen(op.vorm)) {
      const q = omtrekVan(op.vorm, BOOG_VV2).map(([x, z]) => P(klem(a.w + t - x, 0, a.w), klem(z - t, 0, A)));
      return q.map((van, i) => ({ van, naar: q[(i + 1) % q.length]! }));
    }
    const h = [P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)];
    return h.map((van, i) => ({ van, naar: h[(i + 1) % 4]! }));
  });
}

/** Rechthoek met vouwlijnen; voor spiegels, schotpapier, opleg en binnenscharnieren. */
function vlakDeel(laag: Laag, naam: string, b: number, h: number, vouwlijnen: Lijn[], looprichting: "x" | "y" | null): Uitslagdeel {
  return normaliseer({ naam, laag, methode: "rechthoek", contour: rechthoek(b, h), vouwlijnen, naDrogenSnijden: [], flappen: [], looprichting });
}

/**
 * Besluit V55 (stap I): een spiegel (zonder omslag) die aan één rand om de dikte van de plaat gaat: lengte × (breedte +
 * inslag), met een vouwlijn op de inslag. "boven": de inslag aan de bovenrand van het vel (y = 0), "onder": aan de
 * onderrand.
 */
export function spiegelMetInslag(laag: Laag, lengte: number, breedte: number, inslag: { rand: "boven" | "onder"; maat: number }): Uitslagdeel {
  const H = breedte + inslag.maat;
  const y = inslag.rand === "boven" ? inslag.maat : breedte;
  return normaliseer({ naam: "spiegel", laag, methode: "rechthoek", contour: rechthoek(lengte, H), vouwlijnen: [{ van: { x: 0, y }, naar: { x: lengte, y } }], naDrogenSnijden: [], flappen: [], looprichting: "x" });
}

/** H2.1: spiegel per plaat = plaat − 2 rondom; looprichting evenwijdig aan de scharnieren (de plaatlengte). */
export function spiegel(laag: Laag, lengte: number, breedte: number): Uitslagdeel {
  return vlakDeel(laag, "spiegel", lengte - 4, breedte - 4, [], "x");
}

/** H2.1, BB8: binnenscharnier van linnen, breedte g + 2 × 10, over de lengte van de plaat − 2 rondom. */
export function binnenscharnier(laag: Laag, lengte: number, g: number): Uitslagdeel {
  return vlakDeel(laag, "scharnier", lengte - 4, g + 2 * STROOK_PER_KANT, [], "x");
}

/** H11.2: de flap aan elk eind van het schotpapier (op de wand). */
export const SCHOT_FLAP = 8;

/**
 * H11.2: schotpapier (lengte + 2 × 8) × (2 × hs + t): flappen van 8 op de wanden, vouw over de bovenrand.
 * V1000 (0.9.7, antwoord 10 van STOP 3): tussen de twee flappen van een uiteinde zit op de bovenrand een strookje van 8 × t. Het is een
 * uitsnede in de snijlijn: het gaat er bij het snijden al af. De buitenmaat van het vel blijft.
 */
export function schotpapier(laag: Laag, heel: number, breedte: number, t: number, zonder?: "begin" | "eind" | "beide", open: OpenFlappen = {}, kops = false): Uitslagdeel {
  const hs = (breedte - t) / 2;
  // V885 (0.9.7, stap F): zonder de flap aan een eind (een steun bij de opening van een lade) is het vel daar 8 korter
  const begin = zonder !== "begin" && zonder !== "beide";
  const eind = zonder !== "eind" && zonder !== "beide";
  const lengte = heel - (begin ? 0 : SCHOT_FLAP) - (eind ? 0 : SCHOT_FLAP);
  const [x0, x1] = [begin ? SCHOT_FLAP : 0, eind ? lengte - SCHOT_FLAP : lengte];
  // V999 (antwoord 9): de helft van het vel zonder flap aan dit eind houdt op bij de vouwlijn
  const links = (h: 0 | 1) => (begin && open.begin === h ? x0 : 0);
  const rechts = (h: 0 | 1) => (eind && open.eind === h ? x1 : lengte);
  const y1 = hs + t;
  const contour: Punt[] = [
    { x: links(0), y: 0 }, { x: rechts(0), y: 0 }, { x: rechts(0), y: hs }, { x: x1, y: hs }, { x: x1, y: y1 }, { x: rechts(1), y: y1 },
    { x: rechts(1), y: breedte }, { x: links(1), y: breedte }, { x: links(1), y: y1 }, { x: x0, y: y1 }, { x: x0, y: hs }, { x: links(0), y: hs },
  ].filter((q, i, l) => { const v = l[(i + l.length - 1) % l.length]!; return Math.abs(q.x - v.x) + Math.abs(q.y - v.y) > 1e-9; });
  const staand = (x: number, eindFlap: 0 | 1 | undefined): Lijn[] =>
    ([0, 1] as const).filter((h) => h !== eindFlap).map((h) => ({ van: { x, y: h ? y1 : 0 }, naar: { x, y: h ? breedte : hs } }));
  const deel = normaliseer({
    naam: "schot",
    laag,
    methode: "rechthoek",
    contour,
    vouwlijnen: [
      ...(begin ? staand(x0, open.begin) : []),
      ...(eind ? staand(x1, open.eind) : []),
      { van: { x: x0, y: hs }, naar: { x: x1, y: hs } },
      // H11.2: de bovenrand (t breed) heeft twee ribben: een vouwlijn aan elke kant van de rand
      { van: { x: x0, y: y1 }, naar: { x: x1, y: y1 } },
    ],
    naDrogenSnijden: [],
    flappen: [],
    looprichting: "y",
  });
  return { ...deel, ...(zonder ? { zonderFlap: zonder } : {}), ...(open.begin !== undefined || open.eind !== undefined ? { openFlap: open } : {}), ...(kops ? { kopseFlap: true as const } : {}) };
}

/**
 * V999 (V190): een vel met één flap minder is niet gelijk aan zijn spiegelbeeld. De tekening toont de lijmkant; de vouwreeks legt een vel
 * met de goede kant boven. Dit geeft het vel zoals het om het karton gaat. Elk ander vel blijft zoals het was.
 */
export function vanDeGoedeKant(u: Uitslagdeel): Uitslagdeel {
  if (!u.openFlap) return u;
  const { begin, eind, ...rest } = u.openFlap;
  const p = (q: Punt): Punt => ({ x: Math.round((u.breedte - q.x) * 1e6) / 1e6 + 0, y: q.y });
  return {
    ...u,
    contour: u.contour.map(p).reverse(),
    vouwlijnen: u.vouwlijnen.map((l) => ({ van: p(l.van), naar: p(l.naar) })),
    openFlap: { ...rest, ...(eind !== undefined ? { begin: eind } : {}), ...(begin !== undefined ? { eind: begin } : {}) },
  };
}

/** V999, V1001 (0.9.7, STOP 3): per eind de helft van het vel zonder flap: 0 = boven de bovenrand op het vel (y < hs), 1 = eronder. */
export interface OpenFlappen {
  begin?: 0 | 1;
  eind?: 0 | 1;
  /** Waar dat in de doos is (de stand van het vel in het beeld): deze kanten van het schot, of de bovenkant van een plaat die ligt. */
  plaats?: readonly import("../bouwstenen/schotten").OpenKant[] | "boven";
}

/**
 * HS18, V208 (bouwplan 0.8.8; vervangt V183): het vel van een aanslag met uitstek volgt de vorm van de plaat. Langs de
 * strook is het `strook` breed (2 × de strook + t), over het uitstek (`van` … `tot` langs de lengte) `breedte` breed
 * (2 × het uitstek + t); de plaat ligt op de rand y = 0. De flappen van 8 aan de twee korte einden (SC4), geen flap langs
 * het uitstek. In elke binnenhoek een snede tot de plaat (tot de rand van de strook: de rand t vouwt dan los).
 */
export function schotpapierUitstek(laag: Laag, lengte: number, breedte: number, t: number, u: { van: number; tot: number; strook: number }): Uitslagdeel {
  const S = u.strook;
  const ws = (S - t) / 2;
  const wu = (breedte - t) / 2;
  // V1000 (0.9.7, antwoord 10 van STOP 3): het strookje van 8 × t tussen de twee flappen van een eind is uitgesneden
  const F = SCHOT_FLAP;
  const contour: Punt[] = [
    { x: 0, y: 0 }, { x: lengte, y: 0 }, { x: lengte, y: ws }, { x: lengte - F, y: ws }, { x: lengte - F, y: ws + t }, { x: lengte, y: ws + t }, { x: lengte, y: S },
    { x: u.tot, y: S }, { x: u.tot, y: breedte }, { x: u.van, y: breedte }, { x: u.van, y: S }, { x: 0, y: S }, { x: 0, y: ws + t }, { x: F, y: ws + t }, { x: F, y: ws }, { x: 0, y: ws },
  ];
  const langs = (y: number, x0: number, x1: number) => ({ van: { x: x0, y }, naar: { x: x1, y } });
  return normaliseer({
    naam: "schot",
    laag,
    methode: "rechthoek",
    contour,
    vouwlijnen: [
      ...[F, lengte - F].flatMap((x) => [{ van: { x, y: 0 }, naar: { x, y: ws } }, { van: { x, y: ws + t }, naar: { x, y: S } }]),
      // H11.2: de rand (t breed) met een vouwlijn aan elke kant; over het uitstek ligt de rand verder van de plaat
      langs(ws, F, u.van), langs(ws + t, F, u.van), langs(ws, u.tot, lengte - F), langs(ws + t, u.tot, lengte - F),
      langs(wu, u.van, u.tot), langs(wu + t, u.van, u.tot),
    ],
    sneden: [{ van: { x: u.van, y: S }, naar: { x: u.van, y: ws } }, { van: { x: u.tot, y: S }, naar: { x: u.tot, y: ws } }],
    naDrogenSnijden: [],
    flappen: [],
    looprichting: "y",
    // V278 (bouwplan 0.9, stap G, tweede lezer): het vel begint op de strook van de plaat (de zijde op de rand y = 0), ook
    // als de achterkant van het uitstek groter is: dan ligt de T van het vel in het beeld op de T van de plaat (was: de
    // plaat op het eind van het vel, de twee T's tegen elkaar in). Het punt ligt in het langste stuk strook naast het uitstek.
    basis: { x: u.van - SCHOT_FLAP >= lengte - SCHOT_FLAP - u.tot ? (SCHOT_FLAP + u.van) / 2 : (u.tot + lengte - SCHOT_FLAP) / 2, y: ws / 2 },
  });
}

/**
 * M3a (besluit 2 dec 2026; plan 0.8.1, P3): het vel van een kraagdeel van D3, op de gebouwde kraag. Zo lang als het
 * deel: geen flappen, geen vouwlijnen op 8. Over de bovenrand (`rand` breed) naar binnen; de binnenhelft is aan elk
 * eind `korter` korter (het deel KV loopt door over de kopse kanten van KZ: binnen is zijn vrije lengte 2 × kt minder).
 */
export function kraagvel(laag: Laag, lengte: number, breedte: number, rand: number, korter: number): Uitslagdeel {
  const hs = (breedte - rand) / 2;
  const y1 = hs + rand;
  const contour = korter > 0
    ? [{ x: 0, y: 0 }, { x: lengte, y: 0 }, { x: lengte, y: y1 }, { x: lengte - korter, y: y1 }, { x: lengte - korter, y: breedte }, { x: korter, y: breedte }, { x: korter, y: y1 }, { x: 0, y: y1 }]
    : rechthoek(lengte, breedte);
  return normaliseer({
    naam: "kraagvel",
    laag,
    methode: "rechthoek",
    contour,
    vouwlijnen: [
      { van: { x: 0, y: hs }, naar: { x: lengte, y: hs } },
      { van: { x: korter, y: y1 }, naar: { x: lengte - korter, y: y1 } },
    ],
    naDrogenSnijden: [],
    flappen: [],
    looprichting: "y",
  });
}

/**
 * H18.6, VK1–VK3 (plan 0.6.1, N33, variant B): de kraag van de veelhoekbak in één stuk papier. Het papier ligt buiten
 * en is het scharnier: n kraagdelen (breedte w) met de buitenkant op het papier, spleet g (= 2t · tan(180°/n) bij
 * strook) ertussen; lengte n · (w + g) + 15 (overlap). Hoogte: kraaghoogte buiten + t (bovenrand) + kraaghoogte binnen
 * − 2. Vouwlijnen: één per hoek over de buitenhoogte (n − 1) en de bovenrand (twee). Binnen is de omtrek kleiner: per
 * hoek een V-inkeping op de bovenrand en daaronder een strook van g breed eruit.
 */
export function veelhoekKraagPapier(laag: Laag, n: number, w: number, g: number, kh: number, t: number): Uitslagdeel {
  const stap = w + g;
  const L = n * stap + 15;
  const yb = kh;
  const yi = kh + t;
  const H = kh + t + kh - 2;
  const eindBinnen = (n - 1) * stap + w;
  const contour: Punt[] = [
    { x: 0, y: 0 },
    { x: L, y: 0 },
    { x: L, y: yb },
    { x: eindBinnen, y: yb },
    { x: eindBinnen, y: H },
  ];
  // de hoeken van rechts naar links: V-inkeping in de bovenrand en de strook g eruit
  for (let i = n - 2; i >= 0; i--) {
    const begin = i * stap + w;
    const eind = begin + g;
    if (g > 1e-9) contour.push({ x: eind, y: H }, { x: eind, y: yi }, { x: (begin + eind) / 2, y: yb }, { x: begin, y: yi }, { x: begin, y: H });
  }
  contour.push({ x: 0, y: H });
  const vouwlijnen: Lijn[] = [
    { van: { x: 0, y: yb }, naar: { x: L, y: yb } },
    ...Array.from({ length: n - 1 }, (_, i) => {
      const x = i * stap + w + g / 2;
      return { van: { x, y: 0 }, naar: { x, y: yb } };
    }),
  ];
  return normaliseer({
    naam: "kraag",
    laag,
    methode: "strook",
    contour,
    vouwlijnen,
    hulpvouwen: [{ van: { x: 0, y: yi }, naar: { x: eindBinnen, y: yi } }],
    naDrogenSnijden: [],
    flappen: [],
    looprichting: "y",
  });
}

/**
 * H20.9, 6.1 (plan 0.6.1): papier om een legplank: boven, over de voorrand (dikte t) en onder; de zijkanten en de
 * achterkant blijven vrij (tegen de wanden). Breedte = plaatlengte − 2 (1 mm vrij aan elke wand).
 */
export function legplankPapier(laag: Laag, lengte: number, diepte: number, t: number, naam = "legplank"): Uitslagdeel {
  const h = 2 * diepte + t;
  return vlakDeel(
    laag,
    naam,
    lengte - 2,
    h,
    [
      { van: { x: 0, y: diepte }, naar: { x: lengte - 2, y: diepte } },
      { van: { x: 0, y: diepte + t }, naar: { x: lengte - 2, y: diepte + t } },
    ],
    "x",
  );
}

/**
 * V732 (0.9.7, stap C1; PH-095-8; BK2, H15.8): knipt het beeld de hoeken van dit vel pas na het plakken ("Knip de hoeken af")?
 * Dat is het vel van een kast, van een frontplaat en van een plaat met een omslag: een plat vel met vouwlijnen in twee richtingen
 * waar aan de hoeken een stuk af is.
 */
export function knipNaPlakken(u: Uitslagdeel | undefined): boolean {
  if (!u || (u.methode !== "kast" && u.methode !== "rechthoek")) return false;
  const staand = u.vouwlijnen.some((l) => Math.abs(l.van.x - l.naar.x) < 0.01);
  const liggend = u.vouwlijnen.some((l) => Math.abs(l.van.y - l.naar.y) < 0.01);
  if (!staand || !liggend) return false;
  const [bx, by] = [Math.max(...u.contour.map((q) => q.x)), Math.max(...u.contour.map((q) => q.y))];
  const opRand = (q: Punt) => (q.x < 0.01 || bx - q.x < 0.01 ? 1 : 0) + (q.y < 0.01 || by - q.y < 0.01 ? 1 : 0);
  // een knip van 45° in een hoek van het vel: van de ene rand naar de andere
  return u.contour.some((p, i) => {
    const q = u.contour[(i + 1) % u.contour.length]!;
    const [dx, dy] = [Math.abs(q.x - p.x), Math.abs(q.y - p.y)];
    // (V957, 0.9.7, stap H: bij het kruis van linnen om een kast met kopkleppen ligt één eind op de rand van het vel, het andere op de zijkant
    // van de arm)
    return dx > 0.01 && Math.abs(dx - dy) < 0.01 && (u.methode === "kast" ? opRand(p) + opRand(q) >= 1 : opRand(p) === 1 && opRand(q) === 1);
  });
}

/**
 * Plaat met omslag rondom en hoeken van 45° (H3, buitenhoek bol: punt t buiten het hoekpunt van de plaat).
 * BK2: frontplaat, omslag 12; BK3: vrije plaat, omslag 15.
 */
export function plaatMetOmslag(laag: Laag, naam: string, lengte: number, breedte: number, omslag: number, t: number, zonder?: "links" | "rechts" | "onder" | "boven"): Uitslagdeel {
  // H27.25, VL1: de valklep: de scharnierrand onder (y = 0) of boven: het vel van links of rechts, gespiegeld om x = y
  if (zonder === "onder" || zonder === "boven") {
    const d = plaatZonderOmslag(laag, naam, breedte, lengte, omslag, t, zonder === "onder" ? "links" : "rechts");
    const om = (q: Punt): Punt => ({ x: q.y, y: q.x });
    return normaliseer({ ...d, contour: d.contour.map(om).reverse(), vouwlijnen: d.vouwlijnen.map((l) => ({ van: om(l.van), naar: om(l.naar) })) });
  }
  if (zonder) return plaatZonderOmslag(laag, naam, lengte, breedte, omslag, t, zonder);
  const B = lengte + 2 * omslag;
  const H = breedte + 2 * omslag;
  // H3, V886 (vraag 7): de knip ligt t × √2 (haaks) van de hoek van de plaat, ook bij een arm van de zwenkdoos
  const k = Math.max(0, 2 * (omslag - t));
  const contour: Punt[] = [
    { x: k, y: 0 }, { x: B - k, y: 0 },
    { x: B, y: k }, { x: B, y: H - k },
    { x: B - k, y: H }, { x: k, y: H },
    { x: 0, y: H - k }, { x: 0, y: k },
  ];
  const d = omslag;
  return normaliseer({
    naam,
    laag,
    methode: "rechthoek",
    contour,
    // DK9: een spiegel (omslag 0) heeft geen vouwlijnen
    vouwlijnen:
      d > 0
        ? [
            { van: { x: d, y: d }, naar: { x: B - d, y: d } },
            { van: { x: B - d, y: d }, naar: { x: B - d, y: H - d } },
            { van: { x: B - d, y: H - d }, naar: { x: d, y: H - d } },
            { van: { x: d, y: H - d }, naar: { x: d, y: d } },
          ]
        : [],
    naDrogenSnijden: [],
    flappen: [],
    looprichting: null,
  });
}

/**
 * DT6, N54 (bouwplan 0.8.6, stap J): het buitenvel van een deurtje: een omslag aan drie randen, geen aan de scharnierrand
 * (`zonder`, van buiten gezien; in de uitslag links = x 0). De hoeken aan de scharnierrand zijn recht (de omslag boven en
 * onder loopt tot de rand); aan de vrije rand ingesneden zoals `plaatMetOmslag`.
 */
function plaatZonderOmslag(laag: Laag, naam: string, lengte: number, breedte: number, omslag: number, t: number, zonder: "links" | "rechts"): Uitslagdeel {
  const d = omslag;
  const B = lengte + d;
  const H = breedte + 2 * d;
  const k = Math.max(0, 2 * (d - t));
  // eerst met de scharnierrand links (x = 0); rechts: gespiegeld
  const links: Punt[] = [
    { x: 0, y: 0 }, { x: B - k, y: 0 },
    { x: B, y: k }, { x: B, y: H - k },
    { x: B - k, y: H }, { x: 0, y: H },
  ];
  const vouw: Lijn[] = [
    { van: { x: 0, y: d }, naar: { x: B - d, y: d } },
    { van: { x: B - d, y: d }, naar: { x: B - d, y: H - d } },
    { van: { x: B - d, y: H - d }, naar: { x: 0, y: H - d } },
  ];
  const sp = (q: Punt): Punt => (zonder === "links" ? q : { x: B - q.x, y: q.y });
  return normaliseer({
    naam,
    laag,
    methode: "rechthoek",
    contour: zonder === "links" ? links : links.map(sp).reverse(),
    vouwlijnen: vouw.map((l) => ({ van: sp(l.van), naar: sp(l.naar) })),
    naDrogenSnijden: [],
    flappen: [],
    looprichting: null,
  });
}

/**
 * BK2 zonder frontplaat: opleg = front − 1 rondom. HS9, V109 (voorlopig V139): heeft het front een halve maan (GP3), dan
 * heeft de opleg dezelfde boog in haar bovenrand (y = 0), ook 1 ruimer: midden − 1, straal + 1, om de 10° (D7).
 */
export function opleg(laag: Laag, lengte: number, hoogte: number, boog?: { midden: number; straal: number }): Uitslagdeel {
  if (!boog) return vlakDeel(laag, "opleg", lengte - 2, hoogte - 2, [], "y");
  const b = lengte - 2;
  const h = hoogte - 2;
  const cx = boog.midden - 1;
  const r = boog.straal + 1;
  const punten: Punt[] = [];
  for (let g = 0; g <= 180; g += BOOGSTAP) punten.push({ x: cx - r * Math.cos((g * Math.PI) / 180), y: r * Math.sin((g * Math.PI) / 180) });
  const contour: Punt[] = [{ x: 0, y: 0 }, ...punten, { x: b, y: 0 }, { x: b, y: h }, { x: 0, y: h }];
  return normaliseer({ naam: "opleg", laag, methode: "rechthoek", contour, vouwlijnen: [], naDrogenSnijden: [], flappen: [], looprichting: "y" });
}

/** Linnen zonder bord (chitsu B, stofklep) of een los rechthoekig stuk. */
export function rechthoekDeel(laag: Laag, naam: string, b: number, h: number): Uitslagdeel {
  return vlakDeel(laag, naam, b, h, [], "y");
}

// ------------------------------------------------------------------ BB9: binnenbekleding van een kast als één vel

/** BB9: een plaat van de rij (of de kolom) met zijn maat langs de rij (of de kolom). */
export interface VelPlaat {
  code: string;
  breedte: number;
}

/**
 * BB9 (besluit gebruiker, 30 nov 2026): de binnenkant van een kast (platen op linnen, met scharnieren ertussen) is
 * één vel binnenpapier over alle platen en spleten. `rij` = de platen in volgorde, `spleten[i]` tussen plaat i en
 * i + 1, `lengte` = de plaatlengte (langs de scharnieren). Chitsu met kopkleppen: de kolom door plaat `kolom.bij`.
 */
export interface BinnenVelSpec {
  rij: VelPlaat[];
  spleten: number[];
  lengte: number;
  kolom?: { bij: string; voor: VelPlaat[]; na: VelPlaat[]; spleet: number; breedte: number };
}

/** BB9: een stuk van het vel: zijn uitslag en per stuk van de rij de plaat (of `null` voor een gleuf), in uitslag-x. */
export interface VelStuk {
  uitslag: Uitslagdeel;
  codes: string[];
  rij: { code: string | null; x0: number; x1: number }[];
  /** De kolom (chitsu met kopkleppen), in uitslag-y; x0 … x1 = de breedte van de band. */
  kolom?: { x0: number; x1: number; delen: { code: string | null; y0: number; y1: number }[] };
  /** y van de rij in de uitslag: y0 … y0 + lengte − 4. */
  y0: number;
}

/** H2.1: 2 mm rand rondom. BB9: in een spleet zakt het papier de dikte t in, ligt g op de bodem en komt t omhoog. */
const RAND = 2;

/**
 * BB9: de stukken van het binnenvel. `naden` = de spleten (index in `spleten`) waarin het vel gedeeld wordt; de naad
 * ligt midden op de bodem van die spleet (daar valt hij het minst op).
 */
export function binnenVelStukken(laag: Laag, spec: BinnenVelSpec, t: number, naden: number[] = []): VelStuk[] {
  const n = spec.rij.length;
  const uit: VelStuk[] = [];
  let begin = 0;
  const grenzen = [...naden.filter((i) => i >= 0 && i < n - 1)].sort((a, b) => a - b);
  for (const eind of [...grenzen, n - 1]) {
    // het stuk: platen begin … eind
    const rij: VelStuk["rij"] = [];
    const vouw: Lijn[] = [];
    let x = 0;
    const H = spec.lengte - 2 * RAND;
    // het begin: aan de buitenrand (2 mm) of halverwege de vorige spleet (naad)
    if (begin > 0) {
      const g = spec.spleten[begin - 1]!;
      rij.push({ code: null, x0: 0, x1: g / 2 + t });
      x = g / 2;
      vouw.push({ van: { x, y: 0 }, naar: { x, y: H } });
      x += t;
      vouw.push({ van: { x, y: 0 }, naar: { x, y: H } });
    }
    for (let i = begin; i <= eind; i++) {
      const p = spec.rij[i]!;
      const w = p.breedte - (i === 0 ? RAND : 0) - (i === n - 1 ? RAND : 0);
      rij.push({ code: p.code, x0: x, x1: x + w });
      x += w;
      if (i < eind) {
        const g = spec.spleten[i]!;
        // de gleuf: omlaag (t), de bodem (g), omhoog (t)
        rij.push({ code: null, x0: x, x1: x + 2 * t + g });
        for (const d of [0, t, t + g, 2 * t + g]) vouw.push({ van: { x: x + d, y: 0 }, naar: { x: x + d, y: H } });
        x += 2 * t + g;
      }
    }
    if (eind < n - 1) {
      const g = spec.spleten[eind]!;
      vouw.push({ van: { x, y: 0 }, naar: { x, y: H } });
      rij.push({ code: null, x0: x, x1: x + t + g / 2 });
      vouw.push({ van: { x: x + t, y: 0 }, naar: { x: x + t, y: H } });
      x += t + g / 2;
    }
    const X = x;
    // de kolom (chitsu met kopkleppen) door de plaat `bij`, als die in dit stuk zit
    let contour: Punt[] = [
      { x: 0, y: 0 },
      { x: X, y: 0 },
      { x: X, y: H },
      { x: 0, y: H },
    ];
    let kolom: VelStuk["kolom"];
    const k = spec.kolom;
    const bij = k ? rij.find((r) => r.code === k.bij) : undefined;
    if (k && bij) {
      const bx0 = bij.x0 + RAND;
      const bx1 = bij.x1 - RAND;
      const delen: { code: string | null; y0: number; y1: number }[] = [];
      // boven (y < 0): de plaatrand van `bij` ligt op y = −2
      let y = -RAND;
      for (const [j, p] of k.voor.entries()) {
        delen.push({ code: null, y0: y - 2 * t - k.spleet, y1: y });
        for (const d of [0, t, t + k.spleet, 2 * t + k.spleet]) vouw.push({ van: { x: bx0, y: y - d }, naar: { x: bx1, y: y - d } });
        y -= 2 * t + k.spleet;
        const w = p.breedte - (j === k.voor.length - 1 ? RAND : 0);
        delen.push({ code: p.code, y0: y - w, y1: y });
        y -= w;
      }
      const boven = y;
      y = H + RAND;
      for (const [j, p] of k.na.entries()) {
        delen.push({ code: null, y0: y, y1: y + 2 * t + k.spleet });
        for (const d of [0, t, t + k.spleet, 2 * t + k.spleet]) vouw.push({ van: { x: bx0, y: y + d }, naar: { x: bx1, y: y + d } });
        y += 2 * t + k.spleet;
        const w = p.breedte - (j === k.na.length - 1 ? RAND : 0);
        delen.push({ code: p.code, y0: y, y1: y + w });
        y += w;
      }
      const onder = y;
      // de stukjes rand van `bij` tussen de rij en de kolom (2 mm): de kolom sluit aan op de rij
      delen.push({ code: k.bij, y0: -RAND, y1: 0 }, { code: k.bij, y0: H, y1: H + RAND });
      contour = [
        { x: 0, y: 0 },
        { x: bx0, y: 0 },
        { x: bx0, y: boven },
        { x: bx1, y: boven },
        { x: bx1, y: 0 },
        { x: X, y: 0 },
        { x: X, y: H },
        { x: bx1, y: H },
        { x: bx1, y: onder },
        { x: bx0, y: onder },
        { x: bx0, y: H },
        { x: 0, y: H },
      ];
      kolom = { x0: bx0, x1: bx1, delen };
    }
    const dy = -Math.min(...contour.map((p) => p.y));
    const codes = rij.filter((r) => r.code).map((r) => r.code!);
    const naam = codes.length === n ? "vel" : `vel ${codes[0]}–${codes.at(-1)}`;
    const uitslag = normaliseer({ naam, laag, methode: "rechthoek", contour, vouwlijnen: vouw, naDrogenSnijden: [], flappen: [], looprichting: "y" });
    uit.push({
      uitslag,
      codes: [...codes, ...(kolom ? kolom.delen.filter((d) => d.code && d.code !== k!.bij).map((d) => d.code!) : [])],
      rij,
      ...(kolom ? { kolom: { ...kolom, delen: kolom.delen.map((d) => ({ ...d, y0: d.y0 + dy, y1: d.y1 + dy })) } } : {}),
      y0: dy,
    });
    begin = eind + 1;
  }
  return uit;
}

/**
 * BB9: de keuzes voor het binnenvel, van mooi naar klein: één vel; twee stukken (naad in de middelste spleet); een
 * stuk per plaat (naad in elke spleet). De keuzelogica (H2, H9.3) neemt het eerste dat op het papier past.
 */
export function binnenVelKeuzes(laag: Laag, spec: BinnenVelSpec, t: number): VelStuk[][] {
  const n = spec.rij.length;
  const uit: VelStuk[][] = [binnenVelStukken(laag, spec, t)];
  if (n >= 3) uit.push(binnenVelStukken(laag, spec, t, [Math.floor((n - 1) / 2)]));
  if (n >= 2) uit.push(binnenVelStukken(laag, spec, t, Array.from({ length: n - 1 }, (_, i) => i)));
  return uit;
}

/**
 * VN3 (bouwplan 0.8.7, OP6): het bovenvel van een dek met een venster. Het vel ligt met de lijmkant naar de lezer (zoals
 * de strook van een wand: gespiegeld langs x); de voorrand van de plaat onder. De randen van het gat zijn vouwlijnen; het
 * papier in het gat wordt na het drogen van hoek naar hoek ingesneden (V47); de flappen zijn t + o, ten hoogste de halve
 * opening en 1 binnen de plaat (V33, V44).
 */
export function plaatMetVenster(u: Uitslagdeel, venster: { x: number; y: number; l: number; b: number; vorm?: Vorm; omtrek?: [number, number][] }, lengte: number, breedte: number, omslag: number, t: number, o: number, zonderRand?: true): Uitslagdeel {
  const gat = { x: omslag + lengte - venster.x - venster.l, y: omslag + breedte - venster.y - venster.b, l: venster.l, b: venster.b };
  // H27.28, BE4 (0.9.4): de flap van een bed gaat het bed in: de plaatrand (V44) begrenst hem niet
  const plaat = zonderRand ? undefined : { x0: omslag, y0: omslag, x1: omslag + lengte, y1: omslag + breedte };
  // H27.27, VV6, VV3 (0.9.4): een venster met een vorm: de omtrek (VV2) is de vouwlijn, het recept VV3 (de omtrek in de
  // assen van het vel, zoals het gat hierboven); zonder omtrek de rechthoek van OP6 (G22)
  const lijnen = venster.omtrek
    ? vrijGatLijnen({ ...gat, ...(venster.vorm ? { vorm: venster.vorm } : {}), omtrek: venster.omtrek.map(([x, y]) => [omslag + lengte - x, omslag + breedte - y] as [number, number]) }, t, o, plaat)
    : gatLijnen(gat, gatFlappen(gat, t, o, plaat));
  const naar = ([a, b]: [[number, number], [number, number]]): Lijn => ({ van: { x: a[0], y: a[1] }, naar: { x: b[0], y: b[1] } });
  return {
    ...u,
    vouwlijnen: [...u.vouwlijnen, ...lijnen.vouwlijnen.map(naar)],
    gatRanden: [...(u.gatRanden ?? []), ...lijnen.vouwlijnen.map(naar)],
    naDrogenSnijden: [...u.naDrogenSnijden, ...lijnen.sneden.map(naar)],
  };
}

/**
 * VN3: de spiegel van een dek met een venster: een gat, 1 groter per zijde, vooraf uitgesneden (vier sneden). De spiegel
 * ligt met de lijmkant naar de lezer onder de plaat: niet gespiegeld; de voorrand onder.
 */
export function spiegelMetVenster(u: Uitslagdeel, gat: { x: number; y: number; l: number; b: number; omtrek?: [number, number][] }, breedte: number): Uitslagdeel {
  // H27.27, V367, SPI2 (0.9.4): een gat met een vorm wordt langs zijn omtrek uitgesneden (de omtrek in de assen van de spiegel)
  if (gat.omtrek) return { ...u, sneden: [...(u.sneden ?? []), ...omtrekSneden(gat.omtrek, (x, y) => [x, breedte - y])] };
  const x0 = gat.x;
  const x1 = gat.x + gat.l;
  const y0 = breedte - gat.y - gat.b;
  const y1 = breedte - gat.y;
  const l = (a: [number, number], b: [number, number]): Lijn => ({ van: { x: a[0], y: a[1] }, naar: { x: b[0], y: b[1] } });
  return { ...u, sneden: [...(u.sneden ?? []), l([x0, y0], [x1, y0]), l([x1, y0], [x1, y1]), l([x1, y1], [x0, y1]), l([x0, y1], [x0, y0])] };
}

/** H27.27, V367, SPI2: de sneden langs een gesloten omtrek, met de punten via `naar` in de assen van het vel. */
export function omtrekSneden(omtrek: readonly [number, number][], naar: (x: number, y: number) => [number, number]): Lijn[] {
  const q = omtrek.map(([x, y]) => naar(x, y));
  return q.map((a, i) => {
    const b = q[(i + 1) % q.length]!;
    return { van: { x: a[0], y: a[1] }, naar: { x: b[0], y: b[1] } };
  });
}

/**
 * GP3, SF3, V360 (O-093-4): de punten van de boog van een duimuitsparing in de assen van de plaat (x vanaf links, y vanaf
 * de voorrand; achter = y = breedte), van 0° tot 180° in stappen van 10° (D7), en het midden op de rand.
 */
function plaatBoog(boog: { rand: "achter" | "voor" | "links" | "rechts"; midden: number; straal: number }, lengte: number, breedte: number): { midden: [number, number]; punt: (g: number, s: number) => [number, number] } {
  const m = boog.midden;
  const [c, u, n]: [[number, number], [number, number], [number, number]] =
    boog.rand === "achter" ? [[m, breedte], [1, 0], [0, -1]] : boog.rand === "voor" ? [[m, 0], [-1, 0], [0, 1]] : boog.rand === "rechts" ? [[lengte, m], [0, -1], [-1, 0]] : [[0, m], [0, 1], [1, 0]];
  return {
    midden: c,
    punt: (g, s) => {
      const h = (g * Math.PI) / 180;
      return [c[0] + s * (Math.cos(h) * u[0] + Math.sin(h) * n[0]), c[1] + s * (Math.cos(h) * u[1] + Math.sin(h) * n[1])];
    },
  };
}

/**
 * GP3, BK4, SF3, V360 (O-093-4): het bovenvel van een schuifdeksel met de duimuitsparing (zoals VN3: de lijmkant naar de
 * lezer, gespiegeld langs x; de voorrand onder). Boven de boog valt de omslag weg (er is geen rand om omheen te slaan);
 * de boog is een vouwlijn in stappen van 10°; het papier erin wordt na het drogen van het midden van de rand uit
 * ingesneden, om de 10°, tot t van de boog; de flappen gaan om de boog onder de plaat (onder de spiegel), zoals de
 * halve maan van een front (GP3).
 */
export function plaatMetBoog(u: Uitslagdeel, boog: { rand: "achter" | "voor" | "links" | "rechts"; midden: number; straal: number }, lengte: number, breedte: number, omslag: number, t: number): Uitslagdeel {
  const U = (p: [number, number]): Punt => ({ x: omslag + lengte - p[0], y: omslag + breedte - p[1] });
  const b = plaatBoog(boog, lengte, breedte);
  const r = boog.straal;
  const c = U(b.midden);
  const a0 = U(b.punt(0, r));
  const a1 = U(b.punt(180, r));
  // de rand van de plaat in het vel: horizontaal (achter, voor) of verticaal (links, rechts)
  const horizontaal = boog.rand === "achter" || boog.rand === "voor";
  const as = horizontaal ? "x" : "y";
  const dwars = horizontaal ? "y" : "x";
  const lo = Math.min(a0[as], a1[as]);
  const hi = Math.max(a0[as], a1[as]);
  // de buitenrand van de omslag aan deze rand: de kant van het vel waar de plaatrand het dichtst bij ligt
  const maxDwars = Math.max(...u.contour.map((p) => p[dwars]));
  const buiten = c[dwars] < maxDwars / 2 ? 0 : maxDwars;
  const maak = (langs: number, d: number): Punt => (horizontaal ? { x: langs, y: d } : { x: d, y: langs });
  // de inkeping in de contour: op de rand van het vel waar langs = lo … hi ligt
  const contour: Punt[] = [];
  const n = u.contour.length;
  for (let i = 0; i < n; i++) {
    const p = u.contour[i]!;
    const q = u.contour[(i + 1) % n]!;
    contour.push(p);
    if (Math.abs(p[dwars] - buiten) < 1e-6 && Math.abs(q[dwars] - buiten) < 1e-6) {
      const op = q[as] > p[as];
      const [v, w] = op ? [lo, hi] : [hi, lo];
      if (Math.min(p[as], q[as]) < lo - 1e-6 && Math.max(p[as], q[as]) > hi + 1e-6) contour.push(maak(v, buiten), maak(v, c[dwars]), maak(w, c[dwars]), maak(w, buiten));
    }
  }
  // de vouwlijn langs deze rand is onderbroken over de boog; de boog zelf is een vouwlijn
  const vouwlijnen: Lijn[] = [];
  for (const l of u.vouwlijnen) {
    const opRand = Math.abs(l.van[dwars] - c[dwars]) < 1e-6 && Math.abs(l.naar[dwars] - c[dwars]) < 1e-6;
    if (!opRand) {
      vouwlijnen.push(l);
      continue;
    }
    const [s, e] = [l.van[as], l.naar[as]];
    const klein = Math.min(s, e);
    const groot = Math.max(s, e);
    if (klein < lo - 1e-6) vouwlijnen.push({ van: maak(klein, c[dwars]), naar: maak(lo, c[dwars]) });
    if (groot > hi + 1e-6) vouwlijnen.push({ van: maak(hi, c[dwars]), naar: maak(groot, c[dwars]) });
  }
  const gatRanden: Lijn[] = [...(u.gatRanden ?? [])];
  const naDrogenSnijden: Lijn[] = [...u.naDrogenSnijden];
  for (let g = 0; g < 180; g += BOOGSTAP) {
    const l = { van: U(b.punt(g, r)), naar: U(b.punt(g + BOOGSTAP, r)) };
    vouwlijnen.push(l);
    gatRanden.push({ van: { ...l.van }, naar: { ...l.naar } });
  }
  for (let g = BOOGSTAP; g < 180; g += BOOGSTAP) naDrogenSnijden.push({ van: { ...c }, naar: U(b.punt(g, r - t)) });
  return { ...u, contour, vouwlijnen, gatRanden, naDrogenSnijden };
}

/**
 * GP3, SF3, V360 (zoals VN3): de spiegel van een schuifdeksel met de duimuitsparing: de boog vooraf uitgesneden (sneden in
 * stappen van 10°). De spiegel ligt met de lijmkant naar de lezer onder de plaat: niet gespiegeld; de voorrand onder.
 */
/**
 * H27.28, BE4 (0.9.4): een vel zonder omslag met een eigen vorm (het bedvel van een plateau): de contour is de omtrek (x
 * vanaf links, y vanaf de voorrand; zoals spiegelMetVenster), in dezelfde draairichting als de rechthoek van plaatMetOmslag.
 */
export function velMetOmtrek(u: Uitslagdeel, omtrek: readonly [number, number][], breedte: number): Uitslagdeel {
  const q: Punt[] = omtrek.map(([x, y]) => ({ x, y: breedte - y }));
  const opp = q.reduce((s, a, i) => s + a.x * q[(i + 1) % q.length]!.y - q[(i + 1) % q.length]!.x * a.y, 0);
  return { ...u, contour: opp < 0 ? q.reverse() : q };
}

export function spiegelMetBoog(u: Uitslagdeel, boog: { rand: "achter" | "voor" | "links" | "rechts"; midden: number; straal: number }, lengte: number, breedte: number): Uitslagdeel {
  const b = plaatBoog(boog, lengte, breedte);
  const U = (p: [number, number]): Punt => ({ x: p[0], y: breedte - p[1] });
  const sneden: Lijn[] = [];
  for (let g = 0; g < 180; g += BOOGSTAP) sneden.push({ van: U(b.punt(g, boog.straal)), naar: U(b.punt(g + BOOGSTAP, boog.straal)) });
  return { ...u, sneden: [...(u.sneden ?? []), ...sneden] };
}
