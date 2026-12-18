// H27, MR4, MR5, MR16, MR19, MR20, GP3 (bouwplan 0.8.7 HS10, uit modules.ts): de losse bakken, met hun schotten,
// lussen en duimuitsparing. Geen DOM.
import { bakBinnen, bakBuiten, binnen, buiten, vlak } from "../../bekleding/vlakken";
import { bouwSchotten, schotDikte, schotHoogte } from "../../bouwstenen/schotten";
import { prismaBlok, verschuif, type Blok3D, type Vec3 } from "../../ruimte";
import { bakBlokken, schotBlokken } from "../../templates/gemeen";
import type { SegmentResultaat } from "../../templates/type";
import { duimOpeningen, maanPlaat } from "./greep";
import { type BakSoort, type BakVerzameld, GROEP_LOSSE_BAK, GROEP_LUS, LUS, type ModuleDelen, letter } from "./gedeeld";

/** H27, MR4, MR5: de losse bakken (gelijke bakken in dezelfde gastheer: één soort, MR21). */
export function bouwBakken(bakken: BakVerzameld[], uit: ModuleDelen, bakId: (k: number) => string, gastId: (g: number) => string, t: number, p: number): void {
  const ts = schotDikte(t, p);
  // 3. losse bakken (MR4, MR5), met hun schotten (MR16, H11.2) en lussen (MR20)
  bakken.forEach((b, k) => {
    const id = bakId(k);
    const nr = k + 1;
    const codes = { A: `MA${nr}`, B: `MB${nr}`, C: `MC${nr}` };
    const bak = b.maten.bak;
    const n = b.exemplaren.length;
    // H27.23, DI1, DI3: de eigen dikte van de bak (wanden en bodem); de schotten erin houden t (V300)
    const eigenDikte = b.exemplaren[0]!.cel.bak!.bron.dikte;
    const td = eigenDikte ?? t;
    const metDikte = <T extends object>(x: T): T => (eigenDikte !== undefined ? { ...x, dikte: eigenDikte } : x);
    // GP3, V25, V86 (stap K): de duimuitsparing in het midden van de bovenrand van de twee korte wanden (MR20: waar de
    // lussen zitten); past zij niet (OP3), dan geen uitsparing: de kaderregel (straalPast) meldt het
    const kortLangsZ = bak.A.lengte >= bak.A.breedte;
    const kort = kortLangsZ ? "C" : "B";
    const wandB = b.duim !== undefined && kort === "B" ? maanPlaat({ code: codes.B, ...bak.B, aantal: 2 * n }, b.duim) : undefined;
    const wandC = b.duim !== undefined && kort === "C" ? maanPlaat({ code: codes.C, ...bak.C, aantal: 2 * n }, b.duim) : undefined;
    const duimPlaat = wandB ?? wandC;
    uit.karton.push(metDikte({ code: codes.A, ...bak.A, aantal: n }), metDikte(wandB ?? { code: codes.B, ...bak.B, aantal: 2 * n }), metDikte(wandC ?? { code: codes.C, ...bak.C, aantal: 2 * n }));
    const soort: BakSoort = { id, gastheer: gastId(b.gast), schuif: b.schuif, lussen: b.lussen, ...(duimPlaat ? { duim: b.duim! } : {}), codes, maten: b.maten, exemplaren: [] };
    const alleIds: string[] = [];
    const schotIds: string[] = [];
    let schotPapier: { code: string; lengte: number; breedte: number; aantal: number }[] = [];
    let hsBak = 0;
    b.exemplaren.forEach((ex, e) => {
      const sfx = e === 0 ? "" : `.${e + 1}`;
      const naam: Record<string, string> = { A: codes.A, B1: `${codes.B}a`, B2: `${codes.B}b`, C1: `${codes.C}a`, C2: `${codes.C}b` };
      const segment = ex.cel.bak!.ruimte.segment;
      // bakBlokken zet de bak met zijn midden op x = z = 0
      const dx = ex.hoek[0] + bak.karton.lengte / 2;
      const dz = ex.hoek[2] + bak.karton.breedte / 2;
      const eigen = verschuif(bakBlokken(bak, td, 0, 0, GROEP_LOSSE_BAK, segment), [dx, ex.hoek[1], dz]).map((z): Blok3D => {
        const id = `${naam[z.id]}${sfx}`;
        const code = codes[z.code as "A" | "B" | "C"];
        // GP3: een korte wand met de duimuitsparing is een prisma met de vorm van de plaat (B dwars op z, C dwars op x)
        if (!duimPlaat?.vorm || z.code !== kort) return { ...z, id, code };
        const punten = duimPlaat.vorm.map(([a, y]) => (kort === "B" ? [z.min[0] + a, z.min[1] + y] : [z.min[1] + y, z.min[2] + a]) as [number, number]);
        return { ...prismaBlok(id, code, z.groep, kort === "B" ? 2 : 0, punten, z.min[kort === "B" ? 2 : 0], z.max[kort === "B" ? 2 : 0]), ...(z.segment ? { segment: z.segment } : {}) };
      });
      uit.blokken.push(...eigen);
      alleIds.push(...eigen.map((z) => z.id));
      const cel = ex.cel;
      const m = cel.bak!.maten;
      soort.exemplaren.push({
        blokken: eigen.map((z) => z.id),
        pad: cel.pad,
        min: [ex.hoek[0], ex.hoek[1], ex.hoek[2]],
        max: [ex.hoek[0] + bak.karton.lengte, ex.hoek[1] + bak.karton.hoogte, ex.hoek[2] + bak.karton.breedte],
        vak: ex.vak,
        niveau: cel.niveau + 1,
        enigVak: ex.enigVak,
        speling: m.speling,
        opSteunen: cel.niveau > 0,
        ...(ex.opSchotten ? { opSchotten: ex.opSchotten } : {}),
        ...(m.schuifAs ? { schuif: { as: m.schuifAs, weg: m.schuifweg ?? 0 } } : {}),
      });
      // MR16: de ruimte van de bak is een segment (MA7); zijn schotten: H11.2, hs = Hi − p − 1
      const rm = cel.bak!.ruimte;
      const hs = schotHoogte(m.Hi, p);
      hsBak = hs;
      const seg: SegmentResultaat = { netto: rm.netto, vakindeling: rm.bron.vakindeling, maten: rm.maten, hs, voet: ex.oorsprong[1] };
      uit.segmenten[segment] = seg;
      const schotten = verschuif(schotBlokken(seg, t, segment), [ex.oorsprong[0] + rm.netto.lengte / 2, 0, ex.oorsprong[2] + rm.netto.breedte / 2]).map((z) => {
        const code = z.code === "SL" ? `ML${nr}` : `MK${nr}`;
        return { ...z, id: `${code}${letter(Number(z.id.replace(/\D+/g, "")) - 1)}${sfx}`, code };
      });
      uit.blokken.push(...schotten);
      schotIds.push(...schotten.map((z) => z.id));
      if (e === 0) {
        const s = bouwSchotten(rm.maten, hs, t, p);
        const hernoem = <T extends { code: string }>(x: T): T => ({ ...x, code: x.code === "SL" ? `ML${nr}` : `MK${nr}` });
        uit.karton.push(...[...s.lang, ...s.kort].map(hernoem).map((x) => ({ ...x, aantal: x.aantal * n })));
        schotPapier = s.papier.map(hernoem).map((x) => ({ ...x, aantal: x.aantal * n }));
      }
      // MR20: 2 lussen van band, in het midden van de korte wanden, aan de binnenkant; 25 vrij boven de rand
      if (b.lussen) {
        const wanden = eigen.filter((z) => z.code === (kortLangsZ ? codes.C : codes.B));
        wanden.forEach((w, i) => {
          const as = kortLangsZ ? 0 : 2;
          const langs = kortLangsZ ? 2 : 0;
          const binnenkant = i === 0 ? w.max[as] : w.min[as];
          const naarBinnen = i === 0 ? 1 : -1;
          const midden = (w.min[langs] + w.max[langs]) / 2;
          const min: Vec3 = [0, w.max[1] - LUS.lijm, 0];
          const max: Vec3 = [0, w.max[1] + LUS.vrij, 0];
          min[as] = Math.min(binnenkant, binnenkant + naarBinnen * 0.3);
          max[as] = Math.max(binnenkant, binnenkant + naarBinnen * 0.3);
          min[langs] = midden - LUS.breedte / 2;
          max[langs] = midden + LUS.breedte / 2;
          uit.blokken.push({ id: `lus.${w.id}`, code: "lus", groep: GROEP_LUS, materiaal: "papier", min, max, volgt: w.id });
        });
      }
    });
    if (b.lussen) uit.band.push({ code: "lus", lengte: LUS.lengte, breedte: LUS.breedte, aantal: 2 * n });
    // H15.2: de vlakken van de bak: buiten (kruis of strook, H2), binnen (kruis, H15.3); bij herhaling per exemplaar
    const eerste = soort.exemplaren[0]!.blokken;
    const wanden = { achter: eerste[1]!, voor: eerste[2]!, links: eerste[3]!, rechts: eerste[4]! };
    const basisBuiten = { ...bakBuiten(bak, { id: `${id}.buiten` }), ...(duimPlaat ? { openingen: duimOpeningen(bak, kort, b.duim!) } : {}) };
    // H27.23, DI3: de uitslag rekent met de eigen dikte van de bak
    const eigenT = eigenDikte !== undefined ? { t: eigenDikte } : {};
    const binnenVlak = bakBinnen(b.maten.Li, b.maten.Wi, b.maten.Hi, binnen(...alleIds), "bakBinnen", `${id}.binnen`, n > 1 ? { lades: b.exemplaren.map(() => ({ lengte: bak.A.lengte, diepte: bak.A.breedte, hoogte: b.maten.Hi })) } : undefined);
    uit.bekleding.push(
      { ...basisBuiten, blokken: buiten(...alleIds), extra: { ...(n > 1 ? { lades: b.exemplaren.map(() => ({ lengte: bak.karton.lengte, diepte: bak.karton.breedte, hoogte: bak.karton.hoogte })) } : { wanden }), ...eigenT } },
      eigenDikte !== undefined ? { ...binnenVlak, extra: { ...binnenVlak.extra, ...eigenT } } : binnenVlak,
    );
    if (schotIds.length && schotPapier.length) {
      const eersteSchot = schotPapier[0]!;
      uit.bekleding.push(
        vlak(`schotten.${id}`, "schotten", "schotpapier", { Lo: eersteSchot.lengte - 16, Wo: ts, Ho: hsBak }, schotIds.map((s) => ({ id: s, zijde: "buiten" as const, alleen: ["links", "rechts", "boven", "voor", "achter"] })), "schottenBekleden", {
          zichtbaar: "open",
          extra: { schotten: schotPapier },
        }),
      );
    }
    uit.plan.bakken.push(soort);
  });

}
