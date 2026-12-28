// H11.6: O5 ladekast: zijwanden Z over de volle hoogte; bodem, legplanken en top P tussen de zijwanden;
// achterwand R achter alles. Lades met frontplaat tf = t alleen met de schakelaar "Frontplaat" (N14, plan 0.6).
import { karton } from "../bouwstenen/karton";
import { bouwLade, lusjeEindBoven, type Lade } from "../bouwstenen/lade";
import { waarde, type Ontwerp } from "../ontwerp";
import { blokTussen, verschuif, type Blok3D } from "../ruimte";
import { afgeleidOf, dikten, ladeDelen, metCode, voegSamen } from "./gemeen";
import type { TemplateInfo, TemplateMelding, TemplateResultaat } from "./type";
import { gedeeld, groep, type Bouwplan } from "../bouwplan";
import { bakBinnen, binnen as binnenZijden, buiten, ladeVlakken, vlak, type Blokzijde } from "../bekleding/vlakken";

/** H18.1: het O5-romp, ook voor D2 (lades met terugligging r, romp op hoogte y0). */
export interface RompOpties {
  r: number;
  y0: number;
}

function bereken(o: Ontwerp): TemplateResultaat {
  return berekenRomp(o, { r: 0, y0: 0 });
}

export function berekenRomp(o: Ontwerp, opties: RompOpties): TemplateResultaat {
  const { t, p } = dikten(o);
  const Bi = waarde(o, "Bi");
  const D = waarde(o, "D");
  const n = Math.max(1, Math.round(waarde(o, "n")));
  const Hk = waarde(o, "Hk");
  const sl = afgeleidOf(o, "sl", 1);
  // H8.2 (O5): Hk per lade (Hk1 = onderste); zonder eigen waarde de gemeenschappelijke Hk
  const hoogten = Array.from({ length: n }, (_, i) => o.parameters[`Hk${i + 1}`]?.waarde ?? Hk);
  const binnen = hoogten.reduce((s, h) => s + h, 0) + (n + 1) * t;
  // H11.6: Z = D × (nHk + (n + 1)t), 2×; P = Bi × D, (n + 1)×; R = (Bi + 2t) × Z-hoogte
  const Z = karton(D, binnen, "overig", 2);
  const P = karton(Bi, D, "overig", n + 1);
  const R = karton(Bi + 2 * t, Z.breedte, "overig", 1);
  // H11.5, N14 (plan 0.6): frontplaat optioneel, standaard uit (tf = 0); aan: tf = t
  const tf = (o.parameters.frontplaat?.waarde ?? 0) === 1 ? t : 0;
  const lades: Lade[] = hoogten.map((h) => bouwLade({ B: Bi, H: h, D, t, p, sl, tf, r: opties.r }));
  const meldingen: TemplateMelding[] = [];
  // H11.6: melding als Hk < 20
  hoogten.forEach((h, i) => {
    if (h < 20) meldingen.push({ code: "lade-te-laag", waarden: { lade: i + 1, Hk: h } });
  });

  // 3D: voorkant +z; achterwand R op z = −D/2 − t.
  const xh = Bi / 2;
  const z0 = -D / 2;
  const z1 = D / 2;
  const blokken: Blok3D[] = [
    blokTussen("Z1", "Z", "kast", [-xh - t, 0, z0], [-xh, Z.breedte, z1]),
    blokTussen("Z2", "Z", "kast", [xh, 0, z0], [xh + t, Z.breedte, z1]),
    blokTussen("R", "R", "kast", [-xh - t, 0, z0 - t], [xh + t, Z.breedte, z0]),
  ];
  let y = 0;
  for (let i = 0; i <= n; i++) {
    // N27, 6.1 (plan 0.6.1): de legplanken P2 … Pn zijn een eigen onderdeel (los bekleed, daarna geplaatst)
    const legplank = i > 0 && i < n;
    blokken.push(blokTussen(`P${i + 1}`, "P", legplank ? "legplank" : "kast", [-xh, y, z0], [xh, y + t, z1]));
    y += t;
    if (i < n) {
      const l = lades[i]!;
      const ly = y + (hoogten[i]! - l.hoogte) / 2;
      const lz1 = z1 - opties.r; // LT3: terugligging r van de front
      // N14: met frontplaat zit de plaat LF (dikte tf) vóór de voorwand; zonder is de voorwand het front
      const zv = lz1 - tf; // voorkant van de voorwand
      const lz0 = zv - l.diepte;
      const lx = l.lengte / 2;
      if (tf > 0) blokken.push(blokTussen(`LF${i + 1}`, "LF", "lade", [-lx, ly, zv], [lx, ly + l.hoogte, lz1]));
      blokken.push(
        blokTussen(`LB${i + 1}`, "LB", "lade", [-lx + t, ly, lz0 + t], [lx - t, ly + t, zv - t]),
        blokTussen(`LV${i + 1}a`, "LV", "lade", [-lx, ly, lz0], [lx, ly + l.hoogte, lz0 + t]),
        blokTussen(`LV${i + 1}b`, "LV", "lade", [-lx, ly, zv - t], [lx, ly + l.hoogte, zv]),
        blokTussen(`LZ${i + 1}a`, "LZ", "lade", [-lx, ly, lz0 + t], [-lx + t, ly + l.hoogte, zv - t]),
        blokTussen(`LZ${i + 1}b`, "LZ", "lade", [lx - t, ly, lz0 + t], [lx, ly + l.hoogte, zv - t]),
      );
      y += hoogten[i]!;
    }
  }

  // H15.2: romp buiten (als bak met de achterwand als bodem, open aan de voorkant), lades (één toewijzing, G2).
  // N27, GV1, 6.1 (plan 0.6.1): romp binnen in één stuk vóór de legplanken: een binnen-kruis met de achterwand als
  // midden en de bodem, de top en de zijwanden als armen (geen voorarm: de voorkant is open, V6); de legplanken
  // los: één vel om elke plank (boven, voorkant, onder)
  const binnenH = binnen - 2 * t;
  const bekleding = [
    vlak("romp.buiten", "buiten", "bak-buiten", { Lo: R.lengte, Wo: Z.breedte, Ho: D + t }, [...buiten("Z1", "Z2", "R"), { id: "P1", zijde: "buiten", alleen: ["onder"] }, { id: `P${n + 1}`, zijde: "buiten", alleen: ["boven"] }], "rompBekleden"),
    bakBinnen(Bi, binnenH, D, [...binnenZijden("Z1", "Z2", "R"), { id: "P1", zijde: "binnen", alleen: ["boven"] }, { id: `P${n + 1}`, zijde: "binnen", alleen: ["onder"] }], "rompBekleden", "romp.binnen"),
    ...(n > 1
      ? [
          vlak(
            "legplank",
            "binnen",
            "legplank",
            { Lo: Bi, Wo: D, Ho: t },
            Array.from({ length: n - 1 }, (_, i): Blokzijde => ({ id: `P${i + 2}`, zijde: "buiten", alleen: ["boven", "onder", "voor"] })),
            "legplankBekleden",
            { zichtbaar: "open", extra: { legplank: { lengte: Bi, diepte: D, t, aantal: n - 1 } } },
          ),
        ]
      : []),
    ...ladeVlakken(lades, lades.map((_, i) => ({ front: tf > 0 ? `LF${i + 1}` : `LV${i + 1}b`, voorwand: `LV${i + 1}b`, achter: `LV${i + 1}a`, zij: [`LZ${i + 1}a`, `LZ${i + 1}b`] as [string, string], bodem: `LB${i + 1}` })), t, tf, lades.map((l) => lusjeEindBoven(l, t))), // BV3, O-096-50 (V679): het lusje onder het binnenvel
  ];

  return {
    template: "o5",
    bekleding,
    karton: voegSamen([metCode("Z", Z), metCode("P", P), metCode("R", R), ...lades.flatMap(ladeDelen)]),
    blokken: opties.y0 ? verschuif(blokken, [0, opties.y0, 0]) : blokken,
    // H11.6: kast (Bi + 2t) × (D + t) × Z-hoogte
    buitenmaat: { lengte: R.lengte, breedte: D + t, hoogte: Z.breedte },
    afgeleid: {},
    // Hoofdstuk 9: elke lade schuift uit met een eigen schuif
    lades: lades.map((l, i) => ({
      id: `lade${i + 1}`,
      blokken: [...(tf > 0 ? [`LF${i + 1}`] : []), `LB${i + 1}`, `LV${i + 1}a`, `LV${i + 1}b`, `LZ${i + 1}a`, `LZ${i + 1}b`],
      richting: [0, 0, 1] as [number, number, number],
      afstand: l.diepte * 0.75,
    })),
    segmenten: {},
    meldingen,
    // GV3 (plan 0.6.1): een mal met de vakhoogte om de legplanken op hoogte te zetten
    // V1000 (0.9.7, stap H; O-097-85): de legplanken drogen tegelijk, elk op haar eigen mal: samen het aantal lades min één
    ...(n > 1 ? { hulpmiddelen: [...new Set(hoogten.slice(0, n - 1))].map((h) => ({ code: "mal", lengte: Bi - 2, breedte: h, aantal: hoogten.slice(0, n - 1).filter((x) => x === h).length, extra: true as const })) } : {}),
  };
}

export const O5: TemplateInfo = {
  id: "o5",
  // H11.6: standaard Bi 160, D 125, n 3, Hk 42
  invoer: { Bi: 160, D: 125, n: 3, Hk: 42 },
  // N14: schakelaar "Frontplaat" (standaard uit)
  schakelaars: ["frontplaat"],
  afgeleid: [],
  segmenten: {},
  presets: [],
  bereken,
  bouwplan,
};

/** OD4, AR2 (bouwplan 0.8.5, stap B): de onderdelen en samenvoegingen van deze template, in de volgorde van BV1. */
function bouwplan(r: TemplateResultaat): Bouwplan {
  const { lade, legplank, legplankenPlaatsen, ladePassen } = gedeeld(r);
  return { delen: [{ id: "romp", soort: "romp" as const, bij: groep("kast") }, legplank, lade].filter((d) => r.blokken.some(d.bij)), samen: [...legplankenPlaatsen, ...ladePassen("romp")] };
}
