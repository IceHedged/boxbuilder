<script lang="ts">
  // KaftCraft: een groep in het zijpaneel die open en dicht kan. Met het penseel in de hand legt een klik op de kop het
  // papier op het deel (KC:KB20); het pijltje opent en sluit de groep.
  import type { Snippet } from "svelte";
  import type { Kaftstaat } from "./staat.svelte";

  let {
    k,
    id,
    kop,
    sam = "",
    verf = false,
    schakel,
    children,
  }: {
    k: Kaftstaat;
    id: string;
    kop: string;
    /** de samenvatting rechts in de kop */
    sam?: string;
    /** dit deel neemt het penseel aan */
    verf?: boolean;
    schakel?: { aan: boolean; zet: (aan: boolean) => void };
    children: Snippet;
  } = $props();

  let el = $state<HTMLDetailsElement | null>(null);
  const open = $derived(k.open.includes(id));
  const gekozen = $derived(k.sel === id);
  // een deel dat in 3D gekozen wordt, schuift in beeld
  $effect(() => {
    if (gekozen && k.flits) el?.scrollIntoView({ block: "nearest" });
  });
  function klik(e: MouseEvent & { currentTarget: HTMLElement }) {
    if ((e.target as HTMLElement).closest("input")) return;
    e.preventDefault(); // `open` komt uit de staat, niet van de browser
    const pijl = e.detail === 0 || e.clientX - e.currentTarget.getBoundingClientRect().left <= 28;
    if (verf && k.penseel && !pijl) return void k.verf(id);
    k.open = open ? k.open.filter((q) => q !== id) : [...k.open, id];
  }
</script>

<details {open} class:gekozen data-groep={id} bind:this={el}>
  <summary class:neemt={verf && !!k.penseel} onclick={klik}>
    <span class="naam">{kop}</span><span class="sam">{sam}</span>
    {#if schakel}<input type="checkbox" aria-label={kop} checked={schakel.aan} onchange={(e) => schakel.zet(e.currentTarget.checked)} />{/if}
  </summary>
  {#if open}<div class="rijen">{@render children()}</div>{/if}
</details>

<style>
  details {
    border-bottom: 1px solid var(--rand);
  }
  summary {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 38px;
    padding: 0 12px;
    font-weight: 700;
    cursor: pointer;
    list-style: none;
  }
  summary::-webkit-details-marker {
    display: none;
  }
  summary::before {
    content: "";
    flex: none;
    width: 6px;
    height: 6px;
    margin: 0 2px;
    border: solid var(--inkt);
    border-width: 0 2px 2px 0;
    transform: rotate(-45deg);
  }
  details[open] > summary::before {
    transform: rotate(45deg);
  }
  summary:hover {
    background: var(--hover);
  }
  summary:focus-visible {
    outline: 2px solid var(--vermiljoen);
    outline-offset: -2px;
  }
  summary.neemt {
    cursor: crosshair;
  }
  .gekozen > summary {
    background: var(--verm-zacht);
    box-shadow: inset 2px 0 var(--vermiljoen);
  }
  .naam {
    white-space: nowrap;
  }
  .sam {
    margin-left: auto;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-weight: 400;
    font-size: 12px;
    color: var(--inkt-70);
    font-variant-numeric: tabular-nums;
  }
  input {
    flex: none;
    width: 18px;
    height: 18px;
    margin: 0;
    accent-color: var(--inkt);
  }
  .rijen {
    display: grid;
    gap: 5px;
    padding: 2px 14px 12px 28px;
  }
</style>
