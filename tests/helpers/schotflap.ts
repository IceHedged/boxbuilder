// V983 (0.9.7, stap H; H11.2, SC6; O-097-79): de zin en het beeld bij de flappen van een vel met de vorm van een schot horen bij elkaar.
// "Knip het strookje tussen de flappen weg" <-> het strookje is niet in het beeld, en de flappen van dat vel kregen geen lijm.
import type { Beeldmodel, Beeld } from "../../src/boxbuilder/kern/instructie/handeling";

const KNIP = /^beeld\.schotFlappen(Plat)?$/;
const ANDER = /^beeld\.(steun|richel|aanslag|magneetsteun)Flappen(Plat)?$|^beeld\.flappenPlat$/;
const DROOG = /^beeld\.vel(Lijm|Naast)Schot$/;

const vellen = (b: Beeld) => new Set(b.papier.filter((p) => p.actie).map((p) => p.id.split(":")[0]!));
/** Het strookje op de bovenrand, tussen de twee flappen van een uiteinde: 8 lang en zo breed als het karton dik is. */
const strookjes = (b: Beeld, vel: ReadonlySet<string>) =>
  b.papier.filter((p) => {
    if (p.geest || !vel.has(p.id.split(":")[0]!)) return false;
    const m = [0, 1, 2].map((i) => Math.max(...p.punten.map((q) => q[i]!)) - Math.min(...p.punten.map((q) => q[i]!))).sort((x, y) => y - x);
    return Math.abs(m[0]! - 8) < 0.7 && m[1]! > 1 && m[1]! < 5;
  }).length;

export function schotflapFouten(model: Beeldmodel): string[] {
  const fout: string[] = [];
  for (const s of model.stappen) {
    let begin = 0; // (het eerste beeld van dit vel)
    s.beelden.forEach((b, i) => {
      const k = b.zin.sleutel;
      if (/^beeld\.vel(Lijm|Naast)/.test(k)) begin = i;
      const [knip, ander] = [KNIP.test(k), ANDER.test(k)];
      if (!knip && !ander) return;
      const vel = vellen(b);
      const reeks = s.beelden.slice(begin, i + 1);
      const nat = reeks.some((x) => x.papier.some((p) => p.rol === "flap" && p.lijm && vel.has(p.id.split(":")[0]!)));
      const weg = strookjes(b, vel) === 0;
      const zinDroog = reeks.some((x) => DROOG.test(x.zin.sleutel));
      if (knip && !weg) fout.push(`beeld ${b.id}: de zin knipt het strookje weg, het beeld toont het nog`);
      if (knip && nat) fout.push(`beeld ${b.id}: lijm op de flappen`);
      if (knip !== zinDroog) fout.push(`beeld ${b.id}: "niet op de flappen" ${zinDroog ? "zonder" : "ontbreekt bij"} het wegknippen`);
      if (ander && weg && b.papier.some((p) => p.actie && p.rol === "flap")) fout.push(`beeld ${b.id}: het strookje is weg, de zin zegt het niet`);
    });
  }
  return fout;
}
