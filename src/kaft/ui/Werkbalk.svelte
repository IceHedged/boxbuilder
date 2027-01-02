<script lang="ts">
  // KaftCraft: de werkbalk (KC:UI2): het patroon, de weergave (KC:KB18), reliëf, het aanzicht, ongedaan maken en exporteren.
  import Icoon from "../../gedeeld/ui/raam/Icoon.svelte";
  import Knop from "../../gedeeld/ui/raam/Knop.svelte";
  import { t } from "../../i18n/taal.svelte";
  import { titelVan } from "../kern/doos";
  import type { Kaftbeeld, Zicht } from "./beeld.svelte";
  import { naarRelief } from "./reliefacties";
  import type { Blik, Kaftstaat } from "./staat.svelte";

  let { k, beeld, kiesPatroon, zetBlik, exporteer, doosOpslaan }: { k: Kaftstaat; beeld: Kaftbeeld; kiesPatroon: () => void; zetBlik: (b: Blik) => void; exporteer: () => void; doosOpslaan: () => void } = $props();
  const BLIKKEN: [Blik, string][] = [["samen", "M3 9v11h18V9M8 15V4h8v11z"], ["boek", "M6 3h13v18H6zM10 3v18M6 7h4M6 12h4M6 17h4"], ["doos", "M3 10v11h18V10zM3 10l3-7h12l3 7"]];
  const ZICHTEN: [Exclude<Zicht, "rechts">, string][] = [["voor", "omslag"], ["rug", "b-dikte"], ["achter", "achterkant"], ["boven", "bovenaanzicht"]];
</script>

<div class="werkbalk" role="toolbar" aria-label={t("kaft.naam")}>
  <button type="button" class="patroon" data-tip={t("kaft.menu.patroon")} data-patroonknop onclick={kiesPatroon}><Icoon naam="patterns" maat={18} /><span>{titelVan(k.S)} · {k.S.maat}</span></button>
  <span class="streep"></span>
  <div class="groep" role="group" aria-label={t("kaft.blik.weergave")}>
    {#each BLIKKEN as [b, pad] (b)}
      <button type="button" aria-pressed={k.blik === b} aria-label={t(`kaft.blik.${b}`)} data-tip={t(`kaft.blik.${b}`)} onclick={() => zetBlik(b)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={pad} /></svg><span class="woord">{t(`kaft.blik.${b}`)}</span></button>
    {/each}
  </div>
  <button type="button" class="los" aria-label={t("kaft.relief.kop")} data-tip={t("kaft.relief.kop")} onclick={() => naarRelief(k, beeld)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 7h5l2 6h6l2-6h5M2 18h20" /></svg><span class="woord">{t("kaft.relief.kop")}</span></button>
  <span class="streep"></span>
  <div class="groep">
    {#each ZICHTEN as [z, icoon] (z)}<button type="button" aria-label={t(`kaft.zicht.${z}`)} data-tip={t(`kaft.zicht.${z}`)} onclick={() => beeld.zicht(z)}><Icoon naam={icoon} maat={18} /><span class="aanzicht">{t(`kaft.zicht.${z}`)}</span></button>{/each}
  </div>
  <Knop icoon="fit_to_frame" tip={`${t("kaft.zicht.passend")} (Ctrl+0)`} onclick={() => beeld.passend()} />
  <Knop icoon="maten-tonen" tip={`${t("kaft.zicht.maten")} (M)`} aan={k.maten} onclick={() => (k.maten = !k.maten)} />
  <Knop icoon="raster" tip={t("kaft.zicht.raster")} aan={k.raster} onclick={() => (k.raster = !k.raster)} />
  <span class="vul"></span>
  <Knop icoon="undo" tip={`${t("kaft.menu.ongedaan")} (Ctrl+Z)`} disabled={!k.kanTerug} onclick={() => k.ongedaan()} />
  <Knop icoon="redo" tip={`${t("kaft.menu.opnieuw")} (Ctrl+Y)`} disabled={!k.kanOpnieuw} onclick={() => k.opnieuw()} />
  {#if k.blik === "doos"}
    <button type="button" class="primair" onclick={doosOpslaan}><Icoon naam="save" maat={18} /><span>{t("kaft.doos.opslaan")}</span></button>
  {:else}
    <button type="button" class="primair" onclick={exporteer}><Icoon naam="export" maat={18} /><span>{t("kaft.uit.titel")}</span></button>
  {/if}
</div>

<style>
  .werkbalk {
    display: flex;
    align-items: center;
    gap: 6px;
    height: 38px;
    padding: 0 8px;
    background: var(--balk);
    border-bottom: 1px solid var(--rand);
    min-width: 0;
  }
  button {
    font: inherit;
    color: inherit;
    white-space: nowrap;
  }
  .werkbalk > button,
  .groep button {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .patroon,
  .los {
    height: 28px;
    padding: 0 9px;
    border: 1px solid var(--rand);
    border-radius: 3px;
    background: var(--papier);
  }
  .patroon {
    min-width: 0;
    max-width: 290px;
    font-weight: 700;
  }
  .patroon span {
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .groep {
    display: flex;
    padding: 1px;
    border: 1px solid var(--rand);
    border-radius: 3px;
    background: var(--papier);
  }
  .groep button {
    height: 24px;
    padding: 0 9px;
    border: 0;
    border-radius: 2px;
    background: none;
  }
  .werkbalk > button:not(.primair):hover,
  .groep button:hover {
    background: var(--hover);
  }
  .groep button[aria-pressed="true"] {
    background: var(--inkt);
    color: var(--papier);
  }
  button:focus-visible {
    outline: 2px solid var(--vermiljoen);
    outline-offset: 1px;
  }
  .primair {
    height: 28px;
    padding: 0 12px 0 9px;
    border: 0;
    border-radius: 3px;
    background: var(--inkt);
    color: var(--papier);
    font-weight: 700;
  }
  svg {
    width: 18px;
    height: 18px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
  }
  .streep {
    width: 1px;
    height: 18px;
    margin: 0 4px;
    background: var(--rand);
  }
  .vul {
    flex: 1;
  }
  @media (max-width: 1400px) {
    .aanzicht {
      display: none;
    }
  }
  @media (max-width: 1100px) {
    .woord {
      display: none;
    }
  }
</style>
