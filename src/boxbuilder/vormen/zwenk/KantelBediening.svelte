<script lang="ts">
  // H27, 27.35 KA4, FA9 (0.9.12, fase F): de instellingen van het kantelen, ingeklapt onder in het venster Opbouw: de marge, het gewicht
  // van het karton en de lading. Alleen bij een eigen opbouw: daar rekent de app het kantelen uit. Elke wijziging gaat door het
  // gereedschap van de vorm (één stap Ongedaan maken); een weigering staat onder haar veld.
  import type { Sleutel } from "../../../i18n";
  import { t } from "../../../i18n/taal.svelte";
  import { isWeigering, pasToe, type Gereedschap } from "../../kern/modulair/gereedschap";
  import type { Ontwerp } from "../../kern/ontwerp";
  import Getalveld from "../../ui/Getalveld.svelte";
  import { weigerTekst } from "../../ui/namen";
  import { kantelKeuze } from "./controles";
  import type { KantelVeld } from "./opbouw-bediening";

  let { ontwerp, doe }: { ontwerp: Ontwerp; doe: (g: Gereedschap, pad: string, naam: string) => boolean } = $props();

  const VELDEN = [["marge", "b-lengte"], ["karton", "b-dikte"], ["lading", "b-aantal"]] as const;
  const keuze = $derived(kantelKeuze(ontwerp));
  const vrij = (veld: KantelVeld) => ontwerp.instellingen.kantel?.[veld] !== undefined;
  let fout = $state<{ veld: KantelVeld; tekst: string } | null>(null);
  $effect(() => {
    void JSON.stringify(ontwerp.instellingen.kantel);
    fout = null;
  });
  function zet(veld: KantelVeld, waarde: number | null) {
    const g = { soort: "zwenk", kantel: { veld, waarde } } as Gereedschap;
    const uit = pasToe($state.snapshot(ontwerp) as Ontwerp, g, "");
    fout = !doe(g, "", `${t("box.opbouwb.kantel")}: ${t(`box.opbouwb.kantel.${veld}`).toLowerCase()}`) && isWeigering(uit) ? { veld, tekst: weigerTekst(uit) } : null;
  }
</script>

<details data-ob-kantel>
  <summary data-tip={t("box.opbouwb.kantel.tip")}>{t("box.opbouwb.kantel")}</summary>
  {#each VELDEN as [veld, icoon] (veld)}
    <div class:geenMm={veld !== "marge"}>
      <Getalveld id={`ob-kantel-${veld}`} heel label={t(`box.opbouwb.kantel.${veld}` as Sleutel)} {icoon} tip={t(`box.opbouwb.kantel.${veld}.tip` as Sleutel)} waarde={keuze[veld]} groter={false} weigering={fout?.veld === veld ? fout.tekst : undefined}
        slot={vrij(veld) ? "vrij" : "berekend"} onslot={() => zet(veld, vrij(veld) ? null : keuze[veld])}
        onwijzig={(w) => w !== undefined && (w !== keuze[veld] || !vrij(veld)) && zet(veld, w)} />
    </div>
    {#if fout?.veld === veld}<p class="fout" role="alert" data-ob-fout={`kantel-${veld}`}>{fout.tekst}</p>{/if}
  {/each}
</details>

<style>
  summary {
    color: var(--inkt-55);
    cursor: pointer;
  }
  /* de eenheid staat in het woord: het veld kent alleen mm */
  .geenMm :global(.eenheid) {
    display: none;
  }
  .fout {
    margin: 0;
    color: var(--vermiljoen);
    font-size: 0.85em;
  }
</style>
