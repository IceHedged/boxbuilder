<script lang="ts">
  // Plan UI-vernieuwing, 4.1: een dropdown (icoonkolom 20 px, naam, sneltoets; groepen met een lijn; submenu met ▸).
  import Icoon from "./Icoon.svelte";
  import Self from "./Dropdown.svelte";
  import type { MenuRegel } from "./menu";
  import { plaats } from "../../../gedeeld/ui/plaats";

  let { regels, sluit, rechts = false, sub = false, punt }: { regels: MenuRegel[]; sluit: () => void; rechts?: boolean; sub?: boolean; punt?: { x: number; y: number } } = $props();
  let open = $state<number | null>(null);
  // A2/A3: de lijst is een popup onder de knop (zie plaats.ts); een submenu blijft bij zijn regel
  const laat = (el: HTMLElement) => (sub ? undefined : plaats(el, { rechts, punt }));
</script>

<!-- A4: Esc sluit de lijst (en gaat niet verder naar het scherm) -->
<svelte:window
  onkeydowncapture={(e) => {
    if (!sub && e.key === "Escape") {
      e.stopImmediatePropagation();
      e.preventDefault();
      sluit();
    }
  }}
/>

<div class="dropdown" class:rechts class:sub role="menu" use:laat>
  {#each regels as r, i (i)}
    {#if r === "-"}
      <hr />
    {:else if "inhoud" in r}
      {@render r.inhoud()}
    {:else}
      <button
        type="button"
        class="regel"
        class:lezen={r.lezen}
        role="menuitem"
        aria-disabled={r.grijs ? "true" : undefined}
        aria-haspopup={r.sub ? "true" : undefined}
        data-tip={r.grijs || r.tip || undefined}
        onmouseenter={() => (open = r.sub ? i : null)}
        onclick={(e) => {
          e.stopPropagation();
          if (r.grijs || r.lezen) return;
          if (r.sub) {
            open = open === i ? null : i;
            return;
          }
          sluit();
          r.doe?.();
        }}
      >
        <span class="kolom">{#if r.vink}<Icoon naam="goed" maat={16} />{:else if r.icoon}<Icoon naam={r.icoon} maat={16} />{/if}</span>
        <span class="naam">{r.naam}</span>
        <span class="toets">{r.toets ?? ""}</span>
        <span class="pijl">{#if r.sub}<svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M4.5 2.5v7L8.5 6z" fill="currentColor" /></svg>{/if}</span>
        {#if r.sub && open === i}<Self regels={r.sub} {sluit} sub {rechts} />{/if}
      </button>
    {/if}
  {/each}
</div>

<style>
  .dropdown {
    position: fixed;
    top: 0;
    left: 0;
    z-index: 1000;
    max-height: calc(100vh - 8px);
    overflow: visible;
    min-width: 250px;
    background: var(--papier);
    border: 1px solid var(--rand);
    box-shadow: 0 6px 18px var(--schaduw);
    padding: 4px 0;
    color: var(--inkt);
    font-size: 13px;
    text-align: left;
  }
  .dropdown.rechts {
    left: auto;
    right: 0;
  }
  .dropdown.sub {
    position: absolute;
    top: -5px;
    left: 100%;
  }
  .dropdown.sub.rechts {
    left: auto;
    right: 100%;
  }
  .regel {
    display: grid;
    grid-template-columns: 20px 1fr auto 12px;
    align-items: center;
    gap: 8px;
    width: 100%;
    height: 26px;
    padding: 0 10px 0 8px;
    border: 0;
    background: transparent;
    font: inherit;
    color: inherit;
    text-align: left;
    white-space: nowrap;
    position: relative;
  }
  .regel:hover {
    background: var(--hover);
  }
  .regel.lezen:hover {
    background: transparent;
  }
  .regel[aria-disabled="true"] {
    color: var(--inkt-30);
  }
  .toets {
    color: var(--inkt-55);
    font-size: 12px;
    font-variant-numeric: tabular-nums;
  }
  .regel[aria-disabled="true"] .toets {
    color: var(--inkt-30);
  }
  .kolom {
    display: grid;
    place-items: center;
  }
  hr {
    border: 0;
    border-top: 1px solid var(--rand);
    margin: 4px 0;
  }
</style>
