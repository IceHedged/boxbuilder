<script lang="ts">
  // KaftCraft, KC:UI5: een steekpatroon kiezen uit de Bibliotheek van StabApp: elke rugmaat een eigen regel, met een
  // tekening en een zoekveld.
  import { onMount } from "svelte";
  import { t } from "../../i18n/taal.svelte";
  import Dialoog from "../../gedeeld/ui/raam/Dialoog.svelte";
  import { laadPatronen, tekening, type Patroonregel } from "./patronen";

  let { nu, kies, sluit }: { nu: { naam: string; maat: number }; kies: (r: Patroonregel) => void; sluit: () => void } = $props();
  let lijst = $state.raw<Patroonregel[] | null>(null);
  let zoek = $state("");
  onMount(() => {
    void laadPatronen().then((l) => (lijst = l), (e: unknown) => {
      console.error(e);
      lijst = [];
    });
  });
  const zichtbaar = $derived((lijst ?? []).filter((r) => `${r.titel} ${r.patroon.name} ${r.maat}`.toLowerCase().includes(zoek.trim().toLowerCase())));
</script>

<Dialoog titel={t("kaft.patronen.titel")} {sluit} breedte={560}>
  <input type="search" aria-label={t("kaft.patronen.zoek")} placeholder={t("kaft.patronen.zoek")} bind:value={zoek} />
  <ul>
    {#each zichtbaar as r (`${r.patroon.name}/${r.maat}`)}
      {@const m = tekening(r)}
      <li>
        <button type="button" data-patroon={r.patroon.name} data-maat={r.maat} aria-current={r.patroon.name === nu.naam && r.maat === nu.maat} onclick={() => kies(r)}>
          <svg viewBox={`0 0 ${m.b} ${m.h}`} aria-hidden="true"><rect width={m.b} height={m.h} /><path d={m.pad} /></svg>
          <span>{r.titel}</span><span class="maat">{r.maat} mm</span>
        </button>
      </li>
    {:else}
      {#if lijst}<li class="leeg">{t(lijst.length ? "kaft.patronen.niets" : "kaft.patronen.leeg")}</li>{/if}
    {/each}
  </ul>
</Dialoog>

<style>
  input {
    width: 100%;
    height: 30px;
    box-sizing: border-box;
  }
  ul {
    list-style: none;
    margin: 10px 0 0;
    padding: 0;
    max-height: min(420px, 60vh);
    overflow: auto;
  }
  button {
    width: 100%;
    display: grid;
    grid-template-columns: 110px 1fr auto;
    gap: 12px;
    align-items: center;
    min-height: 44px;
    padding: 4px 10px;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-align: left;
  }
  button:hover {
    background: var(--hover);
  }
  button:focus-visible {
    outline: 2px solid var(--vermiljoen);
    outline-offset: -2px;
  }
  button[aria-current="true"] {
    background: var(--verm-zacht);
    box-shadow: inset 2px 0 var(--vermiljoen);
  }
  svg {
    width: 110px;
    height: 34px;
  }
  path,
  rect {
    fill: none;
    vector-effect: non-scaling-stroke;
  }
  path {
    stroke: var(--inkt);
    stroke-width: 1.5;
  }
  rect {
    stroke: var(--rand);
  }
  .maat {
    color: var(--inkt-70);
    font-variant-numeric: tabular-nums;
  }
  .leeg {
    padding: 12px 10px;
    color: var(--inkt-70);
  }
</style>
