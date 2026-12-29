<script lang="ts" module>
  /** Controle 0.8.4 (gebruiker): het staal toont het papier op schaal 1:10 (96 dpi: 96/25,4 CSS-px per mm, gedeeld
   *  door 10), zodat het patroon zichtbaar is in een staal van 34 px (ware grootte toonde maar 9 mm). */
  export const SCHAAL = 10;
  export const PX_PER_MM = 96 / 25.4 / SCHAAL;
</script>

<script lang="ts">
  // H16.6 (plan 0.5, PS1–PS7): één palet voor alle templates, in het zwevende venster Palet (6.8).
  // Controle 0.8.4 (gebruiker): de vorm van de mockup (bb.css .stalen): een raster van stalen van 34 px, daarna de
  // knoppen Papier toevoegen en Gum, en de naam van het gekozen papier eronder. Een staal toont het papier op schaal
  // 1:10 (PX_PER_MM), uitgesneden uit het midden; een papier
  // zonder scan toont zijn kleur. Klik op een staal = penseel aan (PS4); 1–5 = rollen, 0 = gum, Esc = uit.
  import { staat } from "./staat.svelte";
  import { t } from "../../i18n/taal.svelte";
  import { GUM, palet, penseelVoorToets, voegPapierToe } from "../kern/bekleding/palet";
  import type { Ontwerp, Papiersoort } from "../kern/ontwerp";
  import PapierMenu from "./PapierMenu.svelte";
  import Icoon from "../../gedeeld/ui/raam/Icoon.svelte";
  import { bib, vraagTegel } from "./bibliotheekopslag.svelte";
  import { regelVan } from "../kern/papierlade";

  const rollen = $derived(palet(staat.ontwerp));

  function kies(id: string) {
    staat.penseel = staat.penseel === id ? null : id;
  }

  // PB13 (plan 0.8.2): "Papier toevoegen" opent een menu: nieuw papier (kleur) of uit de bibliotheek
  let menu = $state(false);

  function toevoegen() {
    const { ontwerp, id } = voegPapierToe($state.snapshot(staat.ontwerp) as Ontwerp);
    staat.ontwerp = ontwerp;
    staat.penseel = id;
  }

  /** De scan op schaal, het midden zichtbaar; zonder maat in de bibliotheek: passend (cover). */
  function beeld(p: Papiersoort): { url: string; maat: string } | null {
    const r = regelVan(bib.regels, p.bibliotheek);
    const url = p.bibliotheek ? bib.urls[r?.id ?? p.bibliotheek] : undefined;
    if (!url) return null;
    // PL5: de tegel van de lade vult het hele staal, zonder eigen uitsnede, schaal of draaiing
    if (r?.lade) return { url, maat: "100% 100%" };
    const maat = r && r.breedte > 0 && r.hoogte > 0 ? `${r.breedte * PX_PER_MM}px ${r.hoogte * PX_PER_MM}px` : "cover";
    return { url, maat };
  }

  // PL5: de tegels van de papieren uit de lade
  $effect(() => {
    for (const p of rollen) vraagTegel(p.bibliotheek);
  });

  const tip = (naam: string, i: number) => (i < 5 ? `${naam} (${i + 1})` : naam);
  const gekozenNaam = $derived(staat.penseel === GUM ? t("palet.gum") : rollen.find((p) => p.id === staat.penseel)?.naam ?? "");

  /** PS4: sneltoetsen, niet tijdens typen in een veld. */
  function toets(e: KeyboardEvent) {
    const doel = e.target as HTMLElement | null;
    if (doel && (doel.tagName === "INPUT" || doel.tagName === "TEXTAREA" || doel.tagName === "SELECT" || doel.isContentEditable)) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Escape") {
      if (staat.penseel) staat.penseel = null;
      return;
    }
    const p = penseelVoorToets(staat.ontwerp, e.key);
    if (p !== undefined) {
      staat.penseel = p;
      e.preventDefault();
    }
  }
</script>

<svelte:window onkeydown={toets} />

<div class="palet" role="toolbar" aria-label={t("palet.titel")} data-testid="palet">
  <div class="stalen">
    {#each rollen as p, i (p.id)}
      {@const b = beeld(p)}
      <button class="staalknop rol" aria-pressed={staat.penseel === p.id} aria-label={p.naam} data-tip={tip(p.naam, i)} data-rol={p.palet ?? "extra"}
        onclick={() => kies(p.id)}>
        {#if b}
          <!-- PB16: een bibliotheekpapier toont de scan (op schaal) in plaats van de kleur -->
          <span class="beeld" data-testid="palet-mini" style:background-image={`url("${b.url}")`} style:background-size={b.maat}></span>
        {:else}
          <span class="beeld" style:background-color={p.kleur}></span>
        {/if}
      </button>
    {/each}
    <span class="anker">
      <button class="staalknop extra" aria-label={t("palet.toevoegen")} data-tip={t("palet.toevoegen")} aria-haspopup="menu" aria-expanded={menu}
        onclick={() => (menu = !menu)}><Icoon naam="papier" maat={16} /></button>
      {#if menu}<PapierMenu onkleur={toevoegen} onbibliotheek={() => (bib.venster = "kies")} sluit={() => (menu = false)} />{/if}
    </span>
    <button class="staalknop extra gum" aria-pressed={staat.penseel === GUM} aria-label={t("palet.gum")} data-tip={`${t("palet.gum")} (0)`}
      onclick={() => kies(GUM)}><Icoon naam="eraser" maat={16} /></button>
  </div>
  <div class="naam" data-testid="palet-naam">{gekozenNaam}</div>
</div>

<style>
  .palet {
    margin: -6px -8px;
  }
  .stalen {
    display: grid;
    grid-template-columns: repeat(4, 34px);
    gap: 5px;
    padding: 6px;
  }
  .anker {
    display: block;
    width: 34px;
    height: 34px;
  }
  .staalknop {
    width: 34px;
    height: 34px;
    border: 1px solid var(--rand);
    border-radius: 3px;
    padding: 0;
    position: relative;
    overflow: hidden;
    background: var(--papier);
    cursor: pointer;
  }
  .staalknop[aria-pressed="true"] {
    outline: 2px solid var(--vermiljoen);
    outline-offset: 1px;
  }
  .beeld {
    position: absolute;
    inset: 0;
    background-position: center;
    background-repeat: repeat;
  }
  .staalknop.extra {
    display: grid;
    place-items: center;
    color: var(--inkt);
  }
  .staalknop.extra:hover {
    background: var(--hover);
  }
  .naam {
    min-height: 15px;
    padding: 0 8px 6px;
    font-size: 12px;
    color: var(--inkt-70);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 151px;
  }
</style>
