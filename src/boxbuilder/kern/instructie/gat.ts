// H25.13, HT1 (bouwplan 0.9, ronde 0.9.0; V244): het gat onder een vel. Bedekt een vel een plaat met een gat en is
// het vel nog niet ingesneden, dan is de plaat in het beeld één vlak: zonder gat, zonder randen van het gat en zonder
// lichter deel. Alleen de kaarten met `herzien` (G22); na de camera (het vel ligt tussen de kijker en de plaat). Geen DOM.
import type { Vec3 } from "../ruimte";
import { KIJK_MAT } from "../zicht";
import type { Beeld, BeeldDeel } from "./handeling";

/** Ligt het punt (u, v) binnen de veelhoek (de twee assen `u` en `v` van de punten)? */
function binnen(punten: Vec3[], u: number, v: number, cu: number, cv: number): boolean {
  let uit = false;
  for (let i = 0, j = punten.length - 1; i < punten.length; j = i++) {
    const [a, e] = [punten[i]!, punten[j]!];
    if (a[v]! > cv !== e[v]! > cv && cu < ((e[u]! - a[u]!) * (cv - a[v]!)) / (e[v]! - a[v]!) + a[u]!) uit = !uit;
  }
  return uit;
}

/**
 * HT1: de platen met een gat (stukken met hetzelfde `stuk`, OP7) die in dit beeld onder een vel liggen dat het gat nog
 * bedekt, worden elk één blok (de omvattende doos van de stukken). "Onder": het vel ligt op het vlak van de plaat aan
 * de kant van de kijker (KH1: de camera kijkt van boven; bij een staande plaat de kant naar de camera). Ligt de plaat
 * naast het vel of boven op het vel, of is het vel al ingesneden (een flap loopt door het gat), dan blijft het gat. Geeft de codes van de platen die één vlak
 * zijn geworden.
 */
export function plaatOnderVel(b: Beeld): string[] {
  const groepen = new Map<string, BeeldDeel[]>();
  for (const d of b.delen) if (d.blok.stuk) groepen.set(d.blok.stuk, [...(groepen.get(d.blok.stuk) ?? []), d]);
  const m = KIJK_MAT[b.camera];
  // de richting van het werkstuk naar de kijker (wereld): na de kijkdraaiing is dat (1, 1, 1) (zicht.ts, `naarKijker`)
  const naarKijker: Vec3 = [m[0]! + m[4]! + m[8]!, m[1]! + m[5]! + m[9]!, m[2]! + m[6]! + m[10]!];
  const uit: string[] = [];
  for (const delen of groepen.values()) {
    // (een gedraaide plaat of een plaat met een schuine rand houdt haar stukken: de omvattende doos is dan niet de plaat)
    if (delen.length < 2 || delen.some((d) => d.blok.vorm || d.blok.prisma || d.doorsnede)) continue;
    const min = [0, 1, 2].map((k) => Math.min(...delen.map((d) => d.blok.min[k]!))) as Vec3;
    const max = [0, 1, 2].map((k) => Math.max(...delen.map((d) => d.blok.max[k]!))) as Vec3;
    const as = [0, 1, 2].reduce((a, k) => (max[k]! - min[k]! < max[a]! - min[a]! ? k : a), 0);
    const [u, v] = [0, 1, 2].filter((k) => k !== as) as [number, number];
    const c: Vec3 = [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2];
    // het midden is een gat (geen stuk ligt erop)
    if (delen.some((d) => d.blok.min[u]! < c[u]! && c[u]! < d.blok.max[u]! && d.blok.min[v]! < c[v]! && c[v]! < d.blok.max[v]!)) continue;
    // het vlak van de plaat aan de kant van de kijker
    const kant = naarKijker[as]! >= 0 ? max[as]! : min[as]!;
    const rand = (k: number, lager: boolean) => {
      const over = k === u ? v : u;
      const naast = delen.filter((d) => d.blok.min[over]! < c[over]! && c[over]! < d.blok.max[over]!);
      return lager ? Math.max(...naast.filter((d) => d.blok.max[k]! <= c[k]!).map((d) => d.blok.max[k]!)) : Math.min(...naast.filter((d) => d.blok.min[k]! >= c[k]!).map((d) => d.blok.min[k]!));
    };
    const gat = { u0: rand(u, true), u1: rand(u, false), v0: rand(v, true), v1: rand(v, false) };
    const inGat = (q: Vec3) => q[u]! > gat.u0 - 0.5 && q[u]! < gat.u1 + 0.5 && q[v]! > gat.v0 - 0.5 && q[v]! < gat.v1 + 0.5;
    // (V275: het vel ligt óver het gat: het loopt verder dan de rand van het gat. Het papier van een lade of een
    // deurtje dat ín de opening zit, in het vlak van de wand, bedekt de wand niet.)
    const bedekt = b.papier.some((p) => p.punten.length >= 3 && p.punten.every((q) => Math.abs(q[as]! - kant) < 1) && binnen(p.punten, u, v, c[u]!, c[v]!) && !(p.gaten ?? []).some((g) => binnen(g, u, v, c[u]!, c[v]!)) && !p.punten.every(inGat));
    if (!bedekt) continue;
    // het vel is al ingesneden (HS27b): een flap loopt door het gat van het ene vlak naar het andere → het gat is er
    const dikte = max[as]! - min[as]!;
    const ingesneden = b.papier.some((p) => p.punten.every(inGat) && Math.max(...p.punten.map((q) => q[as]!)) - Math.min(...p.punten.map((q) => q[as]!)) > dikte - 0.5);
    if (ingesneden) continue;
    const eerste = delen[0]!;
    const { stuk: _stuk, ...blok } = eerste.blok;
    const bekleed = new Map<number, NonNullable<BeeldDeel["bekleed"]>[number]>();
    for (const d of delen) for (const x of d.bekleed ?? []) if (!bekleed.has(x.index)) bekleed.set(x.index, x);
    const { vol: _vol, geest: _geest, bekleed: _bekleed, ...rest } = eerste;
    const heel: BeeldDeel = {
      ...rest,
      blok: { ...blok, min, max },
      rol: delen.some((d) => d.rol === "actie") ? "actie" : eerste.rol,
      ...(delen.some((d) => d.geest) ? { geest: true } : {}),
      ...(bekleed.size ? { bekleed: [...bekleed.values()] } : {}),
      ...(delen.find((d) => d.code)?.code ? { code: delen.find((d) => d.code)!.code! } : {}),
      stukken: delen.map((d) => d.blok.id),
    };
    const ids = new Set(delen.map((d) => d.blok.id));
    const plaats = b.delen.indexOf(eerste);
    b.delen = b.delen.flatMap((d, i) => (i === plaats ? [heel] : ids.has(d.blok.id) ? [] : [d]));
    // wat naar een stuk wees, wijst naar de plaat
    const naar = (id: string) => (ids.has(id) ? heel.blok.id : id);
    const uniek = <T>(lijst: T[], sleutel: (x: T) => string) => [...new Map(lijst.map((x) => [sleutel(x), x])).values()];
    b.lijm = uniek(b.lijm.map((l) => ({ ...l, blok: naar(l.blok) })), (l) => `${l.blok}#${l.index}#${l.punten ? JSON.stringify(l.punten) : ""}`);
    if (b.doel) b.doel = uniek(b.doel.map((l) => ({ ...l, blok: naar(l.blok) })), (l) => `${l.blok}#${l.index}`);
    if (b.loepDelen) b.loepDelen = [...new Set(b.loepDelen.map(naar))];
    if (b.namen) b.namen = b.namen.map((n) => ({ ...n, blokken: [...new Set(n.blokken.map(naar))] }));
    for (const p of b.papier) if (p.doel) p.doel = [...new Set(p.doel.map(naar))];
    uit.push(heel.code ?? heel.blok.code);
  }
  return uit;
}
