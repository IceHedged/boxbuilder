<script lang="ts" module>
  export type Keuze = { waarde: string; tekst: string; kleur?: string };
</script>

<script lang="ts">
  // Controle 0.8.4: een keuzelijst in de stijl van de app in plaats van de <select> van het systeem. Een knop met de
  // huidige keuze en ▾; de lijst ligt vast onder de knop (plaats.ts), zoals de dropdowns van de menubalk (4.1).
  // Toetsen: pijlen, Home/End, Enter of spatie kiest, Esc sluit.
  import Icoon from "./Icoon.svelte";
  import { plaats } from "../plaats";

  let {
    waarde,
    opties,
    kies,
    label,
    grijs = false,
    tip,
    testid,
  }: { waarde: string; opties: Keuze[]; kies: (w: string) => void; label: string; grijs?: boolean; tip?: string; testid?: string } = $props();

  let open = $state(false);
  let actief = $state(0);
  let knop = $state<HTMLButtonElement | null>(null);
  let lijst = $state<HTMLDivElement | null>(null);
  const id = `keuzelijst-${Math.random().toString(36).slice(2, 9)}`;

  const huidig = $derived(opties.find((o) => o.waarde === waarde));

  function openen() {
    if (grijs || !opties.length) return;
    actief = Math.max(0, opties.findIndex((o) => o.waarde === waarde));
    open = true;
  }
  function sluiten(focus = true) {
    open = false;
    if (focus) knop?.focus();
  }
  function kiesOptie(i: number) {
    const o = opties[i];
    sluiten();
    if (o && o.waarde !== waarde) kies(o.waarde);
  }

  function toets(e: KeyboardEvent) {
    if (grijs) return;
    const n = opties.length;
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
        e.preventDefault();
        openen();
      }
      return;
    }
    if (e.key === "ArrowDown") actief = (actief + 1) % n;
    else if (e.key === "ArrowUp") actief = (actief - 1 + n) % n;
    else if (e.key === "Home") actief = 0;
    else if (e.key === "End") actief = n - 1;
    else if (e.key === "Enter" || e.key === " ") kiesOptie(actief);
    else if (e.key === "Tab") return sluiten(false);
    else return;
    e.preventDefault();
  }

  const laat = (el: HTMLElement) => {
    el.style.minWidth = `${knop?.offsetWidth ?? 0}px`;
    plaats(el);
    el.querySelector<HTMLElement>("[aria-selected=true]")?.scrollIntoView({ block: "nearest" });
  };
</script>

<!-- Esc sluit de lijst (en gaat niet verder naar het venster of het scherm); klikken ernaast sluit hem ook -->
<svelte:window
  onkeydowncapture={(e) => {
    if (open && e.key === "Escape") {
      e.stopImmediatePropagation();
      e.preventDefault();
      sluiten();
    }
  }}
  onpointerdowncapture={(e) => {
    if (open && !knop?.contains(e.target as Node) && !lijst?.contains(e.target as Node)) sluiten(false);
  }}
/>

<span class="keuzelijst">
  <button
    bind:this={knop}
    type="button"
    class="knop"
    role="combobox"
    aria-label={label}
    aria-expanded={open}
    aria-controls={id}
    aria-haspopup="listbox"
    aria-disabled={grijs ? "true" : undefined}
    disabled={grijs}
    data-waarde={waarde}
    data-testid={testid}
    data-tip={tip}
    onclick={() => (open ? sluiten() : openen())}
    onkeydown={toets}
  >
    {#if huidig?.kleur}<span class="stip" style:background={huidig.kleur}></span>{/if}
    <span class="tekst">{huidig?.tekst ?? ""}</span>
    <svg class="pijl" viewBox="0 0 12 12" width="10" height="10" aria-hidden="true"><path d="M2.5 4.5h7L6 8.5z" fill="currentColor" /></svg>
  </button>
  {#if open}
    <div bind:this={lijst} class="lijst" role="listbox" {id} aria-label={label} use:laat>
      {#each opties as o, i (o.waarde)}
        <div
          class="optie"
          class:actief={i === actief}
          role="option"
          tabindex="-1"
          aria-selected={o.waarde === waarde}
          onmouseenter={() => (actief = i)}
          onclick={(e) => {
            // de lijst kan binnen een <label> staan: de klik gaat niet door naar de knop (die de lijst weer zou openen)
            e.preventDefault();
            e.stopPropagation();
            kiesOptie(i);
          }}
          onkeydown={() => {}}
        >
          <span class="kolom">{#if o.waarde === waarde}<Icoon naam="goed" maat={16} />{/if}</span>
          {#if o.kleur}<span class="stip" style:background={o.kleur}></span>{/if}
          <span class="naam">{o.tekst}</span>
        </div>
      {/each}
    </div>
  {/if}
</span>

<style>
  .keuzelijst {
    display: inline-flex;
    min-width: 0;
  }
  .knop {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
    max-width: 100%;
    height: 24px;
    padding: 0 6px 0 8px;
    border: 1px solid var(--rand);
    border-radius: 3px;
    background: var(--papier);
    color: var(--inkt);
    font: inherit;
    font-size: 13px;
    text-align: left;
    cursor: pointer;
  }
  .knop:hover:not(:disabled) {
    background: var(--hover);
  }
  .knop[aria-expanded="true"] {
    border-color: var(--inkt-55);
  }
  .knop:disabled {
    color: var(--inkt-30);
    cursor: default;
    /* K1: in een klein venster (klasse bound-venster) dimt thema.css een uitgeschakelde kale knop; deze knop dimt zichzelf al */
    opacity: 1;
  }
  .tekst {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .pijl {
    flex: none;
    color: var(--inkt-55);
  }
  .stip {
    flex: none;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    border: 1px solid var(--rand);
  }
  .lijst {
    position: fixed;
    top: 0;
    left: 0;
    z-index: 1000;
    max-height: min(320px, calc(100vh - 8px));
    overflow-y: auto;
    background: var(--papier);
    border: 1px solid var(--rand);
    box-shadow: 0 6px 18px var(--schaduw);
    padding: 4px 0;
    color: var(--inkt);
    font-size: 13px;
  }
  .optie {
    display: flex;
    align-items: center;
    gap: 8px;
    height: 26px;
    padding: 0 12px 0 8px;
    white-space: nowrap;
    cursor: pointer;
  }
  .optie.actief {
    background: var(--hover);
  }
  .kolom {
    display: grid;
    place-items: center;
    width: 20px;
    flex: none;
  }
</style>
