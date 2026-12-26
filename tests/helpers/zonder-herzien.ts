// 0.9.7, stap C2 (HZ1): de tak "niet herzien" testen met een template die inmiddels in de lijst staat: tijdens `f` staat zij er niet in.
import { HERZIEN } from "../../src/boxbuilder/kern/herzien";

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
