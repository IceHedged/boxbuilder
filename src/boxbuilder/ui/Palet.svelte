<script lang="ts">
  // H16.6 (plan 0.5, PS1–PS7): één palet voor alle templates, boven de 3D-weergave, altijd zichtbaar.
  // Klik op een rol = penseel aan (PS4); sneltoetsen 1–5 = rollen, 0 = gum, Esc = uit. Naam en kleur te veranderen (PS2).
  import { staat } from "./staat.svelte";
  import { t } from "../../i18n/taal.svelte";
  import { GUM, palet, penseelVoorToets, voegPapierToe } from "../kern/bekleding/palet";
  import type { Ontwerp } from "../kern/ontwerp";
  import PapierMenu from "./PapierMenu.svelte";
  import { bib } from "./bibliotheekopslag.svelte";

  const rollen = $derived(palet(staat.ontwerp));

  function kies(id: string) {
    staat.penseel = staat.penseel === id ? null : id;
  }

  // PB13 (plan 0.8.2): "+ Papier toevoegen" opent een menu: nieuw papier (kleur) of uit de bibliotheek
  let menu = $state(false);

  function toevoegen() {
    const { ontwerp, id } = voegPapierToe($state.snapshot(staat.ontwerp) as Ontwerp);
    staat.ontwerp = ontwerp;
    staat.penseel = id;
  }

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
  {#each rollen as p, i (p.id)}
    <button class="rol" class:aan={staat.penseel === p.id} aria-pressed={staat.penseel === p.id} data-rol={p.palet ?? "extra"}
      title={i < 5 ? `${p.naam} (${i + 1})` : p.naam} onclick={() => kies(p.id)}>
      {#if p.bibliotheek && bib.urls[p.bibliotheek]}
        <!-- PB16: een bibliotheekpapier toont een miniatuur in plaats van de kleurstip -->
        <img class="stip mini" src={bib.urls[p.bibliotheek]} alt="" data-testid="palet-mini" />
      {:else}
        <span class="stip" style:background={p.kleur}></span>
      {/if}
      <span class="naam">{p.naam}</span>
      {#if i < 5}<kbd>{i + 1}</kbd>{/if}
    </button>
  {/each}
  <button class="rol gum" class:aan={staat.penseel === GUM} aria-pressed={staat.penseel === GUM} title={`${t("palet.gum")} (0)`} onclick={() => kies(GUM)}>
    <span class="stip leeg"></span>
    <span class="naam">{t("palet.gum")}</span>
    <kbd>0</kbd>
  </button>
  <span class="anker">
    <button class="toevoegen" aria-haspopup="menu" aria-expanded={menu} onclick={() => (menu = !menu)}>+ {t("palet.toevoegen")}</button>
    {#if menu}<PapierMenu onkleur={toevoegen} onbibliotheek={() => (bib.venster = "kies")} sluit={() => (menu = false)} />{/if}
  </span>
</div>

<style>
  .palet {
    display: flex;
    flex-wrap: wrap;
    gap: 0.3rem;
    padding: 0.35rem 0.5rem;
    background: var(--balk);
    border-bottom: 1px solid var(--rand);
    align-items: center;
  }
  .rol,
  .toevoegen {
    font: inherit;
    font-size: 0.78rem;
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    padding: 0.2rem 0.45rem;
    border: 1px solid var(--rand);
    border-radius: 999px;
    background: white;
    cursor: pointer;
  }
  .rol.aan {
    border-color: var(--inkt);
    box-shadow: 0 0 0 2px var(--inkt) inset;
  }
  .stip {
    width: 0.85rem;
    height: 0.85rem;
    border-radius: 50%;
    border: 1px solid var(--rand);
  }
  .stip.mini {
    object-fit: cover;
  }
  .stip.leeg {
    background: repeating-linear-gradient(45deg, var(--papier) 0 3px, var(--rand) 3px 6px);
  }
  kbd {
    font-size: 0.65rem;
    color: var(--inkt-55);
    border: 1px solid var(--rand);
    border-radius: 3px;
    padding: 0 0.2rem;
  }
  .toevoegen {
    border-style: dashed;
    color: var(--inkt-55);
  }
</style>
