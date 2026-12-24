// H27 (27.3, 27.4, 27.9), bouwplan 0.8.5 MK5–MK8 (G6: één motor): de modules in de cellen van een modulaire doos:
// steunen (MR2, MR12, MR13), losse bakken (MR4, MR5), bak in bak (MR16), schuifbak (MR19) en lussen (MR20). Zij leveren
// wat de basisdoos ook levert: kartondelen, blokken, bekledingsvlakken, segmenten, band, en de gegevens voor het
// bouwplan (MR21, MR23, MR24). De maten komen uit cellen.ts; hier staat geen formule dubbel. Geen DOM.
// Bouwplan 0.8.7, HS10: elke module heeft haar eigen bestand in module/ (drager, bak, dek, lade, klep, deurtje, greep;
// gedeeld: de groepen en de gegevens voor het bouwplan). Hier: het verzamelen (stap 1), de volgorde en het bouwplan.
import { SEGMENT_DOOS } from "./boom";
import { vlak } from "../bekleding/vlakken";
import type { Bouwplan, OnderdeelDef, SamenDef } from "../bouwplan";
import { HALVE_MAAN } from "../bouwstenen/uitsparing";
import { type Blok3D, type Vec3 } from "../ruimte";
import type { Kant } from "./boom";
import type { TemplateResultaat } from "../templates/type";
import { type CelMaten, type RuimteMaten, type VrijGatInCel } from "./cellen";
import { nummer } from "./kaders";
import { type DeurCel, AANSLAG, bouwDeuren } from "./module/deurtje";
import { bouwDekken } from "./module/dek";
import { bouwBakken } from "./module/bak";
import { bouwLades, ladeRuimteHoek, ladeSoorten, type LadeCel } from "./module/lade";
import { bouwLadeplanken } from "./module/ladeplank";
import { bouwCelSchotten, bouwSteunen, meldKantelen } from "./module/drager";
import { type KlepCel, bouwKleppen } from "./module/klep";
import { type InzetCelPlaats, bouwInzetten } from "./module/inzet";
import { type PlateauCelPlaats, bouwPlateaus } from "./module/plateau";
import { steunenVan } from "./steun";
import { type BakSoort, type KlepSoort, type BakVerzameld, type CelPlaats, type DekCel, type DekPlaats, type EigenRuimteCel, type LadeSoort, type ModuleDelen, type SteunSoort, type SteunVerzameld, type Vloerplaat, type VrijGatPlan } from "./module/gedeeld";

/** LK1, HM2 (0.9.5, stap F): de richting naar buiten door de wand aan elke kant (zoals de schuifrichting van een lade, LC7). */
const NAAR_BUITEN: Record<Kant, Vec3> = { voor: [0, 0, 1], achter: [0, 0, -1], rechts: [1, 0, 0], links: [-1, 0, 0] };

export * from "./module/gedeeld";
export { KLEP_HOEK, klepHoek, klepSteunHoek } from "./module/klep";
export { voegKnopToe } from "./module/greep";
export { DEUR_HOEK, AANSLAG } from "./module/deurtje";

/**
 * H27: de modules van een modulair ontwerp. `doos` = de maten van de boom (cellen.ts); `oorsprong` = de hoek links
 * achter van de netto ruimte van de basisdoos, op de beklede bodem (x langs de lengte, z langs de breedte, −z = achter).
 */
export function bouwModules(doos: RuimteMaten, oorsprong: Vec3, t: number, p: number, om = 15): ModuleDelen {
  const bakken: BakVerzameld[] = [];
  const steunen: SteunVerzameld[] = [];
  const cellen: CelPlaats[] = [];

  // 1. verzamelen: gelijke bakken in dezelfde gastheer zijn één soort (MR21: hun stappen samen, × n)
  const celRuimtes: EigenRuimteCel[] = [];
  const dekken: DekCel[] = [];
  const kleppen: KlepCel[] = [];
  const ladeCellen: LadeCel[] = [];
  const deurCellen: DeurCel[] = [];
  const inzetCellen: InzetCelPlaats[] = [];
  // H27.27, BE1, BE5 (0.9.4): de plateaus en hun steunen rondom (na de gewone steunen: hun codes schuiven niet op)
  const plateauCellen: PlateauCelPlaats[] = [];
  const plateauSteunen: SteunVerzameld[] = [];
  // V111 (voorstel, stap L): de vakken van een eigen ruimte (MD13) tellen door na de vakken van de ruimte van hun
  // gastheer (de doos: vak 1; de drie vakken van de eigen ruimte daarin: vak 2, 3, 4). Zo heeft elk vak een eigen nummer
  // in de namen van de onderdelen ("Steunen in vak 4"), ook als de eigen ruimte zelf "vak 1" heet.
  const volgend = new Map<number, number>();
  /** `basisNr`: het nummer vóór het eerste vak van een eigen ruimte; `vloer0`: de tussenbodem onder die ruimte (K5). */
  const loop = (rm: RuimteMaten, o: Vec3, gast: number, basisNr?: number, vloer0?: Vloerplaat) => {
    if (basisNr === undefined) volgend.set(gast, rm.vakken.length);
    for (const v of rm.vakken) {
      const vakNr = (basisNr ?? 0) + nummer(rm, v.rij, v.vak);
      // DK4: de vloerplaat onder niveau i: de hoogste tussenbodem eronder in dit vak, anders die onder de ruimte (K5)
      const vloerOnder = (i: number): Vloerplaat | undefined => {
        for (let k = i - 1; k >= 0; k--) if (v.niveaus[k]!.dek?.tussen) return { gast, vak: vakNr, niveau: k + 1 };
        return vloer0;
      };
      if (v.steunen.length) {
        const sleutel = `${gast}|${vakNr}`;
        let s = steunen.find((x) => x.sleutel === sleutel);
        if (!s) steunen.push((s = { sleutel, gast, vak: vakNr, ...(vloer0 ? { vloer: vloer0 } : {}), exemplaren: [] }));
        s.exemplaren.push({ oorsprong: o, x: v.x, y: v.y, b: v.b, h: v.h, steunen: v.steunen, paden: v.niveaus.map((n) => n.pad) });
      }
      for (const n of v.niveaus) {
        // MR1: de cel in de ruimte: haar netto maat, op haar vloer
        const min: Vec3 = [o[0] + n.x, o[1] + n.vloer, o[2] + n.y];
        cellen.push({ pad: n.pad, diepte: rm.diepte, vak: vakNr, niveau: n.niveau, min, max: [min[0] + n.netto.lengte, min[1] + n.netto.hoogte, min[2] + n.netto.breedte], bak: !!n.bak });
        // DK1 (bouwplan 0.8.6): een vast dek op de cel (de soorten los, klep en dekseltje komen met hun stap)
        if (n.dek && n.bron.dek?.soort === "vast") dekken.push({ cel: n, vak: vakNr, oorsprong: o, gast, rect: { x: v.x, y: v.y, b: v.b, h: v.h }, ...(basisNr !== undefined ? { inRuimte: rm.segment } : {}) });
        // KP2–KP7 (bouwplan 0.8.6): een dekseltje of een klep op het bovenste niveau
        else if (n.dek) kleppen.push({ cel: n, vak: vakNr, oorsprong: o, gast, rect: { x: v.x, y: v.y, b: v.b, h: v.h }, steunen: v.steunen, Hr: rm.Hr, netto: rm.netto });
        // LC1–LC4 (bouwplan 0.8.6): een lade in een cel van de doos
        if (n.lade) ladeCellen.push({ cel: n, vak: vakNr, oorsprong: o, netto: rm.netto });
        // DT1–DT3 (bouwplan 0.8.6): een deurtje in een cel van de doos; een opening die niet past, meldt het kader (OP3)
        if (n.deur && !n.deur.weigering) deurCellen.push({ cel: n, vak: vakNr, oorsprong: o, netto: rm.netto });
        // IZ1, IZ12 (bouwplan 0.8.7): een gevouwen inzet op de vloer van de cel (van de doos of van een losse bak)
        if (n.inzet) inzetCellen.push({ cel: n, vak: vakNr, oorsprong: o, gast });
        // H27.27, BE1, BE5, VZ2: een plateau van grijsbord op steunen rondom in de cel (een steun lager dan 5 vervalt, BE3)
        if (n.plateau) {
          plateauCellen.push({ cel: n, vak: vakNr, oorsprong: o, gast });
          const st = n.plateau.maten.steun;
          if (st > 0) {
            const steunen = steunenVan(n.netto.lengte, n.netto.breedte, [undefined, { zijden: "rondom", soort: "steun", top: st, basis: n.vloer, vanaf: n.niveau }], t, p);
            plateauSteunen.push({ sleutel: `plateau|${gast}|${vakNr}|${n.niveau}`, gast, vak: vakNr, plateau: n.niveau + 1, exemplaren: [{ oorsprong: o, x: n.x, y: n.y, b: n.netto.lengte, h: n.netto.breedte, steunen, paden: [n.pad] }] });
          }
        }
        // MR27, DR6 (MD13): de eigen ruimte van de cel begint op haar vloer, in haar hoek; haar cellen horen bij dezelfde gastheer
        if (n.eigen) {
          const vloer = vloerOnder(n.niveau);
          celRuimtes.push({ cel: n, vak: vakNr, oorsprong: min, gast, ...(vloer ? { vloer } : {}) });
          const start = volgend.get(gast) ?? 0;
          volgend.set(gast, start + n.eigen.ruimte.vakken.length);
          loop(n.eigen.ruimte, min, gast, start, vloer);
          continue;
        }
        if (!n.bak) continue;
        const m = n.bak.maten;
        // een bak zonder maat (de cel is te klein: MA8, de melding staat erbij) wordt niet gebouwd
        if (m.Li <= 0 || m.Wi <= 0 || m.Hi <= 0) continue;
        // GP3 (stap K): de duimuitsparing (met haar straal) maakt een andere soort bak
        const duim = n.bak.bron.duim ? (n.bak.bron.straal?.waarde ?? HALVE_MAAN) : undefined;
        // H27.23, DI1: een bak met een andere eigen dikte is een andere soort
        const sleutel = `${gast}|${m.Li}|${m.Wi}|${m.Hi}|${!!n.bak.bron.lussen}|${!!n.bak.bron.schuif}|${JSON.stringify(n.bak.bron.ruimte)}${duim !== undefined ? `|duim${duim}` : ""}${n.bak.bron.dikte !== undefined ? `|d${n.bak.bron.dikte}` : ""}`;
        let k = bakken.findIndex((x) => x.sleutel === sleutel);
        if (k < 0) k = bakken.push({ sleutel, gast, maten: m, schuif: !!n.bak.bron.schuif, lussen: !!n.bak.bron.lussen, ...(duim !== undefined ? { duim } : {}), exemplaren: [] }) - 1;
        // MR4: de beklede bak staat met zijn speling in de cel; het karton ligt p binnen de beklede maat
        const hoek: Vec3 = [o[0] + n.bak.x + p, o[1] + n.vloer + p, o[2] + n.bak.y + p];
        // MR16: de ruimte van de bak: binnen de wanden (t) en de binnenbekleding (p), op de beklede bodem
        // H27.23, DI3: binnen de wanden met de eigen dikte van de bak
        const tb = n.bak.bron.dikte ?? t;
        const eigen: Vec3 = [hoek[0] + tb + p, hoek[1] + tb + p, hoek[2] + tb + p];
        // DR6, DR7: rust de bak op de dragende schotten van de cel eronder (met of zonder steunen aan de wand)?
        const onder = n.niveau > 0 ? v.niveaus[n.niveau - 1] : undefined;
        const opSchotten = onder?.eigen?.dragend ? (n.drager === "geen" ? ("alleen" as const) : ("met" as const)) : undefined;
        bakken[k]!.exemplaren.push({ cel: n, vak: vakNr, enigVak: rm.vakken.length === 1, hoek, oorsprong: eigen, ...(opSchotten ? { opSchotten } : {}) });
        loop(n.bak.ruimte, eigen, k);
      }
    }
  };
  loop(doos, oorsprong, -1);
  // LR1–LR3 (0.9.5): de ruimte van een lade, in haar hoek (de beklede bodem van de lade, dicht). Gastheer: de soort van
  // de lade (gast −2 − k). Bij een lade links of rechts zijn x en z van de ruimte gewisseld: de cellen en de blokken
  // komen eerst in het gespiegelde stelsel en worden daarna terug gewisseld (`ladeInhoud`)
  const ladeSoort = ladeSoorten(ladeCellen);
  const ladeRuimtes: { pad: string; wissel: boolean }[] = [];
  ladeSoort.forEach((s, k) =>
    s.cellen.forEach((c) => {
      const rm = c.cel.lade!.ruimte;
      if (!rm) return;
      const { hoek, wissel } = ladeRuimteHoek(c, t, p);
      const i0 = cellen.length;
      loop(rm, wissel ? [hoek[2], hoek[1], hoek[0]] : hoek, -2 - k);
      if (wissel) for (const x of cellen.slice(i0)) [x.min, x.max] = [wisselXZ(x.min), wisselXZ(x.max)];
      ladeRuimtes.push({ pad: c.cel.pad, wissel });
    }),
  );

  // TS4, MH4: één losse bak heet "Losse bak"; meer soorten krijgen een nummer
  const bakId = (k: number) => `${bakken[k]!.schuif ? "schuifbak" : "losseBak"}${bakken.length > 1 ? k + 1 : ""}`;
  const gastId = (g: number) => (g < -1 ? ladeSoort[-2 - g]!.id : g < 0 ? "bak" : bakId(g));
  // K5, DK4 (stap L): de samenvoeging "dek plaatsen" van een tussenbodem (zie de dekken hieronder)
  const dekPlaatsenVan = (x: Vloerplaat) => `dekPlaatsen.tussenbodem.${gastId(x.gast)}.${x.vak}.${x.niveau}`;

  const uit: ModuleDelen = { karton: [], blokken: [], bekleding: [], segmenten: {}, band: [], plan: { bakken: [], steunen: [], cellen }, hulpmiddelen: [], meldingen: [], lades: [], scharnieren: [], linnenScharnieren: [], vouwkarton: [] };

  // 2. steunen (MR2, MR12, MR13; DR2, DR11): module/drager.ts; H27.27, BE5: de steunen van de plateaus erna
  bouwSteunen([...steunen, ...plateauSteunen], uit, gastId, dekPlaatsenVan, t, p);

  // 3. losse bakken (MR4, MR5, MR16, MR20): module/bak.ts
  bouwBakken(bakken, uit, bakId, gastId, t, p);

  // 4. MR27, DR6, DR11: de schotten van een cel met een eigen ruimte: module/drager.ts
  const schottenVan = bouwCelSchotten(celRuimtes, uit, gastId, dekPlaatsenVan, t, p);

  // 6. DK1, DK5, DK6, DK9: de dekken: module/dek.ts
  bouwDekken(dekken, uit, gastId, t, p);

  // 7. LC1–LC9 (bouwplan 0.8.6): de lades in de cellen
  bouwLades(ladeCellen, uit, t, p);
  // 7b. LK1, V452 (0.9.5): de ladeplanken en de bovenplaat van lades boven elkaar: module/ladeplank.ts
  bouwLadeplanken(ladeCellen, uit, t, p);
  // LR3, MR24 (0.9.5): de inhoud van de ruimte van een lade schuift mee met de lade
  for (const x of ladeRuimtes) ladeInhoud(uit, x.pad, x.wissel);

  // 8. KP2–KP9, GP1–GP4 (bouwplan 0.8.6): de dekseltjes en de kleppen
  bouwKleppen(kleppen, uit, gastId, t, p);

  // 9. DT1–DT7, GP1 (bouwplan 0.8.6): de deurtjes, met hun linnen en hun aanslag
  bouwDeuren(deurCellen, uit, t, p);

  // 10. IZ1, IZ9, IZ14, IZ16 (bouwplan 0.8.7): de gevouwen inzetten
  uit.vouwkarton.push(...bouwInzetten(inzetCellen, uit, gastId));
  // 10b. H27.27, BE1–BE5 (0.9.4): de plateaus van grijsbord
  bouwPlateaus(plateauCellen, uit, gastId, t, p, om);
  // H27.25, VZ4 (V324): wat op een valse bodem staat (de module op niveau 2), gaat met haar mee omhoog
  valsMee(uit);

  // 5. DR7, V29: een bak die alleen op dragende schotten rust: module/drager.ts
  meldKantelen(uit, schottenVan, p);

  // 11. H27.27, VV5 (0.9.4): de vrije gaten in de wanden en de schotten van de doos; een gat dat een kader breekt, wordt
  // niet gebouwd (de melding staat erbij, MR22)
  const vrijeGaten = doos.vakken.flatMap((v) => v.niveaus.flatMap((n) => (n.gaten ?? []).filter((g) => !g.weigering && g.plaat).map((g) => vrijGatPlan(n.pad, g))));
  if (vrijeGaten.length) uit.plan.vrijeGaten = vrijeGaten;
  return uit;
}

const r6 = (n: number) => Math.round(n * 1e6) / 1e6 + 0;

/** LR1 (0.9.5): x en z omgewisseld (de ruimte van een lade links of rechts). */
const wisselXZ = (v: Vec3): Vec3 => [v[2], v[1], v[0]];

/** LR1 (0.9.5): een blok met x en z omgewisseld; een prisma krijgt de as en de punten van het gewisselde stelsel. */
function wisselBlok(b: Blok3D): Blok3D {
  const uit: Blok3D = { ...b, min: wisselXZ(b.min), max: wisselXZ(b.max) };
  if (!b.prisma) return uit;
  const { as, punten } = b.prisma;
  // as 0: punten (y, z) → as 2: (x, y); as 2: (x, y) → as 0: (y, z); as 1: (x, z) → (z, x)
  const nieuw = as === 0 ? { as: 2 as const, punten: punten.map(([y, z]) => [z, y] as [number, number]) } : as === 2 ? { as: 0 as const, punten: punten.map(([x, y]) => [y, x] as [number, number]) } : { as: 1 as const, punten: punten.map(([x, z]) => [z, x] as [number, number]) };
  return { ...uit, prisma: nieuw };
}

/**
 * LR3, MR24 (bouwplan 0.9, 0.9.5): de inhoud van de ruimte van de lade op `pad` (de steunen, de bakjes met hun schotten
 * en wat aan hen vastzit) schuift mee met de lade: hun blokken komen in de beweging van de lade. Bij een lade links of
 * rechts (`wissel`) worden de blokken en de plaatsen eerst terug gewisseld naar het stelsel van de doos.
 */
function ladeInhoud(uit: ModuleDelen, pad: string, wissel: boolean): void {
  const onder = (x: string | undefined) => x !== undefined && x.startsWith(`${pad}/`);
  const ids = new Set<string>();
  for (const s of uit.plan.steunen) for (const ex of s.exemplaren) for (const x of ex) if (onder(x.eigenaar)) ids.add(x.blok);
  for (const b of uit.plan.bakken) for (const ex of b.exemplaren) if (onder(ex.pad)) ex.blokken.forEach((id) => ids.add(id));
  for (const b of uit.blokken) if (onder(b.segment)) ids.add(b.id);
  for (const b of uit.blokken) if (b.volgt && ids.has(b.volgt)) ids.add(b.id);
  if (wissel) {
    uit.blokken = uit.blokken.map((b) => (ids.has(b.id) ? wisselBlok(b) : b));
    for (const b of uit.plan.bakken) for (const ex of b.exemplaren) if (onder(ex.pad)) [ex.min, ex.max] = [wisselXZ(ex.min), wisselXZ(ex.max)];
    for (const s of uit.plan.steunen) for (const ex of s.exemplaren) for (const x of ex) if (onder(x.eigenaar)) x.richting = wisselXZ(x.richting);
  }
  const l = uit.lades.find((x) => x.id === pad);
  if (l) l.blokken.push(...[...ids].filter((id) => !l.blokken.includes(id)));
}

/** H27.27, VV5, OP5: het gat in de plaat: de omvattende rechthoek (x, y vanaf links onder), de vorm en de omtrek. */
function vrijGatPlan(pad: string, g: VrijGatInCel): VrijGatPlan {
  const b = g.gebied;
  return {
    kant: g.bron.kant,
    pad,
    plaat: g.plaat,
    ...(g.bron.schot ? { schot: true as const } : {}),
    gat: { x: b.x0, y: b.y0, l: r6(b.x1 - b.x0), b: r6(b.y1 - b.y0), vorm: JSON.parse(JSON.stringify(g.bron.vorm)), omtrek: g.omtrek.map(([x, y]) => [r6(x), r6(y)] as [number, number]) },
  };
}

/**
 * H27, MR21, MR23, MR24 (OD4, AR2): de onderdelen en samenvoegingen van de modules, na die van de basisdoos.
 * `basisSamen`: de samenvoegingen van de basisdoos met de bak (bak op de kast): die komen vóór "bak passen".
 */
export function modulesBouwplan(r: TemplateResultaat, basis: Bouwplan): Bouwplan {
  const plan = r.modulair;
  if (!plan || (plan.bakken.length === 0 && plan.steunen.length === 0 && !plan.celRuimtes?.length && !plan.dekken?.length && !plan.lades?.length && !plan.kleppen?.length && !plan.deuren?.length && !plan.inzetten?.length && !plan.losseWanden?.length && !plan.plateaus?.length)) return basis;
  const vanBlok = new Map<string, { deel: string; exemplaar: string }>();
  // VN6, OP7 (bouwplan 0.8.7): een dek met een venster is stukken (en de folie); elk hoort bij het dek
  for (const d of plan.dekken ?? []) for (const id of d.blokken ?? [d.blok]) vanBlok.set(id, { deel: d.id, exemplaar: "1" });
  // LK1 (0.9.5): de ladeplanken en de bovenplaat zijn samen het onderdeel legplank (elk een exemplaar, zoals O5)
  for (const lp of plan.ladeplanken ?? []) vanBlok.set(lp.blok, { deel: "legplank", exemplaar: lp.blok });
  for (const s of plan.steunen) s.exemplaren.forEach((ex, e) => ex.forEach((x) => vanBlok.set(x.blok, { deel: s.id, exemplaar: String(e + 1) })));
  for (const b of plan.bakken) b.exemplaren.forEach((ex, e) => ex.blokken.forEach((id) => vanBlok.set(id, { deel: b.id, exemplaar: String(e + 1) })));
  // LC8: de lade zelf; haar schotten zijn een eigen onderdeel (zoals bij een losse bak, H11.2), in de lade geplaatst; in
  // het passen schuiven zij mee (LC5)
  for (const l of plan.lades ?? []) l.exemplaren.forEach((ex, e) => ex.blokken.forEach((id) => vanBlok.set(id, { deel: l.id, exemplaar: String(e + 1) })));
  // FP1, FP3 (0.9.5): de frontplaat is een eigen onderdeel (apart bekleed, daarna op de lade gelijmd)
  for (const l of plan.lades ?? []) l.exemplaren.forEach((ex, e) => ex.frontplaat && l.frontplaat && vanBlok.set(ex.frontplaat, { deel: l.frontplaat.id, exemplaar: String(e + 1) }));
  // KP2, KP3 (bouwplan 0.8.6): een dekseltje of klep met haar lipje, knop en scharniersteun
  for (const k of plan.kleppen ?? []) k.exemplaren.forEach((ex, e) => ex.blokken.forEach((id) => vanBlok.set(id, { deel: k.id, exemplaar: String(e + 1) })));
  // MG23 (bouwplan 0.8.7): het magneetvlak en zijn steun zijn elk een eigen onderdeel (soort steun), zoals de aanslag
  for (const k of plan.kleppen ?? [])
    k.exemplaren.forEach((ex, e) => {
      if (!ex.magneet || !k.magneet) return;
      vanBlok.set(ex.magneet.vlak, { deel: k.magneet.vlak.id, exemplaar: String(e + 1) });
      vanBlok.set(ex.magneet.steun, { deel: k.magneet.steun.id, exemplaar: String(e + 1) });
    });
  // H27.25, SF2: de geleiders boven een schuifdeksel zijn een eigen onderdeel (soort steun)
  for (const k of plan.kleppen ?? []) k.exemplaren.forEach((ex, e) => ex.geleiders?.forEach((id) => vanBlok.set(id, { deel: k.geleiders!.id, exemplaar: String(e + 1) })));
  // H27.25, LW1, LW2: de losse wand (met haar lusje) en haar geleiders (soort steun)
  for (const w of plan.losseWanden ?? [])
    w.exemplaren.forEach((ex, e) => {
      ex.blokken.forEach((id) => vanBlok.set(id, { deel: w.id, exemplaar: String(e + 1) }));
      ex.geleiders.forEach((id) => vanBlok.set(id, { deel: w.geleiders.id, exemplaar: String(e + 1) }));
    });
  // DT3, DT5 (bouwplan 0.8.6): een deurtje met zijn lipje of knop; de aanslag is een eigen onderdeel
  for (const d of plan.deuren ?? [])
    d.exemplaren.forEach((ex, e) => {
      ex.blokken.forEach((id) => vanBlok.set(id, { deel: d.id, exemplaar: String(e + 1) }));
      vanBlok.set(ex.aanslag, { deel: d.aanslag.id, exemplaar: String(e + 1) });
    });
  // IZ11 (bouwplan 0.8.7): de inzet is één onderdeel per soort (× n)
  for (const z of plan.inzetten ?? []) z.exemplaren.forEach((ex, e) => ex.blokken.forEach((id) => vanBlok.set(id, { deel: z.id, exemplaar: String(e + 1) })));
  // H27.27, BE1: het plateau (alle lagen, op elkaar gelijmd) is één onderdeel per soort (× n)
  for (const z of plan.plateaus ?? []) z.exemplaren.forEach((ex, e) => ex.blokken.forEach((id) => vanBlok.set(id, { deel: z.id, exemplaar: String(e + 1) })));
  const def = (id: string, soort: OnderdeelDef["soort"]): OnderdeelDef => ({ id, soort, bij: (z) => vanBlok.get(z.id)?.deel === id, exemplaar: (z) => vanBlok.get(z.id)?.exemplaar ?? "1" });
  // de volgorde (BV1): per gastheer eerst zijn steunen, dan zijn bakken (met hun eigen steunen en bakken)
  const delen: OnderdeelDef[] = [];
  const na = (gast: string) => {
    for (const s of plan.steunen.filter((x) => x.gastheer === gast)) delen.push(def(s.id, "steun"));
    // H27.25, LW1, LW2: de geleiders van een losse wand (zoals steunen) en de wand (een plaat)
    for (const w of (plan.losseWanden ?? []).filter((x) => x.gastheer === gast)) delen.push({ ...def(w.geleiders.id, "steun"), lid: "lid.geleider" }, { ...def(w.id, "plaat"), lid: "lid.losseWand" });
    // DK1, DK9 (bouwplan 0.8.6): een dek is een eigen onderdeel van de soort plaat, na de steunen van zijn gastheer
    for (const d of (plan.dekken ?? []).filter((x) => x.gastheer === gast)) delen.push(def(d.id, "plaat"));
    // KP2, KP3 (bouwplan 0.8.6): een dekseltje is een plaat; een klep (met haar scharniersteun) een eigen soort
    // MG23 (bouwplan 0.8.7): de steun en het magneetvlak (soort steun) vóór de klep
    for (const k of (plan.kleppen ?? []).filter((x) => x.gastheer === gast)) {
      // het magneetvlak is een plaat op zijn steun en de deksteunen, zoals een dek (DK10)
      // V181: de steun staat in de lege cel, ná de dragers en de tussenbodem van het vak: ook een plaat (geen inzet, GV4)
      if (k.magneet) delen.push({ ...def(k.magneet.steun.id, "plaat"), lid: "lid.magneetsteun" }, { ...def(k.magneet.vlak.id, "plaat"), lid: "lid.magneetvlak" });
      if (k.geleiders) delen.push({ ...def(k.geleiders.id, "steun"), lid: "lid.geleider" });
      // V336 (ronde 0.9.3): een valse bodem en een schuifdeksel heten in een zin naar hun soort (VZ1, SF1)
      delen.push({ ...def(k.id, k.soort === "klep" ? "klep" : "plaat"), ...(k.soort === "vals" ? { lid: "lid.valseBodem" } : k.soort === "schuif" ? { lid: "lid.schuifdeksel" } : {}) });
    }
    for (const b of plan.bakken.filter((x) => x.gastheer === gast)) {
      delen.push(def(b.id, "bak"));
      na(b.id);
    }
    // IZ11 (bouwplan 0.8.7): de inzetten in de cellen van deze gastheer
    for (const z of (plan.inzetten ?? []).filter((x) => x.gastheer === gast)) delen.push(def(z.id, "inzet"));
    // H27.27, BE5: de plateaus in de cellen van deze gastheer (een plaat, zoals een dek), na hun steunen
    for (const z of (plan.plateaus ?? []).filter((x) => x.gastheer === gast)) delen.push({ ...def(z.id, "plaat"), lid: "lid.plateau" });
  };
  na("bak");
  // LK1, N27 (0.9.5): de ladeplanken (soort legplank, los bekleed, daarna met de mal in de doos), vóór de lades
  // V443, LK1 (0.9.5, herstel na de controle): in de handleiding heet zij ladeplank (met de bovenplaat: "Ladeplank en
  // bovenplaat"), niet legplank (dat is de plank van O5)
  if (plan.ladeplanken?.length) delen.push({ ...def("legplank", "legplank"), naam: plan.ladeplanken.some((lp) => lp.soort === "boven") ? "onderdeel.ladeplankBoven" : "onderdeel.ladeplank", lid: "lid.ladeplank" });
  // LC8 (bouwplan 0.8.6): de lades (soort lade), na de bakken van de doos; gelijke lades zijn één onderdeel (× n)
  // LR3, MR24 (0.9.5): na de lade de inhoud van haar ruimte (de steunen, dan de bakjes), zoals bij een losse bak
  for (const l of plan.lades ?? []) {
    delen.push(def(l.id, "lade"));
    na(l.id);
    // FP1 (0.9.5): de frontplaat (een plaat), na de lade
    // (één soort: "Frontplaat", niet de O5-sleutel onderdeel.frontplaat "Frontplaten"; met meer: onderdeel.frontplaat#)
    if (l.frontplaat) delen.push({ ...def(l.frontplaat.id, "plaat"), lid: "lid.frontplaat", ...(l.frontplaat.id === "frontplaat" ? { naam: "onderdeel.frontplaatLade" } : {}) });
  }
  // DT3, DT5 (bouwplan 0.8.6): het deurtje (soort deur) en zijn aanslag (soort steun), na de lades
  // (blinde lezer J: in een zin "het deurtje" en "de aanslag", niet "de deur" en "de steunen")
  for (const d of plan.deuren ?? []) delen.push({ ...def(d.id, "deur"), lid: "lid.deurtje" }, { ...def(d.aanslag.id, "steun"), lid: "lid.aanslag" });
  const samen: SamenDef[] = [];
  const plaatsenId = (x: SteunSoort) => `${x.richel ? "richelsPlaatsen" : "steunenPlaatsen"}.${x.id.slice(x.id.indexOf(".") + 1)}`;
  // DK4, DK10 (bouwplan 0.8.6): steunen op een tussenbodem komen ná "dek plaatsen" van die tussenbodem (niet `eerst`)
  // K5 (stap L): steunen in een eigen ruimte op een tussenbodem: ná "dek plaatsen" van die tussenbodem
  // LK1 (0.9.5): steunen op een ladeplank (het dek boven de bovenste lade van een groep, B10) komen ná legplanken plaatsen
  const opLadeplank = (x: SteunSoort) => x.gastheer === "bak" && (plan.ladeplanken ?? []).some((lp) => lp.vak === x.vak && lp.niveau === x.op);
  const opTussenbodem = (x: SteunSoort) => (x.op ? { na: [opLadeplank(x) ? "legplankenPlaatsen" : `dekPlaatsen.tussenbodem.${x.gastheer}.${x.vak}.${x.op}`] } : x.opDek ? { na: [x.opDek] } : { eerst: true as const });
  // LK1, GV3 (zoals legplankenPlaatsen van O5, kern/bouwplan.ts): legplanken plaatsen: van onder naar boven met de mal,
  // tussen de beklede wanden (een inzet, zonder drager); vóór lade passen
  if (plan.ladeplanken?.length) {
    const mallen = [...new Set(plan.ladeplanken.flatMap((lp) => (lp.mal !== undefined ? [lp.mal] : [])))];
    const boven = plan.ladeplanken.some((lp) => lp.soort === "boven");
    // LK1, B10, HM2 (stap F, MT53): blijft het niveau boven een groep (geen bovenplaat), dan ligt er een strook boven de
    // opening en kan de ladeplank (tot de buitenkant van die wand) niet van boven: zij komt door de opening, van de kant
    // van de lades. Alleen dan (G22: een groep met een bovenplaat blijft gelijk)
    const groepen = [...new Set(plan.ladeplanken.map((lp) => lp.vak))];
    const zonderBoven = groepen.filter((v) => !plan.ladeplanken!.some((lp) => lp.vak === v && lp.soort === "boven"));
    const exemplaren = (plan.lades ?? []).flatMap((l) => l.exemplaren);
    const kanten = [...new Set(plan.ladeplanken.filter((lp) => zonderBoven.includes(lp.vak)).flatMap((lp) => exemplaren.filter((e) => e.pad === lp.pad).map((e) => e.kant)))];
    samen.push({
      id: "legplankenPlaatsen",
      delen: ["bak", "legplank"],
      verbinding: "inzet",
      eerst: true,
      mallen: [...new Map(plan.ladeplanken.flatMap((lp) => (lp.mal !== undefined && lp.malLengte !== undefined ? [[`${lp.malLengte}|${lp.mal}`, { lengte: lp.malLengte, breedte: lp.mal }] as const] : []))).values()],
      // LK1, V452: de bovenplaat ligt gelijk met de rand (zonder mal): de uitleg noemt haar als laatste
      // V443 (herstel na de controle): de kop en de uitleg noemen de ladeplank (en de bovenplaat), niet de legplank
      kop: { sleutel: boven ? "samen.ladeplankenPlaatsen.kopBoven" : "samen.ladeplankenPlaatsen.kop" },
      uitleg: { sleutel: boven ? "samen.ladeplankenPlaatsen.uitlegBoven" : "samen.ladeplankenPlaatsen.uitleg", waarden: { h: mallen.map((h) => String(h).replace(".", ",")).join(" / ") } },
      ...(kanten.length ? { open: kanten.map((k) => NAAR_BUITEN[k]) } : {}),
    });
  }
  // MR23: steunen plaatsen: lijm, ná binnen bekleden van de gastheer en ná zijn schotten, vóór elke andere samenvoeging
  for (const s of plan.steunen.filter((x) => !x.richel)) {
    const zijden = new Set(s.exemplaren[0]!.map((x) => x.zijde));
    const soort = zijden.size === 4 ? "rondom" : zijden.has("achter") ? "achterVoor" : "linksRechts";
    const hoogten = [...new Set(s.exemplaren[0]!.map((x) => x.hoogte))].sort((a, b) => b - a);
    samen.push({
      id: plaatsenId(s),
      delen: [s.gastheer, s.id],
      verbinding: "lijm",
      ...opTussenbodem(s),
      steunen: s.exemplaren[0]!,
      kop: { sleutel: "samen.steunenPlaatsen.kop", sleutels: { onderdeel: `onderdeel.${s.id}` } },
      // DR2, V461 (0.9.5, LR1): in een lade noemt de uitleg waarom het steunen zijn (een richel vraagt een cel van 27 eronder)
      uitleg: { sleutel: `samen.steunenPlaatsen.uitleg.${hoogten.length > 1 ? "meer" : soort}${s.gastheer.startsWith("lade") ? "Lade" : ""}`, waarden: { h: hoogten.map((h) => String(h).replace(".", ",")).join(" / ") } },
    });
  }
  // H27.25, GL1, LW1: de geleiders van een losse wand: lijm, zoals de steunen (MR23); daarna schuift de wand erin (LW3)
  for (const w of plan.losseWanden ?? []) {
    const g = (x: number) => String(Math.round(x * 100) / 100).replace(".", ",");
    samen.push(
      {
        id: `wandGeleidersPlaatsen.${w.id}`,
        delen: [w.gastheer, w.geleiders.id],
        verbinding: "lijm",
        eerst: true,
        kop: { sleutel: "samen.wandGeleidersPlaatsen.kop", sleutels: { onderdeel: `onderdeel.${w.id}` } },
        uitleg: { sleutel: "samen.wandGeleidersPlaatsen.uitleg", waarden: { l: g(w.geleiders.lengte), b: g(w.geleiders.breedte), s: g(w.sleuf) } },
      },
      {
        id: `losseWandPassen.${w.id}`,
        delen: [w.gastheer, w.id],
        verbinding: "schuif",
        blijftIn: true,
        na: [`wandGeleidersPlaatsen.${w.id}`],
        kop: { sleutel: "samen.losseWandPassen.kop", sleutels: { onderdeel: `onderdeel.${w.id}` } },
        uitleg: { sleutel: "samen.losseWandPassen.uitleg", waarden: {} },
      },
    );
  }
  // DR5 (bouwplan 0.8.6): richels plaatsen: lijm, zoals MR23, ná de steunen van dezelfde gastheer; de mal per hoogte
  for (const s of plan.steunen.filter((x) => x.richel)) {
    const mallen = [...new Set(s.exemplaren[0]!.map((x) => x.mal!))].sort((a, b) => b - a);
    const hoogten = [...new Set(s.exemplaren[0]!.map((x) => x.mal! + x.hoogte))].sort((a, b) => b - a);
    const tekst = (xs: number[]) => xs.map((h) => String(h).replace(".", ",")).join(" / ");
    samen.push({
      id: plaatsenId(s),
      delen: [s.gastheer, s.id],
      verbinding: "lijm",
      ...opTussenbodem(s),
      // DK4: de steunen op dezelfde vloerplaat
      na: [...(opTussenbodem(s).na ?? []), ...plan.steunen.filter((x) => !x.richel && x.gastheer === s.gastheer && x.op === s.op && (!s.op || x.vak === s.vak)).map(plaatsenId)],
      richels: s.exemplaren[0]!,
      kop: { sleutel: "samen.richelsPlaatsen.kop", sleutels: { onderdeel: `onderdeel.${s.id}` } },
      uitleg: { sleutel: "samen.richelsPlaatsen.uitleg", waarden: { m: tekst(mallen), h: tekst(hoogten) } },
    });
  }
  // MR24: bak passen: schuif; de bak is helemaal klaar (ook zijn eigen bakken); in één vak het laagste niveau eerst;
  // de gastheer staat dan al op zijn plaats (bak op de kast)
  const basisNa = basis.samen.filter((x) => x.verbinding !== "schuif" && x.delen.includes("bak")).map((x) => x.id);
  const passen = (b: BakSoort) => `bakPassen.${b.id}`;
  for (const b of plan.bakken) {
    const eerste = b.exemplaren[0]!;
    // KP2, KP4 (bouwplan 0.8.6): ook de dekseltjes en kleppen in de bak zitten er al in
    // LN1, MR24 (0.9.5): een lade in deze bak wordt gebouwd en gepast vóór de bak in de doos gaat
    const ladesIn = (plan.lades ?? []).filter((l) => l.gastheer === b.id).map((l) => ((plan.lades ?? []).length > 1 ? `ladePassen.${l.id}` : "ladePassen"));
    const kinderen = [...plan.bakken.filter((x) => x.gastheer === b.id).map(passen), ...ladesIn, ...(plan.kleppen ?? []).filter((k) => k.gastheer === b.id).map((k) => `${passenVan(k.soort)}.${k.id}`)];
    const lager = plan.bakken.filter((x) => x !== b && x.gastheer === b.gastheer && x.exemplaren.some((e) => b.exemplaren.some((y) => y.vak === e.vak && e.niveau < y.niveau))).map(passen);
    const s = String(Math.round(Math.max(eerste.speling.lengte, eerste.speling.breedte) * 10) / 10).replace(".", ",");
    samen.push({
      id: passen(b),
      delen: [b.gastheer, b.id],
      verbinding: "schuif",
      // H27.25, VZ4: een bak op een valse bodem komt na de valse bodem
      na: [...kinderen, ...lager, ...(b.gastheer === "bak" ? basisNa : []), ...(plan.kleppen ?? []).filter((k) => k.soort === "vals" && k.gastheer === b.gastheer && k.exemplaren.some((e) => b.exemplaren.some((y) => y.vak === e.vak && e.niveau <= y.niveau))).map((k) => `valsPassen.${k.id}`), ...(plan.losseWanden ?? []).filter((w) => w.gastheer === b.id).map((w) => `losseWandPassen.${w.id}`)],
      cel: b.exemplaren,
      kop:
        b.exemplaren.length > 1 || eerste.enigVak
          ? { sleutel: "samen.bakPassen.kopMeer", sleutels: { onderdeel: `onderdeel.${b.id}`, gastheer: `gastheer.${b.gastheer}` } }
          : { sleutel: b.gastheer === "bak" ? "samen.bakPassen.kop" : "samen.bakPassen.kopIn", sleutels: { onderdeel: `onderdeel.${b.id}`, gastheer: `gastheer.${b.gastheer}` }, waarden: { vak: String(eerste.vak) } },
      uitleg: { sleutel: `samen.bakPassen.uitleg.${b.schuif ? "schuif" : eerste.opSchotten === "alleen" ? "schotten" : eerste.opSchotten ? "steunenSchotten" : eerste.opSteunen ? "steunen" : "bodem"}`, waarden: { s } },
    });
  }
  // DK10 (bouwplan 0.8.6): dek plaatsen: lijm op de bovenkant van de drager. Volgorde: steunen (en richels, en de schotten
  // in de cel) plaatsen → wat in de cel onder het dek hoort (bak passen) → dek plaatsen → de modules erboven.
  const zelfdeVak = (d: DekPlaats, g: string, vak: number) => g === d.gastheer && vak === d.vak;
  for (const d of plan.dekken ?? []) {
    const id = `dekPlaatsen.${d.id}`;
    const onder = plan.bakken.filter((b) => b.exemplaren.some((e) => zelfdeVak(d, b.gastheer, e.vak) && e.niveau <= d.niveau)).map(passen);
    // DK4: onder een tussenbodem alleen de dragers die lager staan (de steunen erop komen erna)
    const dragers = plan.steunen.filter((x) => x.gastheer === d.gastheer && x.vak === d.vak && (!d.tussen || (x.op ?? 0) < d.niveau)).map(plaatsenId);
    // K5 (stap L): een dek in een vak van een eigen ruimte komt ná de schotten van die ruimte (het dek ligt ertussen)
    const schotten = d.inRuimte && plan.celRuimtes?.some((c) => c.segment === d.inRuimte) ? [`schottenPlaatsen.${d.inRuimte}`] : [];
    samen.push({
      id,
      delen: [d.gastheer, d.id],
      verbinding: "lijm",
      na: [...dragers, ...onder, ...schotten],
      dek: d,
      kop: { sleutel: "samen.dekPlaatsen.kop", sleutels: { onderdeel: `onderdeel.${d.id}` } },
      uitleg: { sleutel: d.tussen ? "samen.dekPlaatsen.uitlegTussen" : "samen.dekPlaatsen.uitleg", waarden: { l: String(d.lengte).replace(".", ","), b: String(d.breedte).replace(".", ",") } },
    });
    // DK10, MT12 (stap M): het dek op een losse bak komt vóór "bak passen" van die bak: de losse bak is eerst af
    const gast = plan.bakken.find((b) => b.id === d.gastheer);
    const gp = gast && samen.find((x) => x.id === passen(gast));
    if (gp) gp.na = [...(gp.na ?? []), id];
    // de bakken boven de tussenbodem komen erna, en ná de steunen op die tussenbodem (DK4)
    const erop = d.tussen ? plan.steunen.filter((x) => x.gastheer === d.gastheer && x.vak === d.vak && x.op === d.niveau).map(plaatsenId) : [];
    for (const b of plan.bakken.filter((x) => x.exemplaren.some((e) => zelfdeVak(d, x.gastheer, e.vak) && e.niveau > d.niveau))) {
      const sb = samen.find((x) => x.id === passen(b));
      if (sb) sb.na = [...(sb.na ?? []), id, ...erop];
    }
  }
  // LC8 (bouwplan 0.8.6): lade passen: schuif, meet na (H11.5: de stopstrook), ná de drager en het dek boven de lade
  const ladePassen = (l: LadeSoort) => ((plan.lades ?? []).length > 1 ? `ladePassen.${l.id}` : "ladePassen");
  // LO1, V623 (0.9.6): in de ladetoren ligt het front van een lade met een lusje terug: de zin zegt hoever, anders vult de
  // stopstrook die ruimte ook en houdt het lusje de rompen open
  const passenUitleg = (l: LadeSoort) => (l.maten.terug ? { sleutel: "samen.ladePassen.uitlegTerug", waarden: { r: String(l.maten.terug).replace(".", ",") } } : { sleutel: "samen.ladePassen.uitleg" });
  for (const l of plan.lades ?? []) {
    const vakken = new Set(l.exemplaren.map((e) => e.vak));
    // LN1, MR24 (0.9.5): een lade in een losse bak past in die bak (zijn dragers en dekken), niet in de doos
    const gast = l.gastheer ?? "bak";
    const dragers = plan.steunen.filter((x) => x.gastheer === gast && vakken.has(x.vak)).map((x) => `${x.richel ? "richelsPlaatsen" : "steunenPlaatsen"}.${x.id.slice(x.id.indexOf(".") + 1)}`);
    const dekken = (plan.dekken ?? []).filter((d) => d.gastheer === gast && vakken.has(d.vak)).map((d) => `dekPlaatsen.${d.id}`);
    samen.push({
      id: ladePassen(l),
      delen: [gast, l.id],
      verbinding: "schuif",
      meetNa: true,
      // LC8: de lade blijft daarna in de doos (zij staat erbij als het deksel komt)
      blijftIn: true,
      // LR3, MR24 (0.9.5): de lade is helemaal klaar (de dragers en de bakjes in haar ruimte) voor zij in de doos gaat
      na: [...dragers, ...dekken, ...(gast === "bak" ? basisNa : []), ...plan.steunen.filter((x) => x.gastheer === l.id).map(plaatsenId), ...plan.bakken.filter((b) => b.gastheer === l.id).map(passen), ...(gast === "bak" && plan.ladeplanken?.some((lp) => vakken.has(lp.vak)) ? ["legplankenPlaatsen"] : [])],
      // AZ5 (stap L): met meer lades noemt de kop de lade ("Lade 2 passen")
      // LN1, MR24 (0.9.5, V445): een lade in een losse bak: in de bak passen, vóór de bak in de doos gaat
      ...(gast === "bak"
        ? { kop: (plan.lades ?? []).length > 1 ? { sleutel: "samen.ladePassen.kopMeer", sleutels: { onderdeel: `onderdeel.${l.id}` } } : { sleutel: "samen.ladePassen.kop" }, uitleg: passenUitleg(l) }
        : {
            kop: (plan.lades ?? []).length > 1 ? { sleutel: "samen.ladePassen.kopMeerIn", sleutels: { onderdeel: `onderdeel.${l.id}`, gastheer: `gastheer.${gast}` } } : { sleutel: "samen.ladePassen.kopIn", sleutels: { gastheer: `gastheer.${gast}` } },
            uitleg: { sleutel: "samen.ladePassen.uitlegIn", sleutels: { gastheer: `gastheer.${gast}` } },
          }),
    });
    // FP3, V451 (0.9.5): frontplaat passen: de lade in de opening, de frontplaat tegen de wand, lijm op het front, drukken
    // met de lade dicht; ná lade passen (B8: het lusje en de knop komen erna)
    if (l.frontplaat)
      samen.push({
        id: (plan.lades ?? []).length > 1 ? `frontplaatPassen.${l.id}` : "frontplaatPassen",
        delen: [l.id, l.frontplaat.id],
        verbinding: "lijm",
        na: [ladePassen(l)],
        frontplaat: { gastheer: gast },
        // (met meer lades noemt de kop de frontplaat: "Frontplaat 2 passen", zoals AZ5)
        kop: (plan.lades ?? []).length > 1 ? { sleutel: "samen.frontplaatPassen.kopMeer", sleutels: { onderdeel: `onderdeel.${l.frontplaat.id}` } } : { sleutel: "samen.frontplaatPassen.kop" },
        uitleg: { sleutel: "samen.frontplaatPassen.uitleg" },
      });
  }
  // KP2 (bouwplan 0.8.6): dekseltje past: schuif, zoals "deksel passen"; het blijft in de doos (geen lijm). KP4: klep in de
  // cel: lijm (de scharniersteun tegen de wand). Beide ná de deksteunen van hun vak en ná wat in de cel eronder hoort.
  const kleppen = (plan.kleppen ?? []).map((k) => {
    const vakken = new Set(k.exemplaren.map((e) => e.vak));
    const dragers = plan.steunen.filter((x) => x.gastheer === k.gastheer && vakken.has(x.vak)).map((x) => `${x.richel ? "richelsPlaatsen" : "steunenPlaatsen"}.${x.id.slice(x.id.indexOf(".") + 1)}`);
    // (een valse bodem ligt onder de bak in haar vak: de bak komt erna)
    const onder = k.soort === "vals" ? [] : plan.bakken.filter((b) => b.exemplaren.some((e) => b.gastheer === k.gastheer && vakken.has(e.vak))).map(passen);
    // H27.25, VZ4, SF4: een valse bodem en een schuifdeksel blijven los in de doos, zoals een dekseltje
    const los = k.soort !== "klep";
    const stap = passenVan(k.soort);
    const id = `${stap}.${k.id}`;
    const meer = k.exemplaren.length > 1;
    // MG23 (bouwplan 0.8.7): eerst de steun tegen de wand (zoals een steun, vóór de rest), dan het magneetvlak erop, ná de
    // deksteunen van het vak; de klep komt erna
    const mg = k.magneet;
    if (mg) {
      const gt = (x: number) => String(x).replace(".", ",");
      samen.push(
        {
          id: `magneetsteunPlaatsen.${k.id}`,
          delen: [k.gastheer, mg.steun.id],
          verbinding: "lijm",
          // ná de steunen, richels en tussenbodems van het vak (de steun staat ertussen of erop)
          na: [...dragers, ...onder, ...(plan.dekken ?? []).filter((d) => d.tussen && d.gastheer === k.gastheer && vakken.has(d.vak)).map((d) => `dekPlaatsen.${d.id}`)],
          kop: { sleutel: `samen.magneetsteunPlaatsen.kop${meer ? "Meer" : ""}`, sleutels: { onderdeel: `onderdeel.${k.id}` }, waarden: { vak: String(k.exemplaren[0]!.vak) } },
          uitleg: { sleutel: "samen.magneetsteunPlaatsen.uitleg", waarden: { l: gt(mg.steun.lengte), h: gt(mg.steun.hoogte) } },
        },
        {
          id: `magneetvlakPlaatsen.${k.id}`,
          delen: [k.gastheer, mg.vlak.id],
          verbinding: "lijm",
          na: [`magneetsteunPlaatsen.${k.id}`],
          kop: { sleutel: `samen.magneetvlakPlaatsen.kop${meer ? "Meer" : ""}`, sleutels: { onderdeel: `onderdeel.${k.id}` }, waarden: { vak: String(k.exemplaren[0]!.vak) } },
          uitleg: { sleutel: "samen.magneetvlakPlaatsen.uitleg", waarden: { l: gt(mg.vlak.lengte), b: gt(mg.vlak.breedte) } },
        },
      );
    }
    // H27.25, SF2: de geleiders boven komen na de deksteunen; het schuifdeksel schuift er daarna in
    const ge = k.geleiders;
    if (ge) {
      samen.push({
        id: `geleidersPlaatsen.${k.id}`,
        delen: [k.gastheer, ge.id],
        verbinding: "lijm",
        na: [...dragers, ...onder],
        kop: { sleutel: `samen.geleidersPlaatsen.kop${meer ? "Meer" : ""}`, sleutels: { onderdeel: `onderdeel.${k.id}` }, waarden: { vak: String(k.exemplaren[0]!.vak) } },
        uitleg: { sleutel: "samen.geleidersPlaatsen.uitleg", waarden: { l: String(ge.lengte).replace(".", ","), b: String(ge.breedte).replace(".", ",") } },
      });
    }
    samen.push({
      id,
      delen: [k.gastheer, k.id],
      verbinding: los ? "schuif" : "lijm",
      ...(los ? { blijftIn: true } : {}),
      na: [...dragers, ...onder, ...(mg ? [`magneetvlakPlaatsen.${k.id}`] : []), ...(ge ? [`geleidersPlaatsen.${k.id}`] : [])],
      // H27.25, KT1, V320: een klep met een klepstop gaat in de cel vóór haar onderzijde (fase 6): eerst het lint op de
      // klep, dan de onderzijde bekleden, in de cel
      ...(k.klepstop ? { fase: { [k.id]: 5 }, voor: { [k.id]: 6 } } : {}),
      klep: k,
      kop: { sleutel: `samen.${stap}.kop${meer ? "Meer" : ""}`, sleutels: { onderdeel: `onderdeel.${k.id}` }, waarden: { vak: String(k.exemplaren[0]!.vak) } },
      uitleg: { sleutel: `samen.${stap}.uitleg${!los && k.scharniersteun?.richel ? "Richel" : ""}`, waarden: { m: String(k.scharniersteun?.mal ?? 0).replace(".", ",") } },
    });
    return id;
  });
  // DT4 (bouwplan 0.8.6, N49, zoals `deurenOpRomp` van D2): "deurtje in de opening": de buitenstrook op het kale karton,
  // vóór het buiten bekleden van de doos en van het deurtje; de binnenstrook ná het buiten bekleden, vóór het binnen
  // bekleden. DT5: "aanslag plaatsen": lijm op het binnenpapier van de wand, vóór het dek van het vak (de cel is dan
  // nog open).
  for (const d of plan.deuren ?? []) {
    const meer = d.exemplaren.length > 1;
    const vak = String(d.exemplaren[0]!.vak);
    const g = (x: number) => String(Math.round(x * 10) / 10).replace(".", ",");
    // H27.25, DH3: een deurtje in een schot komt aan de schotten van de doos (het schot is één onderdeel met de andere):
    // de buitenstrook op het kale karton vóór het bekleden van de schotten, de binnenstrook en de aanslag erna; daarna
    // gaan de schotten in de doos
    const gast = d.schot ? `schotten.${SEGMENT_DOOS}` : "bak";
    samen.push(
      {
        id: `deurtjeInOpening.${d.id}`,
        delen: [gast, d.id],
        verbinding: "linnen",
        vlak: `${d.id}.linnen.buiten`,
        fase: { [gast]: 1, [d.id]: 1 },
        voor: { [gast]: 3, [d.id]: 3 },
        kop: { sleutel: `samen.deurtjeInOpening.kop${meer ? "Meer" : ""}`, sleutels: { onderdeel: `onderdeel.${d.id}` }, waarden: { vak } },
        // V338 (ronde 0.9.3; DH3): een deurtje in een schot: het schot ligt plat, niet de doos
        uitleg: { sleutel: `samen.deurtjeInOpening.uitleg${d.schot ? "Schot" : ""}.${d.scharnier}`, waarden: { g: g(d.spleet.bekleed), s: g(d.spleet.kaal), b: g(d.linnen.breedte), l: g(d.linnen.lengte) } },
      },
      {
        id: `deurtjeBinnenScharnier.${d.id}`,
        delen: [gast, d.id],
        verbinding: "linnen",
        vlak: `${d.id}.linnen.binnen`,
        // V339 (ronde 0.9.3; DH3 zoals DT4): in een schot ligt de binnenstrook ook onder het papier van het
        // schot: na de buitenstrook en het buiten bekleden van het deurtje, vóór het schot bekleden
        fase: d.schot ? { [gast]: 1, [d.id]: 3 } : { [gast]: 3, [d.id]: 3 },
        voor: d.schot ? { [gast]: 3, [d.id]: 6 } : { bak: 6, [d.id]: 6 },
        kop: { sleutel: "samen.deurtjeBinnenScharnier.kop", sleutels: { onderdeel: `onderdeel.${d.id}` } },
        uitleg: { sleutel: `samen.deurtjeBinnenScharnier.uitleg${d.schot ? "Schot" : ""}`, waarden: { b: g(d.linnen.breedte), l: g(d.linnen.lengte) } },
      },
      {
        id: `aanslagPlaatsen.${d.id}`,
        delen: [gast, d.aanslag.id],
        verbinding: "lijm",
        // GV4, N24: zoals de steunen een inzet: vóór elke andere samenvoeging met de doos (behalve het linnen onder het papier)
        // DH3: op een schot: ná het binnenscharnier (het schot is dan bekleed)
        ...(d.schot ? { na: [`deurtjeBinnenScharnier.${d.id}`] } : { eerst: true as const }),
        kop: { sleutel: "samen.aanslagPlaatsen.kop", sleutels: { onderdeel: `onderdeel.${d.id}` } },
        // MG24 (bouwplan 0.8.7): met een magneet het uitstek erbij
        uitleg: d.magneet ? { sleutel: `samen.aanslagPlaatsen.uitlegMagneet${d.schot ? "Schot" : ""}`, waarden: { l: g(d.aanslag.lengte), h: g(d.aanslag.hoogte), u: g(AANSLAG.voor + d.magneet.uitstek.breedte) } } : { sleutel: `samen.aanslagPlaatsen.uitleg${d.schot ? "Schot" : ""}`, waarden: { l: g(d.aanslag.lengte), h: g(d.aanslag.hoogte) } },
      },
    );
    // het dek boven de cel komt ná de aanslag
    const vakken = new Set(d.exemplaren.map((e) => e.vak));
    for (const x of samen.filter((y) => y.dek && y.dek.gastheer === "bak" && vakken.has(y.dek.vak))) x.na = [...(x.na ?? []), `aanslagPlaatsen.${d.id}`];
  }
  // IZ11, IZ14 (bouwplan 0.8.7): inzet plaatsen: los (schuif, recht omlaag in de cel); de inzet blijft in de cel. Ná de
  // dragers van het vak; vóór het dek op de cel of erboven, vóór "bak passen" van zijn losse bak en vóór het deksel.
  const inzetten = (plan.inzetten ?? []).map((z) => {
    const id = `inzetPlaatsen.${z.id}`;
    const vakken = new Set(z.exemplaren.map((e) => e.vak));
    const meer = z.exemplaren.length > 1;
    const dragers = plan.steunen.filter((x) => x.gastheer === z.gastheer && vakken.has(x.vak)).map(plaatsenId);
    const g = (x: number) => String(x).replace(".", ",");
    samen.push({
      id,
      delen: [z.gastheer, z.id],
      verbinding: "schuif",
      blijftIn: true,
      na: dragers,
      kop: { sleutel: `samen.inzetPlaatsen.kop${meer ? "Meer" : ""}`, sleutels: { onderdeel: `onderdeel.${z.id}` }, waarden: { vak: String(z.exemplaren[0]!.vak) } },
      uitleg: { sleutel: "samen.inzetPlaatsen.uitleg", waarden: { s: g(z.maten.speling), h: g(z.maten.hoogte) } },
    });
    // het dek op dezelfde cel of erboven (dezelfde gastheer, hetzelfde vak) komt erna
    for (const x of samen.filter((y) => y.dek && y.dek.gastheer === z.gastheer && z.exemplaren.some((e) => e.vak === y.dek!.vak && e.niveau <= y.dek!.niveau))) x.na = [...(x.na ?? []), id];
    // KP2, KP4: een dekseltje of klep op het vak gaat er pas op als de inzet erin staat
    for (const x of samen.filter((y) => y.klep && y.klep.gastheer === z.gastheer && y.klep.exemplaren.some((e) => vakken.has(e.vak)))) x.na = [...(x.na ?? []), id];
    // een inzet in een losse bak: de bak is pas af als de inzet erin staat
    const gp = samen.find((x) => x.id === `bakPassen.${z.gastheer}`);
    if (gp) gp.na = [...(gp.na ?? []), id];
    return { id, gastheer: z.gastheer };
  });
  // H27.27, BE5 (0.9.4): plateau op de steunen: los (schuif, recht omlaag in de cel), zoals de inzet en de valse bodem.
  // Ná de steunen rondom van het plateau en de andere dragers van het vak; vóór het dek of de klep op de cel of erboven
  // en vóór het deksel.
  const plateaus = (plan.plateaus ?? []).map((z) => {
    const id = `plateauPlaatsen.${z.id}`;
    const vakken = new Set(z.exemplaren.map((e) => e.vak));
    const meer = z.exemplaren.length > 1;
    const eigen = new Set(z.exemplaren.flatMap((e) => (e.steunen ? [e.steunen] : [])));
    const dragers = plan.steunen.filter((x) => x.gastheer === z.gastheer && vakken.has(x.vak) && (!x.plateau || eigen.has(x.id))).map(plaatsenId);
    const g = (x: number) => String(Math.round(x * 100) / 100).replace(".", ",");
    const m = z.maten;
    samen.push({
      id,
      delen: [z.gastheer, z.id],
      verbinding: "schuif",
      blijftIn: true,
      na: dragers,
      kop: { sleutel: `samen.plateauPlaatsen.kop${meer ? "Meer" : ""}`, sleutels: { onderdeel: `onderdeel.${z.id}` }, waarden: { vak: String(z.exemplaren[0]!.vak) } },
      uitleg: m.steun > 0 ? { sleutel: "samen.plateauPlaatsen.uitleg", waarden: { h: g(m.steun), P: g(m.P) } } : { sleutel: "samen.plateauPlaatsen.uitlegVloer", waarden: { P: g(m.P) } },
    });
    // het dek op dezelfde cel of erboven en een dekseltje of klep op het vak komen erna
    for (const x of samen.filter((y) => y.dek && y.dek.gastheer === z.gastheer && z.exemplaren.some((e) => e.vak === y.dek!.vak && e.niveau <= y.dek!.niveau))) x.na = [...(x.na ?? []), id];
    for (const x of samen.filter((y) => y.klep && y.klep.gastheer === z.gastheer && y.klep.exemplaren.some((e) => vakken.has(e.vak)))) x.na = [...(x.na ?? []), id];
    return { id, gastheer: z.gastheer };
  });
  // het deksel van de basisdoos komt als laatste: eerst de bakken, de lades, de dekseltjes, de kleppen en de inzetten erin
  const top = [...plan.bakken.filter((b) => b.gastheer === "bak").map(passen), ...(plan.lades ?? []).map(ladePassen), ...kleppen, ...inzetten.filter((x) => x.gastheer === "bak").map((x) => x.id), ...plateaus.filter((x) => x.gastheer === "bak").map((x) => x.id)];
  const basisSamen = basis.samen.map((x) => (x.verbinding === "schuif" && x.delen.includes("deksel") ? { ...x, na: [...(x.na ?? []), ...top] } : x));
  // MR21: de volgorde van de onderdelen: bak, (schotten,) steunen, losse bakken, en dan de rest van de basisdoos (kast, deksel)
  const i = basis.delen.findIndex((d) => d.id === "bak") + 1;
  return { delen: [...basis.delen.slice(0, i), ...delen, ...basis.delen.slice(i)], samen: [...basisSamen, ...samen] };
}

/** KP2, KP4, H27.25 (VZ4, SF4): de samenvoeging van een dekseltje, een klep, een valse bodem of een schuifdeksel. */
export const passenVan = (soort: KlepSoort["soort"]): string => ({ los: "dekseltjePassen", klep: "klepPlaatsen", vals: "valsPassen", schuif: "schuifPassen" })[soort];

/**
 * H27.25, VZ4 (V324): de valse bodem gaat recht omhoog na de module op niveau 2. In de beweging (INV5, 3D) gaan de
 * blokken die op de plaat staan (een losse bak, een inzet: boven de plaat, met hun midden binnen de plaat) met haar mee;
 * de steunen en schotten blijven staan, en wat om een scharnier draait ook.
 */
function valsMee(uit: ModuleDelen): void {
  // (een dekseltje of klep op niveau 2 heeft een eigen beweging; een inzet gaat mee)
  const draaien = new Set([...uit.scharnieren.flatMap((s) => s.blokken), ...uit.lades.filter((l) => !l.id.startsWith("inzet.")).flatMap((l) => l.blokken)]);
  for (const l of uit.lades.filter((x) => x.id.startsWith("vals."))) {
    const plaat = uit.blokken.find((b) => b.id === l.blokken[0]);
    if (!plaat) continue;
    const al = new Set(l.blokken);
    const midden = (b: { min: Vec3; max: Vec3 }, i: 0 | 2) => (b.min[i] + b.max[i]) / 2;
    const op = uit.blokken.filter((b) => !al.has(b.id) && !draaien.has(b.id) && b.groep !== "steun" && b.groep !== "schot" && b.min[1] >= plaat.max[1] - 1e-6 && ([0, 2] as const).every((i) => midden(b, i) > plaat.min[i] && midden(b, i) < plaat.max[i]));
    l.blokken.push(...op.map((b) => b.id));
  }
}
