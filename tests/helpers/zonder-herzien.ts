// 0.9.7, stap C2 (HZ1): de tak "niet herzien" testen met een template die inmiddels in de lijst staat: tijdens `f` staat zij er niet in.
import { HERZIEN } from "../../src/boxbuilder/kern/herzien";
import type { Beeldmodel } from "../../src/boxbuilder/kern/instructie/handeling";

/** De naam van een template die in geen lijst staat: de tekening leest de template van het model, ook na het maken. */
export const OUDE_KAART = "oude-kaart";

export function zonderHerzien<T>(template: string, f: () => T): T {
  const lijst = HERZIEN as string[];
  const i = lijst.indexOf(template);
  if (i < 0) return f();
  lijst.splice(i, 1);
  try {
    return f();
  } finally {
    lijst.splice(i, 0, template);
  }
}

/** Het beeldmodel van een kaart zonder `herzien`, met een template die ook voor de tekening buiten de lijst staat. */
export function oudeKaart(template: string, maak: () => Beeldmodel): Beeldmodel {
  // (een kopie: het model zelf kan gedeeld zijn, helpers/eens.ts)
  return { ...zonderHerzien(template, maak), template: OUDE_KAART as Beeldmodel["template"] };
}
