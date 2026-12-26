// H11.7 (vanaf 0.5, N6): chitsu als één familie met de presets A, B en C (bouwsteen platenrij) en sluiting (H13).
// Bron: img/chitsua1–4, chitsub1–3, chitsuc1–3. CH1–CH7: buitenlinnen in één stuk (kruis met kopkleppen), hoeken 45°
// met hoekmarge hm, binnenlinnen op elke dunne plaat, sluiting ná het buitenlinnen, binnenpapier over het binnenlinnen.
import { bouwChitsu, presetOpties, VERHOUDING, type ChitsuOpties } from "../bouwstenen/platenrij";
import { bouwSluiting } from "../bouwstenen/sluiting";
import { waarde, type Ontwerp } from "../ontwerp";
import { blokTussen, type Blok3D, type Vec3 } from "../ruimte";
import { afgeleidOf, dikten, metCode } from "./gemeen";
import type { TemplateInfo, TemplateResultaat } from "./type";
import type { Bouwplan } from "../bouwplan";
import { binnen, buiten, vlak } from "../bekleding/vlakken";

/** N6: de opties van de familie uit de parameters (kleppen 0/1, verhouding F1 : Hc). */
export function chitsuOpties(o: Ontwerp): ChitsuOpties {
  const kleppen = (o.parameters.kleppen?.waarde ?? 0) === 1;
  return { kleppen, verhouding: kleppen ? (o.parameters.verhouding?.waarde ?? VERHOUDING.B) : 0 };
}

function bereken(o: Ontwerp): TemplateResultaat {
  const { t } = dikten(o);
  const W = waarde(o, "W");
  const H = waarde(o, "H");
  // H11.7: inhoud T of aantal × dikte
  const aantal = o.parameters.aantal?.waarde;
  const dikte = o.parameters.dikte?.waarde;
  const T = aantal !== undefined && dikte !== undefined ? aantal * dikte : waarde(o, "T");
  const g = afgeleidOf(o, "g", t + 1);
  const opties = chitsuOpties(o);
  const c = bouwChitsu(opties, W, H, T, t, g);
  // CH6: optie "Dunne platen in linnen laten" (foto a2): geen binnenpapier op S en E
  const dunneLinnen = (o.parameters.dunneLinnen?.waarde ?? 0) === 1;
  const [P1, S1, P2, S2, P3] = c.rij as [typeof c.rij[0], typeof c.rij[0], typeof c.rij[0], typeof c.rij[0], typeof c.rij[0]];
  // CH5, H13: pen aan P3, lus op S1, midden van S1; afstand klepkant → lus = S1 / 2 + (P3 − P1)
  const sluiting = bouwSluiting({
    penAan: "P3",
    lusOp: "S1",
    rand: P3.breedte,
    afstand: S1.lengte / 2 + (P3.lengte - P1.lengte),
    ...(o.sluiting ? { ontwerp: o.sluiting } : {}),
  });

  // 3D (dicht): P2 onder, S1 links, S2 rechts, P1 en P3 boven; lengte langs z.
  const L = P2.breedte;
  const z0 = -L / 2;
  const z1 = L / 2;
  const x0 = -c.Wc / 2;
  const x1 = c.Wc / 2;
  const h1 = S1.lengte;
  const h2 = S2.lengte;
  const blokken: Blok3D[] = [
    blokTussen("P2", "P2", "kast", [x0, 0, z0], [x1, t, z1]),
    blokTussen("S1", "S1", "kast", [x0 - t, 0, z0], [x0, h1, z1]),
    blokTussen("S2", "S2", "kast", [x1, 0, z0], [x1 + t, h2, z1]),
    // BB14: P1 ligt tussen de wanden (S1 = inhoud + beide platen); P3 (één t breder) ligt over de bovenkant van S1
    // O-097-3 (0.9.7, V689), H11.7, H1.1: de blokken van P1 en P3 hebben de exacte maat (Wc en Wc + t), zoals de
    // wanden; de afgeronde plaat (op 0,5) stak bij Wc = 120,4 over 0,1 in S2 (INV1). De stuklijst houdt de afgeronde maat.
    blokTussen("P1", "P1", "deksel", [x0, h1 - t, z0], [x0 + P1.exact.lengte, h1, z1]),
    blokTussen("P3", "P3", "deksel", [x0 - t, h2 - t, z0], [x0 - t + P3.exact.lengte, h2, z1]),
  ];
  const E = c.kop.find((d) => d.code === "E");
  const F1 = c.kop.find((d) => d.code === "F1");
  const F2 = c.kop.find((d) => d.code === "F2");
  if (E && F1 && F2) {
    // BB14: de kopwanden staan op P2, binnen de platen (E = inhoud + kopklep); de kopkleppen liggen dicht als één
    // laag op de inhoud, binnen de kopwanden, met hun bovenkant gelijk aan die van E; P1 ligt erop (8.5, CH7)
    const y = t + E.breedte;
    blokken.push(
      blokTussen("E1", "E", "kast", [x0, t, z0], [x1, y, z0 + t]),
      blokTussen("E2", "E", "kast", [x0, t, z1 - t], [x1, y, z1]),
      blokTussen("F1", "F1", "kast", [x0 + 1, y - t, z0 + t], [x1 - 1, y, z0 + t + F1.breedte]),
      blokTussen("F2", "F2", "kast", [x0 + 1, y - t, z1 - t - F2.breedte], [x1 - 1, y, z1 - t]),
    );
  }

  // H15.2: kast.buiten (CH2: linnen in één stuk, met kopkleppen een kruis), binnenlinnen (CH4), kast.binnen (CH6)
  const lengte = P1.breedte;
  const rij = c.rij.map((d) => d.lengte);
  const kopIds = blokken.filter((b) => ["E", "F1", "F2"].includes(b.code)).map((b) => b.id);
  const dun = new Set(["S1", "S2", "E1", "E2"]);
  const binnenPlaten = [...c.rij, ...c.kop].filter((d) => !(dunneLinnen && (d.code === "S1" || d.code === "S2" || d.code === "E")));
  const binnenIds = ["P1", "S1", "P2", "S2", "P3", ...kopIds].filter((id) => !(dunneLinnen && dun.has(id)));
  const bekleding = [
    vlak("kast.buiten", "kast", "kast-buiten", { Lo: lengte, Wo: c.linnen.lengte - 30, Ho: 0 }, buiten("P1", "S1", "P2", "S2", "P3", ...kopIds), "kastBekleden", {
      randen: { boven: "omslag", onder: "omslag" },
      extra: {
        stukken: [{ naam: "linnen", rij, lengte, ...(c.kolom ? { kolom: c.kolom.rij, kolomBreedte: c.kolom.breedte } : {}) }],
        g,
        // CH4: de binnenscharnieren zijn het binnenlinnen op de dunne platen (vlak "binnenlinnen")
        scharnieren: { lengte, aantal: 0 },
        hm: c.hm,
      },
    }),
    // CH4: binnenlinnen op S1, S2 (en E): één strook over de plaat en beide spleten, 15 op de buurplaten
    vlak("binnenlinnen", "kast", "binnenlinnen", { Lo: lengte, Wo: 0, Ho: 0 }, binnen("S1", "S2", ...kopIds.filter((id) => id.startsWith("E"))), "binnenlinnen", {
      zichtbaar: "open",
      extra: { stroken: c.binnenlinnen, g },
    }),
    // CH6: binnenpapier per plaat (plaat − 2 rondom), óver het binnenlinnen
    vlak("kast.binnen", "binnen", "kast-binnen", { Lo: lengte, Wo: 0, Ho: 0 }, binnen(...binnenIds), "kastBinnen", {
      zichtbaar: "open",
      extra: {
        platen: binnenPlaten.map((d) => ({ code: d.code, lengte: d.lengte, breedte: d.breedte, aantal: d.aantal })),
        g,
        scharnieren: { lengte, aantal: 0 },
        // BB9: één vel over de rij (en met kopkleppen een kruis door P2); met dunne platen in linnen niet (die blijven zichtbaar)
        ...(!dunneLinnen
          ? {
              binnenVel: {
                rij: ["P1", "S1", "P2", "S2", "P3"].map((code, i) => ({ code, breedte: c.rij[i]!.lengte })),
                spleten: [g, g, g, g],
                lengte,
                ...(c.kolom && E && F1 && F2
                  ? { kolom: { bij: "P2", voor: [{ code: "E1", breedte: c.kolom.rij[1]! }, { code: "F1", breedte: c.kolom.rij[0]! }], na: [{ code: "E2", breedte: c.kolom.rij[3]! }, { code: "F2", breedte: c.kolom.rij[4]! }], spleet: g, breedte: c.Wc } }
                  : {}),
              },
            }
          : {}),
      },
    }),
  ];

  return {
    template: "chitsu",
    karton: [...c.rij, ...c.kop.map((d) => metCode(d.code, d))],
    blokken,
    bekleding,
    buitenmaat: c.dicht,
    afgeleid: { g, Wc: c.Wc, Hc: c.Hc, Tc: c.Tc, hm: c.hm },
    segmenten: {},
    meldingen: c.meldingen.map((code) => ({ code })),
    linnen: [
      { code: "linnen", ...c.linnen, aantal: 1 },
      ...c.binnenlinnen.map((b) => ({ code: `binnenlinnen ${b.code}`, lengte: b.lengte, breedte: b.breedte, aantal: b.aantal })),
    ],
    sluiting,
    // Hoofdstuk 9: dicht in de volgorde E → F → S1/P1 → S2/P3 (CH7: F → P1 → P3); open ligt alles plat
    scharnieren: [
      ...(E
        ? [
            { id: "E1", blokken: ["E1"], punt: [0, t, z0] as Vec3, as: [1, 0, 0] as Vec3, hoek: -Math.PI / 2, volgorde: 1 },
            { id: "E2", blokken: ["E2"], punt: [0, t, z1] as Vec3, as: [1, 0, 0] as Vec3, hoek: Math.PI / 2, volgorde: 1 },
            { id: "F1", blokken: ["F1"], punt: [0, t + E.breedte, z0] as Vec3, as: [1, 0, 0] as Vec3, hoek: -Math.PI / 2, ouder: "E1", volgorde: 2 },
            { id: "F2", blokken: ["F2"], punt: [0, t + E.breedte, z1] as Vec3, as: [1, 0, 0] as Vec3, hoek: Math.PI / 2, ouder: "E2", volgorde: 2 },
          ]
        : []),
      { id: "S1", blokken: ["S1"], punt: [x0 - t, 0, 0], as: [0, 0, 1], hoek: Math.PI / 2, volgorde: 3 },
      { id: "P1", blokken: ["P1"], punt: [x0 - t, h1, 0], as: [0, 0, 1], hoek: Math.PI / 2, ouder: "S1", volgorde: 3 },
      { id: "S2", blokken: ["S2"], punt: [x1 + t, 0, 0], as: [0, 0, 1], hoek: -Math.PI / 2, volgorde: 4 },
      { id: "P3", blokken: ["P3"], punt: [x1 + t, h2, 0], as: [0, 0, 1], hoek: -Math.PI / 2, ouder: "S2", volgorde: 4 },
    ],
  };
}

/** N6: de presets A, B, C van de familie (plan 0.5, 8.5) en de inhoud 3 × A5 × 5. */
const preset = (p: "A" | "B" | "C") => {
  const x = presetOpties(p);
  return { kleppen: x.kleppen ? 1 : 0, ...(x.kleppen ? { verhouding: x.verhouding } : {}) };
};

export const CHITSU: TemplateInfo = {
  id: "chitsu",
  // H11.7: inhoud W × H × T; standaard = preset A, 3 × A5 × 5
  invoer: { W: 148, H: 210, T: 15 },
  afgeleid: ["g"],
  extra: ["aantal", "dikte"],
  // CH6: optie "Dunne platen in linnen laten"
  schakelaars: ["dunneLinnen"],
  segmenten: {},
  presets: [
    { id: "A", parameters: preset("A") },
    { id: "B", parameters: preset("B") },
    { id: "C", parameters: preset("C") },
    { id: "a5x3", parameters: { W: 148, H: 210, T: 15, aantal: 3, dikte: 5, ...preset("A") } },
  ],
  bereken,
  bouwplan,
};

/** OD4, AR2 (bouwplan 0.8.5, stap B): de onderdelen en samenvoegingen van deze template, in de volgorde van BV1. */
function bouwplan(): Bouwplan {
  return { delen: [{ id: "kast", soort: "kast", bij: () => true }], samen: [] };
}
