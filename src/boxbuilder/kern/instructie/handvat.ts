// H27, 27.35 MO3, FA33, H11.2, VV3 (0.9.12): de beelden van het vel om het handvatschot. Het schot ligt plat op de eerste helft van
// zijn vel, met de bovenrand aan de vouw. (a) Die helft inlijmen; (b) het schot erop; (c) boven de rand van de bak de tongen om de
// zijkant en de ronde hoeken; (d, e) het papier in het greepgat insnijden en omvouwen; (f, g) de tweede helft inlijmen en over
// de bovenrand vouwen: zij dekt de tongen en de flappen van het gat; (h) de tweede laag langs de rand van het gat wegsnijden;
// (i) de flappen voor de wanden haaks. Geen DOM. Alle maten in mm.
import type { Bekledingsvlak } from "../bekleding/vlakken";
import { HANDVAT_OMSLAG, handvatvelVorm } from "../bekleding/handvatvel";
import { SCHOT_FLAP } from "../bekleding/vormen";
import { BOOG_VV2, boogVan, omtrekVan, type Punt as P2 } from "../bouwstenen/vorm";
import { omhulling, prismaBlok, type Blok3D, type Vec3 } from "../ruimte";
import { midden, middenVan, plus, verplaats } from "./geometrie";
import { nieuwBeeld, type Beeld, type BeeldPapier, type Materiaal } from "./handeling";
import { HANDVAT, HANDVAT_CODE, handvatStukken } from "../modulair/module/handvat";
import { vrijPapierInsnijden } from "./opening";
import { Beelden, delenVan, g, naamOpTekening, plaatMetCode, zin, type ReceptContext } from "./recept";
import { vouwVan } from "./vouw";

const TIL = 25;
/** Het papier ligt op het karton, niet erin. */
const OP = 0.05;
type Papier = Exclude<Materiaal, { soort: "karton" }>;

/** MO3, OP8: in de stap "karton snijden": de twee hoeken bij het greepgat rond, met de straal (vóór het beeld van het gat zelf). `eerder`: zoveel beelden heeft de stap al. */
export function handvatHoeken(c: ReceptContext, eerder: number): Beeld[] {
  const s = HANDVAT.hoek;
  return c.r.karton.filter((p) => p.aantal > 0 && p.code.startsWith(HANDVAT_CODE) && p.vorm && p.gaten?.length).map((p, n) => {
    const [L, H, t] = [p.lengte, p.breedte, c.t];
    const W = (x: number, y: number): Vec3 => [x, 0, H - y];
    const boog = boogVan([L - s, H - s], s, 0, Math.PI / 2, BOOG_VV2);
    const af = [boog, boog.map(([x, y]): P2 => [L - x, y])].map((b, i) => prismaBlok(`${p.code}-hoek${i + 1}`, p.code, "uitgesneden", 1, [[i ? 0 : L, H] as P2, ...b].map(([x, y]): P2 => [x, H - y]), t + 15, 2 * t + 15));
    const b = nieuwBeeld(c.stap.nummer, eerder + n, {
      soort: "snijden", camera: "boven-voor-rechts", groep: "karton",
      zin: zin("beeld.handvatHoeken", { code: p.code, r: g(s) }), noemt: [p.code],
      delen: [...plaatMetCode(handvatStukken({ ...p, gaten: [] }, t, W)), ...af.map((blok) => ({ blok, rol: "actie" as const }))],
      symbolen: [{ soort: "snijden" }],
    });
    b.maten = [{ van: [L - s, t, 0], naar: [L, t, 0], waarde: s, naam: "r", hoofd: true, opzij: [0, 0, -1] }];
    b.loepDelen = [af[0]!.id];
    b.pijlen = af.map((z) => { const m = middenVan([z]); return { soort: "recht" as const, van: m, naar: [m[0], m[1] + 1, m[2]] as Vec3, vast: "begin" as const }; });
    return b;
  });
}
/** FA33: de code van het schotpapier van dit vlak dat om een handvatschot gaat; undefined: geen. */
const papierVan = (v: Bekledingsvlak, code: string) => v.extra?.schotten?.find((s) => s.handvat && s.code === code);

/**
 * FA33: de beelden van het vel `label` op het handvatschot met de code `code`, achter `uit`. Geeft false als dit vel niet om een
 * handvatschot gaat: dan geldt het recept van een gewoon schot (SC6).
 */
export function handvatBekleden(c: ReceptContext, v: Bekledingsvlak, code: string, label: string, mat: Papier, uit: Beelden): boolean {
  const s = papierVan(v, code);
  const plaat = c.r.karton.find((k) => k.code === code);
  const eerste = c.alle.find((b) => b.code === code && b.prisma && b.stuk);
  if (!s?.handvat || !plaat || !eerste?.prisma) return false;
  const T = s.rand ?? c.t;
  const w = handvatvelVorm({ ...s, handvat: s.handvat }, T);
  const { L, H } = w;
  const F = SCHOT_FLAP;
  // het schot plat op de tafel: u langs x, de bovenrand achter (z = 0), de onderrand bij de lezer; alle lagen samen zijn één bord
  const stukken = c.alle.filter((b) => b.stuk === eerste.stuk && b.prisma);
  const heel = omhulling(stukken);
  const as = eerste.prisma.as;
  const langs = (2 - as) as 0 | 2;
  const lig = stukken.map((b): Blok3D => {
    // (H19.1, `vlakAssen`: haaks op x staan de punten als (y, z), haaks op z als (x, y), haaks op y als (x, z))
    const punten = b.prisma!.punten.map(([p, q]): P2 => { const [u, y] = as === 0 ? [q, p] : [p, q]; return [u - heel.min[langs], H - (y - heel.min[1])]; });
    const { min, max, prisma } = prismaBlok(b.id, b.code, b.groep, 1, punten, 0, T);
    return { ...b, min, max, prisma: prisma! };
  });
  const ids = lig.map((b) => b.id);
  const naam = naamOpTekening(c.alle, eerste.id);
  const vel = { vel: label };
  // (u, v) van de plaat naar de tafel, op hoogte y; `k`: links is het spiegelbeeld van rechts
  const W = ([u, h]: P2, y: number): Vec3 => [u, y, H - h];
  const zij = [(q: P2): P2 => q, ([u, h]: P2): P2 => [L - u, h]];
  const papier = (id: string, punten: Vec3[], x: Partial<BeeldPapier> = {}): BeeldPapier => ({ id: `${label}:${id}`, punten, materiaal: mat, doel: ids, doelEen: true, kaal: true, ...x });
  const gat = omtrekVan(s.handvat.gat.vorm, BOOG_VV2) as P2[];
  const rond = (k: (q: P2) => P2) => w.tongen.slice(0, -1).flatMap((t, i) => (i ? t.rand.slice(1) : t.rand)).map(k);
  const omtrek: P2[] = [[0, 0], [L, 0], ...rond(zij[0]!).reverse(), ...rond(zij[1]!)];
  const flapRect = (k: (q: P2) => P2): P2[] => ([[L, 0], [L + F, 0], [L + F, w.flapTot], [L, w.flapTot]] as P2[]).map(k);

  // het vel plat (y = 0): de eerste helft, de strook, de tweede helft, de tongen en de flappen
  const opKop = (q: P2): P2 => [q[0], 2 * H + T - q[1]];
  const eersteHelft = (x: Partial<BeeldPapier> = {}) => papier("helft1", omtrek.map((q) => W(q, 0)), { rol: "plaat", ...x });
  const strook = (x: Partial<BeeldPapier> = {}) => papier("rand", [W([w.s, H], 0), W([L - w.s, H], 0), W([L - w.s, H + T], 0), W([w.s, H + T], 0)], { rol: "omslag", vouw: [true, false, true, false], ...x });
  const tweedePlat = (x: Partial<BeeldPapier> = {}) => papier("helft2", omtrek.map((q) => W(opKop(q), 0)), { rol: "omslag", ...x });
  const tongenPlat = (x: Partial<BeeldPapier> = {}) => zij.flatMap((k, i) => w.tongen.map((t, j) => papier(`tong${i}-${j}`, [...t.rand, ...[...t.vrij].reverse()].map((q) => W(k(q), 0)), { rol: "omslag", ...x })));
  const flappenPlat = (tweede: boolean, x: Partial<BeeldPapier> = {}) => zij.map((k, i) => papier(`flap${tweede ? 2 : 1}-${i}`, flapRect(k).map((q) => W(tweede ? opKop(q) : q, 0)), { rol: "flap", vouw: [false, false, false, true], ...x }));
  const plat = (x: Partial<BeeldPapier> = {}) => [eersteHelft(x), strook()];

  // de tongen om: eerst tegen de rand van het karton, dan op de bovenkant
  const inw = (r: P2, q: P2): P2 => { const d = Math.hypot(q[0] - r[0], q[1] - r[1]); const e = Math.max(0, d - T); return d < 1e-9 ? r : [r[0] - ((q[0] - r[0]) / d) * e, r[1] - ((q[1] - r[1]) / d) * e]; };
  const tongenOm = (actie: boolean): BeeldPapier[] =>
    zij.flatMap((k, i) => w.tongen.flatMap((t, j): BeeldPapier[] => {
      const x = actie ? { actie: true } : {};
      const a = t.rand.map(k);
      const b = t.rand.map((r, n) => k(inw(r, t.vrij[n]!)));
      const [e0, e1] = [a[0]!, a.at(-1)!];
      return [papier(`tong${i}-${j}-rand`, [W(e0, 0), W(e1, 0), W(e1, T), W(e0, T)], { rol: "omslag", ...x }), papier(`tong${i}-${j}-boven`, [...a, ...[...b].reverse()].map((q) => W(q, T + OP)), { rol: "omslag", ...x })];
    }));
  const schot = (rol: "actie" | "rest" | "gastheer" = "rest") => delenVan(lig, () => rol);
  const top = (b: Beeld) => { b.kijkOp = [0, 1, 0]; return b; };

  // (a) alleen de helft met het greepgat (en haar tongen) krijgt lijm; de flappen blijven droog (V980)
  const naast: Vec3 = [L + 2 * F + 20, 0, 0];
  const a = uit.voeg({ soort: "lijmen", zin: zin("beeld.handvatVel", { code: label }), noemt: [label], symbolen: [{ soort: "lijm" }], eigenSchaal: true, delen: delenVan(verplaats(lig, naast), () => "rest") });
  const lijm = { actie: true, lijm: true };
  a.papier = [tweedePlat(), ...flappenPlat(true), strook(), eersteHelft(lijm), ...tongenPlat(lijm), ...flappenPlat(false)];
  a.actieNaam = { code: label };
  const vlakVel = (x: Partial<BeeldPapier> = {}) => [tweedePlat(), ...flappenPlat(true), ...plat(x), ...tongenPlat(x), ...flappenPlat(false)];

  // (b) het schot erop, tussen de vouwlijnen
  const hoog = verplaats(lig, [0, TIL, 0]);
  const b = uit.voeg({ soort: "plaatsen", zin: { ...zin("beeld.handvatOpVel", { code: naam }), ...vel }, noemt: [naam], delen: delenVan(hoog, () => "actie"), papierMetActie: true });
  b.papier = vlakVel({ lijm: true });
  const m = middenVan(lig);
  b.beweging = { actie: ids, richting: [0, -1, 0], afstand: TIL, begin: middenVan(hoog), eind: m };
  b.pijlen = [{ soort: "recht", van: [m[0], TIL, m[2]], naar: [m[0], TIL - 1, m[2]], vast: "begin" }];

  // (c) FA33: boven de rand van de bak: de tongen om de zijkant en de ronde hoeken
  const ligt = () => [tweedePlat(), ...flappenPlat(true), ...plat(), ...flappenPlat(false)];
  const d = top(uit.voeg({ soort: "vouwen", zin: { ...zin("beeld.handvatTongen", { f: g(F) }), ...vel }, noemt: ["rol.omslag"], delen: schot(), symbolen: [{ soort: "aandrukken" }, { soort: "drogen", tekst: "10 min" }] }));
  d.papier = [...ligt(), ...tongenOm(true)];
  d.actieNaam = { code: label };
  // (de loep op de rechter ronde hoek: daar staan de smalle tongen)
  d.loepPunten = [W([L - w.s, H], T), W([L, H - w.s], T)];
  d.loepMin = 3;
  d.vouwen = zij.flatMap((k) => {
    const t = w.tongen.at(-1)!;
    const r = k([L, (t.rand[0]![1] + t.rand[1]![1]) / 2]);
    const uitw = Math.sign(r[0] - L / 2);
    const x = vouwVan(W(k(t.rand[1]!), T / 2), W(k(t.rand[0]!), T / 2), [r[0] + uitw * 4, T / 2, H - r[1]], [r[0] - uitw * 4, T / 2, H - r[1]], [r[0], T + 4, H - r[1]]);
    return x ? [x] : [];
  });

  const grof = omtrekVan(s.handvat.gat.vorm, { soort: "graden", stap: 30 }) as P2[]; // (de bogen van het schot in 3D)
  // (d, e) VV3: het greepgat: insnijden en omvouwen, met de flappen om alle lagen heen
  const gatBeelden = vrijPapierInsnijden({ plaat: { ...plaat, code }, stap: c.stap.nummer, groep: c.stap.onderdeel ?? c.stap.id, t: T, o: HANDVAT_OMSLAG, kleur: mat.kleur });
  const inGat = gatBeelden[1]!.papier.map((q): BeeldPapier => ({ ...q, materiaal: mat, doel: ids, doelEen: true, kaal: true }));
  for (const x of gatBeelden) {
    const { id: _i, letter: _l, camera: _c, omgedraaid: _o, groep: _g, delen: _d, papier: eigen, vouwen, ...rest } = x;
    void _i; void _l; void _c; void _o; void _g; void _d;
    const z = top(uit.voeg({ ...rest, delen: schot("gastheer"), noemt: [naam] }));
    const snijden = z.soort === "snijden";
    // (BC2: in een klein gat in dik karton ligt het papier voor het oog te diep: het beeld toont het dan op 3 onder de bovenkant)
    const op: Vec3 = [0, snijden && T > 4 ? T - 3 : 0, 0];
    const open = snijden ? ligt() : ligt().map((q) => (q.id === `${label}:helft1` ? { ...q, gaten: [gat.map((p) => W(p, 0))] } : q));
    z.papier = [...open, ...tongenOm(false), ...eigen.map((q): BeeldPapier => ({ ...q, ...(op[1] ? { punten: grof.map((p) => plus(W(p, 0), op)), vouw: grof.map(() => true) } : {}), materiaal: mat, kaal: true }))];
    z.richtlijnen = z.richtlijnen.map((q) => ({ ...q, van: plus(q.van, op), naar: plus(q.naar, op) }));
    z.maten = z.maten.map((q) => ({ ...q, van: plus(q.van, op), naar: plus(q.naar, op) }));
    if (snijden) z.dicht = ids;
    if (vouwen) z.vouwen = vouwen;
  }

  // (f) de tweede helft inlijmen, met de strook; (g) over de bovenrand: zij dekt de tongen en de flappen van het gat
  const eersteMetGat = (): BeeldPapier[] => [{ ...eersteHelft(), gaten: [gat.map((p) => W(p, 0))] }, ...flappenPlat(false), ...tongenOm(false), ...inGat.map((q) => ({ ...q, actie: false }))];
  const f = top(uit.voeg({ soort: "lijmen", zin: { ...zin("beeld.handvatTweede"), ...vel }, noemt: [label], delen: schot(), symbolen: [{ soort: "lijm" }] }));
  f.papier = [...eersteMetGat(), ...flappenPlat(true), strook(lijm), tweedePlat(lijm)];
  f.actieNaam = { code: label };
  const strookOm = (x: Partial<BeeldPapier> = {}) => papier("rand", [W([w.s, H], 0), W([L - w.s, H], 0), W([L - w.s, H], T), W([w.s, H], T)].map((q): Vec3 => [q[0], q[1], q[2] - OP]), { rol: "omslag", ...x });
  const Y = T + 2 * OP;
  const tweedeOm = (x: Partial<BeeldPapier> = {}) => papier("helft2", omtrek.map((q) => W(q, Y)), { rol: "omslag", ...x });
  const flapOm = (x: Partial<BeeldPapier> = {}) => zij.map((k, i) => papier(`flap2-${i}`, flapRect(k).map((q) => W(q, Y)), { rol: "flap", vouw: [false, false, false, true], ...x }));
  const h = top(uit.voeg({ soort: "vouwen", zin: { ...zin("beeld.vouwOverRand"), ...vel }, noemt: ["lid.schotten", "rol.omslag"], delen: schot(), symbolen: [{ soort: "aandrukken" }, { soort: "drogen", tekst: "10 min" }] }));
  h.papier = [...eersteMetGat(), strookOm({ actie: true }), ...flapOm(), tweedeOm({ actie: true })];
  h.actieNaam = { code: label };
  const vo = vouwVan([w.s, T / 2, 0], [L - w.s, T / 2, 0], [L / 2, T / 2, -H / 2], [L / 2, T / 2, H / 2], [L / 2, H / 2, 0]);
  if (vo) h.vouwen = [vo];

  // (h) VV3: de tweede laag over het greepgat weg, langs de rand van het karton
  const stuk = gat.map((p) => W(p, Y + 12));
  const i = top(uit.voeg({ soort: "snijden", zin: zin("beeld.handvatGatTweede", { code: naam }), noemt: [naam], delen: schot("gastheer"), symbolen: [{ soort: "snijden" }] }));
  const klaar = (): BeeldPapier[] => [...eersteMetGat(), strookOm(), ...flapOm(), { ...tweedeOm(), gaten: [gat.map((p) => W(p, Y))] }];
  i.papier = [...klaar(), papier("gatstuk", stuk, { actie: true })];
  i.richtlijnen = gat.map((p, n) => ({ van: W(p, Y), naar: W(gat[(n + 1) % gat.length]!, Y) }));
  i.pijlen = [{ soort: "recht", van: [L / 2, Y, midden(stuk)[2]], naar: [L / 2, Y + 12, midden(stuk)[2]], vast: "begin" }];

  // (i) H11.2, SC6 c: rechtop, de vier flappen haaks opzij; zij reiken tot 1 onder de rand van de bak
  const staat = (q: Vec3): Vec3 => [q[0], H - q[2], q[1]];
  const rechtop = lig.map((z): Blok3D => {
    const { min, max, prisma } = prismaBlok(z.id, z.code, z.groep, 2, z.prisma!.punten.map(([x, y]): P2 => [x, H - y]), 0, T);
    return { ...z, min, max, prisma: prisma! };
  });
  const j = uit.voeg({ soort: "vouwen", zin: { ...zin("beeld.schotFlappen", { f: g(F) }), ...vel }, noemt: ["lid.schotten", "rol.flap"], delen: delenVan(rechtop, () => "rest") });
  const vast = klaar().filter((q) => !q.id.includes(":flap")).map((q): BeeldPapier => ({ ...q, punten: q.punten.map(staat), ...(q.gaten ? { gaten: q.gaten.map((x) => x.map(staat)) } : {}) }));
  const haaks = [0, 1].flatMap((n) => [0, 1].map((e) => {
    const [x, z0, dz] = [e ? 0 : L, n ? T : 0, n ? F : -F];
    return { q: papier(`flap${n + 1}-${e}`, [[x, 0, z0], [x, w.flapTot, z0], [x, w.flapTot, z0 + dz], [x, 0, z0 + dz]], { rol: "flap", vouw: [true, false, false, false], actie: true }), x, z0, dz, uitw: e ? -1 : 1 };
  }));
  j.papier = [...vast, ...haaks.map((y) => y.q)];
  j.vouwen = haaks.flatMap(({ x, z0, dz, uitw }) => vouwVan([x, 0, z0], [x, w.flapTot, z0], [x + uitw * 4, w.flapTot / 2, z0], [x, w.flapTot / 2, z0 + dz / 2]) ?? []);
  j.dicht = [...ids, ...vast.map((q) => q.id)];
  j.codeNaast = [naam];
  j.inzet = "vanBoven";
  j.actieNaam = { code: label };
  j.maten.push({ van: [L, 0, T], naar: [L, 0, T + F], waarde: F, naam: "flap", hoofd: true, opzij: [0, -1, 0] });
  return true;
}
