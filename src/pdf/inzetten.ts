// Plan 0.6: de inzetten naast de hoofdtekening van een stap. Een scharnierstap toont elk scharnier apart (6.3: de
// twee platen met hun codes en de strook met zijn maat); een bekleedstap toont de vouwreeks (H23, VR1–VR6).
import type { PapierPerVlak } from "../kern/bekleding/papier";
import { alleVlakken } from "../kern/bekleding/toewijzing";
import { handleidingBlokken, type context, type HStap } from "../kern/handleiding";
import { blokzijden } from "../kern/bekleding/vlakken";
import type { Ontwerp } from "../kern/ontwerp";
import type { Blok3D } from "../kern/ruimte";
import type { TemplateResultaat } from "../kern/templates";
import { vouwreeks } from "../kern/bekleding/vouwreeks";
import { tafereelSvg } from "../teken/tafereel";
import { tekenBlokken, type HandleidingTeksten, type Inzet } from "../teken/handleiding";

export function inzettenVan(
  o: Ontwerp,
  r: TemplateResultaat,
  stap: HStap,
  blokken: Blok3D[],
  ctx: ReturnType<typeof context>,
  papier: PapierPerVlak[],
  tk: HandleidingTeksten,
): Inzet[] {
  const g = tk.g;
  // 6.3: scharnier per spleet, met de codes op de platen en de maat van de strook
  if (stap.soort === "scharnieren" || (stap.soort === "samenvoegen" && stap.scharnieren.length > 1)) {
    const perId = new Map((r.linnenScharnieren ?? []).map((s) => [s.id, s]));
    return stap.scharnieren
      .map((id) => perId.get(id))
      .filter((s) => s !== undefined)
      .slice(0, 6)
      .map((s) => {
        const ids = new Set([...s.platen, ...s.stroken.map((b) => b.id)]);
        const hier = blokken.filter((b) => ids.has(b.id));
        const titel = `${tk.t(s.zijde === "buiten" ? "scharnier.buiten" : "scharnier.binnen")} ${s.platen[0]}–${s.platen[1]}: ${tk.t("scharnier.linnen")} ${g(s.breedte)} × ${g(s.lengte)}`;
        return {
          titel,
          teken: (kader) => (hier.length ? tafereelSvg(tekenBlokken(hier, { nieuw: new Set(s.stroken.map((b) => b.id)) }), stap.aanzicht.kijk, kader, { marge: 1.5 }).svg : ""),
        };
      });
  }
  // H23: vouwreeks bij elke bekleedstap
  if (stap.vlak && stap.soort !== "samenvoegen") {
    const vlak = alleVlakken(o, r).find((v) => v.id === stap.vlak);
    const keuze = papier.flatMap((x) => x.keuzes).find((x) => x.laag === stap.vlak);
    const soort = papier.find((x) => x.keuzes.some((k) => k.laag === stap.vlak))?.papier;
    if (!vlak || !keuze) return [];
    const zijden = new Map(blokzijden(vlak, handleidingBlokken(r)).map((z) => [z.id, z.zijden]));
    const fases = vouwreeks(vlak, keuze.optie.delen.map((d) => d.uitslag).filter((u) => u !== undefined), blokken, {
      t: o.instellingen.t ?? 2,
      zijden,
      ...(vlak.extra?.hm !== undefined ? { hm: vlak.extra.hm } : {}),
      ...(vlak.extra?.g !== undefined ? { g: vlak.extra.g } : {}),
    });
    return fases.map((f) => ({
      titel: tk.t(f.tekst.sleutel, Object.fromEntries(Object.entries(f.tekst.waarden ?? {}).map(([k, v]) => [k, typeof v === "number" ? g(v) : v]))),
      teken: (kader) =>
        tafereelSvg(tekenBlokken(f.skelet, { codeGrijs: true }), stap.aanzicht.kijk.startsWith("boven") ? stap.aanzicht.kijk : "boven-voor-rechts", kader, {
          marge: 1.5,
          papier: f.papier.map((p) => ({ punten: p.punten, kleur: soort?.kleur ?? "#7fb3d5", lijm: p.lijm })),
          pijlen: f.pijlen.map((p) => ({ van: p.van, naar: p.naar, kleur: "#c0392b" })),
        }).svg,
    }));
  }
  void ctx;
  return [];
}
