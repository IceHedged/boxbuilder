// KaftCraft, KC:KB14, KC:UI5: de steekpatronen uit de Bibliotheek van StabApp, elke rugmaat een eigen regel.
import { Bibliotheek } from "../../stab/bibliotheek/bibliotheek";
import { stabMappen } from "../../stab/bibliotheek/tauri-bestanden";
import { expand, extent, holesOf, leesPatroon, sizesOf, type Patroon } from "../../stab/kern/patroon";
import { write } from "../../stab/kern/reeks";
import yotsume from "../../start/illustratie/yotsume-toji.json";

export interface Patroonregel {
  patroon: Patroon;
  titel: string;
  maat: number;
}
/** Een patroon waar een boek van te maken is: elke rugmaat is te naaien. */
function regelsVan(patroon: Patroon): Patroonregel[] {
  return sizesOf(patroon).flatMap((maat) => {
    try {
      write(expand(patroon, maat));
      return [{ patroon, titel: String(patroon.title ?? patroon.name), maat }];
    } catch {
      return [];
    }
  }).sort((a, b) => a.maat - b.maat);
}
/** De patronen van de Bibliotheek, op titel. Een patroon met fouten staat er niet bij. */
export async function laadPatronen(): Promise<Patroonregel[]> {
  const { fs, patronen } = await stabMappen();
  const items = await new Bibliotheek(fs, patronen).items("", "title");
  const gelezen = await Promise.all(items.map(async (it) => leesPatroon(await fs.lees(it.path))));
  return gelezen.flatMap((r) => (r.ok ? regelsVan(r.patroon) : []));
}
/** Waar KaftCraft mee begint als het uit het hoofdmenu opent: de klassieke binding met vier gaten. */
export const beginpatroon = (): Patroon => {
  const r = leesPatroon(JSON.stringify(yotsume));
  if (!r.ok) throw new Error(r.fouten.join("; "));
  return r.patroon;
};

const tekeningen = new WeakMap<Patroon, Map<number, { b: number; h: number; pad: string }>>();
/** Een kleine tekening van de binding, met de rug bovenaan. */
export function tekening(r: Patroonregel): { b: number; h: number; pad: string } {
  const per = tekeningen.get(r.patroon) ?? new Map<number, { b: number; h: number; pad: string }>();
  tekeningen.set(r.patroon, per);
  let t = per.get(r.maat);
  if (!t) {
    const i = expand(r.patroon, r.maat);
    const H = holesOf(i);
    const P = (x: number, y: number) => `${x.toFixed(1)} ${y.toFixed(1)}`;
    const gat = (h: number) => P(...H.get(h)!);
    let pad = i.lines.map(([a, b]) => `M${gat(a)}L${gat(b)}`).join("");
    for (const w of i.wraps) {
      const [x, y] = H.get(w.hole)!;
      pad += `M${P(x, y)}L${w.kind === "spine" ? P(x, 0) : w.kind === "head" ? P(0, y) : w.kind === "tail" ? P(i.spine, y) : P(Number(w.point), 0)}`;
      if (w.kind === "bridge") pad += `L${gat(Number(w.to))}`;
    }
    per.set(r.maat, (t = { b: i.spine, h: extent(i).y_max + 6, pad }));
  }
  return t;
}
