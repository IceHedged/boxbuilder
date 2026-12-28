<script lang="ts">
  // Plan 0.7, S7, N7 (RK1–RK5): de keuzes van een rij van kopieën. Een zwevend paneel op het canvas, zodat het
  // spookbeeld van de rij zichtbaar blijft (rood: past niet).
  import { t, taal } from "../../../i18n/taal.svelte";
  import { getal, vul, type Sleutel } from "../../../i18n";
  import type { Studio } from "./toestand.svelte";

  let { studio }: { studio: Studio } = $props();
  const vb = $derived(studio.rijResultaat);
  const rood = $derived(vb?.ok ? vb.v.plekken.filter((p) => p.fout).length : 0);
  const kan = $derived(Boolean(vb?.ok) && rood === 0);
  const g = (v: number) => getal(taal.huidig, v);
</script>

{#if studio.rij}
  {@const o = studio.rij.opties}
  <div class="rij bound-venster" role="dialog" aria-label={t("stab.rij.titel")}>
    <h3>{t("stab.rij.titel")}</h3>
    <p class="hint">{t("stab.rij.uitleg")}</p>
    <label>{t("stab.rij.aantal")} <input type="number" min="1" max="99" step="1" bind:value={o.n} /></label>
    <fieldset>
      <label><input type="radio" name="verdeling" value="gelijk" bind:group={o.verdeling} /> {t("stab.rij.gelijk")}</label>
      <label><input type="radio" name="verdeling" value="afstand" bind:group={o.verdeling} /> {t("stab.rij.afstand")}</label>
      {#if o.verdeling === "afstand"}<label class="in">{t("stab.rij.afstand")} <input type="number" min="0.5" step="0.5" bind:value={o.afstand} /> mm</label>{/if}
    </fieldset>
    <label>{t("stab.rij.kop")} <input type="number" min="0" step="0.5" bind:value={o.kop} /> mm</label>
    <label>{t("stab.rij.staart")} <input type="number" min="0" step="0.5" bind:value={o.staart} /> mm</label>
    <label><input type="checkbox" bind:checked={o.spiegelElkeTweede} /> {t("stab.rij.spiegelTweede")}</label>
    <label><input type="checkbox" bind:checked={o.spiegelMidden} /> {t("stab.rij.spiegelMidden")}</label>
    {#if vb && !vb.ok}
      <p class="fout" role="status">{vul(t(`stab.melding.fout.${vb.code}` as Sleutel), Object.fromEntries(Object.entries(vb.waarden).map(([k, v]) => [k, String(v)])))}</p>
    {:else if vb?.ok}
      {#if rood}<p class="fout" role="status">{vul(t("stab.rij.rood"), { n: String(rood) })}</p>{/if}
      {#each vb.v.afwijkingen as a (a.kopie)}<p class="klein">{vul(t("stab.rij.afwijking"), { k: String(a.kopie), mm: g(a.mm) })}</p>{/each}
    {/if}
    <div class="knoppen">
      <button onclick={() => (studio.rij = null)}>{t("stab.annuleren")}</button>
      <button class="primair" disabled={!kan} onclick={() => studio.plaatsRij(t("stab.rij.naam"))}>{t("stab.rij.plaatsen")}</button>
    </div>
  </div>
{/if}

<style>
  .rij {
    position: absolute;
    left: 0.8rem;
    bottom: 2rem;
    width: 19rem;
    max-height: calc(100% - 3rem);
    overflow-y: auto;
    background: var(--papier);
    color: var(--inkt);
    border: 1px solid var(--rand);
    border-radius: 6px;
    box-shadow: 0 4px 14px var(--schaduw);
    padding: 0.6rem 0.8rem;
    font-size: 0.85rem;
    z-index: 5;
  }
  h3 {
    margin: 0 0 0.3rem;
    font-size: 0.95rem;
  }
  label {
    display: block;
    margin: 0.2rem 0;
  }
  label.in {
    margin-left: 1.4rem;
  }
  input[type="number"] {
    width: 4.5rem;
  }
  fieldset {
    border: none;
    margin: 0.2rem 0;
    padding: 0;
  }
  .hint,
  .klein {
    color: var(--inkt-70);
    margin: 0.2rem 0;
    font-size: 0.8rem;
  }
  .fout {
    color: var(--inkt);
    border-left: 2px solid var(--vermiljoen);
    padding-left: 6px;
    margin: 0.3rem 0;
  }
  .knoppen {
    display: flex;
    justify-content: flex-end;
    gap: 0.4rem;
    margin-top: 0.5rem;
  }
</style>
