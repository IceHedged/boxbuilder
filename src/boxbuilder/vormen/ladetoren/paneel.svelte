<script lang="ts">
  // LO1 (V530–V533): de velden van de basis ladetoren in Eigenschappen › Basisdoos (H9; ui/studio/vormpanelen.ts).
  import Getalveld from "../../ui/Getalveld.svelte";
  import { getal, vul } from "../../../i18n";
  import { t, taal } from "../../../i18n/taal.svelte";
  import type { VormpaneelProps } from "../../ui/studio/vormpanelen";
  import type { LadetorenInvoer } from "./aansluiting";
  import { middenLadeTerug } from "./regels";

  let { invoer, probeer, foutVan, foutOnder }: VormpaneelProps<LadetorenInvoer> = $props();
</script>

<!-- LO1 (V530–V533): de diepte van het middendeel, de lade onderin en de sluiting over de naad; door pasToe -->
<Getalveld id="ladetoren-dm" heel label={t("box.ladetoren.dm")} icoon="b-z" begrip="breedte" tip={t("box.ladetoren.dm.tip")} waarde={invoer.dm.waarde} weigering={foutVan("ladetoren-dm")}
  slot={invoer.dm.vrij ? "vrij" : "berekend"} onslot={() => probeer({ soort: "ladetoren", dm: invoer.dm.vrij ? null : invoer.dm.waarde }, "", t("box.ladetoren.dm"), "ladetoren-dm")}
  onwijzig={(w) => w !== undefined && probeer({ soort: "ladetoren", dm: w }, "", t("box.ladetoren.dm"), "ladetoren-dm")} />
{@render foutOnder("ladetoren-dm")}
<label class="vink"><input type="checkbox" data-eg-ladetoren-lade checked={invoer.lade.aan} onchange={(e) => { const aan = e.currentTarget.checked; e.currentTarget.checked = invoer.lade.aan; probeer({ soort: "ladetoren", lade: aan ? {} : null }, "", t("box.ladetoren.lade"), "ladetoren-lade"); }} />{t("box.ladetoren.lade")}</label>
{@render foutOnder("ladetoren-lade")}
{#if invoer.lade.aan}
  <Getalveld id="ladetoren-ladevak" heel label={t("box.ladetoren.ladevak")} icoon="b-y" begrip="hoogte" waarde={invoer.lade.hoogte.waarde} weigering={foutVan("ladetoren-ladevak")}
    slot={invoer.lade.hoogte.vrij ? "vrij" : "berekend"} onslot={() => probeer({ soort: "ladetoren", lade: invoer.lade.hoogte.vrij ? {} : { hoogte: invoer.lade.hoogte.waarde } }, "", t("box.ladetoren.ladevak"), "ladetoren-ladevak")}
    onwijzig={(w) => w !== undefined && probeer({ soort: "ladetoren", lade: { hoogte: w } }, "", t("box.ladetoren.ladevak"), "ladetoren-ladevak")} />
  {@render foutOnder("ladetoren-ladevak")}
  <!-- LO1, GP4 (0.9.6, stap D; V582): de greep van de lade onderin: een lusje of een knop (het front ligt dan terug) -->
  <div class="rij" role="group" aria-label={t("box.ladetoren.greep")} data-eg-ladetoren-greep={invoer.lade.greep}>
    <span class="woord">{t("box.ladetoren.greep")}</span>
    {#each ["lusje", "knop"] as const as gk (gk)}
      <button type="button" class="chip" aria-pressed={invoer.lade.greep === gk} data-midden-greep={gk} data-tip={gk === "knop" ? vul(t("box.ladetoren.greep.tip"), { terug: getal(taal.huidig, middenLadeTerug("knop")) }) : undefined}
        onclick={() => invoer.lade.greep !== gk && probeer({ soort: "ladetoren", lade: { ...(invoer.lade.hoogte.vrij ? { hoogte: invoer.lade.hoogte.waarde } : {}), greep: gk } }, "", t("box.ladetoren.greep"), "ladetoren-greep")}>{t(`box.greep.${gk}`)}</button>
    {/each}
  </div>
  {@render foutOnder("ladetoren-greep")}
{/if}
<label class="vink"><input type="checkbox" data-eg-ladetoren-sluiting checked={invoer.sluiting} onchange={(e) => { const aan = e.currentTarget.checked; e.currentTarget.checked = invoer.sluiting; probeer({ soort: "ladetoren", sluiting: aan ? "penLus" : null }, "", t("box.ladetoren.sluiting")); }} />{t("box.ladetoren.sluiting")}</label>
