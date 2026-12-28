<script lang="ts">
  // Plan 0.7.2, deel H (MI1, MI2): het venster "Motief invoegen": de motiefbibliotheek, alleen geldige motieven,
  // met miniatuur, naam en tags; zoeken op naam en tag. Een keuze start het spook op het canvas (MI3).
  import { t } from "../../../i18n/taal.svelte";
  import { Motieven, type Motief } from "../../bibliotheek/bibliotheek";
  import { expand } from "../../kern/patroon";
  import { tinyPattern } from "../../kern/motief";
  import { schetsSvg } from "../../teken/schets";
  import type { Studio } from "./toestand.svelte";

  let { studio }: { studio: Studio } = $props();

  let motieven = $state.raw<Motief[] | null>(null);
  let zoek = $state("");

  $effect(() => {
    if (!studio.kiesMotief || !studio.bib) return;
    motieven = null;
    zoek = "";
    void new Motieven(studio.bib.fs, studio.motiefMap).alle().then((m) => (motieven = m));
  });

  /** MI2: alleen geldige motieven; zoeken op naam, titel en tag (zonder hoofdletters). */
  const lijst = $derived.by(() => {
    const q = zoek.trim().toLowerCase();
    return (motieven ?? []).filter((m) => m.geldig === true && m.data && (!q || [m.stam, m.titel, ...m.tags].some((x) => x.toLowerCase().includes(q))));
  });
  function mini(m: Motief): string {
    try {
      return m.data ? schetsSvg(expand(tinyPattern(m.data, 3), 210), [0, 210], 3, false, false) : "";
    } catch {
      return "";
    }
  }
  function kies(m: Motief) {
    if (m.data) studio.startMotiefInvoegen(m.data);
  }
  function toets(e: KeyboardEvent) {
    if (e.key === "Escape" && studio.kiesMotief) {
      e.stopPropagation();
      studio.kiesMotief = false;
    }
  }
</script>

<svelte:window onkeydowncapture={toets} />

{#if studio.kiesMotief}
  <div class="dialoog" role="dialog" aria-label={t("stab.studio.motiefInvoegen.titel")}>
    <div class="vak bound-venster">
      <h3>{t("stab.studio.motiefInvoegen.titel")}</h3>
      <input type="search" bind:value={zoek} placeholder={t("stab.studio.motiefInvoegen.zoek")} aria-label={t("stab.studio.motiefInvoegen.zoek")} />
      {#if motieven === null}
        <p class="stil">{t("stab.studio.motiefInvoegen.laden")}</p>
      {:else if !lijst.length}
        <p class="stil">{t("stab.studio.motiefInvoegen.leeg")}</p>
      {:else}
        <ul class="kaarten">
          {#each lijst as m (m.pad)}
            <li>
              <button class="kaart" data-motief-kies={m.stam} onclick={() => kies(m)}>
                <span class="mini">{@html mini(m)}</span>
                <strong>{m.titel}</strong>
                {#if m.tags.length}<span class="tags">{m.tags.join(", ")}</span>{/if}
              </button>
            </li>
          {/each}
        </ul>
      {/if}
      <div class="knoppen"><button onclick={() => (studio.kiesMotief = false)}>{t("stab.annuleren")}</button></div>
    </div>
  </div>
{/if}

<style>
  .dialoog {
    position: fixed;
    inset: 0;
    /* TH7: de sluier is in donker zwart, niet een mengsel van inkt */
    background: var(--sluier);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 20;
  }
  .vak {
    background: var(--papier);
    color: var(--inkt);
    /* TH7, TH9: haarlijn om het zwevende vlak; in licht doorzichtig (de vorm van het venster valt buiten besluit K1) */
    box-shadow: 0 0 0 1px var(--tip-rand);
    border-radius: 4px;
    padding: 1rem 1.3rem;
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
    width: min(46rem, 92vw);
    max-height: 80vh;
  }
  h3 {
    margin: 0;
  }
  .kaarten {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(11rem, 1fr));
    gap: 0.6rem;
    overflow-y: auto;
  }
  .kaart {
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.2rem;
    /* K1: een kaart is hoger dan een knop van 28 px; rand, vlak en tekst komen van het venster */
    height: auto;
    padding: 0.5rem;
    text-align: left;
  }
  .mini {
    display: block;
    width: 100%;
    height: 3.5rem;
    overflow: hidden;
  }
  .mini :global(svg) {
    width: 100%;
    height: 100%;
  }
  .tags,
  .stil {
    color: var(--inkt-70);
    font-size: 0.8rem;
  }
  .knoppen {
    display: flex;
    justify-content: flex-end;
  }
</style>
