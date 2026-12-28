// H20.5, AZ4 (plan 0.6): "open" heeft één bron. Voorblad, handleiding, 3D-weergave en templatekaart rekenen de
// stand van een ontwerp met deze functies: dezelfde scharnierassen, dezelfde hoeken, dezelfde lades en hetzelfde
// losse deksel. Geen DOM.
import { LUSJE } from "./bouwstenen/lade";
import { EENHEID, matMaal, omhulling, schuifMat, draaiMat, rechteHoeken, scharnierHoeken, transformeer, type Blok3D, type Ladebeweging, type Mat, type Scharnier, type Vec3 } from "./ruimte";

/** De stand van elke beweging: scharnieren (schuif "open – dicht"), lades (eigen schuif) en het losse deksel. */
export interface Stand {
  /** Schuif "open – dicht" (0 … 1), zoals in de 3D-weergave (scharnierHoeken). */
  open: number;
  /** Per lade-id de uitschuif (0 … 1); ontbreekt een lade, dan 0. */
  lades: Record<string, number>;
  /** Het losse deksel (kraagdoos, O1, veelhoekbak): 0 = dicht, 1 = naast de bak, omgedraaid. */
  deksel: number;
  /** AZ2: per scharnier-id een eigen stand (0 … 1), in plaats van de schuif. */
  scharnieren?: Record<string, number>;
}

/** De bewegingen van een ontwerp: de blokken, de scharnieren en de lades (zoals TemplateResultaat). */
export interface Beweging {
  blokken: Blok3D[];
  scharnieren?: Scharnier[];
  lades?: Ladebeweging[];
}

/** AZ2, TK2: een lade gaat 60 % uit; een deksel of een kap dat als lade beweegt helemaal. */
export const LADE_OPEN = 0.6;

/** Lades die helemaal bewegen (deksel van de bakkentoren D5, kappen van D7). */
function heelUit(l: Ladebeweging): boolean {
  return l.id === "deksel" || l.id === "kappen" || l.botsing === true || l.naDeksel === true;
}

/**
 * TK2, TK12: schuift er eerst iets weg (de kappen van D7, het deksel van de bakkentoren D5) vóór de scharnieren
 * opengaan? Dan bewegen die lades met de scharnieren dicht; elke andere lade gaat uit als de scharnieren open zijn.
 */
export function eerstSchuiven(r: Pick<Beweging, "scharnieren" | "lades">): boolean {
  return (r.lades ?? []).some((l) => l.botsing || l.id === "deksel") && (r.scharnieren?.length ?? 0) > 0;
}

/**
 * TK2, AZ4: de stand bij één schuif t (0 = dicht, 1 = open). D7: eerst de kappen uit, dan de klep open. Lades
 * 60 % uit, het losse deksel naast de bak.
 * TK12 (bouwplan 0.8.4): ook een lade `deksel` met scharnieren (bakkentoren D5) gaat eerst helemaal af (t 0–0,5),
 * dan gaat de toren open (t 0,5–1). De eindstand (t = 1) is gelijk aan vroeger.
 */
export function standBij(r: Pick<Beweging, "scharnieren" | "lades">, t: number): Stand {
  const lades = r.lades ?? [];
  // MR29 (bouwplan 0.8.6): met kleppen of dekseltjes van modules gaan eerst het deksel en de kast open (t 0–0,5), dan de
  // kleppen en dekseltjes (t 0,5–1); lades schuiven zoals altijd. De eindstand (t = 1) is gelijk.
  // Stap J (de Doos met luikjes): zonder deksel en zonder kast gaat er niets eerst open; dan bewegen de kleppen en het
  // deurtje meteen, zoals in de 3D-weergave (AZ4: voorblad open = 3D open).
  const scharnieren = r.scharnieren ?? [];
  // 27.31, RP3 (a) (0.9.6, V518): met fasen op de beweging openen de fasen na elkaar, in gelijke delen van de schuif.
  // Alleen als een scharnier of een lade een fase heeft (de nieuwe basissen); anders de code van vóór 0.9.6 (G22)
  if (heeftFasen(r)) return standInFasen(r, t);
  // LN2, B5 (0.9.5): met een lade in een losse bak drie fasen: (1) t 0–1/3 het deksel, de kast, de scharnieren en de
  // dekseltjes; (2) t 1/3–2/3 de bak omhoog (`bak.<pad>`); (3) t 2/3–1 de lade 60 % uit. Alleen dan (G22).
  if (lades.some((l) => l.naBak)) {
    const fase = (k: number) => Math.min(1, Math.max(0, 3 * t - k));
    const [f1, f2, f3] = [fase(0), fase(1), fase(2)];
    const bakken = new Set(lades.flatMap((l) => (l.naBak ? [l.naBak] : [])));
    const hoek = (lijst: Scharnier[], open: number) => Object.entries(scharnierHoeken(lijst, open)).map(([id, h]) => [id, (lijst.find((s) => s.id === id)!.hoek === 0 ? 0 : h / lijst.find((s) => s.id === id)!.hoek) + 0] as const);
    return {
      open: f1,
      lades: Object.fromEntries(lades.map((l) => [l.id, bakken.has(l.id) ? f2 : l.naBak ? LADE_OPEN * f3 : l.naDeksel ? f1 : heelUit(l) ? t : LADE_OPEN * t])),
      deksel: f1,
      ...(scharnieren.length ? { scharnieren: Object.fromEntries(hoek(scharnieren, f1)) } : {}),
    };
  }
  const ietsEerst = scharnieren.some((s) => !s.module) || ("blokken" in r && losDeksel(r as Beweging).length > 0);
  if ((scharnieren.some((s) => s.module) || lades.some((l) => l.naDeksel)) && ietsEerst) {
    const eerst = Math.min(1, 2 * t);
    const daarna = Math.max(0, 2 * t - 1);
    const basis = scharnieren.filter((s) => !s.module);
    const module = scharnieren.filter((s) => s.module);
    const hoek = (lijst: Scharnier[], open: number) => Object.entries(scharnierHoeken(lijst, open)).map(([id, h]) => [id, (lijst.find((s) => s.id === id)!.hoek === 0 ? 0 : h / lijst.find((s) => s.id === id)!.hoek) + 0] as const);
    return {
      open: eerst,
      lades: Object.fromEntries(lades.map((l) => [l.id, l.naDeksel ? daarna : heelUit(l) ? t : LADE_OPEN * t])),
      deksel: eerst,
      scharnieren: Object.fromEntries([...hoek(basis, eerst), ...hoek(module, daarna)]),
    };
  }
  const eerst = eerstSchuiven(r);
  const schuif = eerst ? Math.min(1, 2 * t) : t;
  const open = eerst ? Math.max(0, 2 * t - 1) : t;
  return {
    open,
    lades: Object.fromEntries(lades.map((l) => [l.id, heelUit(l) ? schuif : LADE_OPEN * schuif])),
    deksel: t,
  };
}

/** 27.31, RP3 (a) (0.9.6): heeft de beweging fasen (een scharnier of een lade met het veld `fase`)? */
export function heeftFasen(r: Pick<Beweging, "scharnieren" | "lades">): boolean {
  return (r.scharnieren ?? []).some((s) => s.fase !== undefined) || (r.lades ?? []).some((l) => l.fase !== undefined);
}

/** RP3 (a): het aantal fasen van de beweging (de hoogste fase; een deel zonder fase hoort bij fase 1). */
export function aantalFasen(r: Pick<Beweging, "scharnieren" | "lades">): number {
  return Math.max(1, ...(r.scharnieren ?? []).map((s) => s.fase ?? 1), ...(r.lades ?? []).map((l) => l.fase ?? 1));
}

/**
 * 27.31, RP3 (a) (0.9.6, V518): de stand bij schuif t als de beweging fasen heeft: fase k opent in het k-de gelijke deel
 * van de schuif (ladetoren: eerst de rompen, dan de lades). Binnen één fase geldt de `volgorde` van de scharnieren
 * (`scharnierHoeken`). `per` (0 … 1 per fase) zet elke fase op een eigen stand (KB5: elke fase apart). Een lade gaat
 * 60 % uit (LADE_OPEN), of helemaal (`heel`: KB5, de eindstand met alle lades uit).
 */
export function standInFasen(r: Pick<Beweging, "scharnieren" | "lades">, t: number, per?: number[], heel = false): Stand {
  const scharnieren = r.scharnieren ?? [];
  const lades = r.lades ?? [];
  const n = aantalFasen(r);
  const f = (k: number) => per?.[k - 1] ?? Math.min(1, Math.max(0, n * t - (k - 1)));
  const uit: Record<string, number> = {};
  for (let k = 1; k <= n; k++) {
    const lijst = scharnieren.filter((s) => (s.fase ?? 1) === k);
    for (const [id, h] of Object.entries(scharnierHoeken(lijst, f(k)))) {
      const s = lijst.find((x) => x.id === id)!;
      uit[id] = (s.hoek === 0 ? 0 : h / s.hoek) + 0;
    }
  }
  return {
    open: f(1),
    lades: Object.fromEntries(lades.map((l) => [l.id, (heel || heelUit(l) ? 1 : LADE_OPEN) * f(l.fase ?? 1)])),
    deksel: f(1),
    ...(scharnieren.length ? { scharnieren: uit } : {}),
  };
}

/** RP3 (a): de stand waarop een lade onder de schuif Alles open is: helemaal (deksel, dekseltje) of 60 % (LADE_OPEN). */
export function ladeOpen(l: Ladebeweging): number {
  return heelUit(l) ? 1 : LADE_OPEN;
}

/**
 * 27.31, RP3 (a) (0.9.6, stap D; V577, V581): één schuif van het venster Open en dicht verzetten in een beweging met fasen.
 * `wat.scharnieren` (0 … 1) speelt de fasen van de scharnieren na elkaar af, in gelijke delen (met ervoor het deksel van
 * de toren, als het er is); `wat.scharnier` zet één vrij scharnier op zijn eigen stand; `wat.lades` zet een lade
 * op haar eigen stand. De fasen blijven op orde: gaat een beweging van fase k open, dan staat elke eerdere fase open
 * (een lade schuift pas als haar romp open is, LO2; de klep pas als het deksel af is, TO2 a); gaat een beweging van
 * fase k dicht, dan is elke latere fase dicht. Elk scharnier krijgt zijn eigen stand (`scharnieren`), zoals
 * `standInFasen`; `open` is het deel van de schuif van de scharnieren dat daarbij hoort. Geen DOM.
 */
export function zetInFasen(r: Pick<Beweging, "scharnieren" | "lades">, s: Stand, wat: { scharnieren?: number; scharnier?: Record<string, number>; lades?: Record<string, number> }): Stand {
  const scharnieren = r.scharnieren ?? [];
  const lades = r.lades ?? [];
  const klem = (v: number) => Math.min(1, Math.max(0, v));
  // de stand per scharnier nu: zijn eigen stand, anders die van de schuif (scharnierHoeken)
  const uitSchuif = scharnierHoeken(scharnieren, s.open);
  const sch: Record<string, number> = Object.fromEntries(scharnieren.map((x) => [x.id, s.scharnieren?.[x.id] ?? (x.hoek === 0 ? 0 : (uitSchuif[x.id] ?? 0) / x.hoek) + 0]));
  const lad: Record<string, number> = Object.fromEntries(lades.map((l) => [l.id, s.lades[l.id] ?? 0]));
  // de fasen met een scharnier, van eerst naar laatst (een recht scharnier volgt zijn ouder en telt mee met zijn fase)
  const fasen = [...new Set(scharnieren.map((x) => x.fase ?? 1))].sort((a, b) => a - b);
  // TO2 (a), M10 (stap D, V581): een fase vóór het eerste scharnier met alleen iets dat helemaal af gaat (het deksel van
  // de toren) is het eerste deel van de schuif van de scharnieren: het deksel gaat zichtbaar omhoog, het springt niet weg
  const eerste = fasen.length ? fasen[0]! : Infinity;
  const vooraf = [...new Set(lades.filter((l) => heelUit(l) && (l.fase ?? 1) < eerste).map((l) => l.fase ?? 1))].sort((a, b) => a - b);
  const delen = [...vooraf, ...fasen];
  const gezet = new Set<string>();
  let hoogste = 0;
  let laagste = Infinity;
  if (wat.scharnieren !== undefined) {
    const v = klem(wat.scharnieren);
    delen.forEach((k, i) => {
      const f = klem(delen.length * v - i);
      if (i < vooraf.length) {
        for (const l of lades.filter((x) => heelUit(x) && (x.fase ?? 1) === k)) {
          lad[l.id] = f;
          gezet.add(`l:${l.id}`);
        }
        if (f > 0) hoogste = Math.max(hoogste, k);
        if (f < 1) laagste = Math.min(laagste, k);
        return;
      }
      const lijst = scharnieren.filter((x) => (x.fase ?? 1) === k);
      for (const [id, h] of Object.entries(scharnierHoeken(lijst, f))) {
        const x = lijst.find((y) => y.id === id)!;
        sch[id] = (x.hoek === 0 ? 0 : h / x.hoek) + 0;
        gezet.add(`s:${id}`);
      }
      if (f > 0) hoogste = Math.max(hoogste, k);
      if (f < 1) laagste = Math.min(laagste, k);
    });
  }
  // RP3 (a), RP4 (stap D, V581): één vrij scharnier apart (een romp van de ladetoren, een zwenkbak, een klep): KB5 keurt
  // elk scharnier van een fase ook apart (`baandelen`: de eerdere fasen open, de rest dicht). De fasen blijven op orde
  for (const [id, w] of Object.entries(wat.scharnier ?? {})) {
    const x = scharnieren.find((y) => y.id === id);
    if (!x || x.recht) continue;
    sch[id] = klem(w);
    gezet.add(`s:${id}`);
    const k = x.fase ?? 1;
    if (sch[id]! > 0) hoogste = Math.max(hoogste, k);
    if (sch[id]! < 1) laagste = Math.min(laagste, k);
  }
  for (const [id, w] of Object.entries(wat.lades ?? {})) {
    const l = lades.find((x) => x.id === id);
    if (!l) continue;
    lad[id] = klem(w);
    gezet.add(`l:${id}`);
    if (lad[id]! > 0) hoogste = Math.max(hoogste, l.fase ?? 1);
    if (lad[id]! < ladeOpen(l)) laagste = Math.min(laagste, l.fase ?? 1);
  }
  for (const x of scharnieren) {
    if (gezet.has(`s:${x.id}`)) continue;
    const k = x.fase ?? 1;
    if (k > laagste) sch[x.id] = 0;
    else if (k < hoogste) sch[x.id] = 1;
  }
  for (const l of lades) {
    if (gezet.has(`l:${l.id}`)) continue;
    const k = l.fase ?? 1;
    if (k > laagste) lad[l.id] = 0;
    else if (k < hoogste) lad[l.id] = Math.max(lad[l.id] ?? 0, ladeOpen(l));
  }
  // het deel van de schuif van de scharnieren: per fase het verste vrije scharnier
  const per = delen.map((k, i) => (i < vooraf.length ? Math.max(0, ...lades.filter((l) => heelUit(l) && (l.fase ?? 1) === k).map((l) => lad[l.id] ?? 0)) : Math.max(0, ...scharnieren.filter((x) => (x.fase ?? 1) === k && !x.recht).map((x) => sch[x.id] ?? 0))));
  const open = fasen.length ? per.reduce((a, b) => a + b, 0) / delen.length : s.open;
  return { open, lades: lad, deksel: s.deksel, ...(scharnieren.length ? { scharnieren: sch } : {}) };
}

/** Zachte beweging van het losse deksel (zoals de 3D-weergave). */
export function zacht(f: number): number {
  return f * f * (3 - 2 * f);
}

/** Het losse deksel: blokken van de groep "deksel" zonder scharnier en zonder lade, alleen als er geen scharnieren zijn. */
export function losDeksel(r: Beweging): string[] {
  // MR29 (bouwplan 0.8.6): de kleppen van modules maken het deksel van de basisdoos niet vast
  if ((r.scharnieren ?? []).some((s) => !s.module)) return [];
  const inLade = new Set((r.lades ?? []).flatMap((l) => [...l.blokken, ...(l.tegen ?? [])]));
  return r.blokken.filter((b) => b.groep === "deksel" && !inLade.has(b.volgt ?? b.id)).map((b) => b.id);
}

/**
 * O-097-8 (0.9.7, stap C2; LT5, V813 vult V664 aan): zo ver steekt het lusje van een lade recht vooruit uit haar front
 * (dezelfde maat als `lusjeBlokken`); 0 zonder lusje (een knop of een halve maan, GP1; een deksel of kap, hoofdstuk 8.6).
 */
function lusjeBuiten(l: Ladebeweging): number {
  return l.zonderLusje || l.id === "deksel" || l.id === "kappen" ? 0 : l.lusje?.buiten ?? LUSJE.vrij / 2;
}

/**
 * Het losse deksel in de 3D-weergave: het draaipunt (midden van het deksel op x = z = 0), de afstand opzij en de
 * hoogte. Gedeeld door de weergave en standVan.
 */
export interface DekselMaten {
  midden: Vec3;
  opzij: number;
  hoogte: number;
  /** TK9: zo ver gaat het deksel eerst recht omhoog: vrij van bak en kraag, en hoog genoeg voor de halve slag. */
  optil: number;
}

export function dekselMaten(r: Beweging): DekselMaten | null {
  const ids = new Set(losDeksel(r));
  if (ids.size === 0) return null;
  const deksel = omhulling(r.blokken.filter((b) => ids.has(b.id)));
  const bak = omhulling(r.blokken.filter((b) => b.groep !== "deksel"));
  const midden: Vec3 = [0, (deksel.min[1] + deksel.max[1]) / 2, 0];
  // TK9: de onderkant 5 mm boven bak en kraag, en het midden zo hoog dat de halve slag (straal = de halve grootste
  // maat in het xy-vlak) 5 mm boven bak en kraag blijft
  const half = Math.max(deksel.max[0] - deksel.min[0], deksel.max[1] - deksel.min[1]) / 2;
  const optil = Math.max(0, bak.max[1] - deksel.min[1] + 5, bak.max[1] + half + 5 - midden[1]);
  // FP1, LR1, LK1 (0.9.5; herstel na de controle van stap F): een lade die naar het deksel toe (+x) uitschuift
  // (LADE_OPEN): het deksel ligt 10 voorbij haar (de frontplaat en de knop inbegrepen). Het deksel draait om x = 0, dus
  // zijn linkerrand ligt op opzij − deksel.max[0]. Zonder zo'n lade: zoals vroeger (G22, V455).
  // 27.33, groep M, O-095-7 en O-092-4 (b) (0.9.7, stap C1; V664 draait V486 om, antwoord 9a): dit geldt voor elke lade
  // naar rechts, ook zonder de keuzes van 0.9.5 (`vrijVanDeksel`) en dus ook in oude ontwerpen.
  // O-097-8 (0.9.7, stap C2; V813): heeft de lade een lusje, dan ligt het deksel 10 voorbij het lusje.
  const reik = (r.lades ?? [])
    .filter((l) => l.richting[0] > 0.5)
    .flatMap((l) => r.blokken.filter((b) => l.blokken.includes(b.id)).map((b) => b.max[0] + (b.venster ? 0 : lusjeBuiten(l)) + LADE_OPEN * l.afstand * l.richting[0]));
  const opzij = Math.max(bak.max[0] - bak.min[0] + 30, ...reik.map((x) => x + 10 + deksel.max[0]));
  return { midden, opzij, hoogte: deksel.max[1] - deksel.min[1], optil };
}

/**
 * TK9 (bouwplan 0.8.4): plaats van het draaipunt en draaihoek om z van het losse deksel bij stand f (0 … 1), in drie
 * fasen: (1) f 0–0,3 recht omhoog (`optil`); (2) f 0,3–0,75 opzij met een halve slag om z; (3) f 0,75–1 omlaag
 * naast de bak, op de tafel. De eindstand is gelijk aan vroeger. Gedeeld door de kern en de 3D-weergave (DW4).
 */
export function dekselPlaats(m: DekselMaten, f: number): { plaats: Vec3; hoek: number } {
  const fase = (a: number, b: number) => zacht(Math.min(1, Math.max(0, (f - a) / (b - a))));
  const op = fase(0, 0.3);
  const zij = fase(0.3, 0.75);
  const neer = fase(0.75, 1);
  const y = m.midden[1] + m.optil * op + (m.hoogte / 2 - m.midden[1] - m.optil) * neer;
  return { plaats: [m.midden[0] + (m.opzij - m.midden[0]) * zij, y, m.midden[2] * (1 - zij)], hoek: -Math.PI * zij };
}

/** De matrix van het losse deksel bij stand f (0 … 1): wereld = plaats + Rz(hoek) · (p − midden) (TK9). */
export function dekselMatrix(m: DekselMaten, f: number): Mat {
  const { plaats, hoek } = dekselPlaats(m, f);
  return matMaal(schuifMat(plaats), matMaal(draaiMat([0, 0, 0], [0, 0, 1], hoek), schuifMat([-m.midden[0], -m.midden[1], -m.midden[2]])));
}

/** AZ4: de matrix van elk blok in een stand (ontbreekt een blok, dan staat het stil). */
export function standMatrices(r: Beweging, stand: Stand): Map<string, Mat> {
  const uit = new Map<string, Mat>();
  const scharnieren = r.scharnieren ?? [];
  const vrij = scharnierHoeken(scharnieren, stand.open);
  for (const [id, f] of Object.entries(stand.scharnieren ?? {})) {
    const s = scharnieren.find((x) => x.id === id);
    if (s) vrij[id] = s.hoek * f;
  }
  // 27.31, RP3 (c), ZN4 (0.9.6, V518): een recht scharnier heeft altijd min de hoek van zijn ouder (de zwenkbak)
  const hoeken = rechteHoeken(scharnieren, vrij);
  const perId = new Map(scharnieren.map((s) => [s.id, s]));
  const vanBlok = new Map<string, Scharnier>();
  for (const s of scharnieren) for (const b of s.blokken) vanBlok.set(b, s);
  const ladeVan = new Map<string, { l: Ladebeweging; teken: number }>();
  const perLade = new Map((r.lades ?? []).map((l) => [l.id, l]));
  for (const l of r.lades ?? []) {
    for (const b of l.blokken) ladeVan.set(b, { l, teken: 1 });
    for (const b of l.tegen ?? []) ladeVan.set(b, { l, teken: -1 });
  }
  const deksel = new Set(losDeksel(r));
  const dm = deksel.size > 0 && stand.deksel > 0 ? dekselMaten(r) : null;
  // RS5, V617 (0.9.6): blokken met hetzelfde scharnier en dezelfde lade hebben dezelfde matrix: één keer gerekend
  const gerekend = new Map<string, Mat>();
  for (const b of r.blokken) {
    const id = b.volgt ?? b.id;
    const zelfde = `${vanBlok.get(id)?.id ?? ""}|${ladeVan.get(id)?.l.id ?? ""}|${ladeVan.get(id)?.teken ?? 0}|${deksel.has(id)}`;
    const al = gerekend.get(zelfde);
    if (al) {
      uit.set(b.id, al);
      continue;
    }
    let m: Mat = EENHEID;
    // hoofdstuk 9: eerst het eigen scharnier, dan de ouders (zoals de groepen in de 3D-weergave)
    const lade = ladeVan.get(id);
    // 27.31, RP3 (b), LO2 (0.9.6, V518): een lade in een scharnier (de romp van de ladetoren) schuift eerst in de assen
    // van haar romp (de dichte stand) en draait dan met de romp mee
    if (lade?.l.inScharnier) {
      const f = (stand.lades[lade.l.id] ?? 0) * lade.l.afstand * lade.teken;
      if (f !== 0) m = schuifMat([lade.l.richting[0] * f, lade.l.richting[1] * f, lade.l.richting[2] * f]);
      // LN2: een lade in een losse bak gaat eerst met de bak mee omhoog, ook in de assen van de romp
      const bak = lade.l.naBak ? perLade.get(lade.l.naBak) : undefined;
      const fb = bak ? (stand.lades[bak.id] ?? 0) * bak.afstand : 0;
      if (bak && fb !== 0) m = matMaal(schuifMat([bak.richting[0] * fb, bak.richting[1] * fb, bak.richting[2] * fb]), m);
    }
    for (let s = vanBlok.get(id); s; s = s.ouder ? perId.get(s.ouder) : undefined) {
      const h = hoeken[s.id] ?? 0;
      if (h !== 0) m = matMaal(draaiMat(s.punt, s.as, h), m);
    }
    if (lade && !lade.l.inScharnier) {
      const f = (stand.lades[lade.l.id] ?? 0) * lade.l.afstand * lade.teken;
      if (f !== 0) m = matMaal(schuifMat([lade.l.richting[0] * f, lade.l.richting[1] * f, lade.l.richting[2] * f]), m);
      // LN2, B5 (0.9.5): een lade in een losse bak gaat eerst met de bak mee omhoog
      const bak = lade.l.naBak ? perLade.get(lade.l.naBak) : undefined;
      const fb = bak ? (stand.lades[bak.id] ?? 0) * bak.afstand : 0;
      if (bak && fb !== 0) m = matMaal(schuifMat([bak.richting[0] * fb, bak.richting[1] * fb, bak.richting[2] * fb]), m);
    }
    if (dm && deksel.has(id)) m = matMaal(dekselMatrix(dm, stand.deksel), m);
    gerekend.set(zelfde, m);
    uit.set(b.id, m);
  }
  return uit;
}

/**
 * AZ4: de blokken in een stand. `stand` is één schuif (TK2) of een volledige stand. Gedraaide blokken houden hun
 * vorm (AZ7). Andere blokken (stroken van een scharnier, sluiting) mogen meegegeven worden; ze volgen hun plaat.
 */
export function standVan(r: Beweging, stand: number | Stand, blokken: Blok3D[] = r.blokken): Blok3D[] {
  const s = typeof stand === "number" ? standBij(r, stand) : stand;
  const matrices = standMatrices({ ...r, blokken: [...r.blokken, ...blokken.filter((b) => !r.blokken.includes(b))] }, s);
  return blokken.map((b) => {
    const m = matrices.get(b.id);
    return m && m !== EENHEID ? transformeer(b, m) : b;
  });
}

/**
 * HM3, N57: hoe ver een scharnier open kan als de doos op de tafel staat (0 … 1 van zijn hoek). Het deel dat draait,
 * zakt niet onder het laagste punt van de gesloten doos (de klep van D3 hangt met 110° door de tafel; hij kan tot
 * ongeveer 99°). Stappen van 5 % van de hoek.
 */
export function openOpTafel(r: Beweging, id: string, blokken: Blok3D[] = r.blokken): number {
  const s = (r.scharnieren ?? []).find((x) => x.id === id);
  if (!s) return 1;
  const karton = blokken.filter((b) => b.materiaal === "karton" && !b.volgt);
  if (!karton.length) return 1;
  const tafel = omhulling(karton).min[1];
  const draait = karton.filter((b) => s.blokken.includes(b.id));
  if (!draait.length) return 1;
  for (let k = 20; k > 0; k--) {
    const open = standVan(r, { open: 0, lades: {}, deksel: 0, scharnieren: { [id]: k / 20 } }, draait);
    if (omhulling(open).min[1] >= tafel - 0.5) return k / 20;
  }
  return 0;
}

/** N57: per scharnier hoe ver het open kan boven de tafel (voor `Stand.scharnieren`). */
export function tafelHoeken(r: Beweging, blokken: Blok3D[] = r.blokken): Record<string, number> {
  return Object.fromEntries((r.scharnieren ?? []).map((s) => [s.id, openOpTafel(r, s.id, blokken)]));
}

/**
 * TK8, TK11 (bouwplan 0.8.4): de stand van de templatekaart bij t (0 = dicht, 1 = open). Elk scharnier gaat zo ver
 * open als de tafel toelaat (`tafelHoeken`, N57), in de volgorde van de kern: per scharnier
 * `scharnierHoeken(…, open)[id] / hoek × tafelHoeken[id]`, niet `t × tafelHoeken[id]`. Lades en deksel als `standBij`.
 */
export function kaartStand(r: Beweging, t: number, tafel: Record<string, number> = tafelHoeken(r)): Stand {
  const s = standBij(r, t);
  const scharnieren = r.scharnieren ?? [];
  if (scharnieren.length === 0) return s;
  const hoeken = scharnierHoeken(scharnieren, s.open);
  return {
    ...s,
    scharnieren: Object.fromEntries(scharnieren.map((x) => [x.id, x.hoek === 0 ? 0 : ((hoeken[x.id] ?? 0) / x.hoek) * (tafel[x.id] ?? 1) + 0])),
  };
}
