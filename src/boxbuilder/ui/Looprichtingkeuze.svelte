<script lang="ts">
  // H27.23, LP1 (bouwplan 0.9, ronde 0.9.1, versie 0.9.2): de looprichting van één deel vastzetten op x, y of vrij.
  // De sleutel is die van de indeling: `karton:<code>` of het id van het papierdeel. "Zoals de app" haalt de sleutel weg.
  // Elke keuze verandert het ontwerp: één stap Ongedaan maken (OM1).
  import { vul } from "../../i18n";
  import { t } from "../../i18n/taal.svelte";
  import Keuzelijst from "../../gedeeld/ui/raam/Keuzelijst.svelte";
  import { kartonLooprichting, velLooprichting } from "../kern/plaatnamen";
  import { staat } from "./staat.svelte";

  let { sleutel, naam, app }: { sleutel: string; naam: string; app: "x" | "y" | null } = $props();

  // V888: een schot met een eigen nummer (SK1) leest de keuze van een ouder bestand ("karton:SK"); V996: een vel per dekseltje ook
  const oud = $derived(sleutel.startsWith("karton:") ? kartonLooprichting(staat.ontwerp.looprichting, sleutel.slice(7)) : velLooprichting(staat.ontwerp.looprichting, sleutel));
  const waarde = $derived(staat.ontwerp.looprichting?.[sleutel] ?? oud ?? "");

  function kies(keuze: string): void {
    // ("Zoals de app" is bij karton vrij: zo wint de oude keuze voor alle schotten niet meer bij dit schot; V996: bij een vel de
    // richting van de app zelf)
    const w = keuze === "" && oud !== undefined && staat.ontwerp.looprichting?.[sleutel] !== oud ? (app ?? "vrij") : keuze;
    const { [sleutel]: _oud, ...rest } = staat.ontwerp.looprichting ?? {};
    const nieuw: Record<string, "x" | "y" | "vrij"> = w === "x" || w === "y" || w === "vrij" ? { ...rest, [sleutel]: w } : rest;
    const { looprichting: _weg, ...ontwerp } = staat.ontwerp;
    staat.ontwerp = Object.keys(nieuw).length ? { ...ontwerp, looprichting: nieuw } : ontwerp;
  }
</script>

<li class="deel" data-looprichting={sleutel}>
  <span>{naam}</span>
  <Keuzelijst testid={`looprichting-${sleutel}`} label={vul(t("looprichting.voor"), { deel: naam })} {waarde} {kies}
    opties={[
      { waarde: "", tekst: vul(t("looprichting.app"), { richting: app ?? t("looprichting.vrij") }) },
      { waarde: "x", tekst: t("looprichting.x") },
      { waarde: "y", tekst: t("looprichting.y") },
      { waarde: "vrij", tekst: t("looprichting.vrij") },
    ]} />
</li>

<style>
  .deel {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.5em;
    font-size: 0.82rem;
  }
</style>
