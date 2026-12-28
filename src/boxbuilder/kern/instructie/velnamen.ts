// HL8, BT13, BR8 (V896; PH-095-22 (2), antwoord 13a v van STOP 2): een beeld met het teken "× 2" toont het vel van één
// deel, maar het geldt voor elk van de n gelijke delen, elk met een eigen vel. De naam bij het vel en de zin noemen daarom
// alle vellen: "P14, P15". De lijst staat naast de code (`vellen`, `alle`): de controles rekenen met de code zelf.
import type { Beeld, StapBeelden } from "./handeling";

/** "P14, P15"; drie of meer nummers op rij kort: "P4–P7" (BC22: de zin blijft binnen 15 woorden). */
export function vellenLijst(codes: readonly string[]): string {
  const nrs = codes.map((c) => Number(c.slice(1))).sort((a, b) => a - b);
  const rijen: number[][] = [];
  for (const n of nrs) {
    const rij = rijen.at(-1);
    if (rij && rij.at(-1) === n - 1) rij.push(n);
    else rijen.push([n]);
  }
  return rijen.map((r) => (r.length > 2 ? `P${r[0]}–P${r.at(-1)}` : r.map((n) => `P${n}`).join(", "))).join(", ");
}

/** BC22: deze zinnen zijn met de lijst erbij langer dan 15 woorden of 2 regels; dan geldt hun kortere vorm (`<sleutel>.kort`). */
export const KORT: ReadonlySet<string> = new Set([...["schot", "steun", "richel", "aanslag", "magneetsteun"].map((x) => `beeld.${x}Flappen`), "beeld.flappenPlat", "beeld.schotFlappenPlat", "beeld.overlap", "beeld.bandOmHoekAnder", "beeld.velNaast", "beeld.velNaastSchot", "beeld.strookWand", "beeld.omslagOnderOpening", "beeld.omslagOnderOpeningen", "beeld.bodemOmRand"]);

const codeIn = (b: Beeld): string | undefined => {
  const c = b.zin.waarden?.code ?? b.zin.vel ?? b.actieNaam?.code;
  return typeof c === "string" && /^P\d+$/.test(c) ? c : undefined;
};

/**
 * De vellen per code, uit "Je hebt nodig": een regel met k codes bij beelden "× n" die k / n vellen tonen; de vellen van de
 * gelijke delen staan na elkaar (P10, P11 bij P10 en P13, P14 bij P13). Klopt dat niet, dan blijft de ene code staan.
 */
export function noemAlleVellen(stappen: StapBeelden[]): void {
  for (const s of stappen) {
    for (const { codes } of s.nodig.papier) {
      if (codes.length < 2 || codes.some((c) => !/^P\d+$/.test(c))) continue;
      const bij = s.beelden.filter((b) => codes.includes(codeIn(b) ?? ""));
      const getoond = [...new Set(bij.map((b) => codeIn(b)!))].sort((a, b) => codes.indexOf(a) - codes.indexOf(b));
      const n = codes.length / getoond.length;
      if (!(n > 1) || getoond.some((c, i) => codes.indexOf(c) !== i * n)) continue;
      for (const b of bij) {
        if (b.symbolen.find((x) => x.soort === "herhaal")?.tekst !== `× ${n}`) continue;
        const code = codeIn(b)!;
        const alle = vellenLijst(codes.slice(codes.indexOf(code), codes.indexOf(code) + n));
        if (b.zin.waarden?.code === code || b.zin.vel === code) b.zin = { ...b.zin, vellen: alle, ...(KORT.has(b.zin.sleutel) ? { kort: true } : {}) };
        if (b.actieNaam?.code === code) b.actieNaam = { ...b.actieNaam, alle };
      }
    }
  }
}
