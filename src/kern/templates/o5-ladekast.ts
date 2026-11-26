// H11.6: O5 ladekast: zijwanden Z over de volle hoogte; bodem, legplanken en top P tussen de zijwanden;
// achterwand R achter alles. Lades met frontplaat tf = t (D4).
import { karton } from "../bouwstenen/karton";
import { bouwLade, type Lade } from "../bouwstenen/lade";
import { waarde, type Ontwerp } from "../ontwerp";
import { blokTussen, type Blok3D } from "../ruimte";
import { afgeleidOf, dikten, ladeDelen, metCode, voegSamen } from "./gemeen";
import type { TemplateInfo, TemplateMelding, TemplateResultaat } from "./type";

function bereken(o: Ontwerp): TemplateResultaat {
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
  const lades: Lade[] = hoogten.map((h) => bouwLade({ B: Bi, H: h, D, t, p, sl, tf: t, r: 0 }));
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
    blokken.push(blokTussen(`P${i + 1}`, "P", "kast", [-xh, y, z0], [xh, y + t, z1]));
    y += t;
    if (i < n) {
      const l = lades[i]!;
      const ly = y + (hoogten[i]! - l.hoogte) / 2;
      const lz1 = z1;
      const lz0 = lz1 - t - l.diepte;
      const lx = l.lengte / 2;
      blokken.push(
        blokTussen(`LF${i + 1}`, "LF", "lade", [-lx, ly, lz1 - t], [lx, ly + l.hoogte, lz1]),
        blokTussen(`LB${i + 1}`, "LB", "lade", [-lx + t, ly, lz0 + t], [lx - t, ly + t, lz1 - 2 * t]),
        blokTussen(`LV${i + 1}a`, "LV", "lade", [-lx, ly, lz0], [lx, ly + l.hoogte, lz0 + t]),
        blokTussen(`LV${i + 1}b`, "LV", "lade", [-lx, ly, lz1 - 2 * t], [lx, ly + l.hoogte, lz1 - t]),
        blokTussen(`LZ${i + 1}a`, "LZ", "lade", [-lx, ly, lz0 + t], [-lx + t, ly + l.hoogte, lz1 - 2 * t]),
        blokTussen(`LZ${i + 1}b`, "LZ", "lade", [lx - t, ly, lz0 + t], [lx, ly + l.hoogte, lz1 - 2 * t]),
      );
      y += hoogten[i]!;
    }
  }

  return {
    template: "o5",
    karton: voegSamen([metCode("Z", Z), metCode("P", P), metCode("R", R), ...lades.flatMap(ladeDelen)]),
    blokken,
    // H11.6: kast (Bi + 2t) × (D + t) × Z-hoogte
    buitenmaat: { lengte: R.lengte, breedte: D + t, hoogte: Z.breedte },
    afgeleid: {},
    // Hoofdstuk 9: elke lade schuift uit met een eigen schuif
    lades: lades.map((l, i) => ({
      id: `lade${i + 1}`,
      blokken: [`LF${i + 1}`, `LB${i + 1}`, `LV${i + 1}a`, `LV${i + 1}b`, `LZ${i + 1}a`, `LZ${i + 1}b`],
      richting: [0, 0, 1] as [number, number, number],
      afstand: l.diepte * 0.75,
    })),
    segmenten: {},
    meldingen,
  };
}

export const O5: TemplateInfo = {
  id: "o5",
  // H11.6: standaard Bi 160, D 125, n 3, Hk 42
  invoer: { Bi: 160, D: 125, n: 3, Hk: 42 },
  afgeleid: [],
  segmenten: {},
  presets: [],
  bereken,
};
