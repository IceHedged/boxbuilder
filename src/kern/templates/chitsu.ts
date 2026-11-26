// H11.7: chitsu A, B, C (bouwsteen platenrij) met sluiting (H13).
import { bouwChitsu, type ChitsuVariant } from "../bouwstenen/platenrij";
import { bouwSluiting } from "../bouwstenen/sluiting";
import { waarde, type Ontwerp, type TemplateId } from "../ontwerp";
import { blokTussen, type Blok3D, type Vec3 } from "../ruimte";
import { afgeleidOf, dikten, metCode } from "./gemeen";
import type { Linnendeel, TemplateInfo, TemplateResultaat } from "./type";
import { binnen, buiten, vlak } from "../bekleding/vlakken";

function maak(variant: ChitsuVariant): TemplateInfo {
  const id = `chitsu${variant}` as TemplateId;

  function bereken(o: Ontwerp): TemplateResultaat {
    const { t } = dikten(o);
    const W = waarde(o, "W");
    const H = waarde(o, "H");
    // H11.7: inhoud T of aantal × dikte
    const aantal = o.parameters.aantal?.waarde;
    const dikte = o.parameters.dikte?.waarde;
    const T = aantal !== undefined && dikte !== undefined ? aantal * dikte : waarde(o, "T");
    const g = afgeleidOf(o, "g", t + 1);
    const c = bouwChitsu(variant, W, H, T, t, g);
    const [P1, S1, P2, S2, P3] = c.rij as [typeof c.rij[0], typeof c.rij[0], typeof c.rij[0], typeof c.rij[0], typeof c.rij[0]];
    // C5: chitsu B: stofkleppen zonder bord → linnen, geen karton
    const kartonKop = c.kop.filter((d) => !(variant === "B" && d.code === "F"));
    const linnen: Linnendeel[] = [
      ...c.linnen.map((l, i) => ({ code: i === 0 ? "linnen" : "linnenKolom", ...l, aantal: 1 })),
      ...c.kop.filter((d) => variant === "B" && d.code === "F").map((d) => ({ code: "F", lengte: d.lengte, breedte: d.breedte, aantal: d.aantal })),
    ];
    // H13: pen aan P3, lus op S1, midden van S1; afstand klepkant → lus = S1 / 2 + (P3 − P1)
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
      blokTussen("P1", "P1", "deksel", [x0 - t, h1 - t, z0], [x0 - t + P1.lengte, h1, z1]),
      blokTussen("P3", "P3", "deksel", [x1 + t - P3.lengte, h2 - t, z0], [x1 + t, h2, z1]),
    ];
    const E = kartonKop.find((d) => d.code === "E");
    if (E) {
      blokken.push(
        blokTussen("E1", "E", "kast", [x0, t, z0], [x1, t + E.breedte - t, z0 + t]),
        blokTussen("E2", "E", "kast", [x0, t, z1 - t], [x1, t + E.breedte - t, z1]),
      );
    }
    for (const F of kartonKop.filter((d) => d.code === "F1" || d.code === "F2")) {
      const y = h1 - 2 * t;
      blokken.push(
        F.code === "F1"
          ? blokTussen("F1", "F1", "kast", [x0 + 1, y, z0 + t], [x1 - 1, y + t, z0 + t + F.breedte])
          : blokTussen("F2", "F2", "kast", [x0 + 1, y, z1 - t - F.breedte], [x1 - 1, y + t, z1 - t]),
      );
    }

    // H15.2: kast.buiten (linnen, H2.1: A één stuk, B en C rij en kolom) en kast.binnen (spiegel per plaat)
    const lengte = P1.breedte;
    const rij = c.rij.map((d) => d.lengte);
    const stukken = [{ naam: "linnen", rij, lengte }];
    if (variant !== "A") {
      const Ek = c.kop[0]!;
      const kleppen = variant === "B" ? [c.kop[1]!.breedte, c.kop[1]!.breedte] : [c.kop[1]!.breedte, c.kop[2]!.breedte];
      // H2.1: kolom F – E – P2 – E – F, overlap 15 op P2
      stukken.push({ naam: "linnenKolom", rij: [kleppen[0]!, Ek.breedte, lengte, Ek.breedte, kleppen[1]!], lengte: c.Wc });
    }
    const kopIds = blokken.filter((b) => ["E", "F1", "F2"].includes(b.code)).map((b) => b.id);
    const scharnieren = { lengte, aantal: rij.length - 1 };
    const bekleding = [
      vlak("kast.buiten", "kast", "kast-buiten", { Lo: lengte, Wo: rij.reduce((s, w) => s + w, 0) + (rij.length - 1) * g, Ho: 0 }, buiten("P1", "S1", "P2", "S2", "P3", ...kopIds), "kastBekleden", {
        randen: { boven: "omslag", onder: "omslag" },
        extra: {
          stukken,
          g,
          scharnieren,
          ...(variant === "B" ? { linnenDelen: linnen.filter((l) => l.code === "F") } : {}),
        },
      }),
      vlak("kast.binnen", "binnen", "kast-binnen", { Lo: lengte, Wo: 0, Ho: 0 }, binnen("P1", "S1", "P2", "S2", "P3", ...kopIds), "kastBinnen", {
        zichtbaar: "open",
        extra: { platen: [...c.rij, ...kartonKop].map((d) => ({ code: d.code, lengte: d.lengte, breedte: d.breedte, aantal: d.aantal })), g, scharnieren },
      }),
    ];

    return {
      template: id,
      karton: [...c.rij, ...kartonKop.map((d) => metCode(d.code, d))],
      blokken,
      bekleding,
      buitenmaat: c.dicht,
      afgeleid: { g, Wc: c.Wc, Hc: c.Hc, Tc: c.Tc },
      segmenten: {},
      meldingen: c.meldingen.map((code) => ({ code })),
      linnen,
      sluiting,
      // Hoofdstuk 9: dicht in de volgorde E → F → S1/P1 → S2/P3; open ligt alles plat
      scharnieren: [
        ...(E
          ? [
              { id: "E1", blokken: ["E1"], punt: [0, t, z0] as Vec3, as: [1, 0, 0] as Vec3, hoek: -Math.PI / 2, volgorde: 1 },
              { id: "E2", blokken: ["E2"], punt: [0, t, z1] as Vec3, as: [1, 0, 0] as Vec3, hoek: Math.PI / 2, volgorde: 1 },
            ]
          : []),
        ...(kartonKop.some((d) => d.code === "F1")
          ? [
              { id: "F1", blokken: ["F1"], punt: [0, h1 - t, z0] as Vec3, as: [1, 0, 0] as Vec3, hoek: -Math.PI / 2, ouder: "E1", volgorde: 2 },
              { id: "F2", blokken: ["F2"], punt: [0, h1 - t, z1] as Vec3, as: [1, 0, 0] as Vec3, hoek: Math.PI / 2, ouder: "E2", volgorde: 2 },
            ]
          : []),
        { id: "S1", blokken: ["S1"], punt: [x0 - t, 0, 0], as: [0, 0, 1], hoek: Math.PI / 2, volgorde: 3 },
        { id: "P1", blokken: ["P1"], punt: [x0 - t, h1, 0], as: [0, 0, 1], hoek: Math.PI / 2, ouder: "S1", volgorde: 3 },
        { id: "S2", blokken: ["S2"], punt: [x1 + t, 0, 0], as: [0, 0, 1], hoek: -Math.PI / 2, volgorde: 4 },
        { id: "P3", blokken: ["P3"], punt: [x1 + t, h2, 0], as: [0, 0, 1], hoek: -Math.PI / 2, ouder: "S2", volgorde: 4 },
      ],
    };
  }

  return {
    id,
    // H11.7: inhoud W × H × T; standaard = preset 3 × A5 × 5
    invoer: { W: 148, H: 210, T: 15 },
    afgeleid: ["g"],
    extra: ["aantal", "dikte"],
    segmenten: {},
    presets: [{ id: "a5x3", parameters: { W: 148, H: 210, T: 15, aantal: 3, dikte: 5 } }],
    bereken,
  };
}

export const CHITSU_A = maak("A");
export const CHITSU_B = maak("B");
export const CHITSU_C = maak("C");
