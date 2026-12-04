<script lang="ts">
  // H26 (plan 0.8.2, E1, E2): het venster "Papierbibliotheek": een raster van kaarten (miniatuur, naam, maat in mm).
  // Beheer (PB6–PB11): scans toevoegen, bewerken (dubbelklik of contextmenu), verwijderen (knop of Del, met bevestiging).
  // Kiezen (PB14): een klik of dubbelklik kiest een papier; Ctrl-klik kiest er meer, dan de knop "Toevoegen".
  // Plan 0.8.3 (PB19–PB22): ✎ en 🗑 op elke kaart (hover, focus), E en Del op een kaart, een contextmenu bij de muis.
  import { getal, vul } from "../../i18n";
  import { taal, t } from "../../i18n/taal.svelte";
  import { hoogteUitScan, verhoudingWijktAf, vrijeNaam, type PapierRegel } from "../kern/papierbibliotheek";
  import { plaats } from "../../gedeeld/ui/plaats";
  import { staat } from "./staat.svelte";
  import { bewaarScan, bib, laadBibliotheek, leesScan, standaardNaam, verwijderPapier, wijzigPapier, type NieuweScan, type PapierVelden } from "./bibliotheekopslag.svelte";

  let { stand, onkies, onsluit }: { stand: "beheer" | "kies"; onkies?: (regels: PapierRegel[]) => void; onsluit: () => void } = $props();

  const g = (w: number) => getal(taal.huidig, w);
  let gekozen = $state<string[]>([]);
  let melding = $state<string | null>(null);
  let bezig = $state(false);
  /** PB6: de rij nieuwe scans; het formulier toont de eerste. */
  let rij = $state<NieuweScan[]>([]);
  /** PB9: het papier dat bewerkt wordt. */
  let bewerk = $state<PapierRegel | null>(null);
  let velden = $state<PapierVelden>({ naam: "", breedte: 0, hoogte: 0, soort: "papier" });
  /** PB11: de naam bestaat al: keuze. */
  let dubbel = $state<PapierRegel | null>(null);
  /** PB10: bevestigen. */
  let weg = $state<PapierRegel | null>(null);
  let invoer: HTMLInputElement;
  /** PB21: het contextmenu van een kaart, bij de muis. */
  let menu = $state<{ regel: PapierRegel; x: number; y: number } | null>(null);
  let menuEl = $state<HTMLElement | null>(null);
  /** PB25c: is dit papier in gebruik in het open ontwerp? */
  const inGebruik = (id: string) => !!staat.ontwerp.papiersoorten?.some((p) => p.bibliotheek === id);

  const scan = $derived(rij[0] ?? null);
  const px = $derived(scan?.px ?? null);
  const formulier = $derived(scan !== null || bewerk !== null);
  // PB8: verhouding (bij bewerken: de pixels van het werkbeeld zijn niet bekend → de verhouding van het werkbeeld)
  let pxBewerk = $state<{ breedte: number; hoogte: number } | null>(null);
  const pxNu = $derived(px ?? pxBewerk);
  const scheef = $derived(!!pxNu && velden.breedte > 0 && velden.hoogte > 0 && verhoudingWijktAf(velden, pxNu));

  $effect(() => {
    if (!bib.geladen) void laadBibliotheek();
  });
  // de toetsen (Esc, Del, E) werken direct: de focus gaat bij het openen naar het venster
  function focusBijOpenen(el: HTMLElement) {
    requestAnimationFrame(() => {
      if (!el.contains(document.activeElement)) el.focus();
    });
  }

  // PB25a: "Bewerken in bibliotheek" opent het venster met het formulier van dit papier
  $effect(() => {
    const id = bib.bewerkId;
    if (!id || !bib.geladen) return;
    const r = bib.regels.find((x) => x.id === id);
    bib.bewerkId = null;
    if (r) {
      gekozen = [r.id];
      beginBewerken(r);
    }
  });

  function vulVoor(s: NieuweScan) {
    velden = { naam: standaardNaam(s), breedte: s.voorstel?.breedte ?? 0, hoogte: s.voorstel?.hoogte ?? 0, soort: "papier" };
  }

  async function bestandenGekozen(lijst: FileList | null) {
    if (!lijst?.length) return;
    melding = null;
    bezig = true;
    const nieuw: NieuweScan[] = [];
    for (const f of [...lijst]) {
      const s = await leesScan(f);
      // PB4: een ander formaat komt niet in de bibliotheek
      if (s === "formaat") melding = t("bib.formaat");
      else nieuw.push(s);
    }
    bezig = false;
    invoer.value = "";
    if (nieuw.length === 0) return;
    rij = [...rij, ...nieuw];
    if (!bewerk) vulVoor(rij[0]!);
  }

  function volgende() {
    rij = rij.slice(1);
    dubbel = null;
    if (rij[0]) vulVoor(rij[0]);
  }

  function beginBewerken(r: PapierRegel) {
    rij = [];
    dubbel = null;
    bewerk = r;
    velden = { naam: r.naam, breedte: r.breedte, hoogte: r.hoogte, soort: r.soort, ...(r.looprichting ? { looprichting: r.looprichting } : {}) };
    pxBewerk = null;
    const url = bib.urls[r.id];
    if (url) {
      const beeld = new Image();
      beeld.onload = () => (pxBewerk = { breedte: beeld.naturalWidth, hoogte: beeld.naturalHeight });
      beeld.src = url;
    }
  }

  function annuleren() {
    if (bewerk) {
      bewerk = null;
      pxBewerk = null;
    } else volgende();
  }

  /** PB8: "Hoogte uit de scan nemen". */
  function hoogteNemen() {
    if (pxNu && velden.breedte > 0) velden.hoogte = hoogteUitScan(velden.breedte, pxNu);
  }

  const geldig = $derived(velden.naam.trim() !== "" && velden.breedte > 0 && velden.hoogte > 0);

  async function bewaren(keuze?: "vervangen" | "beide") {
    if (!geldig) return;
    const naam = velden.naam.trim();
    if (bewerk) {
      const ander = bib.regels.find((r) => r.id !== bewerk!.id && r.naam.toLowerCase() === naam.toLowerCase());
      if (ander && !keuze) {
        dubbel = ander;
        return;
      }
      bezig = true;
      if (keuze === "vervangen" && ander) await verwijderPapier(ander.id);
      const n = keuze === "beide" ? vrijeNaam(bib.regels.filter((r) => r.id !== bewerk!.id).map((r) => r.naam), naam) : naam;
      await wijzigPapier(bewerk.id, { ...velden, naam: n });
      bezig = false;
      bewerk = null;
      dubbel = null;
      return;
    }
    if (!scan) return;
    // PB11: dezelfde naam bestaat al
    const ander = bib.regels.find((r) => r.naam.toLowerCase() === naam.toLowerCase());
    if (ander && !keuze) {
      dubbel = ander;
      return;
    }
    bezig = true;
    const n = keuze === "beide" ? vrijeNaam(bib.regels.map((r) => r.naam), naam) : naam;
    await bewaarScan(scan, { ...velden, naam: n }, keuze === "vervangen" ? ander?.id : undefined);
    bezig = false;
    volgende();
  }

  function klik(r: PapierRegel, e: MouseEvent) {
    if (stand === "kies") {
      // PB14: Ctrl-klik = meer tegelijk; een gewone klik kiest direct
      if (e.ctrlKey || e.metaKey) {
        gekozen = gekozen.includes(r.id) ? gekozen.filter((x) => x !== r.id) : [...gekozen, r.id];
        return;
      }
      onkies?.([r]);
      return;
    }
    gekozen = [r.id];
  }

  function dubbelklik(r: PapierRegel) {
    if (stand === "kies") onkies?.([r]);
    else beginBewerken(r);
  }

  function toets(e: KeyboardEvent) {
    const doel = e.target as HTMLElement | null;
    const typen = doel && (doel.tagName === "INPUT" || doel.tagName === "TEXTAREA" || doel.tagName === "SELECT");
    if (e.key === "Escape") {
      e.stopPropagation();
      if (menu) menu = null;
      else if (weg) weg = null;
      else if (dubbel) dubbel = null;
      else if (formulier) annuleren();
      else onsluit();
      return;
    }
    // PB10: Del verwijdert (met bevestiging)
    if (!typen && e.key === "Delete" && stand === "beheer" && gekozen.length === 1) {
      weg = bib.regels.find((r) => r.id === gekozen[0]) ?? null;
    }
  }

  /** PB20: E = bewerken, Del = verwijderen op de kaart met focus; Enter en spatie = klikken. */
  function kaartToets(r: PapierRegel, e: KeyboardEvent) {
    if (e.target !== e.currentTarget || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "e" || e.key === "E") {
      e.preventDefault();
      beginBewerken(r);
    } else if (e.key === "Delete") {
      e.preventDefault();
      e.stopPropagation();
      weg = r;
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (stand === "kies") onkies?.([r]);
      else gekozen = [r.id];
    }
  }

  /** PB22: ✎ en 🗑 kiezen niet (de klik gaat niet naar de kaart). */
  function knop(e: MouseEvent, doe: () => void) {
    e.stopPropagation();
    doe();
  }

  async function verwijderNu() {
    if (!weg) return;
    const id = weg.id;
    weg = null;
    bezig = true;
    await verwijderPapier(id);
    gekozen = gekozen.filter((x) => x !== id);
    bezig = false;
  }

  const maat = (r: { breedte: number; hoogte: number }) => `${g(r.breedte)} × ${g(r.hoogte)} mm`;
</script>

<!-- PB21: Esc of een klik buiten sluit het contextmenu -->
<svelte:window onpointerdowncapture={(e) => { if (menu && menuEl && !menuEl.contains(e.target as Node)) menu = null; }}
  onkeydowncapture={(e) => { if (e.key === "Escape" && menu) { e.stopImmediatePropagation(); e.preventDefault(); menu = null; } }} />

<div class="achtergrond" role="presentation" onclick={onsluit}>
  <div class="venster" role="dialog" aria-modal="true" aria-labelledby="bib-titel" tabindex="-1" data-testid="papierbibliotheek" data-stand={stand} use:focusBijOpenen
    onclick={(e) => e.stopPropagation()} onkeydown={toets}>
    <div class="kop">
      <h2 id="bib-titel">{t("bib.titel")}</h2>
      <button onclick={() => invoer.click()} disabled={bezig}>{t("bib.toevoegen")}</button>
      <input bind:this={invoer} type="file" multiple accept="image/jpeg,image/png,image/webp,image/tiff,.jpg,.jpeg,.png,.webp,.tif,.tiff" hidden
        data-testid="bib-invoer" onchange={(e) => bestandenGekozen(e.currentTarget.files)} />
      {#if stand === "beheer" && gekozen.length === 1}
        {@const r = bib.regels.find((x) => x.id === gekozen[0])}
        {#if r}
          <button onclick={() => beginBewerken(r)}>{t("bib.bewerken")}</button>
          <button onclick={() => (weg = r)}>{t("bib.verwijderen")}</button>
        {/if}
      {/if}
      <span class="ruimte"></span>
      {#if stand === "kies"}
        <button class="hoofd" disabled={gekozen.length === 0} onclick={() => onkies?.(bib.regels.filter((r) => gekozen.includes(r.id)))}>{t("bib.kiesToevoegen")}</button>
      {/if}
      <button onclick={onsluit}>{t("bib.sluiten")}</button>
    </div>

    {#if melding}<p class="melding" role="alert" data-testid="bib-melding">{melding}</p>{/if}
    {#if bezig}<p class="uitleg">{t("bib.bezig")}</p>{/if}

    {#if weg}
      <div class="vraag" role="alertdialog" data-testid="bib-bevestig">
        <span>{vul(t("bib.verwijderVraag"), { naam: weg.naam })}</span>
        <!-- PB25c -->
        <span class="gevolg">{t("bib.verwijderGevolg")}</span>
        {#if inGebruik(weg.id)}<span class="gevolg" data-testid="bib-in-gebruik">{t("bib.inGebruik")}</span>{/if}
        <button class="hoofd" onclick={verwijderNu}>{t("bib.ja")}</button>
        <button onclick={() => (weg = null)}>{t("bib.annuleren")}</button>
      </div>
    {/if}

    {#if formulier}
      <form class="formulier" data-testid="bib-formulier" onsubmit={(e) => { e.preventDefault(); void bewaren(); }}>
        <strong>{bewerk ? bewerk.naam : vul(t("bib.nieuweScan"), { bestand: scan?.bestand ?? "" })}</strong>
        {#if pxNu}
          <span class="uitleg">{vul(t("bib.scanPx"), { b: String(pxNu.breedte), h: String(pxNu.hoogte) })}{#if scan?.dpi} · {vul(t("bib.dpi"), { dpi: String(scan.dpi) })}{/if}</span>
        {/if}
        <label>{t("bib.naam")} <input type="text" bind:value={velden.naam} data-testid="bib-naam" /></label>
        <label>{t("bib.breedte")} <input type="number" min="0" step="0.1" bind:value={velden.breedte} data-testid="bib-breedte" /></label>
        <label>{t("bib.hoogte")} <input type="number" min="0" step="0.1" bind:value={velden.hoogte} data-testid="bib-hoogte" /></label>
        <label>{t("bib.looprichting")}
          <select value={velden.looprichting ?? ""} onchange={(e) => {
            const w = e.currentTarget.value;
            if (w === "breedte" || w === "hoogte") velden.looprichting = w;
            else delete velden.looprichting;
          }}>
            <option value="">{t("papier.lr.geen")}</option>
            <option value="breedte">{t("papier.lr.breedte")}</option>
            <option value="hoogte">{t("papier.lr.hoogte")}</option>
          </select>
        </label>
        <label>{t("bib.soort")}
          <select bind:value={velden.soort}>
            <option value="papier">{t("papier.soortPapier")}</option>
            <option value="linnen">{t("papier.soortLinnen")}</option>
          </select>
        </label>
        {#if dubbel}
          <!-- PB11 -->
          <div class="vraag" data-testid="bib-dubbel">
            <span>{vul(t("bib.bestaat"), { naam: dubbel.naam })}</span>
            <button type="button" onclick={() => bewaren("vervangen")}>{t("bib.vervangen")}</button>
            <button type="button" onclick={() => bewaren("beide")}>{t("bib.beide")}</button>
            <button type="button" onclick={() => (dubbel = null)}>{t("bib.annuleren")}</button>
          </div>
        {:else if scheef}
          <!-- PB8 -->
          <div class="waarschuwing" role="alert" data-testid="bib-verhouding">
            <span>{t("bib.verhouding")}</span>
            <button type="button" onclick={hoogteNemen}>{t("bib.hoogteUitScan")}</button>
            <button type="button" onclick={() => bewaren()} disabled={!geldig || bezig}>{t("bib.tochBewaren")}</button>
          </div>
        {/if}
        <div class="knoppen">
          {#if !scheef && !dubbel}<button type="submit" class="hoofd" disabled={!geldig || bezig}>{t("bib.bewaren")}</button>{/if}
          <button type="button" onclick={annuleren}>{t("bib.annuleren")}</button>
        </div>
      </form>
    {/if}

    {#if bib.regels.length === 0}
      <p class="uitleg">{t("bib.leeg")}</p>
    {:else}
      <div class="kaarten" role="listbox" aria-multiselectable={stand === "kies"} aria-label={t("bib.titel")}>
        {#each bib.regels as r (r.id)}
          <!-- PB19: een kaart is geen knop (er staan knoppen in); focus met Tab, kiezen met klik, Enter of spatie -->
          <div class="kaart" class:gekozen={gekozen.includes(r.id)} role="option" tabindex="0" aria-selected={gekozen.includes(r.id)} data-papier={r.id}
            onclick={(e) => klik(r, e)} ondblclick={() => dubbelklik(r)} onkeydown={(e) => kaartToets(r, e)}
            oncontextmenu={(e) => {
              // PB21: het contextmenu bij de muis (in beide standen)
              e.preventDefault();
              menu = { regel: r, x: e.clientX, y: e.clientY };
            }}>
            {#if bib.urls[r.id]}
              <img src={bib.urls[r.id]} alt="" />
            {:else}
              <span class="geen-beeld" style:background={r.kleur} title={t("bib.nietGevonden")}></span>
            {/if}
            <strong>{r.naam}</strong>
            <span class="maat">{maat(r)}</span>
            <span class="acties">
              <button type="button" title={t("bib.bewerken")} aria-label={t("bib.bewerken")} data-testid="kaart-bewerken"
                onclick={(e) => knop(e, () => beginBewerken(r))} ondblclick={(e) => e.stopPropagation()}>✎</button>
              <button type="button" title={t("bib.verwijderen")} aria-label={t("bib.verwijderen")} data-testid="kaart-verwijderen"
                onclick={(e) => knop(e, () => (weg = r))} ondblclick={(e) => e.stopPropagation()}>🗑</button>
            </span>
          </div>
        {/each}
      </div>
    {/if}
  </div>
</div>

{#if menu}
  <!-- PB21: contextmenu; Esc (zie toets) of een klik buiten sluit het -->
  {@const m = menu}
  <span class="kaartmenu" role="menu" data-testid="kaart-menu" bind:this={menuEl} use:plaats={{ punt: { x: m.x, y: m.y } }}>
    <button type="button" role="menuitem" onclick={() => { menu = null; beginBewerken(m.regel); }}>{t("bib.bewerken")}</button>
    <button type="button" role="menuitem" onclick={() => { menu = null; weg = m.regel; }}>{t("bib.verwijderen")}</button>
  </span>
{/if}

<style>
  .achtergrond {
    position: fixed;
    inset: 0;
    background: rgba(40, 35, 25, 0.35);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 20;
  }
  .venster {
    background: var(--papier, #faf8f4);
    color: var(--inkt, #2a2620);
    border-radius: 6px;
    padding: 1rem 1.2rem;
    width: min(56rem, 94vw);
    max-height: 88vh;
    overflow-y: auto;
    box-shadow: 0 6px 30px rgba(0, 0, 0, 0.2);
    display: flex;
    flex-direction: column;
    gap: 0.7rem;
  }
  .kop {
    display: flex;
    gap: 0.5rem;
    align-items: center;
    flex-wrap: wrap;
  }
  h2 {
    margin: 0 0.6rem 0 0;
    font-size: 1.1rem;
  }
  .ruimte {
    flex: 1;
  }
  .hoofd {
    background: var(--inkt, #2a2620);
    color: var(--papier, #faf8f4);
  }
  .melding,
  .waarschuwing {
    margin: 0;
    color: #a03020;
    font-size: 0.85rem;
  }
  .waarschuwing,
  .vraag {
    display: flex;
    gap: 0.5rem;
    align-items: center;
    flex-wrap: wrap;
    font-size: 0.85rem;
  }
  .uitleg {
    margin: 0;
    color: #6b6358;
    font-size: 0.8rem;
  }
  .formulier {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    padding: 0.6rem 0.8rem;
    border: 1px solid var(--rand, #ddd5c6);
    background: white;
    font-size: 0.85rem;
  }
  .formulier label {
    display: flex;
    gap: 0.5rem;
    align-items: center;
    justify-content: space-between;
    max-width: 24rem;
  }
  .knoppen {
    display: flex;
    gap: 0.5rem;
  }
  .kaarten {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(9.5rem, 1fr));
    gap: 0.6rem;
  }
  .kaart {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.25rem;
    padding: 0.5rem;
    background: white;
    font-size: 0.8rem;
  }
  .kaart {
    position: relative;
    cursor: pointer;
    border: 1px solid var(--rand, #ddd5c6);
    border-radius: 4px;
  }
  .kaart:focus-visible {
    outline: 2px solid var(--inkt, #2a2620);
    outline-offset: 1px;
  }
  /* PB19: ✎ en 🗑 rechtsboven, zichtbaar bij hover en focus */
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
    width: 1.6rem;
    height: 1.6rem;
    padding: 0;
    font-size: 0.85rem;
    line-height: 1;
    background: rgba(255, 255, 255, 0.92);
    border: 1px solid var(--rand, #ddd5c6);
    border-radius: 3px;
    cursor: pointer;
  }
  .gevolg {
    flex-basis: 100%;
    color: #6b6358;
  }
  .kaartmenu {
    position: fixed;
    z-index: 1000;
    display: flex;
    flex-direction: column;
    min-width: 12rem;
    padding: 4px 0;
    background: var(--papier);
    color: var(--inkt);
    border: 1px solid var(--rand);
    box-shadow: 0 6px 18px var(--schaduw);
    font-size: 13px;
  }
  .kaartmenu button {
    text-align: left;
    border: none;
    background: none;
    padding: 6px 12px;
    font: inherit;
    color: inherit;
    border-radius: 0;
  }
  .kaartmenu button:hover,
  .kaartmenu button:focus-visible {
    background: var(--hover);
  }
  .kaart.gekozen {
    outline: 2px solid var(--inkt, #2a2620);
  }
  .kaart img,
  .geen-beeld {
    width: 120px;
    height: 90px;
    object-fit: cover;
    display: block;
  }
  .maat {
    color: #777;
  }
</style>
