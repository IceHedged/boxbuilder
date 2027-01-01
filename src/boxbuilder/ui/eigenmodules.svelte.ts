// H27, 27.31 EG1–EG3 (V533–V535, V561–V563, V579; 0.9.6, stap D): de bibliotheek "Eigen modules" in de Studio: de
// staat van het scherm (de gelezen bibliotheek, het venster, de module die geplaatst wordt) en één weg naar de opslag
// (ui/modulesopslag.ts: in de app Documenten\Bound\Boxbuilder\Modules\modules.json, in de browser localStorage). Elke
// weigering en melding van de kern komt terug als tekst met reden en remedie (AR10).
import { t } from "../../i18n/taal.svelte";
import { vul, type Sleutel } from "../../i18n";
import { LEGE_BIBLIOTHEEK, meldingSleutels, type EigenModule, type ModuleBibliotheek, type ModuleMelding } from "../kern/modulair/eigen-module";
import type { Weigering } from "../kern/modulair/gereedschap";
import { modulesOpslag, type ModulesOpslag, type Opslaguitkomst } from "./modulesopslag";

export const eigen = $state({
  /** EG3: de bibliotheek zoals zij het laatst gelezen of geschreven is. */
  bibliotheek: LEGE_BIBLIOTHEEK as ModuleBibliotheek,
  geladen: false,
  /** Het venster "Eigen modules" is open. */
  venster: false,
  /** EG2: het id van de module die met de volgende klik op een cel geplaatst wordt (null = geen). */
  plaats: null as string | null,
  /** EG2: de weigering van de cel onder de muis, vóór de klik (leeg = het past, of er ligt geen cel onder de muis). */
  zweef: "",
  /** 27.35, MO6 (0.9.12): de romp die in het venster Opbouw gekozen is en geen ruimte heeft om in te werken (null = geen): "Bewaar als module" gaat over haar. */
  romp: null as string | null,
});

/** EG2: de module die met een klik op een cel geplaatst wordt. 27.35, MO6 (0.9.12): een romp niet: die krijgt haar plaats in het venster Opbouw. */
export const plaatsModuleNu = (): EigenModule | null => (eigen.plaats ? (eigen.bibliotheek.modules.find((m) => m.id === eigen.plaats && !m.romp) ?? null) : null);

/** EG3: de bibliotheek (opnieuw) lezen; een module die niet te lezen is, staat in `bibliotheek.meldingen`. */
export async function laadModules(): Promise<void> {
  eigen.bibliotheek = await (await modulesOpslag()).laad();
  eigen.geladen = true;
  if (eigen.plaats && !eigen.bibliotheek.modules.some((m) => m.id === eigen.plaats)) eigen.plaats = null;
}

/**
 * EG3: één wijziging van de bibliotheek (bewaren, hernoemen, weghalen, importeren). Na een wijziging die lukt, toont het
 * scherm de bibliotheek zoals zij nu op schijf staat; een weigering (`moduleNieuwer`, `moduleOpslag`, `moduleNaam`)
 * verandert niets.
 */
export async function wijzigModules(f: (o: ModulesOpslag) => Promise<Opslaguitkomst>): Promise<Opslaguitkomst> {
  const uit = await f(await modulesOpslag());
  if (!("reden" in uit)) {
    eigen.bibliotheek = uit.bibliotheek;
    eigen.geladen = true;
    if (eigen.plaats && !uit.bibliotheek.modules.some((m) => m.id === eigen.plaats)) eigen.plaats = null;
  }
  return uit;
}

/** EG3: de export als tekst: alles, of alleen de modules met deze ids. */
export async function exportTekst(ids?: readonly string[]): Promise<string> {
  return (await modulesOpslag()).exporteer(ids);
}

/** EG3 (V563, V579): de bibliotheek is alleen te lezen (een nieuwere versie): bewaren, hernoemen, weghalen en importeren weigeren. */
export const alleenLezen = (): Weigering | null => (eigen.bibliotheek.staat === "nieuwer" ? { reden: "weiger.moduleNieuwer.reden", remedie: "weiger.moduleNieuwer.remedie" } : null);

/** EG1, EG3 (AR10): de tekst van een melding van de eigen modules: wat er is, waarom, en wat te doen. */
export function moduleMeldingTekst(m: ModuleMelding): string {
  const s = meldingSleutels(m);
  const waarden: Record<string, string> = Object.fromEntries(Object.entries(m.waarden ?? {}).map(([k, v]) => [k, String(v)]));
  if (m.code === "moduleNietMee") return vul(t(s.tekst as Sleutel), { ...waarden, delen: (m.delen ?? []).map((d) => t(`moduleNietMee.${d}` as Sleutel)).join(", ") });
  return [s.tekst, s.reden, s.remedie].flatMap((k) => (k ? [vul(t(k as Sleutel), waarden)] : [])).join(" ");
}

/**
 * EG3 (V579): de meldingen van een import. Het bestand van de import is niet de bibliotheek: de remedie van de
 * bibliotheek ("het oude bestand blijft staan als modules.onleesbaar.json") geldt hier niet. Wat er is geïmporteerd, wat
 * niet en waarom; het bestand zelf verandert nooit.
 */
export function importTekst(erbij: number, meldingen: readonly ModuleMelding[]): string {
  const regels = [erbij === 0 ? t("box.module.import.niets") : erbij === 1 ? t("box.module.import.een") : vul(t("box.module.import.meer"), { n: String(erbij) })];
  for (const m of meldingen) {
    if (m.code !== "moduleNietGelezen") {
      regels.push(moduleMeldingTekst(m));
      continue;
    }
    const aantal = Number(m.waarden?.aantal ?? 0);
    const reden = String(m.waarden?.reden ?? "module");
    if (aantal > 0) regels.push(aantal === 1 ? t("melding.moduleNietGelezen.een") : vul(t("melding.moduleNietGelezen.meer"), { aantal: String(aantal) }), t("melding.moduleNietGelezen.reden.module"));
    if (reden !== "module") regels.push(t(`box.module.import.${reden}` as Sleutel));
    regels.push(t("box.module.import.bestand"));
  }
  return regels.join(" ");
}
