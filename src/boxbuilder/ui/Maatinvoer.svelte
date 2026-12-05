<script lang="ts">
  // Bouwplan 0.8.4, 6.7 (MO4): typen op het model. Een klein getalveld op de plaats van een maatlabel; Enter zet de
  // waarde, Esc (of een klik ernaast) stopt zonder wijziging. Zelfde regels als het Getalveld (EV6, `getalregels.ts`):
  // een som mag, pijltjes en muiswiel 1 / Shift 10 / Alt 0,1, een fout houdt het veld open met de reden in de tooltip.
  // De pijltjes veranderen alleen het getal in dit veld; Enter zet het (SP6).
  import { onMount } from "svelte";
  import { getal } from "../../i18n";
  import { taal } from "../../i18n/taal.svelte";
  import { rekenSom } from "./som";
  import { leesGetal, stapGetal, type VeldOpModel } from "./getalregels";
  import { foutTekst } from "./getalfout";

  let { veld, x, y, sluit }: { veld: VeldOpModel; x: number; y: number; sluit: () => void } = $props();

  const opmaak = (w: number | undefined) => (w === undefined ? "" : getal(taal.huidig, w));
  // svelte-ignore state_referenced_locally
  let tekst = $state(opmaak(veld.waarde));
  let reden = $state("");
  let el: HTMLInputElement | undefined = $state();

  onMount(() => {
    el?.focus();
    el?.select();
  });

  function zet() {
    const r = leesGetal(tekst, veld);
    if ("fout" in r) {
      reden = foutTekst(r);
      return;
    }
    if (r.waarde !== veld.waarde) veld.onwijzig(r.waarde);
    sluit();
  }

  function stap(richting: 1 | -1, e: { shiftKey: boolean; altKey: boolean }) {
    const basis = rekenSom(tekst) ?? veld.waarde;
    if (basis === undefined) return;
    const n = stapGetal(basis, richting, e, veld);
    if (n === null) return;
    reden = "";
    tekst = opmaak(n);
  }

  function toets(e: KeyboardEvent) {
    // niets gaat door naar de Studio (sneltoetsen, Esc = kies niets)
    e.stopPropagation();
    if (e.key === "Enter") {
      e.preventDefault();
      zet();
    } else if (e.key === "Escape") {
      e.preventDefault();
      sluit();
    } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      stap(e.key === "ArrowUp" ? 1 : -1, e);
    }
  }

  function wiel(e: WheelEvent) {
    if (e.deltaY === 0) return;
    e.preventDefault();
    stap(e.deltaY < 0 ? 1 : -1, e);
  }
</script>

<span class="maatinvoer" class:fout={reden !== ""} style={`left:${x}px;top:${y}px`} data-tip={reden || undefined} data-maatinvoer>
  <input
    bind:this={el}
    type="text"
    inputmode={veld.soort === "aantal" ? "numeric" : "decimal"}
    autocomplete="off"
    aria-invalid={reden !== ""}
    value={tekst}
    oninput={(e) => {
      tekst = e.currentTarget.value;
      reden = "";
    }}
    onkeydown={toets}
    onwheel={wiel}
    onblur={sluit}
  />
</span>

<style>
  .maatinvoer {
    position: absolute;
    transform: translate(-50%, -50%);
    z-index: 3;
  }
  input {
    width: 72px;
    height: 24px;
    box-sizing: border-box;
    padding: 0 6px;
    font: inherit;
    font-size: 12px;
    font-variant-numeric: tabular-nums;
    text-align: center;
    color: var(--inkt);
    background: var(--papier);
    border: 1.5px solid var(--vermiljoen);
    border-radius: 3px;
    outline: none;
    box-shadow: 0 2px 6px var(--schaduw);
  }
  .fout input {
    border-width: 2px;
    color: var(--vermiljoen);
  }
</style>
