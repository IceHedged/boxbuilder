<script lang="ts">
  // Plan UI-vernieuwing, U4, WB2–WB4: een knop met alleen een icoon. Naam en sneltoets in de tooltip;
  // een knop zonder doel is grijs en noemt de reden (DM6). Een schakelaar die aan staat: inktvlak, papieren icoon.
  import Icoon from "./Icoon.svelte";

  let {
    icoon,
    tip,
    onclick,
    aan,
    grijs = null,
    maat = 28,
    icoonMaat,
    ...rest
  }: {
    icoon: string;
    tip: string;
    onclick?: (e: MouseEvent) => void;
    /** undefined: gewone knop; true/false: schakelaar */
    aan?: boolean;
    /** de reden waarom de knop grijs is (null = niet grijs) */
    grijs?: string | null;
    maat?: number;
    icoonMaat?: number;
    [k: string]: unknown;
  } = $props();
</script>

<button
  type="button"
  class="knop"
  class:aan
  style={`width:${maat}px;height:${maat}px`}
  aria-label={tip}
  aria-pressed={aan === undefined ? undefined : aan}
  data-tip={grijs ? `${tip} – ${grijs}` : tip}
  disabled={!!grijs}
  {onclick}
  {...rest}
><Icoon naam={icoon} maat={icoonMaat ?? Math.round(maat * 0.72)} /></button>

<style>
  .knop {
    display: grid;
    place-items: center;
    border: 0;
    border-radius: 3px;
    background: transparent;
    color: var(--inkt);
    padding: 0;
    flex: none;
    position: relative;
  }
  .knop:hover {
    background: var(--hover);
  }
  .knop.aan {
    background: var(--inkt);
    color: var(--papier);
  }
  .knop:disabled {
    color: var(--inkt-30);
    background: transparent;
    /* K1: in een klein venster (klasse bound-venster) dimt thema.css een uitgeschakelde kale knop; deze knop dimt zichzelf al */
    opacity: 1;
  }
  .knop:focus-visible {
    outline: 2px solid var(--vermiljoen);
    outline-offset: 1px;
  }
</style>
