// H27, MR2, MR12, MR13, MR27, DR1–DR11 (bouwplan 0.8.7 HS10, uit modules.ts): de drager: steunen, richels en de schotten
// van een eigen ruimte. Geen DOM.
import { vlak } from "../../bekleding/vlakken";
import { plaat } from "../../bouwstenen/karton";
import { bouwSchotten, schotDikte } from "../../bouwstenen/schotten";
import { blokTussen, verschuif, type Blok3D, type Vec3 } from "../../ruimte";
import { schotBlokken } from "../../templates/gemeen";
import type { SegmentResultaat } from "../../templates/type";
import { CODE_RICHEL, CODE_STEUN, type Steun } from "../steun";
import { type EigenRuimteCel, GROEP_STEUN, type ModuleDelen, type SteunPlaats, type SteunSoort, type SteunVerzameld, type Vloerplaat, leesStap, letter } from "./gedeeld";

/**
 * H27, MR2, MR12: de rechthoek (x0, x1, z0, z1) van het karton van een steun in zijn vak (lokaal, vanaf de hoek van de
 * ruimte). De steun staat in het midden van zijn vrije lengte (de rest van het afronden aan beide einden gelijk), op de
 * afstand van de hogere steunen aan dezelfde zijde, dan p papier, dan het karton.
 */
export function steunRechthoek(st: Steun, ex: { x: number; y: number; b: number; h: number }, t: number, p: number): [number, number, number, number] {
  const langsX = st.zijde === "achter" || st.zijde === "voor";
  // H27.23, DI2: het karton met de eigen dikte van de steun
  t = st.dikte ?? t;
  const a0 = st.begin + (st.vrij - st.lengte) / 2;
  const d0 = st.afstand + p;
  return langsX
    ? [ex.x + a0, ex.x + a0 + st.lengte, st.zijde === "achter" ? ex.y + d0 : ex.y + ex.h - d0 - t, st.zijde === "achter" ? ex.y + d0 + t : ex.y + ex.h - d0]
    : [st.zijde === "links" ? ex.x + d0 : ex.x + ex.b - d0 - t, st.zijde === "links" ? ex.x + d0 + t : ex.x + ex.b - d0, ex.y + a0, ex.y + a0 + st.lengte];
}

/** H27, MR2, MR12, MR13; DR2, DR4, DR11: de steunen en richels per vak. */
export function bouwSteunen(steunen: SteunVerzameld[], uit: ModuleDelen, gastId: (g: number) => string, dekPlaatsenVan: (x: Vloerplaat) => string, t: number, p: number): void {
  const ts = schotDikte(t, p);
  // 2. steunen (MR2, MR12, MR13): beklede stroken tegen de binnenwand, op de beklede bodem; DR2, DR11 (bouwplan 0.8.6):
  // de richels van een vak zijn een eigen onderdeel (van de soort steun), met hun eigen codes (RI1, RI2 …)
  const nr = { steun: 0, richel: 0 };
  const groepen = steunen.flatMap((s) =>
    (["steun", "richel"] as const).flatMap((soortNaam) => {
      const richel = soortNaam === "richel";
      // KP4, KP5: de scharniersteun hoort bij de klep (op het linnen), niet bij de steunen van het vak
      const exemplaren = s.exemplaren.map((ex) => ({ ...ex, steunen: ex.steunen.filter((st) => !!st.richel === richel && !st.scharnier) }));
      // DK4, DK10: een steun staat op de hoogste vloerplaat onder zijn niveau; de steunen op een tussenbodem zijn een eigen
      // onderdeel: zij komen pas na "dek plaatsen" van die tussenbodem (eerder staat de plaat in de weg, HM2)
      const vloeren = [...new Set(exemplaren[0]!.steunen.map((st) => st.vanaf))].sort((a, b) => a - b);
      return vloeren.map((op) => ({ s: { ...s, exemplaren: exemplaren.map((ex) => ({ ...ex, steunen: ex.steunen.filter((st) => st.vanaf === op) })) }, richel, op }));
    }),
  );
  groepen.forEach(({ s, richel, op }) => {
    // H27.27, BE5 (0.9.4): de steunen rondom van een plateau zijn een eigen onderdeel, met het niveau in de naam
    const id = s.plateau ? `steunen.plateau.${gastId(s.gast)}.${s.vak}.${s.plateau}` : `${richel ? "richels" : "steunen"}.${gastId(s.gast)}.${s.vak}${op ? `.${op}` : ""}`;
    const soort: SteunSoort = { id, ...(richel ? { richel: true as const } : {}), ...(op ? { op } : s.vloer ? { opDek: dekPlaatsenVan(s.vloer) } : {}), gastheer: gastId(s.gast), vak: s.vak, ...(s.plateau ? { plateau: s.plateau } : {}), codes: [], exemplaren: [] };
    const ids: string[] = [];
    const prefix = richel ? CODE_RICHEL : CODE_STEUN;
    // H12.2: elke maat (lengte × hoogte) heeft haar eigen code in de stuklijst: ST1, ST2 …
    const codeVan = new Map<string, string>();
    s.exemplaren.forEach((ex, e) => {
      const sfx = e === 0 ? "" : `.${e + 1}`;
      const plaatsen: SteunPlaats[] = [];
      const teller = new Map<string, number>();
      ex.steunen.forEach((st) => {
        // H27.23, DI4: een steun met een andere dikte is een andere regel (eigen code)
        const maat = `${st.lengte}×${st.hoogte}${st.dikte !== undefined ? `×${st.dikte}` : ""}`;
        if (!codeVan.has(maat)) {
          const n = ++nr[richel ? "richel" : "steun"];
          codeVan.set(maat, `${prefix}${n}`);
          soort.codes.push(`${prefix}${n}`);
        }
        const code = codeVan.get(maat)!;
        const i = teller.get(code) ?? 0;
        teller.set(code, i + 1);
        const blok = `${code}${letter(i)}${sfx}`;
        const [x0, x1, z0, z1] = steunRechthoek(st, ex, t, p);
        const o = ex.oorsprong;
        // DR2: een richel hangt met zijn onderkant op de hoogte van de mal (`voet`); een steun staat op de vloerplaat
        uit.blokken.push(blokTussen(blok, code, GROEP_STEUN, [o[0] + x0, o[1] + st.basis + st.voet, o[2] + z0], [o[0] + x1, o[1] + st.basis + st.voet + st.hoogte, o[2] + z1]));
        ids.push(blok);
        const richting: Vec3 = st.zijde === "achter" ? [0, 0, -1] : st.zijde === "voor" ? [0, 0, 1] : st.zijde === "links" ? [-1, 0, 0] : [1, 0, 0];
        plaatsen.push({ blok, zijde: st.zijde, richting, niveau: st.niveau, hoogte: st.hoogte, lengte: st.lengte, eigenaar: ex.paden[st.niveau - 1]!, ...(st.richel ? { richel: true as const, mal: st.voet } : {}) });
        // MR2: karton lengte × hoogte, naar beneden op 0,5 (H1.1); gelijke maten samen op één regel
        const regel = uit.karton.find((r) => r.code === code);
        if (regel) regel.aantal += 1;
        else uit.karton.push({ ...plaat(code, st.lengte, st.hoogte, "in"), exact: { lengte: st.vrij, breedte: st.hoogte }, ...(st.dikte !== undefined ? { dikte: st.dikte } : {}) });
      });
      soort.exemplaren.push(plaatsen);
    });
    // MR2: bekleed als een schot (H11.2): papier (lengte + 2 × 8) × (2 × hoogte + t), over de bovenrand
    // H27.23, DI2: met de eigen dikte van de steun (2 × hoogte + t_d)
    const papier = uit.karton.filter((r) => soort.codes.includes(r.code)).map((r) => ({ code: r.code, lengte: r.lengte + 2 * 8, breedte: 2 * r.breedte + (r.dikte ?? t), ...(r.dikte !== undefined ? { rand: r.dikte } : {}), aantal: r.aantal }));
    const eerste = uit.karton.find((r) => r.code === soort.codes[0])!;
    uit.bekleding.push(
      vlak(id, "schotten", "schotpapier", { Lo: eerste.lengte, Wo: eerste.dikte !== undefined ? eerste.dikte + 2 * p : ts, Ho: eerste.breedte }, ids.map((b) => ({ id: b, zijde: "buiten" as const, alleen: ["links", "rechts", "boven", "voor", "achter"] })), "schottenBekleden", {
        zichtbaar: "open",
        extra: { schotten: papier },
      }),
    );
    uit.plan.steunen.push(soort);
    // DR4: elke richelhoogte één mal: onbekleed grijsbord uit de rest, zo hoog als de onderkant van de richel. De lengte:
    // de kortste richel van die hoogte (bij rondom past de mal dan ook tussen de richels van de korte zijden)
    if (richel)
      for (const x of soort.exemplaren[0]!) {
        const bestaand = uit.hulpmiddelen.find((h) => h.breedte === x.mal);
        if (!bestaand) uit.hulpmiddelen.push({ code: "mal", lengte: x.lengte, breedte: x.mal!, aantal: 1 });
        else bestaand.lengte = Math.min(bestaand.lengte, x.lengte);
      }
  });

}

/** H27, MR27, DR6, DR11: de schotten van de cellen met een eigen ruimte; geeft de schotten per segment. */
export function bouwCelSchotten(celRuimtes: EigenRuimteCel[], uit: ModuleDelen, gastId: (g: number) => string, dekPlaatsenVan: (x: Vloerplaat) => string, t: number, p: number): Map<string, Blok3D[]> {
  const ts = schotDikte(t, p);
  // 4. MR27, DR6, DR11 (bouwplan 0.8.6): de schotten van een cel met een eigen ruimte: H11.2 en H12.9, op de vloer van
  // de cel; dragend: zo hoog als de steun (DR1). Codes CL (doorlopend) en CK (kort), per cel genummerd.
  const schottenVan = new Map<string, Blok3D[]>();
  celRuimtes.forEach((c, k) => {
    const e = c.cel.eigen!;
    const rm = e.ruimte;
    const nr = k + 1;
    const segment = rm.segment;
    const seg: SegmentResultaat = { netto: rm.netto, vakindeling: rm.bron.vakindeling, maten: rm.maten, hs: e.hs, voet: c.oorsprong[1] };
    uit.segmenten[segment] = seg;
    const hernoemCode = (code: string) => (code === "SL" ? `CL${nr}` : `CK${nr}`);
    const schotten = verschuif(schotBlokken(seg, t, segment), [c.oorsprong[0] + rm.netto.lengte / 2, 0, c.oorsprong[2] + rm.netto.breedte / 2]).map((z) => {
      const code = hernoemCode(z.code);
      return { ...z, id: `${code}${letter(Number(z.id.replace(/\D+/g, "")) - 1)}`, code };
    });
    if (schotten.length === 0) return;
    uit.blokken.push(...schotten);
    const sch = bouwSchotten(rm.maten, e.hs, t, p);
    const hernoem = <T extends { code: string }>(x: T): T => ({ ...x, code: hernoemCode(x.code) });
    uit.karton.push(...[...sch.lang, ...sch.kort].map(hernoem));
    const papier = sch.papier.map(hernoem);
    const niveau = c.cel.niveau + 1;
    uit.bekleding.push(
      vlak(`schotten.vak${c.vak}${niveau > 1 ? `.${niveau}` : ""}`, "schotten", "schotpapier", { Lo: papier[0]!.lengte - 16, Wo: ts, Ho: e.hs }, schotten.map((z) => ({ id: z.id, zijde: "buiten" as const, alleen: ["links", "rechts", "boven", "voor", "achter"] })), "schottenBekleden", {
        zichtbaar: "open",
        extra: { schotten: papier },
      }),
    );
    (uit.plan.celRuimtes ??= []).push({ segment, gastheer: gastId(c.gast), vak: c.vak, niveau, dragend: e.dragend, hs: e.hs, ...(c.vloer ? { opDek: dekPlaatsenVan(c.vloer) } : {}) });
    schottenVan.set(segment, schotten);
  });

  return schottenVan;
}

/** H27, DR7, V29: de melding "De bak kan kantelen". */
export function meldKantelen(uit: ModuleDelen, schottenVan: Map<string, Blok3D[]>, p: number): void {
  // 5. DR7, V29 (bouwplan 0.8.6): een bak die alleen op dragende schotten rust (zijden "geen"). Per richting (x en z):
  // de buitenste schotten moeten de middelste helft van de beklede bak omvatten (¼ tot ¾, op zijn plaats in de cel).
  // Anders: de melding "De bak kan kantelen"; geen weigering (AR10).
  for (const soort of uit.plan.bakken)
    for (const ex of soort.exemplaren) {
      if (ex.opSchotten !== "alleen") continue;
      const st = leesStap(ex.pad);
      const onder = st && st.niveau > 0 ? `${st.voor}${st.rij}.${st.vak}.${st.niveau - 1}` : undefined;
      const schotten = onder ? schottenVan.get(onder) : undefined;
      if (!schotten?.length) continue;
      const kantelt = ([0, 2] as const).some((as) => {
        // de beklede bak: het karton ligt p binnen de beklede maat
        const a = ex.min[as] - p;
        const b = ex.max[as] + p;
        const van = Math.min(...schotten.map((z) => z.min[as]));
        const tot = Math.max(...schotten.map((z) => z.max[as]));
        return van > a + (b - a) / 4 + 1e-9 || tot < a + (3 * (b - a)) / 4 - 1e-9;
      });
      if (kantelt) uit.meldingen.push({ code: "kantelen", waarden: { vak: ex.vak, niveau: ex.niveau } });
    }
}
