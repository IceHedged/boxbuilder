<script lang="ts">
  // H26 (PB6, PB19, PW1, PK7): de kaart van één papier in de papierbibliotheek: miniatuur, naam, maat en de knoppen. Bij een
  // papier uit de lade (H26.9) de tegel, en "Papierlade openen" in plaats van bewerken en verwijderen (PL5, PL8).
  import { t } from "../../i18n/taal.svelte";
  import Icoon from "../../gedeeld/ui/raam/Icoon.svelte";
  import type { PapierRegel } from "../kern/papierbibliotheek";
  import { bib, openLade, vraagTegel } from "./bibliotheekopslag.svelte";

  let {
    regel: r,
    gekozen,
    maat,
    onklik,
    ondubbel,
    ontoets,
    onmenu,
    onware,
    onbewerk,
    onweg,
  }: {
    regel: PapierRegel;
    gekozen: boolean;
    maat: (r: PapierRegel) => string;
    onklik: (e: MouseEvent) => void;
    ondubbel: () => void;
    ontoets: (e: KeyboardEvent) => void;
    onmenu: (e: MouseEvent) => void;
    onware: () => void;
    onbewerk: () => void;
    onweg: () => void;
  } = $props();

  const heeftBeeld = (r: PapierRegel) => !!bib.urls[r.id] || !!bib.origineel[r.id];

  /** PB22: ✎ en 🗑 kiezen niet (de klik gaat niet naar de kaart). */
  function knop(e: MouseEvent, doe: () => void) {
    e.stopPropagation();
    doe();
  }

  /** PL5: de kaart vraagt haar tegel pas als zij in beeld komt. */
  function tegelInBeeld(el: HTMLElement, r: PapierRegel) {
    if (!r.lade) return;
    const kijker = new IntersectionObserver((lijst) => {
      if (!lijst.some((x) => x.isIntersecting)) return;
      kijker.disconnect();
      vraagTegel(r.id);
    });
    kijker.observe(el);
    return { destroy: () => kijker.disconnect() };
  }
</script>

<!-- PB19: een kaart is geen knop (er staan knoppen in); focus met Tab, kiezen met klik, Enter of spatie -->
<div class="kaart" class:gekozen role="option" tabindex="0" aria-selected={gekozen} aria-label={`${r.naam} ${maat(r)}`} data-papier={r.id} use:tegelInBeeld={r}
  onclick={onklik} ondblclick={ondubbel} onkeydown={ontoets}
  oncontextmenu={(e) => {
    // PB21: het contextmenu bij de muis (in beide standen)
    e.preventDefault();
    onmenu(e);
  }}>
  <span class="beeld" class:tegel={r.lade}>
    {#if bib.urls[r.id]}
      <img src={bib.urls[r.id]} alt="" />
    {:else}
      <span class="geen-beeld" style:background={r.kleur} data-tip={t("bib.nietGevonden")}></span>
    {/if}
    {#if heeftBeeld(r)}
      <!-- PW1: vergroten rechtsonder in de miniatuur (controle 0.8.4: icoon vergroten) -->
      <button type="button" class="ware-knop" data-tip={t("bib.wareGrootte")} aria-label={t("bib.wareGrootte")} data-testid="kaart-ware"
        onclick={(e) => knop(e, onware)} ondblclick={(e) => e.stopPropagation()}><Icoon naam="vergroten" maat={14} /></button>
    {/if}
  </span>
  <!-- PK7: een stip in de hoofdkleur links van de naam -->
  <strong><span class="hoofdkleur" style:background={r.hoofdkleur ?? r.kleur} data-hoofdkleur={r.hoofdkleur ?? r.kleur}></span>{r.naam}</strong>
  <span class="maat">{maat(r)}</span>
  <span class="acties">
    <!-- controle 0.8.4: potlood (uit het Studio-icoon) en de prullenbak van de app -->
    {#if r.lade}
      <!-- PL8 -->
      <button type="button" data-tip={t("bib.openLade")} aria-label={t("bib.openLade")} data-testid="kaart-tonen"
        onclick={(e) => knop(e, () => void openLade())} ondblclick={(e) => e.stopPropagation()}><Icoon naam="find_in_folder" maat={16} /></button>
    {:else}
    <button type="button" data-tip={t("bib.bewerken")} aria-label={t("bib.bewerken")} data-testid="kaart-bewerken"
      onclick={(e) => knop(e, onbewerk)} ondblclick={(e) => e.stopPropagation()}><Icoon naam="potlood" maat={16} /></button>
    <button type="button" data-tip={t("bib.verwijderen")} aria-label={t("bib.verwijderen")} data-testid="kaart-verwijderen"
      onclick={(e) => knop(e, onweg)} ondblclick={(e) => e.stopPropagation()}><Icoon naam="delete" maat={16} /></button>
    {/if}
  </span>
</div>

<style>
  .hoofdkleur {
    display: inline-block;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    margin-right: 0.3rem;
    vertical-align: middle;
    border: 1px solid var(--rand);
    box-sizing: border-box;
  }
  .kaart {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.25rem;
    padding: 0.5rem;
    /* U1 (TH6): de kaart van een papier is een UI-vlak; de scan erop is inhoud (IN1) */
    background: var(--papier);
    font-size: 0.8rem;
  }
  .kaart {
    position: relative;
    cursor: pointer;
    border: 1px solid var(--rand);
    border-radius: 4px;
  }
  .kaart:focus-visible {
    outline: 2px solid var(--inkt);
    outline-offset: 1px;
  }
  /* PB19: bewerken en verwijderen rechtsboven, zichtbaar bij hover en focus */
  .acties {
    position: absolute;
    top: 0.3rem;
    right: 0.3rem;
    display: flex;
    gap: 0.2rem;
    visibility: hidden;
  }
  .kaart:hover .acties,
  .kaart:focus-within .acties {
    visibility: visible;
  }
  .acties button {
    display: grid;
    place-items: center;
    width: 1.6rem;
    height: 1.6rem;
    padding: 0;
    color: var(--inkt);
    font-size: 0.85rem;
    line-height: 1;
    background: color-mix(in oklab, var(--papier) 92%, transparent);
    border: 1px solid var(--rand);
    border-radius: 3px;
    cursor: pointer;
  }
  .beeld {
    position: relative;
    display: block;
  }
  /* PW1: 20 × 20, half doorzichtig wit */
  .ware-knop {
    position: absolute;
    right: 3px;
    bottom: 3px;
    display: grid;
    place-items: center;
    width: 20px;
    height: 20px;
    padding: 0;
    color: var(--inkt);
    font-size: 12px;
    line-height: 1;
    background: color-mix(in oklab, var(--papier) 70%, transparent);
    border: 1px solid var(--rand);
    border-radius: 3px;
    cursor: zoom-in;
  }
  .kaart.gekozen {
    outline: 2px solid var(--inkt);
  }
  .kaart img,
  .geen-beeld {
    width: 120px;
    height: 90px;
    object-fit: cover;
    display: block;
  }
  /* PL5: de tegel is vierkant en vult het hele vak */
  .kaart .tegel img,
  .kaart .tegel .geen-beeld {
    width: 104px;
    height: 104px;
    object-fit: fill;
  }
  /* controle 0.8.4: de maat kleiner dan de naam */
  .maat {
    color: var(--inkt-55);
    font-size: 11px;
    font-variant-numeric: tabular-nums;
  }
</style>
