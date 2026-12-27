// H25.8, LY7 (plan 0.8, N46): de legenda-pagina na het voorblad: de drie kanalen (kleur = materiaal, contour =
// actie, arcering = lijm), de pijlen, alle symbolen (3.3), een voorbeeld van een geest, een loep, een richtlijn, een
// maat en de oriëntatiekubus. De voorbeelden zijn echte beelden (beeld.ts), op de schaal van een echt beeld.
import { legendaInhoud, nieuwBeeld, stippelPapier, SYMBOLEN_096, vouwkartonMateriaal, type Beeld, type BeeldDeel, type Beeldmodel, type PijlSoort, type Staal } from "../kern/instructie/handeling";
import { RASTER } from "../kern/instructie/camera";
import { HERZIEN } from "../kern/herzien";
import { KLEUR } from "../kern/instructie/kleur";
import { deel as magneetDeel } from "../kern/instructie/magneet";
import type { Blok3D, Vec3 } from "../kern/ruimte";
import { beeldSvg } from "./beeld";
import { breek, pagina, PAGINA, tekst, type HandleidingTeksten } from "./handleiding";
import { BLAD, kernTekst, tekenInstelling } from "./stapblad";
import { DROGEN_TEKST, punt, symboolSvg, zigzag } from "./symbolen";
import type { LegendaTeken } from "../kern/instructie/legendatekens";
import { breedtePt } from "../../gedeeld/lettertype/maten";

const doos = (id: string, min: Vec3, max: Vec3, code = ""): Blok3D => ({ id, code, groep: "bak", materiaal: "karton", min, max });
const deel = (b: Blok3D, rol: BeeldDeel["rol"] = "rest", extra: Partial<BeeldDeel> = {}): BeeldDeel => ({ blok: b, rol, ...(b.code ? { code: b.code } : {}), ...extra });

/** Een voorbeeldbeeld (passend in zijn kader). */
function voorbeeld(x: Partial<Beeld>): Beeld {
  return nieuwBeeld(0, 0, { soort: "plaatsen", camera: "boven-voor-rechts", groep: "legenda", zin: { sleutel: "" }, ...x });
}

/** O-096-96 k (0.9.7, V736): de onderkant van de tekst op het blad: die van de beelden van een stap (BLAD.rasterY + RASTER.hoogte). */
export const LEGENDA_ONDER = BLAD.rasterY + RASTER.hoogte;

/** V904: een regel afbreken met de echte breedte van de letter (Libron): de legenda is vol, elke regel telt. */
function breekEcht(inhoud: string, breedte: number, grootte: number): string[] {
  const uit: string[] = [];
  for (const w of inhoud.split(/\s+/)) {
    const met = uit.length ? `${uit.at(-1)} ${w}` : w;
    if (uit.length && breedtePt(met, "Libron", grootte) <= breedte) uit[uit.length - 1] = met;
    else uit.push(w);
  }
  return uit;
}

/** V904: de tekens met een eigen regel, onder aan de linkerkant (de regel van de streepjes staat bij haar voorbeeld). */
const BLOK: readonly LegendaTeken[] = ["zigzag", "geenNummer", "schaal", "kraft", "dun", "woord", "inkeping", "kantel", "lijmrand"];
const REGEL = 3.9;
/** V911: de kleinste hoogte van de derde rij voorbeelden (mm); de loep past er met een straal van 9 in. */
const RIJ3_MIN = 24;
const TEKEN_B = 15;
/** De bodem van een ingesneden inkeping, zoals in de beelden (`magneet.ts`). */
const INKEPING = "#9a917f";

/** V904: een teken van de legenda, `TEKEN_B` breed, met `y` als midden. De kleuren en lijnen zijn die van de beelden. */
function legendaTeken(s: LegendaTeken, x: number, y: number, model: Beeldmodel, tk: HandleidingTeksten, sier: string): string {
  const actie = model.actiekleur;
  const lijn = (d: string, extra: string) => `<path d="${d}" fill="none" ${extra}/>`;
  const vlak = (a: number, b: number, w: number, h: number, vul: string, extra = 'stroke="#333" stroke-width="0.15"') => `<rect x="${a}" y="${b}" width="${w}" height="${h}" fill="${vul}" ${extra}/>`;
  if (s === "zigzag") {
    const z = zigzag([x + 9, y - 2.2], [x + 9, y + 2.2], 2, 1).map(([a, b]) => `${a.toFixed(2)} ${b.toFixed(2)}`);
    return `<path d="M${x} ${y - 2.2} L${z.join(" L")} L${x} ${y + 2.2} Z" fill="${sier}"/>` + lijn(`M${z.join(" L")}`, 'stroke="#333" stroke-width="0.25"');
  }
  if (s === "geenNummer") return lijn(`M${x} ${y} H${x + 8}`, `stroke="${actie}" stroke-width="0.6"`) + punt([x + 10.5, y], [1, 0], 2.8, actie);
  if (s === "schaal") {
    const t = tk.t("stapblad.schaal", { n: "5" });
    return tekst(x, y + 0.8, t, 2.8, 'font-weight="bold"');
  }
  if (s === "kraft") return vlak(x, y - 2, 10, 4, model.stappen.flatMap((q) => q.beelden).flatMap((b) => b.papier).find((p) => p.materiaal.rol === "kraft")?.materiaal.kleur ?? "#b98a55");
  if (s === "dun") return lijn(`M${x} ${y} H${x + 10}`, `stroke="${actie}" stroke-width="0.6"`);
  if (s === "woord") return vlak(x, y - 2.2, 10, 4.4, sier) + tekst(x + 5, y + 0.9, tk.t("rolkort.op", { code: "B" }), 2.8, 'text-anchor="middle" fill="#555"');
  if (s === "inkeping") return vlak(x, y - 2.2, 10, 4.4, KLEUR.karton) + vlak(x + 3, y - 1.2, 4, 2.4, INKEPING);
  if (s === "kantel") {
    const kast = (a: number, b: number, h: number) => `M${a} ${y + 2.4} h${b} v${-h} h${-b} Z M${a} ${y + 2.4 - h} l1.2 -0.8 h${b} l-1.2 0.8 M${a + b} ${y + 2.4} l1.2 -0.8 v${-h}`;
    return `<path d="${kast(x, 4, 2.2)}" fill="${KLEUR.karton}" stroke="#333" stroke-width="0.15"/>` + lijn(kast(x + 5.4, 2.2, 4), `stroke="${KLEUR.kantel}" stroke-width="0.25" stroke-dasharray="0.8 0.5"`) + lijn(`M${x + 4} ${y + 2.4} l1.2 -0.8`, `stroke="${actie}" stroke-width="1"`);
  }
  return `<rect x="${x}" y="${y - 0.7}" width="10" height="1.4" fill="none" stroke="${model.lijmkleur}" stroke-width="0.45" stroke-dasharray="1.2 0.7"/>`;
}

export function legendaPagina(model: Beeldmodel, tk: HandleidingTeksten, papier: { kleur: string; linnen?: boolean }[], voet: string): string {
  const uit: string[] = [];
  uit.push(tekst(BLAD.marge, 14, tk.t("legenda.kop"), 6, 'font-weight="bold"'));
  uit.push(`<path d="M${BLAD.marge} ${BLAD.kop} L${PAGINA.b - BLAD.marge} ${BLAD.kop}" stroke="#222" stroke-width="0.3"/>`);
  const kader = (x: number, y: number, b: number, h: number) => ({ x, y, b, h });
  // H25.13 (0.9.0): de beeldtaal van de kaarten met `herzien` (HT5, HT7); de andere kaarten houden hun legenda (G22)
  const nieuweTaal = HERZIEN.includes(model.template);
  // O-096-96 k (0.9.7, stap C1; V736): een voorbeeld heeft geen kader; het oog van een geest zou dan los boven het beeld zweven
  const teken = (b: Beeld, k: ReturnType<typeof kader>, extra: { loepStraal?: number; zonderKubus?: boolean } = {}) => beeldSvg(b, { ...tekenInstelling(model, tk, k), letter: false, ...(nieuweTaal ? { zonderSymbolen: true, ...extra } : {}) });
  // O-096-96 k (V736): alle tekst blijft boven de voetzone (LEGENDA_ONDER), zoals de beelden van een stap: de rijen staan
  // iets hoger en dichter op elkaar
  const Y = nieuweTaal ? { kop: 28, rij1: 31, rij2: 84.5, h2: 46, rij3: 145.5 } : { kop: 30, rij1: 33, rij2: 85, h2: 50, rij3: 150 };
  const breekNauw = nieuweTaal ? breekEcht : breek;
  const onder = (k: ReturnType<typeof kader>, t: string, af = breek) => af(t, k.b, 3).slice(0, 3).map((r, i) => tekst(k.x, k.y + k.h + 4 + i * 3.9, r, 3));
  const sier = papier.find((p) => !p.linnen)?.kleur ?? "#7fb3d5";
  const linnen = papier.find((p) => p.linnen)?.kleur ?? "#9c8f7a";
  // 1. kanalen: karton, papier, linnen (kleur = materiaal)
  uit.push(tekst(BLAD.marge, Y.kop, tk.t("legenda.kanalen"), 3.6, 'font-weight="bold"'));
  const plaat = doos("P", [0, 0, 0], [60, 2, 40], "A");
  const mat = (kleur: string, soort: "papier" | "linnen") => ({ soort, rol: soort, kleur, vlak: "v", stap: 1 });
  // HS21 (bouwplan 0.8.8): de legenda en de controle (BC35) lezen dezelfde lijst (`legendaInhoud`). H29 (bouwplan 0.8.7,
  // blinde lezer D-4): "Vouwkarton" als de handleiding een inzet heeft; HS21 (blinde lezer J-8): "Folie" als de
  // handleiding folie gebruikt. Met drie stalen staan zij op hun plaats van 0.8.5 (G1).
  const inhoud = legendaInhoud(model);
  // HT4 (0.9.0): het materiaal van het vouwkarton in de beelden (één bron met BC35)
  const vouwkarton = vouwkartonMateriaal(model);
  const n = inhoud.stalen.length;
  // V288 (0.9.0): met "stippen" en "magneetfolie" kunnen het zes of zeven stalen zijn (alleen met `herzien`)
  const [kb, ks] = n <= 3 ? [56, 60] : n === 4 ? [42, 45] : n === 5 ? [33, 36] : n === 6 ? [28, 29.5] : n === 7 ? [24, 25.5] : [21, 22.3];
  // (H27.27, W17, 0.9.4: met de acrylspiegel kunnen het acht stalen zijn)
  // V288: op een kaart met `herzien` en vijf of meer stalen is het kader 36 hoog en de tekst ten hoogste vier regels
  // (een smal kader breekt "Vouwkarton (de inzet): met streepjes; niet bekleed" in vier regels)
  const [kh0, regels] = nieuweTaal && n >= 5 ? [36, 4] : [40, 3];
  let kh = kh0;
  const alle = (m: { soort: "papier" | "linnen"; rol: string; kleur: string; vlak: string; stap: number }) => [0, 1, 2, 3, 4, 5].map((index) => ({ index, materiaal: m }));
  const staal = (x: Staal): { beeld: Partial<Beeld>; tekst: string } => {
    // V288 (BT3): papier met bijna de kleur van karton heeft stippen, zoals in de beelden
    if (x === "stippen") return { beeld: { delen: [deel(plaat, "rest", { bekleed: alle(mat(stippelPapier(model) ?? "#e8dcc8", "papier")) })] }, tekst: tk.t("legenda.stippen") };
    // V288 (MF3): de strook magneetfolie op een plaat, met het merk, in de kleuren van de beelden (`magneet.ts`)
    if (x === "magneetfolie") {
      const strook: Blok3D = { id: "strook.legenda", code: "magneetfolie", groep: "magneet", materiaal: "papier", min: [4, 2, 14], max: [56, 2.6, 26] };
      const merk: Blok3D = { id: "merk.legenda", code: "merk", groep: "magneet", materiaal: "papier", min: [12, 2.6, 18], max: [20, 2.8, 22] };
      return { beeld: { delen: [deel(doos("P", [0, 0, 0], [60, 2, 40])), magneetDeel(strook, "rest", 1), magneetDeel(merk, "rest", 1)] }, tekst: tk.t("legenda.magneetfolie") };
    }
    if (x === "papier") return { beeld: { delen: [deel(plaat, "rest", { bekleed: alle(mat(sier, "papier")) })] }, tekst: tk.t("legenda.papier") };
    if (x === "linnen") return { beeld: { delen: [deel(plaat, "rest", { bekleed: alle(mat(linnen, "linnen")) })] }, tekst: tk.t("legenda.linnen") };
    if (x === "vouwkarton") return { beeld: { delen: [deel(plaat, "rest", { bekleed: alle({ ...mat(vouwkarton ? vouwkarton.kleur : KLEUR.karton, "papier"), rol: "vouwkarton" }) })] }, tekst: tk.t("legenda.vouwkartonStreepjes") };
    if (x === "folie") {
      // een plaat met een venster en de folie erover, zoals in de beelden (groep "folie")
      const rand = [doos("F1", [0, 0, 0], [60, 2, 10], "A"), doos("F2", [0, 0, 30], [60, 2, 40]), doos("F3", [0, 0, 10], [12, 2, 30]), doos("F4", [48, 0, 10], [60, 2, 30])];
      const folie: Blok3D = { id: "folie.legenda", code: "", groep: "folie", materiaal: "papier", min: [8, 2, 6], max: [52, 2.3, 34] };
      return { beeld: { delen: [...rand.map((b) => deel(b)), deel(folie)] }, tekst: tk.t("legenda.folie") };
    }
    // H27.27, W17 (0.9.4): een plaat met de acrylspiegel erop (groep "acrylspiegel": de kleur en de glansstrepen)
    if (x === "acrylspiegel") {
      const spiegel: Blok3D = { id: "acrylspiegel.legenda", code: "", groep: "acrylspiegel", materiaal: "papier", min: [8, 2, 6], max: [52, 3, 34] };
      return { beeld: { delen: [deel(doos("P", [0, 0, 0], [60, 2, 40])), deel(spiegel)] }, tekst: tk.t("legenda.acrylspiegel") };
    }
    return { beeld: { delen: [deel(plaat)] }, tekst: tk.t("legenda.karton") };
  };
  // de richtlijnen, de maat met de loep en de kubus (de derde rij)
  const streepjes = inhoud.tekens.includes("streepjes");
  const tekstRichtlijn = tk.t(streepjes ? (inhoud.vouw ? "legenda.streepjesVouw" : "legenda.streepjes") : inhoud.vouw ? "legenda.richtlijnVouw" : "legenda.richtlijn");
  const tekstLoep = `${tk.t("legenda.maat")} · ${tk.t("legenda.loep")}${inhoud.inzet ? `. ${tk.t("legenda.inzet")}` : ""}`;
  // VT1 d (0.9.0): met het vouwsymbool noemt de regel van de richtlijn de twee streep-punt-lijnen (vijf regels tekst):
  // de drie kaders van deze rij zijn dan 29 mm hoog (was 35)
  let h3 = inhoud.vouw ? 29 : 35;
  // V904 (vraag 9 en 10; W17): de regels van de tekens die in deze handleiding staan, in twee kolommen onder de drie rijen. De
  // voorbeelden worden daarvoor zoveel lager als nodig is; zonder deze tekens staat alles op de plaats van V736
  const rij3 = nieuweTaal ? [{ x: 0, b: 68 }, { x: 72, b: 48 }, { x: 124, b: 52 }] : [{ x: 0, b: 56 }, { x: 60, b: 56 }, { x: 120, b: 56 }];
  if (nieuweTaal) {
    const blok = BLOK.filter((x) => inhoud.tekens.includes(x)).map((x) => ({ x, regels: breekEcht(tk.t(`legenda.teken.${x}`), 86 - TEKEN_B - 2, 3) }));
    const hoog = (r: (typeof blok)[number]) => Math.max(5.2, r.regels.length * REGEL) + 1.2;
    const som = (r: typeof blok) => r.reduce((a, q) => a + hoog(q), 0);
    // de verdeling over de twee kolommen (in volgorde) met de laagste kolommen
    const knip = Array.from({ length: blok.length + 1 }, (_, i) => i).sort((p, q) => Math.max(som(blok.slice(0, p)), som(blok.slice(p))) - Math.max(som(blok.slice(0, q)), som(blok.slice(q))))[0]!;
    const blokH = Math.max(som(blok.slice(0, knip)), som(blok.slice(knip)));
    const tekstH = (l: number) => 4 + (l - 1) * REGEL + 1;
    const tel = (t: string, b: number, max: number, af = breekEcht) => Math.min(max, af(t, b, 3).length);
    const t1 = tekstH(Math.max(...inhoud.stalen.map((x) => tel(staal(x).tekst, kb, regels, breek))));
    const t2 = tekstH(Math.max(...(["legenda.actie", "legenda.lijm", "legenda.geest"] as const).map((s) => tel(tk.t(s), 56, 3, breek))));
    const t3 = tekstH(Math.max(tel(tekstRichtlijn, rij3[0]!.b, 7), tel(tekstLoep, rij3[1]!.b, 6), tel(tk.t("legenda.kubus"), rij3[2]!.b, 3)));
    const vrij = LEGENDA_ONDER - Y.rij1 - t1 - t2 - t3 - blokH - 3 * 2.2;
    const f = Math.min(1, vrij / (kh + Y.h2 + h3));
    const lucht = 2.2 + Math.max(0, vrij - (kh + Y.h2 + h3)) / 3;
    // V911 (H25.8): de derde rij wordt niet lager dan RIJ3_MIN: anders is de maat in de loep niet te lezen. De eerste twee rijen
    // (één of twee platen, ook kleiner goed te zien) geven die ruimte
    const h3n = Math.min(h3, Math.max(h3 * f, RIJ3_MIN));
    const f12 = Math.min(1, (vrij - h3n) / (kh + Y.h2));
    [kh, Y.h2, h3] = [kh * f12, Y.h2 * f12, h3n];
    Y.rij2 = Y.rij1 + kh + t1 + lucht;
    Y.rij3 = Y.rij2 + Y.h2 + t2 + lucht;
    for (const [i, kolom] of [blok.slice(0, knip), blok.slice(knip)].entries()) {
      let y = Y.rij3 + h3 + t3 + lucht;
      const x = BLAD.marge + i * 90;
      for (const r of kolom) {
        uit.push(`<g data-legenda-teken="${r.x}">${legendaTeken(r.x, x, y + 2, model, tk, sier)}${r.regels.map((q, j) => tekst(x + TEKEN_B + 2, y + 3 + j * REGEL, q, 3)).join("")}</g>`);
        y += hoog(r);
      }
    }
  }
  inhoud.stalen.forEach((x, i) => {
    const k = kader(BLAD.marge + i * ks, Y.rij1, kb, kh);
    const v = staal(x);
    uit.push(teken(voorbeeld(v.beeld), k), ...breek(v.tekst, k.b, 3).slice(0, regels).map((r, j) => tekst(k.x, k.y + k.h + 4 + j * 3.9, r, 3, x === "stippen" || x === "magneetfolie" ? `data-legenda-staal="${x}"` : "")));
  });
  // contour = actie, arcering = lijm, geest = doorzichtig
  const wand = doos("W", [0, 2, 0], [60, 32, 2], "B");
  const bodem = doos("A", [0, 0, 0], [60, 2, 40], "A");
  const k4 = kader(BLAD.marge, Y.rij2, 56, Y.h2);
  uit.push(teken(voorbeeld({ delen: [deel(bodem), deel(wand, "actie")] }), k4), ...onder(k4, tk.t("legenda.actie")));
  const k5 = kader(BLAD.marge + 60, Y.rij2, 56, Y.h2);
  uit.push(teken(voorbeeld({ delen: [deel(bodem, "gastheer")], lijm: [{ blok: "A", index: 2, punten: [[0, 2, 0], [60, 2, 0], [60, 2, 6], [0, 2, 6]] }] }), k5), ...onder(k5, tk.t("legenda.lijm")));
  const k6 = kader(BLAD.marge + 120, Y.rij2, 56, Y.h2);
  const voor = doos("V", [0, 2, 38], [60, 32, 40], "B");
  uit.push(teken(voorbeeld({ delen: [deel(bodem), deel(wand), deel(voor, "rest", { geest: true })], doel: [{ blok: "A", index: 2 }] }), k6), ...onder(k6, tk.t("legenda.geest")));
  // richtlijnen, maat, loep, kubus
  const k7 = kader(BLAD.marge + rij3[0]!.x, Y.rij3, rij3[0]!.b, h3);
  const zweef = doos("W", [0, 20, 0], [60, 50, 2], "B");
  // V904 (vraag 9 f): met "Streepjes in kleur" toont het voorbeeld een snijlijn in streepjes op een plaat, met de middenlijn
  uit.push(
    teken(
      voorbeeld(streepjes ? {
        delen: [deel(plaat)],
        richtlijnen: [{ van: [0, 2, 26], naar: [60, 2, 26] }],
        middenlijnen: [{ van: [30, 2, 2], naar: [30, 2, 38] }],
      } : {
        delen: [deel(bodem), deel(zweef, "actie")],
        richtlijnen: [
          { van: [0, 20, 0], naar: [0, 2, 0] },
          { van: [60, 20, 0], naar: [60, 2, 0] },
          { van: [60, 20, 2], naar: [60, 2, 2] },
        ],
        pijlen: [{ soort: "recht", van: [30, 50, 1], naar: [30, 33, 1] }],
        // LG-7 (blinde lezer G; HS23, bouwplan 0.8.8): de middenlijn (streep-punt) staat bij de richtlijnen en de snijlijn
        middenlijnen: [{ van: [30, 2, 8], naar: [30, 2, 40] }],
      }),
      k7,
    ),
    ...(inhoud.vouw || streepjes ? breekNauw(tekstRichtlijn, k7.b, 3).slice(0, nieuweTaal ? 7 : 5).map((r, i) => tekst(k7.x, k7.y + k7.h + 4 + i * 3.9, r, 3)) : onder(k7, tekstRichtlijn, breekNauw)),
  );
  const k8 = kader(BLAD.marge + rij3[1]!.x, Y.rij3, rij3[1]!.b, h3);
  // SH3: een klein voorbeeld, zodat de loep ernaast past (V911: met een loep van 9 mm nog iets kleiner)
  const a = doos("K1", nieuweTaal ? [5, 0, 5] : [0, 0, 0], [20, 2, 20], "K1");
  const b = doos("K2", [23, 0, nieuweTaal ? 5 : 0], [nieuweTaal ? 36 : 40, 2, 20], "K2");
  uit.push(teken(voorbeeld({ delen: [deel(a), deel(b)], maten: [{ van: [20, 2, 20], naar: [23, 2, 20], waarde: 3, naam: "j", hoofd: true }], schaal: 0.4, loep: { midden: [21.5, 2, 20], straal: 13 / (4 * 0.4), vergroting: 4 } }), k8, { loepStraal: Math.min(9, (h3 - 5) / 2), zonderKubus: true }),
    // HT8, V287 (stap I): gebruikt de handleiding de inzet "van boven", dan staat haar uitleg bij de loep (ten hoogste vijf regels)
    ...(inhoud.inzet ? breekNauw(`${tk.t("legenda.maat")} · ${tk.t("legenda.loep")}. ${tk.t("legenda.inzet")}`, k8.b, 3).slice(0, 6).map((r, i) => tekst(k8.x, k8.y + k8.h + 4 + i * 3.9, r, 3, i >= 2 ? 'data-legenda-inzet="1"' : "")) : onder(k8, `${tk.t("legenda.maat")} · ${tk.t("legenda.loep")}`, breekNauw)),
  );
  const kubusB = nieuweTaal ? 25 : 27;
  const k9 = kader(BLAD.marge + rij3[2]!.x, Y.rij3, kubusB, h3);
  const k9b = kader(BLAD.marge + rij3[2]!.x + kubusB + 2, Y.rij3, kubusB, h3);
  uit.push(teken(voorbeeld({ delen: [deel(wand)] }), k9), teken(voorbeeld({ delen: [deel(wand)], omgedraaid: true }), k9b), ...onder({ ...k9, b: rij3[2]!.b }, tk.t("legenda.kubus"), breekNauw));
  // pijlen en symbolen (rechts). Bouwplan 0.8.6, MH9: de dubbele pijl en de nieuwe symbolen alleen als de handleiding ze
  // gebruikt; zonder die staat alles op de plaats van 0.8.5 (G1).
  // VT1 d (0.9.0): de regel "Vouw" (het vouwsymbool) vóór de boogpijl; de boogpijl heet dan "Klappen" (V242)
  const pijlSoorten: (PijlSoort | "vouw")[] = inhoud.pijlen.flatMap((p) => (p === "boog" && inhoud.vouw ? (["vouw", p] as const) : [p]));
  const symbolen = inhoud.symbolen;
  // HS28 (bouwplan 0.8.8, K8): het nummer bij een pijl (volgorde) als laatste regel, alleen als de handleiding het gebruikt
  // V282 (bouwplan 0.9, stap G, blinde lezer G-6): sinds VT1 staat het nummer aan de boog van een vouwsymbool (V263): ook dan
  const nummers = model.stappen.some((st) => st.beelden.some((b) => b.pijlen.some((p) => p.nummer !== undefined) || !!b.vouwen?.some((v) => v.nummer !== undefined)));
  const rijen = symbolen.length + (nummers ? 1 : 0);
  const nieuw = pijlSoorten.length > 4 || rijen > 9;
  // (zes regels pijlen: 15,5 mm per regel, zodat de symbolen eronder passen)
  // Paginacontrole 0.9.0 (stap H): ook bij meer dan tien regels symbolen (met de regel van V282 erbij worden het er twaalf):
  // anders staan zij 4,9 mm uit elkaar en sluit de zin over de tafel zonder wit aan op de laatste regel.
  const pijlStap = nieuw ? (pijlSoorten.length > 5 || rijen > 10 ? 15.5 : 19) : 23;
  // V624 (0.9.6): met de twee tekens van de zwenkniveaus zijn het 13 tot 15 regels symbolen. Dan krijgt elke pijl de hoogte
  // die hij nodig heeft (boven en onder zijn as, met 1,5 lucht) in plaats van een vaste stap: de regels staan ten minste
  // 5,6 mm uit elkaar, het symbool staat op de hoogte van zijn tekst en de zin over de tafel staat vrij
  const vol = symbolen.some((s) => SYMBOLEN_096.includes(s));
  const hoogte: Record<PijlSoort | "vouw", [number, number]> = { recht: [3, 3], vouw: [6, 6], boog: [6, 6], zigzag: [3.5, 3.5], draai: [9.5, 3.5], heenEnTerug: [4, 4.5] };
  const pijlY: number[] = [];
  // O-096-96 k (V736): op een kaart met `herzien` staat de zin over de tafel boven de voetzone, en de laatste regel van de
  // symbolen ten minste 5,2 daarboven. De ruimte die over is, gaat naar de pijlen (0,9 tot 7 mm ertussen)
  const tafelRegels = breek(tk.t(nieuweTaal ? "legenda.tafelZin" : "legenda.tafel"), 95, 3);
  const tafelY = nieuweTaal ? LEGENDA_ONDER - 0.8 - (tafelRegels.length - 1) * 3.9 : 197;
  const onderste = tafelY - 5.2 - 3.85; // de bovenkant van de laatste regel symbolen (3,85: van daar tot de voet van haar tekst)
  const ruimte = onderste - (rijen - 1) * 6.6 - 5.8 - Y.rij1 - pijlSoorten.reduce((n, p) => n + hoogte[p][0] + hoogte[p][1], 0);
  const lucht = nieuweTaal ? Math.min(7, Math.max(0.9, ruimte / pijlSoorten.length)) : 1.5;
  let pijlEind = Y.rij1;
  for (const [i, p] of pijlSoorten.entries()) {
    pijlY.push(vol || nieuweTaal ? pijlEind + hoogte[p][0] - 11 : 33 + i * pijlStap);
    pijlEind += hoogte[p][0] + hoogte[p][1] + lucht;
  }
  const symKop = nieuweTaal ? pijlEind + 3.2 : vol ? pijlEind + 4 : nieuw ? 33 + pijlSoorten.length * pijlStap + 4 : 132;
  const symBegin = symKop + (nieuweTaal ? 2.6 : 3);
  const symStap = nieuweTaal ? Math.min(6.6, (onderste - symBegin) / (rijen - 1)) : vol ? Math.min(6.6, (193 - symBegin) / rijen) : nieuw ? Math.min(6.6, (194 - symBegin) / rijen) : 6.6;
  const symMaat = Math.min(5.6, symStap - 0.6);
  const symTekst = vol || nieuweTaal ? symMaat / 2 + 1.05 : 4;
  const X = 190;
  uit.push(tekst(X, Y.kop, tk.t("legenda.pijlen"), 3.6, 'font-weight="bold"'));
  const pk = (y: number) => kader(X, y, 34, 22);
  const pijl = (soort: PijlSoort | "vouw", y: number) => {
    const k = pk(y);
    if (soort === "vouw") {
      // VT1: de vouwlijn (streep-punt, in de actiekleur) en de boog om haar midden (plat om, naar je toe)
      uit.push(beeldSvg(voorbeeld({ vouwen: [{ van: [-12, 2, 20], naar: [52, 2, 20], vanaf: [0, 0, 1], hoek: -180, paneel: [20, 2, 8] }], schaal: 0.3 }), { ...tekenInstelling(model, tk, k), letter: false, klein: true }));
      // (V284, stap G: de zin noemt ook de gestreepte boog van VT1 c; drie regels, de eerste iets hoger)
      const regels = breek(tk.t("legenda.vouw"), PAGINA.b - BLAD.marge - (X + 37), 3).slice(0, 3);
      regels.forEach((r, i) => uit.push(tekst(X + 37, y + (regels.length > 2 ? 8 : 10) + i * 3.9, r, 3)));
      return;
    }
    const klein = nieuweTaal || pijlStap < 19;
    // BT6a: de pijlen op hun echte grootte (vaste lengte, punt op de as)
    const p =
      soort === "boog"
        ? klein
          ? { soort, van: [0, 2, 22] as Vec3, naar: [0, 30, 0] as Vec3, via: [0, 25, 19] as Vec3 }
          : { soort, van: [0, 2, 30] as Vec3, naar: [0, 40, 0] as Vec3, via: [0, 34, 26] as Vec3 }
        : soort === "draai"
          ? { soort, van: [0, 2, 20] as Vec3, naar: [40, 2, 20] as Vec3, tekst: "180°" }
          : soort === "recht"
            ? { soort, van: [0, 2, 20] as Vec3, naar: [10, 2, 20] as Vec3, vast: "begin" as const }
            : { soort, van: [0, 2, 20] as Vec3, naar: [40, 2, 20] as Vec3 };
    uit.push(beeldSvg(voorbeeld({ pijlen: [p], schaal: 0.3 }), { ...tekenInstelling(model, tk, k), letter: false, klein: true }), tekst(X + 37, y + 12, tk.t(soort === "boog" && inhoud.vouw ? "legenda.pijlKlappen" : `legenda.pijl${soort[0]!.toUpperCase()}${soort.slice(1)}`), 3));
  };
  pijlSoorten.forEach((p, i) => pijl(p, pijlY[i]!));
  uit.push(tekst(X, symKop, tk.t("legenda.symbolen"), 3.6, 'font-weight="bold"'));
  // HT5 (0.9.0): de tijd naast het symbool "drogen", zoals in de beelden. PH-4 (0.9.7, stap C1; V736): alle regels beginnen
  // dan op de plaats van de tekst van "drogen": de lijst springt niet meer in
  const tekstX = X + 8 + (nieuweTaal ? DROGEN_TEKST.lucht + DROGEN_TEKST.breedte(kernTekst(tk, "24 u"), symMaat) + 1 : 0);
  symbolen.forEach((s, i) => {
    const y = symBegin + i * symStap;
    const naast = nieuweTaal && s === "drogen";
    uit.push(symboolSvg(s, X, y, symMaat, { actie: model.actiekleur, lijm: model.lijmkleur }, s === "drogen" ? kernTekst(tk, "24 u") : s === "herhaal" ? "× 3" : undefined, naast));
    uit.push(tekst(tekstX, y + symTekst, tk.t(`symbool.${s}`), 3));
  });
  if (nummers) {
    const y = symBegin + symbolen.length * symStap;
    const c = { x: X + symMaat / 2, y: y + symMaat / 2 };
    uit.push(`<g data-legenda-nummer="1"><circle cx="${c.x}" cy="${c.y}" r="2" fill="#ffffff" stroke="${model.actiekleur}" stroke-width="0.3"/>${tekst(c.x, c.y + 1, "1", 2.8, `font-weight="bold" fill="${model.actiekleur}" text-anchor="middle"`)}</g>`);
    uit.push(tekst(tekstX, y + symTekst, tk.t("legenda.nummer"), 3));
  }
  // HT7 b (0.9.0): een hele zin over de tafel (de kaarten met `herzien`)
  for (const [i, r] of tafelRegels.entries()) uit.push(tekst(X, tafelY + i * 3.9, r, 3, `fill="${KLEUR.lijn}"`));
  uit.push(tekst(BLAD.marge, PAGINA.h - 5, voet, 2.8, 'fill="#555"'));
  return pagina(uit, tk.t("legenda.kop"));
}
