<script lang="ts">
  // H26 (plan 0.8.2, E1, E2): het venster "Papierbibliotheek": een raster van kaarten (miniatuur, naam, maat in mm).
  // Beheer (PB6–PB11): scans toevoegen, bewerken (dubbelklik of contextmenu), verwijderen (knop of Del, met bevestiging).
  // Kiezen (PB14): een klik of dubbelklik kiest een papier; Ctrl-klik kiest er meer, dan de knop "Toevoegen".
  // Plan 0.8.3 (PB19–PB22): ✎ en 🗑 op elke kaart (hover, focus), E en Del op een kaart, een contextmenu bij de muis.
  import { getal, vul } from "../../i18n";
  import { taal, t } from "../../i18n/taal.svelte";
  import { categorieen, groepeer, hoogteUitScan, verhoudingWijktAf, vrijeNaam, type CategorieFilter, type Orden, type PapierRegel } from "../kern/papierbibliotheek";
  import { plaats } from "../../gedeeld/ui/plaats";
  import { staat } from "./staat.svelte";
  import { tick } from "svelte";
  import WareGrootte from "./WareGrootte.svelte";
  import Icoon from "../../gedeeld/ui/raam/Icoon.svelte";
  import Knop from "../../gedeeld/ui/raam/Knop.svelte";
  import LegeToestand from "../../gedeeld/ui/raam/LegeToestand.svelte";
  import Keuzelijst from "../../gedeeld/ui/raam/Keuzelijst.svelte";
  import Voorstelveld from "../../gedeeld/ui/raam/Voorstelveld.svelte";
  import { bewaarScan, bib, laadBibliotheek, leesScan, standaardNaam, toonLade, verwijderPapier, vraagTegel, wijzigPapier, zetCategorie, type NieuweScan, type PapierVelden } from "./bibliotheekopslag.svelte";

  // Bouwplan 0.8.4, HM4: ingebed = de tab Papier van het hoofdmenu (geen venster, geen Sluiten; Esc sluit niets)
  // HM5: de tab leest de keuze voor "Op het palet" (gekozen is bindbaar)
  let {
    stand,
    onkies,
    onsluit,
    ingebed = false,
    gekozen = $bindable([]),
  }: { stand: "beheer" | "kies"; onkies?: (regels: PapierRegel[]) => void; onsluit: () => void; ingebed?: boolean; gekozen?: string[] } = $props();

  const g = (w: number) => getal(taal.huidig, w);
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
  // PC6: ordenen (onthouden), PC7: filter (niet onthouden)
  const ORDEN = "bound.boxbuilder.papierbibliotheek.orden";
  function leesOrden(): Orden {
    try {
      const w = localStorage.getItem(ORDEN);
      if (w === "naam" || w === "categorie" || w === "kleur") return w;
    } catch {
      /* geen opslag */
    }
    return "categorie";
  }
  let orden = $state<Orden>(leesOrden());
  function zetOrden(w: Orden) {
    orden = w;
    try {
      localStorage.setItem(ORDEN, w);
    } catch {
      /* geen opslag */
    }
  }
  /** PC7: "*" = alle, "-" = zonder categorie, anders de categorie. */
  let filterWaarde = $state("*");
  const alleCategorieen = $derived(categorieen(bib.regels));
  const filter = $derived<CategorieFilter>(filterWaarde === "*" ? null : { categorie: filterWaarde === "-" ? null : filterWaarde });
  const groepen = $derived(groepeer(bib.regels, orden, filter));
  // PC10: een kaart die door het filter verdwijnt, is niet meer gekozen
  $effect(() => {
    const zichtbaar = new Set(groepen.flatMap((gr) => gr.regels.map((r) => r.id)));
    if (gekozen.some((id) => !zichtbaar.has(id))) gekozen = gekozen.filter((id) => zichtbaar.has(id));
  });
  // het filter op een categorie die niet meer bestaat: terug naar alle
  $effect(() => {
    if (filterWaarde !== "*" && filterWaarde !== "-" && !alleCategorieen.includes(filterWaarde)) filterWaarde = "*";
  });
  /** PC5: "Categorie wijzigen…" voor deze papieren. */
  let catVenster = $state<{ ids: string[]; waarde: string } | null>(null);
  function categorieWijzigen(r: PapierRegel) {
    // PL8: een papier uit de lade krijgt zijn groep in de lade
    const ids = (gekozen.includes(r.id) ? [...gekozen] : [r.id]).filter((id) => !uitLade(id));
    if (!ids.length) return;
    const eigen = new Set(bib.regels.filter((x) => ids.includes(x.id)).map((x) => x.categorie ?? ""));
    catVenster = { ids, waarde: eigen.size === 1 ? [...eigen][0]! : "" };
  }
  async function categorieBewaren() {
    if (!catVenster) return;
    const { ids, waarde } = catVenster;
    catVenster = null;
    bezig = true;
    await zetCategorie(ids, waarde);
    bezig = false;
  }

  // --- papierlade (H26.9) ---
  const uitLade = (id: string) => !!bib.regels.find((r) => r.id === id)?.lade;
  /** KZ2: met een papierlade voeg je papier daar toe; de knop in Bound is dan voor vouwkarton. */
  const metLade = $derived(bib.regels.some((r) => r.lade));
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

  /** PW1, PW2: "Ware grootte" van dit papier. */
  let ware = $state<PapierRegel | null>(null);
  const heeftBeeld = (r: PapierRegel) => !!bib.urls[r.id] || !!bib.origineel[r.id];
  /** PW8: terug in de bibliotheek; de kaart krijgt de focus (keuze, ordening, filter en scroll blijven). */
  async function sluitWare() {
    const id = ware?.id;
    ware = null;
    await tick();
    if (id) (document.querySelector(`.kaart[data-papier="${id}"]`) as HTMLElement | null)?.focus({ preventScroll: true });
  }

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

  /** PC4: de volgende scan krijgt de categorie van de vorige. */
  function vulVoor(s: NieuweScan, categorie?: string) {
    velden = { naam: standaardNaam(s), breedte: s.voorstel?.breedte ?? 0, hoogte: s.voorstel?.hoogte ?? 0, soort: metLade ? "vouwkarton" : "papier", ...(categorie ? { categorie } : {}) };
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
    const vorige = velden.categorie;
    rij = rij.slice(1);
    dubbel = null;
    if (rij[0]) vulVoor(rij[0], vorige);
  }

  function beginBewerken(r: PapierRegel) {
    if (r.lade) return; // PL8
    rij = [];
    dubbel = null;
    bewerk = r;
    velden = { naam: r.naam, breedte: r.breedte, hoogte: r.hoogte, soort: r.soort, ...(r.looprichting ? { looprichting: r.looprichting } : {}), ...(r.categorie ? { categorie: r.categorie } : {}) };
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
    // PC5, PC10: ook in beheer kiest Ctrl-klik er meer (voor "Categorie wijzigen…")
    if (e.ctrlKey || e.metaKey) {
      gekozen = gekozen.includes(r.id) ? gekozen.filter((x) => x !== r.id) : [...gekozen, r.id];
      return;
    }
    gekozen = [r.id];
  }

  function dubbelklik(r: PapierRegel) {
    if (stand === "kies") onkies?.([r]);
    else beginBewerken(r);
  }

  let vensterEl = $state<HTMLElement | null>(null);
  function toets(e: KeyboardEvent) {
    const doel = e.target as HTMLElement | null;
    const typen = doel && (doel.tagName === "INPUT" || doel.tagName === "TEXTAREA" || doel.tagName === "SELECT");
    if (e.key === "Escape") {
      e.stopPropagation();
      if (menu) menu = null;
      else if (catVenster) catVenster = null;
      else if (weg) weg = null;
      else if (dubbel) dubbel = null;
      else if (formulier) annuleren();
      else if (!ingebed) onsluit();
      // PB25a: het gesloten deel had de focus; de volgende Esc moet het venster weer bereiken
      requestAnimationFrame(() => {
        if (vensterEl && !vensterEl.contains(document.activeElement)) vensterEl.focus();
      });
      return;
    }
    // PB10: Del verwijdert (met bevestiging)
    if (!typen && e.key === "Delete" && stand === "beheer" && gekozen.length === 1) {
      weg = bib.regels.find((r) => r.id === gekozen[0] && !r.lade) ?? null;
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
      if (!r.lade) weg = r; // PL8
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

  // PL6: Bound verzint geen velmaat
  const maat = (r: PapierRegel) => (r.lade?.velOnbekend ? t("bib.velOnbekend") : `${g(r.breedte)} × ${g(r.hoogte)} mm`);
</script>

<!-- PB21: Esc of een klik buiten sluit het contextmenu -->
<svelte:window onpointerdowncapture={(e) => { if (menu && menuEl && !menuEl.contains(e.target as Node)) menu = null; }}
  onkeydowncapture={(e) => { if (e.key === "Escape" && menu) { e.stopImmediatePropagation(); e.preventDefault(); menu = null; } }}
  onkeydown={(e) => {
    // PB25a (aria-modal): Esc hoort bij het venster, ook als de focus nog op de knop staat die het opende
    if (!ingebed && e.key === "Escape" && !ware && vensterEl && !vensterEl.contains(e.target as Node)) toets(e);
  }} />

<div class="achtergrond" class:ingebed role="presentation" onclick={ingebed ? undefined : onsluit}>
  <!-- K1 (KL3, TH8): de klasse bound-venster geeft de kale knoppen en velden van het venster de stijl van Bound (thema.css) -->
  <div class="venster bound-venster" role={ingebed ? "region" : "dialog"} aria-modal={ingebed ? undefined : "true"} aria-labelledby="bib-titel" tabindex="-1"
    bind:this={vensterEl} data-testid={ingebed ? "papiertab" : "papierbibliotheek"} data-papiertab={ingebed ? "" : undefined} data-stand={stand} use:focusBijOpenen
    onclick={(e) => e.stopPropagation()} onkeydown={toets}>
    <div class="kop">
      <h2 id="bib-titel">{t("bib.titel")}</h2>
      <!-- controle 0.8.4: knoppen met een icoon van de app, de naam in de tooltip -->
      <Knop icoon="scan-toevoegen" tip={t(metLade ? "bib.toevoegenVouwkarton" : "bib.toevoegen")} grijs={bezig ? t("bib.bezig") : null} onclick={() => invoer.click()} />
      <input bind:this={invoer} type="file" multiple accept="image/jpeg,image/png,image/webp,image/tiff,.jpg,.jpeg,.png,.webp,.tif,.tiff" hidden
        data-testid="bib-invoer" onchange={(e) => bestandenGekozen(e.currentTarget.files)} />
      {#if stand === "beheer" && gekozen.length === 1}
        {@const r = bib.regels.find((x) => x.id === gekozen[0])}
        {#if r?.lade}
          <Knop icoon="find_in_folder" tip={t("bib.tonen")} onclick={() => void toonLade()} />
        {:else if r}
          <Knop icoon="potlood" tip={t("bib.bewerken")} onclick={() => beginBewerken(r)} />
          <Knop icoon="delete" tip={t("bib.verwijderen")} onclick={() => (weg = r)} />
        {/if}
      {/if}
      <span class="ruimte"></span>
      <!-- PC6, PC7: ordenen en filter -->
      <label class="keuze">{t("bib.ordenen")}
        <Keuzelijst testid="bib-orden" label={t("bib.ordenen")} waarde={orden} kies={(w) => zetOrden(w as Orden)}
          opties={[
            { waarde: "naam", tekst: t("bib.ordenNaam") },
            { waarde: "categorie", tekst: t("bib.ordenCategorie") },
            { waarde: "kleur", tekst: t("bib.ordenKleur") },
          ]} />
      </label>
      {#if alleCategorieen.length}
        <label class="keuze">{t("bib.filter")}
          <Keuzelijst testid="bib-filter" label={t("bib.filter")} waarde={filterWaarde} kies={(w) => (filterWaarde = w)}
            opties={[
              { waarde: "*", tekst: t("bib.alleCategorieen") },
              ...alleCategorieen.map((c) => ({ waarde: c, tekst: c })),
              { waarde: "-", tekst: t("bib.geenCategorie") },
            ]} />
        </label>
      {/if}
      <!-- KL3: één hoofdknop; in de lege bibliotheek is dat de knop van de lege toestand -->
      {#if stand === "kies" && bib.regels.length > 0}
        <button class="primair" disabled={gekozen.length === 0} onclick={() => onkies?.(bib.regels.filter((r) => gekozen.includes(r.id)))}>{t("bib.kiesToevoegen")}</button>
      {/if}
      {#if !ingebed}<Knop icoon="sluiten" tip={t("bib.sluiten")} onclick={onsluit} />{/if}
    </div>

    <!-- PL12, PL1 -->
    {#if bib.ladeFout}<p class="melding" role="alert" data-testid="lade-fout">{t("bib.ladeFout")}</p>{/if}
    {#if bib.ladeOvergeslagen.length}<p class="melding" role="status">{vul(t("bib.ladeOvergeslagen"), { nummers: bib.ladeOvergeslagen.join(", ") })}</p>{/if}
    {#if melding}<p class="melding" role="alert" data-testid="bib-melding">{melding}</p>{/if}
    {#if bezig}<p class="uitleg">{t("bib.bezig")}</p>{/if}

    {#if weg}
      <div class="vraag" role="alertdialog" data-testid="bib-bevestig">
        <span>{vul(t("bib.verwijderVraag"), { naam: weg.naam })}</span>
        <!-- PB25c -->
        <span class="gevolg">{t("bib.verwijderGevolg")}</span>
        {#if inGebruik(weg.id)}<span class="gevolg" data-testid="bib-in-gebruik">{t("bib.inGebruik")}</span>{/if}
        <button class="primair" onclick={verwijderNu}>{t("bib.ja")}</button>
        <button onclick={() => (weg = null)}>{t("bib.annuleren")}</button>
      </div>
    {/if}

    {#if catVenster}
      <!-- PC5: één categorie voor de gekozen papieren -->
      <form class="vraag" data-testid="bib-categorie-venster" onsubmit={(e) => { e.preventDefault(); void categorieBewaren(); }}>
        <label>{t("bib.categorie")}
          <Voorstelveld testid="bib-categorie-nieuw" maxlength={40} focus waarde={catVenster.waarde} voorstellen={alleCategorieen}
            zet={(w) => catVenster && (catVenster.waarde = w)} />
        </label>
        <span class="uitleg">{catVenster.ids.length} ×</span>
        <button type="submit" class="primair">{t("bib.bewaren")}</button>
        <button type="button" onclick={() => (catVenster = null)}>{t("bib.annuleren")}</button>
      </form>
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
          <Keuzelijst label={t("bib.looprichting")} waarde={velden.looprichting ?? ""}
            kies={(w) => {
              if (w === "breedte" || w === "hoogte") velden.looprichting = w;
              else delete velden.looprichting;
            }}
            opties={[
              { waarde: "", tekst: t("papier.lr.geen") },
              { waarde: "breedte", tekst: t("papier.lr.breedte") },
              { waarde: "hoogte", tekst: t("papier.lr.hoogte") },
            ]} />
        </label>
        <label>{t("bib.soort")}
          <Keuzelijst label={t("bib.soort")} waarde={velden.soort ?? "papier"} kies={(w) => (velden.soort = w as "papier" | "linnen" | "vouwkarton")}
            opties={[...(metLade && !bewerk ? [] : [{ waarde: "papier", tekst: t("papier.soortPapier") }, { waarde: "linnen", tekst: t("papier.soortLinnen") }]), { waarde: "vouwkarton", tekst: t("papier.soortVouwkarton") }]} />
        </label>
        <!-- PC2: vrije tekst met voorstellen uit de bestaande categorieën (een lijst van de app, geen datalist) -->
        <label>{t("bib.categorie")}
          <Voorstelveld testid="bib-categorie" maxlength={40} placeholder={t("bib.geenCategorie")} waarde={velden.categorie ?? ""} voorstellen={alleCategorieen}
            zet={(w) => {
              if (w) velden.categorie = w;
              else delete velden.categorie;
            }} />
        </label>
        {#if dubbel}
          <!-- PB11 -->
          <div class="vraag" data-testid="bib-dubbel">
            <span>{vul(t("bib.bestaat"), { naam: dubbel.naam })}</span>
            {#if !dubbel.lade}<button type="button" onclick={() => bewaren("vervangen")}>{t("bib.vervangen")}</button>{/if}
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
          {#if !scheef && !dubbel}<button type="submit" class="primair" disabled={!geldig || bezig}>{t("bib.bewaren")}</button>{/if}
          <button type="button" onclick={annuleren}>{t("bib.annuleren")}</button>
        </div>
      </form>
    {/if}

    {#if bib.regels.length === 0}
      <!-- K5 (LG4): de lege bibliotheek: het logo, een kop, een regel uitleg en de primaire knop; niet zolang de
           bibliotheek laadt en niet naast het formulier van een nieuwe scan -->
      {#if bib.geladen && !formulier}
        <LegeToestand kop={t("bib.leegKop")} uitleg={t("bib.leeg")} knop={bezig ? undefined : { naam: t("bib.toevoegen"), icoon: "scan-toevoegen", doe: () => invoer.click() }} />
      {/if}
    {:else}
      <!-- PC9: per groep een blok over de volle breedte; PC10: één lijst om te kiezen -->
      <div class="groepen" role="listbox" aria-multiselectable={stand === "kies"} aria-label={t("bib.titel")}>
        {#each groepen as gr (gr.sleutel)}
          <section class="groep" data-groep={gr.sleutel} role="group" aria-label={gr.titel ?? (gr.zonder ? t("bib.geenCategorie") : t("bib.titel"))}>
            <!-- zonder enige categorie: geen titel -->
            {#if gr.titel !== null || gr.kleur || (gr.zonder && alleCategorieen.length > 0)}
              <h3 class="groeptitel">{gr.kleur ? t(`kleur.${gr.kleur}`) : (gr.titel ?? t("bib.geenCategorie"))} · {gr.regels.length}</h3>
            {/if}
            <div class="kaarten">
        {#each gr.regels as r (r.id)}
          <!-- PB19: een kaart is geen knop (er staan knoppen in); focus met Tab, kiezen met klik, Enter of spatie -->
          <div class="kaart" class:gekozen={gekozen.includes(r.id)} role="option" tabindex="0" aria-selected={gekozen.includes(r.id)} aria-label={`${r.naam} ${maat(r)}`} data-papier={r.id} use:tegelInBeeld={r}
            onclick={(e) => klik(r, e)} ondblclick={() => dubbelklik(r)} onkeydown={(e) => kaartToets(r, e)}
            oncontextmenu={(e) => {
              // PB21: het contextmenu bij de muis (in beide standen)
              e.preventDefault();
              menu = { regel: r, x: e.clientX, y: e.clientY };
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
                  onclick={(e) => knop(e, () => (ware = r))} ondblclick={(e) => e.stopPropagation()}><Icoon naam="vergroten" maat={14} /></button>
              {/if}
            </span>
            <!-- PK7: een stip in de hoofdkleur links van de naam -->
            <strong><span class="hoofdkleur" style:background={r.hoofdkleur ?? r.kleur} data-hoofdkleur={r.hoofdkleur ?? r.kleur}></span>{r.naam}</strong>
            <span class="maat">{maat(r)}</span>
            <span class="acties">
              <!-- controle 0.8.4: potlood (uit het Studio-icoon) en de prullenbak van de app -->
              {#if r.lade}
                <!-- PL8 -->
                <button type="button" data-tip={t("bib.tonen")} aria-label={t("bib.tonen")} data-testid="kaart-tonen"
                  onclick={(e) => knop(e, () => void toonLade())} ondblclick={(e) => e.stopPropagation()}><Icoon naam="find_in_folder" maat={16} /></button>
              {:else}
              <button type="button" data-tip={t("bib.bewerken")} aria-label={t("bib.bewerken")} data-testid="kaart-bewerken"
                onclick={(e) => knop(e, () => beginBewerken(r))} ondblclick={(e) => e.stopPropagation()}><Icoon naam="potlood" maat={16} /></button>
              <button type="button" data-tip={t("bib.verwijderen")} aria-label={t("bib.verwijderen")} data-testid="kaart-verwijderen"
                onclick={(e) => knop(e, () => (weg = r))} ondblclick={(e) => e.stopPropagation()}><Icoon naam="delete" maat={16} /></button>
              {/if}
            </span>
          </div>
        {/each}
            </div>
          </section>
        {/each}
      </div>
    {/if}
  </div>
</div>

{#if ware}
  <WareGrootte regel={ware} onsluit={sluitWare} />
{/if}

{#if menu}
  <!-- PB21: contextmenu; Esc (zie toets) of een klik buiten sluit het -->
  {@const m = menu}
  <span class="kaartmenu" role="menu" data-testid="kaart-menu" bind:this={menuEl} use:plaats={{ punt: { x: m.x, y: m.y } }}>
    {#if m.regel.lade}
      <!-- PL8 -->
      <button type="button" role="menuitem" onclick={() => { menu = null; void toonLade(); }}>{t("bib.tonen")}</button>
    {:else}
      <button type="button" role="menuitem" onclick={() => { const r = m.regel; menu = null; beginBewerken(r); }}>{t("bib.bewerken")}</button>
      <button type="button" role="menuitem" onclick={() => { const r = m.regel; menu = null; categorieWijzigen(r); }}>{t("bib.categorieWijzigen")}</button>
    {/if}
    {#if heeftBeeld(m.regel)}
      <button type="button" role="menuitem" onclick={() => { const r = m.regel; menu = null; ware = r; }}>{t("bib.wareGrootte")}</button>
    {/if}
    {#if !m.regel.lade}<button type="button" role="menuitem" onclick={() => { const r = m.regel; menu = null; weg = r; }}>{t("bib.verwijderen")}</button>{/if}
  </span>
{/if}

<style>
  .achtergrond {
    position: fixed;
    inset: 0;
    background: var(--sluier-zwaar);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 20;
  }
  /* HM4: als tab van het hoofdmenu: geen venster */
  .achtergrond.ingebed {
    position: static;
    background: none;
    display: block;
    flex: 1;
    min-height: 0;
    overflow: auto;
    z-index: auto;
  }
  .ingebed .venster {
    width: auto;
    max-height: none;
    overflow: visible;
    box-shadow: none;
    border-radius: 0;
    padding: 12px 20px 24px;
  }
  .venster {
    background: var(--papier);
    color: var(--inkt);
    border-radius: 6px;
    padding: 1rem 1.2rem;
    width: min(56rem, 94vw);
    max-height: 88vh;
    overflow-y: auto;
    /* TH7: een haarlijn om het zwevende venster; in licht doorzichtig, zoals het was (TH9) */
    box-shadow: 0 0 0 1px var(--tip-rand), 0 6px 30px var(--schaduw);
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
  .melding,
  .waarschuwing {
    margin: 0;
    color: var(--vermiljoen);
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
    color: var(--inkt-55);
    font-size: 0.8rem;
  }
  .formulier {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    padding: 0.6rem 0.8rem;
    border: 1px solid var(--rand);
    /* U1 (TH6): een formulier met velden en knoppen is een UI-vlak, geen vel (IN2) */
    background: var(--papier);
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
  .keuze {
    display: flex;
    gap: 0.3rem;
    align-items: center;
    font-size: 0.8rem;
    color: var(--inkt-55);
  }
  .groepen {
    display: flex;
    flex-direction: column;
    gap: 0.8rem;
  }
  .groep + .groep {
    border-top: 1px solid var(--rand);
    padding-top: 0.5rem;
  }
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
  .groeptitel {
    margin: 0 0 0.4rem;
    font-size: 0.75rem;
    font-weight: bold;
    color: var(--inkt-55);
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
  .gevolg {
    flex-basis: 100%;
    color: var(--inkt-55);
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
