import { maakCricut, STANDAARD_KEUZES } from "@bb/kern/cricut";
import { cricutLegkaarten } from "@bb/teken/cricutlegkaart";
import { tekenAftekening, velTekens } from "@bb/teken/aftekentekening";
import { maakAftekening } from "@bb/kern/aftekenen";
import { grijsbordVellen, STANDAARD_FORMATEN } from "@bb/kern/kartonindeling";
import { breedteVan, breekRegels } from "@bb/teken/kobolijst";
import { maakPdf } from "@bb/pdf/pdf";
import { vertaal, vul, getal } from "@src/i18n";
import { zipSync, strToU8 } from "fflate";
import regulier from "@src/gedeeld/lettertype/Libron-Regular.ttf";
import vet from "@src/gedeeld/lettertype/Libron-Bold.ttf";
import reserveRegulier from "@src/gedeeld/lettertype/DejaVuSans.ttf";
import reserveVet from "@src/gedeeld/lettertype/DejaVuSans-Bold.ttf";

const letters = async () => ({ regulier, vet, reserveRegulier, reserveVet }) as any;
const tk = (taal: any) => (k: string, w?: any) => vul(vertaal(taal, k as any), w ?? {});

/* de Cricut: precies de kern van Boxbuilder; alleen de bron van de delen is anders */
function cricut(groepen: any[], taal: any, keuzes: any) {
  const naam = (g: any) => (g.soort === "grijsbord" ? vul(vertaal(taal, "cricut.grijsbord" as any), { dikte: getal(taal, g.dikte) }) : g.naam);
  return maakCricut({ groepen } as any, null as any, { ...STANDAARD_KEUZES, ...keuzes }, naam);
}
const matNaam = (m: any, taal: any) => tk(taal)("cricut.matNaam", { n: String(m.nummer), mat: tk(taal)(m.indeling.mat === "klein" ? "cricut.klein" : "cricut.groot") });

/* H6: een vel of een los deel met linialen, maten en legenda, getekend door Boxbuilder */
function aftekening(a: any, titel: string, taal: any, kleur: string, o: any) {
  const t = tk(taal), g = (n: number) => getal(taal, n);
  return tekenAftekening(a, {
    titel, vanafLinks: t("afteken.vanafLinks"), vanafBoven: t("afteken.vanafBoven"), controleblok: t("afteken.controleblok"), details: t("afteken.details"), recht: t("afteken.recht"), schuin: t("afteken.schuin"),
    inzetPunt: (x: string, y: string) => t("afteken.inzetPunt", { x, y }), gedeeldeSnee: (as: string, waarde: string, delen: string) => t("afteken.gedeeldeSnee", { as, waarde, delen }), gedeeldeSchuin: (x1: string, y1: string, x2: string, y2: string, delen: string) => t("afteken.gedeeldeSchuin", { x1, y1, x2, y2, delen }), snijSchuinNa: (a: string, b: string) => t("handleiding.snijSchuinNa", { a, b }),
    inzetAantal: (n: number, gesp: boolean) => t(gesp ? "afteken.inzetGespiegeld" : "afteken.inzetAantal", { n: String(n) }),
    legenda: o.karton ? [[t("afteken.snij"), "snij"], [o.materiaal, "papier"]] : [[t("afteken.snij"), "snij"], [t("afteken.vouw"), "vouw"], [o.materiaal, "papier"]],
    getal: g, deelnaam: (l: string) => o.namen?.[l] ?? l, ...(o.karton ? { kompact: true } : {}),
    ht6: { voet: o.voet, schaal: (n: string, groot: boolean) => t(groot ? "afteken.schaalGroot" : "stapblad.schaal", { n }) }, looprichting: true, looprichtingNaam: o.richting || t("afteken.looprichting"), vrijVel: true, tekens: velTekens(t as any),
  } as any, kleur);
}
function deelAftekening(d: any, titel: string, taal: any, kleur: string, o: any) {
  const uitslag = { naam: "plaat", laag: "kaft", methode: "stuk", breedte: d.b, hoogte: d.h, contour: d.contour, vouwlijnen: d.vouw, hulpvouwen: [], naDrogenSnijden: [], flappen: [], looprichting: d.lr };
  const deel = { id: d.code, laag: "kaft", naam: d.code, label: d.code, b: d.b, h: d.h, looprichting: d.lr, uitslag };
  return aftekening(maakAftekening({ breedte: Math.ceil(d.b - 1e-6), hoogte: Math.ceil(d.h - 1e-6) } as any, [{ deel, x: 0, y: 0, b: d.b, h: d.h, gedraaid: false } as any]), titel, taal, kleur, o);
}
/* GB1–GB13: de borden op A5 en A4; langs = looprichting langs de rug */
function grijsbord(borden: any[], formaat: string, langs: boolean) {
  const platen = borden.map((b) => ({ code: b.code, aantal: 1, lengte: b.b, breedte: b.h, exact: { lengte: b.b, breedte: b.h }, afronding: "geen", meetNa: false })) as any;
  const f = formaat === "A4" ? [STANDAARD_FORMATEN[1]] : STANDAARD_FORMATEN, lr = Object.fromEntries(borden.map((b) => [`karton:${b.code}`, "y"])) as any;
  let u = grijsbordVellen(platen, f as any, langs ? { looprichting: lr } : {}), vrij = false;
  if (langs && u.meldingen.length) { const v = grijsbordVellen(platen, f as any, {}); if (v.meldingen.length < u.meldingen.length) { u = v; vrij = true; } }
  return { ...u, vrij };
}

/* de snijvolgorde voor een stapelsnijder: alleen sneden over de volle breedte van het stuk; de aanslag is de afstand tot de rand tegen de aanslag */
type D = { label: string; x: number; y: number; b: number; h: number };
type R = { x0: number; y0: number; x1: number; y1: number };
const E = 1e-3;
function snijplan(vel: { breedte: number; hoogte: number }, delen: D[]): { stappen: any[]; lukt: boolean } {
  const geheugen = new Map<string, any>();
  const zoek = (r: R, ds: D[]): { n: number; as?: "x" | "y"; c?: number } => {
    if (!ds.length) return { n: 0 };
    if (ds.length === 1 && Math.abs(ds[0]!.x - r.x0) < E && Math.abs(ds[0]!.y - r.y0) < E && Math.abs(ds[0]!.x + ds[0]!.b - r.x1) < E && Math.abs(ds[0]!.y + ds[0]!.h - r.y1) < E) return { n: 0 };
    const s = JSON.stringify([r, ds.map((d) => d.label)]); if (geheugen.has(s)) return geheugen.get(s);
    let best: any = { n: Infinity, w: -1 };
    for (const as of ["x", "y"] as const) {
      const lo = as === "x" ? r.x0 : r.y0, hi = as === "x" ? r.x1 : r.y1, L = (d: D) => d[as], M = (d: D) => d[as] + (as === "x" ? d.b : d.h);
      for (const c of new Set(ds.flatMap((d) => [L(d), M(d)]))) {
        if (c <= lo + E || c >= hi - E || ds.some((d) => L(d) < c - E && M(d) > c + E)) continue;
        const [A, B] = helft(r, as, c), a = ds.filter((d) => M(d) <= c + E), b = ds.filter((d) => L(d) >= c - E), n = 1 + zoek(A, a).n + zoek(B, b).n;
        // gelijk aantal: eerst de snede die het meeste van het vel wegneemt zonder deel erin, dan de kortste snede
        const w = (b.length ? 0 : 1e6) - (as === "x" ? r.y1 - r.y0 : r.x1 - r.x0);
        if (n < best.n || (n === best.n && w > best.w)) best = { n, as, c, w };
      }
    }
    geheugen.set(s, best); return best;
  };
  const helft = (r: R, as: "x" | "y", c: number): [R, R] => (as === "x" ? [{ ...r, x1: c }, { ...r, x0: c }] : [{ ...r, y1: c }, { ...r, y0: c }]);
  const stappen: any[] = []; let rest = 0, lukt = true;
  const naam = (r: R, ds: D[]) => { const heel = zoek(r, ds).n === 0; if (ds.length && heel) return { deel: ds[0]!.label }; return ds.length ? { stuk: ++rest, met: ds.map((d) => d.label) } : { rest: true }; };
  const doe = (r: R, ds: D[], van: any) => {
    const k = zoek(r, ds); if (!k.n) return; if (!isFinite(k.n)) { lukt = false; return; }
    const [A, B] = helft(r, k.as!, k.c!), a = ds.filter((d) => (k.as === "x" ? d.x + d.b : d.y + d.h) <= k.c! + E), b = ds.filter((d) => !a.includes(d)), na = naam(A, a), nb = naam(B, b), m = (q: R) => ({ b: q.x1 - q.x0, h: q.y1 - q.y0 });
    stappen.push({ van, as: k.as, c: k.c, r, aanslag: k.c! - (k.as === "x" ? r.x0 : r.y0), voor: { ...na, ...m(A) }, achter: { ...nb, ...m(B) } });
    doe(A, a, na); doe(B, b, nb);
  };
  doe({ x0: 0, y0: 0, x1: vel.breedte, y1: vel.hoogte }, delen, null); return { stappen, lukt };
}
const delenVan = (a: any): D[] => a.delen.map((d: any) => ({ label: d.label, x: d.x, y: d.y, b: d.breedte, h: d.hoogte }));

export { cricut, matNaam, aftekening, deelAftekening, grijsbord, snijplan, delenVan, breedteVan, breekRegels, getal, zipSync, strToU8 };
export const legkaarten = (u: any, naam: string, taal: any, richting?: string) => { const oud = tk(taal)("cricut.looprichting"); return cricutLegkaarten(u, naam, taal).map((p) => (richting ? { ...p, svg: p.svg.split(">" + oud + "<").join(">" + richting + "<") } : p)); };
export const pdf = (p: any[], titel: string) => maakPdf(p, titel, letters);
/** @font-face voor een voorbeeld als afbeelding */
export const letterCss = () => `@font-face{font-family:Libron;src:url(data:font/ttf;base64,${regulier})}@font-face{font-family:Libron;font-weight:bold;src:url(data:font/ttf;base64,${vet})}`;
