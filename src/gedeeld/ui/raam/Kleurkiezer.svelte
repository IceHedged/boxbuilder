<script lang="ts">
  // Controle 0.8.4: een kleurkiezer in de stijl van de app in plaats van <input type="color"> (het systeemvenster).
  // Een staal als knop; daaronder een lijst met stalen en een veld voor een hexkleur (#rrggbb). Esc of klikken ernaast sluit.
  import { plaats } from "../plaats";

  let { waarde, kies, label, grijs = false }: { waarde: string; kies: (kleur: string) => void; label: string; grijs?: boolean } = $props();

  // stalen voor papier en linnen: neutraal, warm, koel en diep (dit zijn papierkleuren voor het model, geen UI-kleuren)
  const STALEN = [
    "#ffffff", "#f4ecd8", "#e8dcc0", "#cbb994", "#9c8a6a", "#5e5444", "#2f2b26", "#000000",
    "#f2c6b4", "#e0876a", "#c0462e", "#8e2a1f", "#f3dc8a", "#d9a63a", "#a86f1e", "#6b4a1c",
    "#cfe0c3", "#8fb07c", "#4f7a4a", "#2e4a33", "#c6dbe6", "#7fa7c2", "#3d6a8f", "#1f3550",
    "#ddd0e6", "#a58ab8", "#6b4c85", "#3d2a4f",
  ];

  let open = $state(false);
  let knop = $state<HTMLButtonElement | null>(null);
  let vak = $state<HTMLDivElement | null>(null);
  let hex = $state("");
  const geldig = (x: string) => /^#[0-9a-f]{6}$/i.test(x);

  function openen() {
    if (grijs) return;
    hex = waarde;
    open = true;
  }
  function sluiten(focus = true) {
    open = false;
    if (focus) knop?.focus();
  }
  function neem(k: string) {
    kies(k.toLowerCase());
    sluiten();
  }
</script>

<svelte:window
  onkeydowncapture={(e) => {
    if (open && e.key === "Escape") {
      e.stopImmediatePropagation();
      e.preventDefault();
      sluiten();
    }
  }}
  onpointerdowncapture={(e) => {
    if (open && !knop?.contains(e.target as Node) && !vak?.contains(e.target as Node)) sluiten(false);
  }}
/>

<span class="kleurkiezer">
  <button
    bind:this={knop}
    type="button"
    class="staal"
    aria-label={label}
    aria-haspopup="dialog"
    aria-expanded={open}
    data-tip={label}
    data-kleur={waarde}
    disabled={grijs}
    style:background={waarde}
    onclick={() => (open ? sluiten() : openen())}
  ></button>
  {#if open}
    <div bind:this={vak} class="vak" role="dialog" aria-label={label} use:plaats>
      <div class="stalen">
        {#each STALEN as k (k)}
          <button type="button" class="klein" style:background={k} aria-label={k} aria-pressed={k === waarde.toLowerCase()} onclick={() => neem(k)}></button>
        {/each}
      </div>
      <form
        class="hex"
        onsubmit={(e) => {
          e.preventDefault();
          if (geldig(hex)) neem(hex);
        }}
      >
        <span class="voorbeeld" style:background={geldig(hex) ? hex : "transparent"}></span>
        <input type="text" bind:value={hex} maxlength="7" spellcheck="false" aria-label={`${label} (#rrggbb)`} aria-invalid={!geldig(hex)} />
        <button type="submit" class="ok" disabled={!geldig(hex)}>OK</button>
      </form>
    </div>
  {/if}
</span>

<style>
  .kleurkiezer {
    display: inline-flex;
  }
  .staal {
    width: 24px;
    height: 24px;
    padding: 0;
    border: 1px solid var(--rand);
    border-radius: 3px;
    cursor: pointer;
  }
  .staal:disabled {
    cursor: default;
    opacity: 0.6;
  }
  .vak {
    position: fixed;
    top: 0;
    left: 0;
    z-index: 1000;
    background: var(--papier);
    border: 1px solid var(--rand);
    box-shadow: 0 6px 18px var(--schaduw);
    padding: 8px;
  }
  .stalen {
    display: grid;
    grid-template-columns: repeat(8, 20px);
    gap: 4px;
  }
  .klein {
    width: 20px;
    height: 20px;
    padding: 0;
    /* IN1, CT2 (voorlopig): een staal in de kleur van het papier blijft in donker te zien; in licht --rand (TH9) */
    border: 1px solid var(--veld-rand);
    border-radius: 2px;
    cursor: pointer;
  }
  .klein[aria-pressed="true"] {
    outline: 2px solid var(--vermiljoen);
    outline-offset: 1px;
  }
  .hex {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-top: 8px;
  }
  .voorbeeld {
    width: 20px;
    height: 20px;
    border: 1px solid var(--veld-rand);
    border-radius: 2px;
  }
  .hex input {
    width: 80px;
    font: inherit;
    font-size: 13px;
    font-variant-numeric: tabular-nums;
    border: 1px solid var(--veld-rand);
    background: var(--papier);
    color: var(--inkt);
    padding: 2px 4px;
  }
  .hex input[aria-invalid="true"] {
    border-color: var(--vermiljoen);
  }
  .ok {
    font: inherit;
    font-size: 12px;
    border: 1px solid var(--rand);
    background: var(--papier);
    color: var(--inkt);
    padding: 2px 8px;
    cursor: pointer;
  }
  .ok:disabled {
    color: var(--inkt-30);
    cursor: default;
  }
</style>
