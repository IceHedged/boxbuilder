// V983, V1000, V1001 (0.9.7, stap H en STOP 3, antwoord 10; H11.2, SC6; O-097-79): de zin en het beeld bij de flappen van een vel met de vorm
// van een schot horen bij elkaar, bij elk schot, elke steun, richel, aanslag, geleider, magneetsteun en elk magneetvlak: het strookje van
// 8 × t is in geen enkel beeld van dat vel (het is al uitgesneden), de flappen kregen geen lijm en de zin zegt dat. Bij een scharniersteun
// gaan de flappen om de kopse kant, met lijm.
import type { Beeldmodel, Beeld } from "../../src/boxbuilder/kern/instructie/handeling";

const HAAKS = /^beeld\.schotFlappen(Plat)?$/;
const KOPS = /^beeld\.flappenKops$/;
const DROOG = /^beeld\.vel(Lijm|Naast)Schot$/;

const vellen = (b: Beeld) => new Set(b.papier.filter((p) => p.actie).map((p) => p.id.split(":")[0]!));
/** Het strookje op de bovenrand, tussen de twee flappen van een uiteinde: 8 lang en zo breed als het karton dik is (ook in de beginstand). */
const strookjes = (b: Beeld, vel: ReadonlySet<string>) =>
  b.papier.filter((p) => {
    if (!vel.has(p.id.split(":")[0]!)) return false;
    const m = [0, 1, 2].map((i) => Math.max(...p.punten.map((q) => q[i]!)) - Math.min(...p.punten.map((q) => q[i]!))).sort((x, y) => y - x);
    return Math.abs(m[0]! - 8) < 0.7 && m[1]! > 1 && m[1]! < 5;
  }).length;

export function schotflapFouten(model: Beeldmodel): string[] {
  const fout: string[] = [];
  for (const s of model.stappen) {
    let begin = 0; // (het eerste beeld van dit vel)
    let droog: string | undefined; // (een vel met "niet op de flappen" waarvan de flappen nog niet gevouwen zijn)
    let vorige = ""; // (de zin en het vel van het vorige beeld met flappen: het beeld van achter (KH4) hoort daarbij)
    s.beelden.forEach((b, i) => {
      const k = b.zin.sleutel;
      if (/^beeld\.vel(Lijm|Naast)/.test(k)) {
        if (droog) fout.push(`beeld ${droog}: "niet op de flappen", maar geen beeld vouwt ze`);
        begin = i;
        droog = DROOG.test(k) ? b.id : undefined;
      }
      const [haaks, kops] = [HAAKS.test(k), KOPS.test(k)];
      if (!haaks && !kops) return;
      const vel = vellen(b);
      const dit = `${k}|${[...vel].join()}`;
      const nogEens = !!b.vanAchter && dit === vorige;
      vorige = dit;
      const reeks = s.beelden.slice(begin, i + 1);
      const nat = reeks.some((x) => x.papier.some((p) => p.rol === "flap" && p.lijm && vel.has(p.id.split(":")[0]!)));
      if (reeks.some((x) => strookjes(x, vel) > 0)) fout.push(`beeld ${b.id}: het strookje tussen de flappen is er nog`);
      if (haaks && nat) fout.push(`beeld ${b.id}: lijm op de flappen`);
      if (!nogEens && haaks !== !!droog) fout.push(`beeld ${b.id}: "niet op de flappen" ${droog ? "bij flappen om de kopse kant" : "ontbreekt"}`);
      droog = undefined;
    });
    if (droog) fout.push(`beeld ${droog}: "niet op de flappen", maar geen beeld vouwt ze`);
  }
  return fout;
}
