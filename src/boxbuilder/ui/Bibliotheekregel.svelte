<script lang="ts">
  // H26 (PB25a, PB25b, PR7) en H26.9 (PL8, PL10): de regels onder een bibliotheekpapier in het papierpaneel: waar het papier
  // vandaan komt, loskoppelen, wat er in de papierlade ligt, en de melding als de scan er niet is.
  import { staat } from "./staat.svelte";
  import { vul } from "../../i18n";
  import { t } from "../../i18n/taal.svelte";
  import type { Ontwerp, Papiersoort } from "../kern/ontwerp";
  import { koppelLos, type PapierRegel } from "../kern/papierbibliotheek";
  import { rekenMetHeleVellen, rekenMetVoorraad } from "../kern/papierlade";
  import { bib, scanWeg, openLade } from "./bibliotheekopslag.svelte";

  let { p, regel, g }: { p: Papiersoort; regel: PapierRegel | undefined; g: (n: number) => string } = $props();

  /** PB25a: het papier staat in de bibliotheek. */
  const vast = $derived(!!regel);
  const lade = $derived(regel?.lade);

  /** PB25a: "Bewerken in bibliotheek": de bibliotheek opent met het formulier van dit papier. */
  function bewerkInBibliotheek(p: Papiersoort) {
    bib.bewerkId = p.bibliotheek ?? null;
    bib.venster = "beheer";
  }

  /** PB25b: loskoppelen; Ctrl+Z (App) koppelt weer. */
  function loskoppelen(p: Papiersoort) {
    if (!p.bibliotheek) return;
    staat.losgekoppeld = { papier: p.id, bibliotheek: p.bibliotheek };
    staat.ontwerp = koppelLos($state.snapshot(staat.ontwerp) as Ontwerp, p.id);
  }

  /** PL10: "1 × 290 × 410, 1 × 260 × 120" */
  const stukken = (v: { breedte: number; hoogte: number; aantal: number }[]) => v.map((x) => `${x.aantal} × ${g(x.breedte)} × ${g(x.hoogte)}`).join(", ");
</script>

<div class="rij bibrij">
  {#if lade}
    <!-- PL8: wijzigen doe je in de papierlade -->
    <span class="noot">{t("bib.uitLade")}</span>
    <button class="klein" data-testid="toon-lade" onclick={() => void openLade()}>{t("bib.openLade")}</button>
  {:else if vast}
    <span class="noot">{t("bib.uitBibliotheek")}</span>
    <button class="klein" data-testid="bewerk-in-bib" onclick={() => bewerkInBibliotheek(p)}>{t("bib.bewerkInBibliotheek")}</button>
  {/if}
  <button class="klein" data-testid="loskoppelen" onclick={() => loskoppelen(p)}>{t("bib.loskoppelen")}</button>
</div>
{#if regel && lade}
  <!-- PL10: wat er ligt; zonder de knop verandert het aantal vellen niet -->
  <div class="rij bibrij" data-testid="voorraad">
    {#if lade.voorraad === null}
      <span class="noot">{t("bib.nietGeteld")}</span>
    {:else if lade.voorraad.length === 0}
      <span class="op" role="status">{t("bib.op")}</span>
    {:else}
      <span class="noot">{vul(t("bib.inLade"), { stukken: stukken(lade.voorraad) })}</span>
      <button class="klein" data-testid="reken-voorraad" onclick={() => (staat.ontwerp = rekenMetVoorraad($state.snapshot(staat.ontwerp) as Ontwerp, p.id, regel))}>{t("bib.rekenVoorraad")}</button>
    {/if}
    {#if p.uitVoorraad}
      <button class="klein" data-testid="reken-heel" onclick={() => (staat.ontwerp = rekenMetHeleVellen($state.snapshot(staat.ontwerp) as Ontwerp, p.id, regel))}>{t("bib.rekenHeel")}</button>
    {/if}
  </div>
{/if}
{#if p.bibliotheek && bib.geladen && scanWeg(p.bibliotheek)}
  <!-- PR7, B4: de scan ontbreekt (ander pc); 3D toont de kleur -->
  <p class="geen" data-testid="scan-weg">{t("bib.nietGevonden")}</p>
{/if}

<style>
  .rij {
    display: flex;
    gap: 0.4rem;
    flex-wrap: wrap;
  }
  .bibrij {
    gap: 0.4rem;
    align-items: center;
    flex-wrap: wrap;
  }
  button.klein {
    font-size: 0.75rem;
    padding: 0.15rem 0.45rem;
  }
  .geen,
  .noot {
    color: var(--inkt-55);
    margin: 0.2rem 0;
    font-size: 0.8rem;
  }
  .op {
    color: var(--vermiljoen);
    font-size: 0.8rem;
  }
</style>
