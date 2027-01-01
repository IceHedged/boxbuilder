// H27, 27.35 MO3, FA8 (0.9.12): het handvatschot: een doorlopend schot met de keuze "handvat". Het steekt boven de rand
// uit en heeft een greepgat. Dit bestand heeft het type, de maten en het bouwen, naar het voorbeeld van de losse wand
// (wand.ts): het schot vervalt en het handvatschot staat op zijn plaats. Geen DOM. Alle maten in mm.
import { rondKarton } from "../../afronden";
import type { Bekledingsvlak, Blokzijde } from "../../bekleding/vlakken";
import { plaat, type Gat, type Plaat } from "../../bouwstenen/karton";
import type { Schotpapier } from "../../bouwstenen/schotten";
import { stukken } from "../../bouwstenen/uitsnede";
import { BOOG_VV2, boogVan, omtrekVan, type Boogregel, type Punt, type Vorm } from "../../bouwstenen/vorm";
import { omhulling, prismaBlok, vlakAssen, type Blok3D, type Vec3 } from "../../ruimte";
import type { HStap } from "../../handleiding";
import type { TemplateResultaat } from "../../templates/type";
import type { Vakindeling } from "../../ontwerp";
import type { RuimteMaten } from "../cellen";

/** MO3: de keuze "handvat" op een doorlopend schot van een ruimte. */
export interface Handvat {
  /** Het nummer van het doorlopende schot (0 = het schot tussen rij 1 en rij 2), zoals bij een losse wand. */
  schot: number;
  /** Zoveel steekt het schot boven de rand van de bak uit; ontbreekt: 40. */
  uitsteek?: number;
}

/**
 * MO3: de maten van het handvatschot: `uitsteek` 40 (25 tot en met 80); het greepgat 80 × 25 met ronde einden (straal
 * 12,5), 12 onder de bovenrand; de bovenhoeken rond (straal 12); twee lagen grijsbord. Is de bak smaller dan 110, dan
 * is het gat Wi − 30 breed; onder 50: geweigerd (`handvatSmal`).
 */
export const HANDVAT = { uitsteek: 40, uitsteekMin: 25, uitsteekMax: 80, gat: { lengte: 80, hoogte: 25, straal: 12.5, onderRand: 12 }, hoek: 12, lagen: 2, smal: 110, gatMarge: 30, min: 50 } as const;

/** MO3: de code van het handvatschot in de stuklijst (i18n `deel.HV`); de groep van zijn blokken blijft die van een schot. */
export const HANDVAT_CODE = "HV";

/** MO3: de bogen van het handvatschot in 3D: stappen van 30°. */
const BOOG_3D: Boogregel = { soort: "graden", stap: 30 };

const r6 = (n: number) => Math.round(n * 1e6) / 1e6 + 0;

/**
 * MO3: de maten van één handvatschot uit de binnenmaat van de bak langs het schot (`Wi`) en de keuze: de uitsteek
 * binnen 25 tot en met 80 (een waarde daarbuiten: de grens), de lengte van het greepgat (80; smaller dan 110: Wi − 30)
 * en of het past (Wi ten minste 50).
 */
export function handvatMaten(Wi: number, uitsteek?: number): { uitsteek: number; gat: { lengte: number; hoogte: number; straal: number }; past: boolean } {
  const u = Math.min(HANDVAT.uitsteekMax, Math.max(HANDVAT.uitsteekMin, uitsteek ?? HANDVAT.uitsteek));
  const lengte = Wi < HANDVAT.smal - 1e-9 ? r6(Wi - HANDVAT.gatMarge) : HANDVAT.gat.lengte;
  return { uitsteek: u, gat: { lengte, hoogte: HANDVAT.gat.hoogte, straal: Math.min(HANDVAT.gat.straal, lengte / 2) }, past: Wi >= HANDVAT.min - 1e-9 };
}

/**
 * MO3: de plaat van één laag van het handvatschot: `L` × `H` met ronde bovenhoeken (straal 12, `vorm`) en het greepgat
 * (`gaten`), midden in de lengte, 12 onder de bovenrand. x vanaf de linkerrand, y vanaf de onderrand. `regel`: hoe een
 * boog een veelhoek wordt (het karton: VV2).
 */
export function handvatPlaat(L: number, H: number, gat: { lengte: number; hoogte: number; straal: number }, regel: Boogregel = BOOG_VV2): { omtrek: Punt[]; gat: Gat & { vorm: Vorm } } {
  const s = Math.min(HANDVAT.hoek, L / 2, H / 2);
  const h = Math.PI / 2;
  const ruw: Punt[] = [[0, 0], [L, 0], ...boogVan([L - s, H - s], s, 0, h, regel), ...boogVan([s, H - s], s, h, 2 * h, regel)];
  const omtrek = ruw.map((q): Punt => [r6(q[0]), r6(q[1])]);
  const y0 = r6(H - HANDVAT.gat.onderRand - gat.hoogte);
  const vorm: Vorm = { vorm: "afgerond", x: r6(L / 2), y: r6(y0 + gat.hoogte / 2), l: gat.lengte, b: gat.hoogte, straal: gat.straal };
  return { omtrek, gat: { x: r6(L / 2 - gat.lengte / 2), y: y0, l: gat.lengte, b: gat.hoogte, vorm, omtrek: omtrekVan(vorm, BOOG_VV2) } };
}

/** MO3, OP7: een plaat van het handvatschot plat op de tafel, in bolle stukken: met haar ronde hoeken en haar greepgat. `W`: van de plaat naar de tafel. */
export function handvatStukken(p: Plaat, t: number, W: (x: number, y: number) => Vec3): Blok3D[] {
  const plat = (q: readonly Punt[]) => q.map(([x, y]): [number, number] => { const w = W(x, y); return [w[0], w[2]]; });
  return stukken(p.vorm ?? [], (p.gaten ?? []).flatMap((g) => (g.vorm ? [omtrekVan(g.vorm, BOOG_VV2)] : [])), true).map((q, i) => ({ ...prismaBlok(`${p.code}-v${i + 1}`, p.code, "plaat", 1, plat(q), 0, t), stuk: p.code }));
}

/**
 * MO3: de ruimte met het handvatschot zoals de kern haar rekent: de rij vóór het schot zegt dat het schot één laag (t)
 * dikker is (`schotDikker`); de rijen aan weerszijden zijn dan elk t ÷ 2 smaller, met alles wat erin staat. Geen
 * handvat, de methode kruis of een schot dat er niet is: de ruimte zelf.
 */
export function metHandvatDikte<R extends { vakindeling: Vakindeling; handvat?: Handvat }>(ruimte: R, t: number): R {
  const h = ruimte.handvat;
  const vi = ruimte.vakindeling;
  if (!h || vi.methode !== "doorlopend" || h.schot < 0 || h.schot >= vi.rijen.length - 1) return ruimte;
  return { ...ruimte, vakindeling: { ...vi, rijen: vi.rijen.map((rij, i) => (i === h.schot ? { ...rij, schotDikker: (HANDVAT.lagen - 1) * t } : rij)) } };
}

/**
 * MO3, FA22: een ruimte met een handvat krijgt de indeling `vi` van één rij met twee of meer vakken: haar schotten lopen van wand
 * tot wand, maar heten geen doorlopende schotten. Dezelfde vakken als rijen in de andere richting; het handvat kan dan mee.
 * Elk vak houdt zijn plaats in de bak. Een andere indeling: undefined.
 */
export function alsRijen(vi: Vakindeling): Vakindeling | undefined {
  const vakken = vi.rijen[0]?.vakken ?? [];
  if (vi.rijen.length !== 1 || vakken.length < 2) return undefined;
  return { richting: vi.richting === "lengte" ? "breedte" : "lengte", methode: "doorlopend", rijen: vakken.map(({ aandeel, vastMm, ...vak }) => ({ aandeel, ...(vastMm !== undefined ? { vastMm } : {}), vakken: [{ ...vak, aandeel: 1 }] })) };
}

/** Gelijk schotpapier (code en maat) samen tellen; een regel zonder aantal vervalt. */
function voegPapier(xs: Schotpapier[]): Schotpapier[] {
  const uit: Schotpapier[] = [];
  for (const x of xs) {
    const y = uit.find((z) => z.code === x.code && z.lengte === x.lengte && z.breedte === x.breedte && z.rand === x.rand);
    if (y) y.aantal += x.aantal;
    else uit.push({ ...x });
  }
  return uit.filter((x) => x.aantal > 0);
}

/**
 * MO3, FA8: het handvatschot van de ruimte van één romp (`doos`: haar eigen ruimte, pad ""). Het doorlopende schot
 * `handvat.schot` vervalt uit de stuklijst en uit 3D; op zijn plaats staat het handvatschot (HV): twee lagen grijsbord
 * (27.23, dikte per deel), van de beklede bodem tot `uitsteek` boven de rand, met het greepgat en de ronde bovenhoeken.
 * In 3D is elke laag een plaat in stukken zonder naad (`stuk`, zoals een schot met een vrij gat, VV4). Het schotpapier
 * (H11.2) gaat om beide lagen: (L + 2 × 8) × (2H + 2t); het gat wordt in het papier ingesneden zoals bij een schot met
 * een vrij gat (VV5; voorlopig). De rijen aan weerszijden zijn elk t ÷ 2 smaller (`metHandvatDikte`, vóór het rekenen):
 * de korte schotten zijn daar t ÷ 2 korter en een module in zo'n vak rekent met het dikkere schot.
 * Geen handvat, de methode kruis, een schot dat er niet is of een bak smaller dan 50 (`handvatSmal`): niets.
 */
export function metHandvat(r: TemplateResultaat, doos: RuimteMaten, t: number, p: number): TemplateResultaat {
  const h = doos.bron.handvat;
  if (!h || doos.maten.methode !== "doorlopend") return r;
  const schot = r.blokken.find((b) => b.groep === "schot" && b.segment === doos.segment && b.greep?.soort === "rij" && b.greep.na === h.schot);
  const regel = schot && r.karton.find((k) => k.code === schot.code && k.aantal > 0);
  if (!schot || !regel || schot.prisma || schot.vorm || schot.stuk) return r;
  // de assen: A langs het schot, B dwars erop (zoals de losse wand)
  const aA: 0 | 2 = schot.max[0] - schot.min[0] >= schot.max[2] - schot.min[2] ? 0 : 2;
  const aB = (2 - aA) as 0 | 2;
  const m = handvatMaten(r6(schot.max[aA] - schot.min[aA] + 2 * p), h.uitsteek);
  if (!m.past) return r;
  const vloer = schot.min[1];
  const midden = (schot.min[aB] + schot.max[aB]) / 2;
  const am = (schot.min[aA] + schot.max[aA]) / 2;
  const L = regel.lengte;
  // van de beklede bodem tot `uitsteek` boven de rand van de wand (Hr), op 0,5 (H1.1)
  const H = rondKarton(doos.Hr + m.uitsteek, "overig");
  const { omtrek, gat } = handvatPlaat(L, H, m.gat);
  // 3D: de bogen in stappen van 30° (minder stukken); het karton houdt de boog van VV2
  const grof = handvatPlaat(L, H, m.gat, BOOG_3D);
  const delen = stukken(grof.omtrek, [omtrekVan(gat.vorm, BOOG_3D)], true);
  const [pa, pb] = vlakAssen(aB);
  const lagen = Array.from({ length: HANDVAT.lagen }, (_, k) => {
    const id = `${HANDVAT_CODE}${h.schot + 1}.${k + 1}`;
    const b0 = midden - (HANDVAT.lagen * t) / 2 + k * t;
    return delen.map((deel, i): Blok3D => {
      const punten = deel.map(([x, y]): [number, number] => {
        const q: Vec3 = [0, 0, 0];
        q[aA] = r6(am - L / 2 + x);
        q[1] = r6(vloer + y);
        return [q[pa], q[pb]];
      });
      const pr = prismaBlok(`${id}-v${i + 1}`, HANDVAT_CODE, schot.groep, aB, punten, r6(b0), r6(b0 + t));
      return { ...pr, materiaal: "karton", stuk: id, ...(schot.segment !== undefined ? { segment: schot.segment } : {}), ...(schot.greep ? { greep: schot.greep } : {}) };
    });
  });
  const nieuw = lagen.flat();
  const karton: Plaat[] = [...r.karton.map((k) => (k === regel ? { ...k, aantal: k.aantal - 1 } : k)).filter((k) => k.aantal > 0), { ...plaat(HANDVAT_CODE, L, H, "overig", HANDVAT.lagen), vorm: omtrek, gaten: [gat] }];
  const dik = HANDVAT.lagen * t;
  const bekleding = r.bekleding.map((v): Bekledingsvlak => {
    if (!v.blokken.some((b) => b.id === schot.id)) return v;
    const blokken = v.blokken.flatMap((b): Blokzijde[] => (b.id === schot.id ? nieuw.map((x) => ({ ...b, id: x.id })) : [b]));
    if (!v.extra?.schotten) return { ...v, blokken };
    const lijst = v.extra.schotten.map((x) => ({ ...x }));
    const eigen = lijst.find((x) => x.code === regel.code && x.aantal > 0);
    if (eigen) eigen.aantal -= 1;
    // H11.2: het schotpapier om beide lagen: (L + 2 × 8) × (2H + de dikte van de twee lagen); FA33: flappen alleen tot de rand van de bak
    lijst.push({ code: HANDVAT_CODE, lengte: L + 2 * 8, breedte: r6(2 * H + dik), aantal: 1, rand: dik, handvat: { rand: rondKarton(doos.Hr, "in"), hoek: Math.min(HANDVAT.hoek, L / 2, H / 2), gat } });
    return { ...v, blokken, extra: { ...v.extra, schotten: voegPapier(lijst) } };
  });
  return { ...r, karton, blokken: r.blokken.flatMap((b) => (b === schot ? nieuw : [b])), bekleding };
}

/**
 * MO3, HB2: de stappen van een losse doos met een handvatschot (`uit`, vóór de nummers): zijn lagen worden eerst op elkaar
 * gelijmd, de randen en de greepgaten gelijk; daarna telt het als één schot bij het bekleden en het plaatsen. Geen
 * handvatschot: niets verandert.
 */
export function handvatStap(r: Pick<TemplateResultaat, "blokken">, uit: Omit<HStap, "nummer" | "aanzicht">[]): void {
  const i = uit.findIndex((s) => s.soort !== "karton" && s.bouw.includes(HANDVAT_CODE));
  const eerste = uit[i];
  const onderdeel = eerste?.onderdeel ?? eerste?.samenvoeging?.replace(/^schottenPlaatsen\./, "schotten.");
  if (!eerste || !onderdeel) return;
  const ids = r.blokken.filter((b) => b.code === HANDVAT_CODE).map((b) => b.id);
  const stap: (typeof uit)[number] = {
    id: `${onderdeel}.handvat`,
    soort: "bouw",
    lagen: true,
    fase: 1,
    onderdeel,
    nieuwOnderdeel: true,
    kop: { sleutel: "hkop.plateauLagen", sleutels: { onderdeel: `deel.${HANDVAT_CODE}` } },
    uitleg: { sleutel: "huitleg.handvat", waarden: { n: String(HANDVAT.lagen) } },
    bouw: [HANDVAT_CODE],
    codes: [HANDVAT_CODE],
    scharnieren: [],
    zichtbaar: ids,
    nieuw: ids,
  };
  const bouw = eerste.bouw.filter((c) => c !== HANDVAT_CODE);
  // (het handvatschot als enig schot zonder papier: de stap "schot bouwen" had alleen deze plaat)
  const leeg = eerste.soort === "bouw" && !bouw.length;
  const { nieuwOnderdeel: _n, ...rest } = eerste;
  void _n;
  uit.splice(i, 1, stap, ...(leeg ? [] : [{ ...rest, bouw }]));
}

/**
 * MO3, H11.2: het schotpapier vouwt over de bovenrand, en het lege vel ligt met die vouw achter. Het handvatschot is het enige schot
 * met een boven en een onder (het greepgat, de ronde hoeken): voor "schotten bekleden" ligt het een halve slag gedraaid in
 * zijn vlak, met de bovenrand aan de vouw. Een ander schot: niets verandert.
 */
export function bovenrandAanDeVouw(blokken: Blok3D[]): Blok3D[] {
  const eigen = blokken.filter((b) => b.code === HANDVAT_CODE);
  if (!eigen.length) return blokken;
  const h = omhulling(eigen);
  const as: 0 | 2 = h.max[0] - h.min[0] < h.max[2] - h.min[2] ? 0 : 2;
  const som = [0, 1, 2].map((i) => h.min[i]! + h.max[i]!);
  // (een halve slag om de as van de dikte: elke andere maat telt vanaf de andere kant; een prisma houdt zijn draairichting)
  const om = (p: Vec3, q: Vec3): Vec3 => [0, 1, 2].map((i) => (i === as ? p[i]! : r6(som[i]! - q[i]!))) as Vec3;
  return blokken.map((b) => {
    if (b.code !== HANDVAT_CODE) return b;
    const gedraaid: Blok3D = { ...b, min: om(b.min, b.max), max: om(b.max, b.min) };
    if (b.prisma) { const [pa, pb] = vlakAssen(b.prisma.as); gedraaid.prisma = { as: b.prisma.as, punten: b.prisma.punten.map(([u, w]): [number, number] => [r6(som[pa]! - u), r6(som[pb]! - w)]) }; }
    return gedraaid;
  });
}

/** MO3: in de beelden van de losse doos heet elk stuk van het handvatschot naar de plaat (HV), zoals een schot met een eigen nummer. */
export const metHandvatNaam = (r: TemplateResultaat): TemplateResultaat => (r.blokken.some((b) => b.code === HANDVAT_CODE) ? { ...r, blokken: r.blokken.map((b) => (b.code === HANDVAT_CODE ? { ...b, toon: HANDVAT_CODE } : b)) } : r);
