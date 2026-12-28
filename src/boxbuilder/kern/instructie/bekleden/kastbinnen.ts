// H25.6.2 (plan 0.8, BB9): het recept "kast binnen" als één vel binnenpapier over alle platen en spleten (besluit
// gebruiker, 30 nov 2026). a. het vel plat naast de kast, lijm · b. het vel boven de kast · c. op de platen, 2 mm van
// de buitenrand, glad strijken · d. in elke spleet drukken · e. proefvouw van het laatste scharnier. Bij meer
// stukken (het vel past niet op het papier) heeft elk stuk zijn a–d; de naad ligt in een spleet. Geen DOM.
import type { Bekledingsvlak } from "../../bekleding/vlakken";
import { binnenVelKeuzes, type VelStuk } from "../../bekleding/vormen";
import { draaiMat, hoekenVan, transformeer, type Blok3D, type Vec3 } from "../../ruimte";
import type { Beeld, BeeldMaat, BeeldPapier, Materiaal } from "../handeling";
import { dot, eenheid, hoekenVanOmtrek, maal, middenVan, plus } from "../geometrie";
import { Beelden, delenVan, herzien, zin, type ReceptContext } from "../recept";

type Mat = Exclude<Materiaal, { soort: "karton" }>;

/** Het interval van een blok langs een richting. */
const langs = (b: Blok3D, u: Vec3): [number, number] => {
  const w = hoekenVan(b).map((p) => dot(p, u));
  return [Math.min(...w), Math.max(...w)];
};

export function kastBinnenVel(c: ReceptContext, v: Bekledingsvlak, skelet: Blok3D[], mat: Mat, uit: Beelden, codesVanDelen: string[]): Beeld[] {
  const spec = v.extra!.binnenVel!;
  // de gekozen keuze: die met evenveel stukken als de delen van de keuze in het papier (H2, H9.3)
  const keuzes = binnenVelKeuzes(v.id, spec, c.t);
  const stukken = keuzes.find((k) => k.length === codesVanDelen.length) ?? keuzes[0]!;
  const plaat = (code: string) => skelet.find((b) => b.id === code && b.materiaal === "karton");
  const eerste = plaat(spec.rij[0]!.code);
  const laatste = plaat(spec.rij.at(-1)!.code);
  if (!eerste || !laatste) return [];
  // de assen van de platte kast: u langs de rij, w langs de scharnieren, omhoog = de binnenkant
  const c0 = middenVan([eerste]);
  const c1 = middenVan([laatste]);
  const u = eenheid([c1[0] - c0[0], 0, c1[2] - c0[2]]);
  const w: Vec3 = [-u[2], 0, u[0]];
  const top = Math.max(...spec.rij.map((p) => plaat(p.code)).filter((b): b is Blok3D => !!b).map((b) => b.max[1]));
  // V779 (0.9.7, stap C2; BB9, V743): het vel ligt ook over de linnen stroken van de binnenscharnieren (H2.1, stap "binnenlinnen").
  // Eén strook (0,4) blijft onder het vel; op een dunne plaat van de Chitsu liggen er twee over elkaar (0,8), en die staken er
  // bruin doorheen: dan ligt het vel op de bovenste strook
  const stroken = new Set(herzien(c.r) ? (c.r.linnenScharnieren ?? []).filter((z) => z.zijde === "binnen").flatMap((z) => z.stroken.map((b) => b.id)) : []);
  const strookTop = Math.max(top, ...skelet.filter((b) => stroken.has(b.id)).map((b) => b.max[1]));
  const y = (strookTop > top + 0.45 ? strookTop : top) + 0.45;
  const P = (a: number, b: number, h = y): Vec3 => plus(plus(maal(u, a), maal(w, b)), [0, h, 0]);
  // langs w: de rij van y0 … y0 + H in de uitslag ligt op de plaat van 2 mm tot lengte − 2
  const [w0] = langs(eerste, w);
  const rijPlaat = (code: string) => plaat(code);
  /** De wereld-u van een stuk van de rij (een plaat met zijn rand, of een gleuf tussen twee platen). */
  const uVan = (s: VelStuk, i: number): [number, number] | undefined => {
    const r = s.rij[i]!;
    if (r.code) {
      const b = rijPlaat(r.code);
      if (!b) return undefined;
      const [a0, a1] = langs(b, u);
      const n = spec.rij.findIndex((p) => p.code === r.code);
      return [a0 + (n === 0 ? 2 : 0), a1 - (n === spec.rij.length - 1 ? 2 : 0)];
    }
    // een gleuf: van de rand van de plaat ervoor tot de rand van de plaat erna (of het midden bij een naad)
    const voor = s.rij[i - 1]?.code ? rijPlaat(s.rij[i - 1]!.code!) : undefined;
    const na = s.rij[i + 1]?.code ? rijPlaat(s.rij[i + 1]!.code!) : undefined;
    if (voor && na) return [langs(voor, u)[1], langs(na, u)[0]];
    if (na) {
      const k = spec.rij.findIndex((p) => p.code === s.rij[i + 1]!.code);
      const v0 = rijPlaat(spec.rij[k - 1]!.code)!;
      return [(langs(v0, u)[1] + langs(na, u)[0]) / 2, langs(na, u)[0]];
    }
    if (voor) {
      const k = spec.rij.findIndex((p) => p.code === s.rij[i - 1]!.code);
      const n0 = rijPlaat(spec.rij[k + 1]!.code)!;
      return [langs(voor, u)[1], (langs(voor, u)[1] + langs(n0, u)[0]) / 2];
    }
    return undefined;
  };
  // BR1a, HT3 (0.9.7, stap C2; V759; alleen `herzien`): op de kast draagt elke plaat al haar code: geen rolnaam "plaat" erbij
  const kaal = herzien(c.r) ? { kaal: true as const } : {};
  /** De panelen van een stuk op de kast (gleuf en plaat in één vlak; de gleuf wordt in stap d ingedrukt). */
  const opKast = (s: VelStuk, code: string, opties: { actie?: (gleuf: boolean) => boolean; til?: number } = {}): BeeldPapier[] => {
    const H = spec.lengte - 4;
    const wa = w0 + 2;
    const panelen: BeeldPapier[] = [];
    s.rij.forEach((r, i) => {
      const iv = uVan(s, i);
      if (!iv) return;
      const h = y + (opties.til ?? 0);
      panelen.push({
        id: `${code}:${i}`,
        punten: [P(iv[0], wa, h), P(iv[1], wa, h), P(iv[1], wa + H, h), P(iv[0], wa + H, h)],
        materiaal: mat,
        rol: r.code ? "plaat" : "gleuf",
        vouw: [false, i < s.rij.length - 1, false, i > 0],
        ...(r.code ? kaal : {}),
        ...(opties.actie?.(r.code === null) ? { actie: true } : {}),
      });
    });
    // de kolom (chitsu met kopkleppen): elk deel op zijn plaat langs w
    if (s.kolom) {
      const bij = rijPlaat(spec.kolom!.bij)!;
      const [b0, b1] = langs(bij, u);
      for (const [j, d] of s.kolom.delen.entries()) {
        const h = y + (opties.til ?? 0);
        const a = d.y0 - s.y0 + wa;
        const b = d.y1 - s.y0 + wa;
        panelen.push({ id: `${code}:k${j}`, punten: [P(b0 + 2, a, h), P(b1 - 2, a, h), P(b1 - 2, b, h), P(b0 + 2, b, h)], materiaal: mat, rol: d.code ? "plaat" : "gleuf", vouw: [true, false, true, false], ...(d.code ? kaal : {}), ...(opties.actie?.(d.code === null) ? { actie: true } : {}) });
      }
    }
    return panelen;
  };
  /** Het vel plat op de tafel naast de kast (echte maat, BR4), in dezelfde richting als op de kast. */
  const opTafel = (s: VelStuk, code: string): BeeldPapier[] => {
    const alle = skelet.flatMap(hoekenVan);
    const u0 = Math.min(...alle.map((p) => dot(p, u)));
    const wNa = Math.max(...alle.map((p) => dot(p, w))) + 15;
    const ty = Math.min(...alle.map((p) => p[1]));
    const T = (x: number, yy: number): Vec3 => P(u0 + x, wNa + yy, ty);
    const panelen: BeeldPapier[] = [];
    const H = spec.lengte - 4;
    s.rij.forEach((r, i) => {
      panelen.push({ id: `${code}:t${i}`, punten: [T(r.x0, s.y0), T(r.x1, s.y0), T(r.x1, s.y0 + H), T(r.x0, s.y0 + H)], materiaal: mat, rol: r.code ? "plaat" : "gleuf", vouw: [false, i < s.rij.length - 1, false, i > 0], actie: true, lijm: true });
    });
    for (const [j, dd] of (s.kolom?.delen ?? []).entries()) {
      panelen.push({ id: `${code}:tk${j}`, punten: [T(s.kolom!.x0, dd.y0), T(s.kolom!.x1, dd.y0), T(s.kolom!.x1, dd.y1), T(s.kolom!.x0, dd.y1)], materiaal: mat, rol: dd.code ? "plaat" : "gleuf", vouw: [true, false, true, false], actie: true, lijm: true });
    }
    return panelen;
  };
  const klaar: BeeldPapier[] = [];
  const vast = delenVan(skelet, () => "rest");
  stukken.forEach((s, k) => {
    const code = codesVanDelen[k] ?? "";
    // SH1b: het grote vel naast de kast op een eigen schaal
    uit.voeg({ soort: "lijmen", zin: zin("beeld.velNaast", { code }, { actie: "lid.kast" }), noemt: [code, "lid.kast"], delen: vast, symbolen: [{ soort: "lijm" }], papier: [...klaar, ...opTafel(s, code)], eigenSchaal: true });
    const til = 20;
    const boven = opKast(s, code, { actie: () => true, til });
    const b = uit.voeg({ soort: "plaatsen", zin: zin("beeld.velOpKast", { code }), noemt: [code], delen: vast, papier: [...klaar, ...boven] });
    const m0 = middenVan(skelet.filter((x) => s.codes.includes(x.id)));
    b.pijlen.push({ soort: "recht", van: [m0[0], y + til, m0[2]], naar: [m0[0], y + til - 1, m0[2]], vast: "begin" });
    const hb = boven.flatMap((p) => p.punten);
    const hoek = (fu: number, fw: number) => {
      const pu = hb.map((p) => dot(p, u));
      const pw = hb.map((p) => dot(p, w));
      return plus(plus(maal(u, fu ? Math.max(...pu) : Math.min(...pu)), maal(w, fw ? Math.max(...pw) : Math.min(...pw))), [0, y + til, 0]);
    };
    // G-23 (V935): een vel in de vorm van een kruis (de Chitsu met kopkleppen): van zijn eigen hoeken, niet van zijn rechthoek
    b.richtlijnen = (s.kolom ? hoekenVanOmtrek(hb) : [hoek(0, 0), hoek(1, 0), hoek(1, 1), hoek(0, 1)]).map((p) => ({ van: p, naar: [p[0], y, p[2]] as Vec3 }));
    // SH3b, V925 (0.9.7, stap G, blinde lezer G-12): de 2 van de buitenrand staat in het beeld, op de hoek van het vel die de lezer ziet,
    // met een loep. Alleen op een hoek van de kast zelf (bij twee stukken heeft een stuk er twee)
    if (herzien(c.r)) {
      const lang = spec.lengte - 4;
      b.kiesMaten = [[eerste, 0], [laatste, 1]].flatMap(([z, e]) => {
        const i = s.rij.findIndex((r) => r.code === (z as Blok3D).id);
        const iv = i < 0 ? undefined : uVan(s, i);
        if (!iv) return [];
        const [hu, k] = e ? [iv[1], 1] : [iv[0], -1];
        return [[w0 + 2, -1], [w0 + 2 + lang, 1]].map(([hw, m]): BeeldMaat[] => [
          { van: P(hu + 2 * k, hw!), naar: P(hu, hw!), waarde: 2, naam: "rand", hoofd: true, opzij: maal(w, -m!) },
          { van: P(hu, hw! + 2 * m!), naar: P(hu, hw!), waarde: 2, naam: "rand", opzij: maal(u, -k) },
        ]);
      });
    }
    uit.voeg({ soort: "aandrukken", zin: zin("beeld.velGlad", { code }), noemt: [code], delen: vast, papier: [...klaar, ...opKast(s, code, { actie: (gleuf) => !gleuf })], symbolen: [{ soort: "aandrukken" }], pijlen: [{ soort: "zigzag", van: plus([m0[0], y + 3, m0[2]], maal(u, -10)), naar: plus([m0[0], y + 3, m0[2]], maal(u, 10)) }] });
    // d. in de spleten: een aandrukpijl langs elke spleet
    const d = uit.voeg({ soort: "aandrukken", zin: zin("beeld.velSpleet"), noemt: ["rol.gleuf"], delen: vast, papier: [...klaar, ...opKast(s, code, { actie: (gleuf) => gleuf })], symbolen: [{ soort: "aandrukken" }] });
    /** V926: twee spleten vlak naast elkaar (aan beide kanten van een smalle S of E): hun pijlen naast elkaar, niet over elkaar. */
    const schuif = (midden_: number[]) => midden_.map((x, i) => (herzien(c.r) && midden_.some((q, k) => k !== i && Math.abs(q - x) < 40) ? (i % 2 ? 14 : -14) : 0));
    const spleten = s.rij.map((r, i) => (r.code ? undefined : uVan(s, i))).filter((iv): iv is [number, number] => !!iv).map((iv) => (iv[0] + iv[1]) / 2);
    const naast = schuif(spleten);
    spleten.forEach((mu, i) => {
      const mw = w0 + 2 + (spec.lengte - 4) / 2 + naast[i]!;
      d.pijlen.push({ soort: "zigzag", van: P(mu, mw - 10, y + 3), naar: P(mu, mw + 10, y + 3) });
    });
    // BB9, V926 (0.9.7, stap G, blinde lezer G-25): ook elke spleet van de kolom (de kopkleppen van Chitsu B en C)
    if (s.kolom && herzien(c.r)) {
      const [b0, b1] = langs(rijPlaat(spec.kolom!.bij)!, u);
      const mu = (b0 + b1) / 2;
      const dwars = s.kolom.delen.filter((x) => !x.code).map((x) => (x.y0 + x.y1) / 2 - s.y0 + w0 + 2);
      const opzij = schuif(dwars);
      dwars.forEach((mw, i) => d.pijlen.push({ soort: "zigzag", van: P(mu - 10 + opzij[i]!, mw, y + 3), naar: P(mu + 10 + opzij[i]!, mw, y + 3) }));
    }
    klaar.push(...opKast(s, code));
  });
  // e. proefvouw: de laatste plaat 90° omhoog om zijn scharnier (het papier en de stroken gaan mee)
  const vorige = plaat(spec.rij.at(-2)?.code ?? "");
  if (vorige) {
    const as = (langs(vorige, u)[1] + langs(laatste, u)[0]) / 2;
    const punt = P(as, 0, top);
    const draai = (hoek: number) => draaiMat(punt, w, hoek);
    const hoek = [Math.PI / 2, -Math.PI / 2].find((h) => middenVan([transformeer(laatste, draai(h))])[1] > middenVan([laatste])[1])!;
    const m = draai(hoek);
    const mee = (b: Blok3D) => b.id === laatste.id || b.volgt === laatste.id;
    const [l0] = langs(laatste, u);
    const papier = klaar.map((p) => {
      const pm = p.punten.reduce((s0, q) => s0 + dot(q, u), 0) / p.punten.length;
      return pm > l0 ? { ...p, punten: p.punten.map((q) => transformeer({ id: "", code: "", groep: "", materiaal: "papier", min: q, max: q }, m).min) } : p;
    });
    const e = uit.voeg({ soort: "controleren", zin: zin("beeld.proef", { b: laatste.id }), noemt: [laatste.id], delen: delenVan(skelet.map((b) => (mee(b) ? transformeer(b, m) : b)), (b) => (mee(b) ? "actie" : "rest")), papier });
    const van = middenVan([laatste]);
    const naar = middenVan([transformeer(laatste, m)]);
    e.pijlen.push({ soort: "boog", van: [van[0], van[1] + 2, van[2]], naar, via: plus(maal(plus(van, naar), 0.5), maal(eenheid([naar[0] - van[0] + (van[0] - punt[0]), 0.7 * Math.abs(naar[1] - van[1]), naar[2] - van[2] + (van[2] - punt[2])]), 6)) });
  }
  return uit.lijst;
}
