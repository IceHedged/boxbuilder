// H18.6 (vanaf 0.5, N8, plan 0.5, 8.7): veelhoekbak. Bak met een regelmatige n-hoek als bodem (n = 5–12) en n wanden
// om de bodem (hoekmethode strook, verstek of V-groef). Bovenkant: geen, opgezet deksel (VH6) of kraag + deksel (VH7).
import { afgeleidOf, dikten } from "./gemeen";
import { HOEKMETHODEN, OVERLAP, bouwVeelhoek, nHoek, veelhoekKraag, wandVan, type Hoekmethode } from "../bouwstenen/veelhoek";
import { plaat, polygoonPlaat, type Plaat } from "../bouwstenen/karton";
import { waarde, standaardInstellingen, type Ontwerp } from "../ontwerp";
import type { P2 } from "../polygoon";
import { prismaBlok, type Blok3D } from "../ruimte";
import { polyVlak, vlak, type Bekledingsvlak, type Blokzijde } from "../bekleding/vlakken";
import { rechthoekDeel } from "../bekleding/schuin";
import type { TemplateInfo, TemplateMelding, TemplateResultaat } from "./type";
import { gedeeld, groep, type Bouwplan } from "../bouwplan";

/** N8: bovenkant geen (0), opgezet deksel (1), kraag + deksel (2). */
export const BOVENKANT = ["geen", "opgezet", "kraag"] as const;

/**
 * 3D: n wanden om een n-hoek met binnenmaat Wb over de vlakken (apothema r = Wb/2), dikte t, van y0 tot y1.
 * Strook: rechte kanten (a breed); verstek en V-groef: elke kant 180°/n (trapezium a → ao).
 */
function ring(prefix: string, code: string, groep: string, n: number, Wb: number, t: number, y0: number, y1: number, methode: Hoekmethode): Blok3D[] {
  const r = Wb / 2;
  const tan = Math.tan(Math.PI / n);
  return Array.from({ length: n }, (_, i) => {
    const phi = -Math.PI / 2 + (2 * Math.PI * i) / n;
    const naar = (d: number, s: number): [number, number] => [d * Math.cos(phi) - s * Math.sin(phi), d * Math.sin(phi) + s * Math.cos(phi)];
    const si = r * tan;
    const so = methode === "strook" ? si : (r + t) * tan;
    // de n-hoek ligt in (x, z); de wand staat op y0 … y1
    return prismaBlok(`${prefix}${i + 1}`, code, groep, 1, [naar(r, -si), naar(r + t, -so), naar(r + t, so), naar(r, si)], y0, y1);
  });
}

const plat = (id: string, code: string, groep: string, punten: P2[], y0: number, y1: number) => prismaBlok(id, code, groep, 1, punten.map(([x, y]) => [x, y] as [number, number]), y0, y1);

function bereken(o: Ontwerp): TemplateResultaat {
  const { t, p } = dikten(o);
  const n = Math.round(waarde(o, "n"));
  const W = waarde(o, "W");
  const Hi = waarde(o, "Hi");
  const u = o.parameters.u?.waarde ?? 15;
  const bovenkant = BOVENKANT[o.parameters.bovenkant?.waarde ?? 0] ?? "geen";
  const methode = HOEKMETHODEN[o.parameters.hoek?.waarde ?? 0] ?? "strook";
  const meldingen: TemplateMelding[] = [];
  // N8: n = 5–12
  if (n < 5 || n > 12) meldingen.push({ code: "veelhoek-n", waarden: { min: 5, max: 12 } });
  const nn = Math.min(12, Math.max(3, n));
  const v = bouwVeelhoek({ n: nn, W, Hi, t, p, methode });
  const om = o.instellingen.o ?? standaardInstellingen.o;

  // VH1: bodem regelmatige n-hoek, W over de vlakken (polygoonplaat X1); VH2–VH4: wanden om de bodem
  const karton: Plaat[] = [polygoonPlaat("A", nHoek(nn, W), "overig"), plaat("B", v.wand.breedte, v.wand.hoogte, "overig", v.wand.aantal)];
  const blokken: Blok3D[] = [plat("A", "A", "bak", nHoek(nn, W), 0, t), ...ring("B", "B", "bak", nn, W, t, 0, Hi + t, methode)];
  const wandIds = Array.from({ length: nn }, (_, i) => `B${i + 1}`);
  const zijden = (ids: string[], zijde: "buiten" | "binnen", alleen: "rechts" | "links" | "onder" | "boven"): Blokzijde[] => ids.map((id) => ({ id, zijde, alleen: [alleen] }));
  const tan = Math.tan(Math.PI / nn);

  // VH8: strook rondom (n · ao + 15) met V-inkepingen boven en onder bij elke hoek; de bodem als losse polygoon (− 2 rondom)
  const bekleding: Bekledingsvlak[] = [
    vlak("bak.buiten", "buiten", "veelhoek-buiten", { Lo: W + 2 * t, Wo: W + 2 * t, Ho: Hi + t }, [...zijden(wandIds, "buiten", "rechts"), ...zijden(["A"], "buiten", "onder")], "bakBekleden", {
      randen: { boven: "omslag", onder: "omslag" },
      extra: { veelhoek: { n: nn, zijde: v.ao, hoogte: Hi + t, boven: om, onder: om, plaat: nHoek(nn, W + 2 * t), plaatOmslag: -2 } },
    }),
    polyVlak(
      "bak.binnen",
      "binnen",
      // (H25, plan 0.8.1 P3: de strook vouwt in elke binnenhoek: een vouwlijn op k · a; het laatste stuk is de overlap)
      [{ ...rechthoekDeel("strook", nn * v.a + OVERLAP, Hi, [0, 0, 0, 0]), knikken: Array.from({ length: nn }, (_, k) => (k + 1) * v.a), doel: [wandIds] }, { naam: "bodem", punten: nHoek(nn, W), omslag: Array.from({ length: nn }, () => -2), aantal: 1, doel: [["A"]] }],
      [...zijden(wandIds, "binnen", "links"), ...zijden(["A"], "binnen", "boven")],
      "bakBinnen",
      { zichtbaar: "open" },
    ),
  ];
  const afgeleid: Record<string, number> = { a: v.a, ao: v.ao, g: v.g, kant: v.kant, strook: v.strookLengte };
  const top = Hi + t;
  let buitenmaat = { lengte: W + 2 * t, breedte: W + 2 * t, hoogte: top };

  /** Deksel: plaat over de vlakken Wp (binnen), wanden om de plaat, hoogte hd; de plaat ligt op yPlaat. */
  const deksel = (Wp: number, hd: number, yPlaat: number, meetNa: boolean, binnenhoogte: number) => {
    const w = wandVan(nn, Wp, hd, t, methode);
    const F = polygoonPlaat("F", nHoek(nn, Wp), "om");
    karton.push(meetNa ? { ...F, meetNa: true } : F, plaat("G", w.breedte, w.hoogte, "overig", w.aantal, meetNa));
    const ids = Array.from({ length: nn }, (_, i) => `G${i + 1}`);
    blokken.push(plat("F", "F", "deksel", nHoek(nn, Wp), yPlaat, yPlaat + t), ...ring("G", "G", "deksel", nn, Wp, t, yPlaat + t - hd, yPlaat + t, methode));
    const zijde = (Wp + 2 * t) * tan;
    bekleding.push(
      // VH8: dekselplaat als polygoon met omslag o en inkeping op de bissectrice tot t van het hoekpunt (BK4)
      vlak("deksel.buiten", "buiten", "veelhoek-buiten", { Lo: Wp + 2 * t, Wo: Wp + 2 * t, Ho: hd }, [...zijden(ids, "buiten", "rechts"), ...zijden(["F"], "buiten", "boven")], "dekselBouwen", {
        randen: { boven: "omslag", onder: "omslag" },
        extra: { veelhoek: { n: nn, zijde, hoogte: hd, boven: 0, onder: om, plaat: nHoek(nn, Wp + 2 * t), plaatOmslag: om } },
      }),
      polyVlak(
        "deksel.binnen",
        "binnen",
        [{ naam: "plaat", punten: nHoek(nn, Wp), omslag: Array.from({ length: nn }, () => -2), aantal: 1, doel: [["F"]] }, { ...rechthoekDeel("strook", nn * Wp * tan + OVERLAP, binnenhoogte, [0, 0, 0, 0]), knikken: Array.from({ length: nn }, (_, k) => (k + 1) * Wp * tan), doel: [ids] }],
        [...zijden(ids, "binnen", "links"), ...zijden(["F"], "binnen", "onder")],
        "dekselBouwen",
        { zichtbaar: "open" },
      ),
    );
    buitenmaat = { lengte: Wp + 2 * t, breedte: Wp + 2 * t, hoogte: yPlaat + t };
  };

  if (bovenkant === "opgezet") {
    // VH6: hd = max(15, 0,35 × Ho), naar boven op 1 (Ho = beklede buitenhoogte Hi + t + p, zoals O1); vast te zetten
    const hd = afgeleidOf(o, "hd", Math.max(15, Math.ceil(0.35 * (Hi + t + p) - 1e-9)));
    afgeleid.hd = hd;
    const d = v.deksel(hd);
    afgeleid.Wd = d.Wd;
    deksel(d.Wd, hd, top, false, hd - t);
  } else if (bovenkant === "kraag") {
    // VH7, A6: de kraag staat op de binnenbodem (karton, db = t + 2p)
    const db = t + 2 * p;
    const k = veelhoekKraag({ n: nn, W, Hi, t, p, u, db });
    const hd = afgeleidOf(o, "hd", k.hd);
    Object.assign(afgeleid, { hd, Wk: k.Wk, ak: k.ak, kraag: k.hoogte, kraagBuiten: k.buiten, dekselplaat: k.dekselplaat });
    // H4: binnenbodem karton, W − 1 over de vlakken (Li − 1 × Wi − 1)
    karton.push(polygoonPlaat("BB", nHoek(nn, W - 1), "in"));
    blokken.push(plat("BB", "BB", "bak", nHoek(nn, W - 1), t, 2 * t));
    // VH7: kraag n stroken (zelfde hoekmethode), hoogte Hi + u − db, "meet na" (A10); de kraag past ín de bak
    const kw = wandVan(nn, k.Wk, k.hoogte, t, methode);
    karton.push(plaat("D", kw.breedte, kw.hoogte, "in", kw.aantal, true));
    const kraagIds = Array.from({ length: nn }, (_, i) => `D${i + 1}`);
    blokken.push(...ring("D", "D", "kraag", nn, k.Wk + 2 * p, t, t + db, t + db + k.hoogte, methode));
    // VK1–VK7 (plan 0.6.1, N33, variant B): de kraag in één stuk papier, buiten (het scharnier), over de bovenrand en
    // binnen tot de bodem; spleet g tussen de kraagdelen (strook), V-inkeping en strook g per hoek binnen
    const gk = methode === "strook" ? 2 * t * tan : 0;
    const wk = methode === "vgroef" ? kw.breedte / nn : kw.breedte;
    bekleding.push(
      vlak(
        "kraag",
        "binnen",
        "veelhoek-kraag",
        { Lo: nn * (wk + gk) + OVERLAP, Wo: t, Ho: k.hoogte },
        [...zijden(kraagIds, "buiten", "boven"), ...zijden(kraagIds, "binnen", "links")],
        "kraagPlaatsen",
        { zichtbaar: "open", randen: { boven: "omslag", onder: "verborgen" }, extra: { veelhoekKraag: { n: nn, w: wk, g: gk, kh: k.hoogte, t } } },
      ),
    );
    // H4: het deksel rust op de buitenwand: binnenhoogte u + 1
    deksel(k.dekselplaat, hd, top + u + 1, true, u + 1);
  }

  return {
    template: "veelhoek",
    karton,
    blokken,
    bekleding,
    buitenmaat,
    afgeleid,
    segmenten: {},
    meldingen,
  };
}

export const VEELHOEK: TemplateInfo = {
  id: "veelhoek",
  // 8.7: n = 8, W = 120 over de vlakken, Hi = 60; u = 15 (kraag)
  invoer: { n: 8, W: 120, Hi: 60, u: 15 },
  afgeleid: ["hd"],
  // N8: bovenkant en hoekmethode als keuze (standaard geen, strook)
  keuzes: { bovenkant: [...BOVENKANT], hoek: [...HOEKMETHODEN] },
  segmenten: {},
  presets: [],
  bereken,
  bouwplan,
};

/** OD4, AR2 (bouwplan 0.8.5, stap B): de onderdelen en samenvoegingen van deze template, in de volgorde van BV1. */
function bouwplan(r: TemplateResultaat): Bouwplan {
  const { heeft } = gedeeld(r);
  return {
    delen: [
      { id: "bak", soort: "bak" as const, bij: groep("bak") },
      { id: "kraag", soort: "kraag" as const, bij: groep("kraag") },
      { id: "deksel", soort: "deksel" as const, bij: groep("deksel") },
    ].filter((d) => r.blokken.some(d.bij)),
    samen: [
      ...(heeft("kraag") ? [{ id: "kraagInBak", delen: ["bak", "kraag"], verbinding: "lijm" as const }] : []),
      ...(heeft("deksel") ? [{ id: "dekselPassen", delen: ["bak", ...(heeft("kraag") ? ["kraag"] : []), "deksel"], verbinding: "schuif" as const }] : []),
    ],
  };
}
