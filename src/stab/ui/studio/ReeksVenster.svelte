<script lang="ts">
  // Plan UI-vernieuwing, 2.4: het venster Reeks. De reeks als lijst (in de taal van het scherm); een klik op een stap kiest
  // de draad op het canvas; in de simulatie volgt de lijst de schuif (NS5). Bovenaan de draadlengte, onderaan inklapbaar
  // het voorbeeld van de gekozen stap (het vakje van het stappenblad, G6).
  import { t } from "../../../i18n/taal.svelte";
  import type { Analyse, Studio } from "./toestand.svelte";
  import Zwevend from "../../../gedeeld/ui/raam/Zwevend.svelte";
  import Icoon from "../../../gedeeld/ui/raam/Icoon.svelte";
  import { getoondeStap, kiesStap, vakjeVan } from "./stapkeuze";

  let { studio, analyse, sluit, doorzichtig = true }: { studio: Studio; analyse: Analyse; sluit: () => void; doorzichtig?: boolean } = $props();
  const regels = $derived(analyse.reeks ? analyse.reeks.split("\n") : []);
  const nu = $derived(getoondeStap(studio, analyse));
  const vakje = $derived((void studio.rev, vakjeVan(studio, analyse, nu)));
  let ingeklapt = $state(false);
  let lijst = $state<HTMLDivElement | null>(null);
  $effect(() => {
    const k = nu;
    if (k === null || !lijst) return;
    const el = lijst.querySelector(`[data-stap="${k}"]`) as HTMLElement | null;
    if (el) lijst.scrollTop = el.offsetTop - lijst.clientHeight / 2;
  });
</script>

<Zwevend sleutel="reeks" titel={t("stab.p.reeks")} woord={t("stab.p.reeks")} x={92} y={8} breedte={300} hoogte={480} {doorzichtig} {sluit}>
  <div class="kop" data-tip={t("stab.ui.draadTip")}>
    <Icoon naam="rope" maat={14} />
    <span>{analyse.draadCm !== null ? `${analyse.draadCm} cm` : "–"}</span>
    <span class="zacht">{analyse.steps.length ? `${analyse.steps.length} ${t("stab.ui.stappen")}` : ""}</span>
  </div>
  <div class="lijst" bind:this={lijst}>
    {#if !analyse.reeks}
      <p class="zacht leeg">{t("stab.p.nogNietNaaibaar")}</p>
    {:else}
      {#each regels as r, i (i)}
        {@const m = /^(?:Step|Stap) (\d+):/.exec(r)}
        {#if m}
          <button type="button" class="stapregel" class:nu={Number(m[1]) === nu} data-stap={m[1]}
            onclick={() => (studio.sim ? studio.naarStap(Number(m[1]), analyse.steps.length) : kiesStap(studio, analyse, Number(m[1])))}>{r}</button>
        {:else if r.trim()}
          <div class="regel">{r}</div>
        {/if}
      {/each}
    {/if}
  </div>
  <div class="bodem">
    <button type="button" class="inklap" aria-expanded={!ingeklapt} onclick={() => (ingeklapt = !ingeklapt)}>
      <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" style={ingeklapt ? "transform:rotate(-90deg)" : ""}><path d="M2.5 4.5h7L6 8.5z" fill="currentColor" /></svg>
      {t("stab.p.stapvoorbeeld")}{vakje ? ` ${vakje.label}` : ""}
    </button>
    {#if !ingeklapt && vakje}<div class="vakje" data-stap={vakje.label}>{@html vakje.svg}</div>{/if}
  </div>
</Zwevend>

<style>
  .kop {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 6px 8px;
    border-bottom: 1px solid var(--rand);
    font-size: 12px;
    font-variant-numeric: tabular-nums;
  }
  .kop .zacht {
    margin-left: auto;
  }
  .zacht {
    color: var(--inkt-70);
  }
  .leeg {
    padding: 8px;
    margin: 0;
  }
  .lijst {
    flex: 1;
    min-height: 0;
    overflow: auto;
    font-size: 12px;
    padding: 4px 0;
  }
  .regel {
    padding: 2px 8px;
    color: var(--inkt-70);
  }
  .stapregel {
    display: block;
    width: 100%;
    border: 0;
    background: none;
    font: inherit;
    color: inherit;
    text-align: left;
    padding: 2px 8px;
  }
  .stapregel:hover {
    background: var(--hover);
  }
  .stapregel.nu {
    background: var(--verm-zacht);
    box-shadow: inset 2px 0 var(--vermiljoen);
  }
  .bodem {
    border-top: 1px solid var(--rand);
    padding: 4px 8px 8px;
  }
  .inklap {
    display: flex;
    align-items: center;
    gap: 4px;
    border: 0;
    background: none;
    font: inherit;
    font-weight: 700;
    color: var(--inkt-70);
    padding: 2px 0;
  }
  .vakje :global(svg) {
    width: 100%;
    height: auto;
    border: 1px solid var(--rand);
    /* IN2: het vakje van een stap is een vel (vaste kleuren uit teken/) */
    background: var(--vel);
  }
</style>
