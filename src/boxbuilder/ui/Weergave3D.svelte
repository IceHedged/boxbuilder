<script lang="ts">
  import { onMount, type Snippet } from "svelte";
  import { Weergave } from "../drie-d/weergave";
  import type { Blok3D } from "../drie-d/blokken";
  import type { Beweging, ScharnierWeergave, Zijdekleuren } from "../drie-d/weergave";
  import type { Zijde6 } from "../kern/bekleding/vlakken";
  import type { SleepAs } from "../kern/ruimte";
  import { t } from "../../i18n/taal.svelte";
  import { bib, werkbeeld } from "./bibliotheekopslag.svelte";
  import Maatlaag, { type ToonMaat } from "./Maatlaag.svelte";
  import { beeld as beeldkeuze } from "../../gedeeld/ui/raam/beeld.svelte";

  let {
    blokken,
    kleuren = {},
    dekselOpen,
    bovenaanzicht = false,
    doorsnede = 0,
    kader = "",
    beweging,
    open = 0,
    scharnierStand = {},
    ladeStand = {},
    af = [],
    rechts = 0,
    gekozen = null,
    onkies,
    onsleep,
    vrij = false,
    selectie = null,
    onvlak,
    onverplaats,
    zijden,
    penseel = false,
    onzweef,
    rood = [],
    scharnierWeergave,
    vasteHoek = null,
    onsluiting,
    onsluitingauto,
    maten = [],
    maatBewerkbaar,
    onmaat,
    bovenop,
    wijzen = false,
    onwijs,
    geest = null,
  }: {
    blokken: Blok3D[];
    kleuren?: Record<string, string>;
    /** 0 = dicht, 1 = open (bouwplan 0.8.4: ook een tussenstand uit Open en dicht) */
    dekselOpen: boolean | number;
    /** 6.1: breedte van een vast venster rechts; het model staat midden in de vrije ruimte */
    rechts?: number;
    /** DW2: het gekozen deel (blok-id) */
    gekozen?: string | null;
    bovenaanzicht?: boolean;
    /** K7, MU27 (bouwplan 0.8.6, stap L): de doorsnede, 0 = geen, 1 = tot de achterwand. */
    doorsnede?: number;
    /** Verandert deze waarde (bijv. de template), dan zet de camera zich opnieuw om het model. */
    kader?: string;
    /** Hoofdstuk 9: scharnieren en lades, de schuif "open – dicht" en de stand van elke lade. */
    beweging?: Beweging;
    open?: number;
    /** AZ4, MR29: de stand per scharnier uit standBij (leeg = alle scharnieren volgen `open`). */
    scharnierStand?: Record<string, number>;
    ladeStand?: Record<string, number>;
    /** TO2 (a), V565 (0.9.6, stap D; V577): de bewegingen die af zijn (het deksel van de toren na zijn fase): uit beeld. */
    af?: string[];
    onkies?: (b: Blok3D, zijde?: number, extra?: { punt: [number, number, number] | null; alt: boolean; dubbel: boolean }) => void;
    /** H27, MU2–MU5: een gereedschap wijst een cel aan: het punt onder de muis; MU4: de geest vóór de klik. */
    wijzen?: boolean;
    onwijs?: (raak: { blok: Blok3D; punt: [number, number, number] } | null) => void;
    geest?: { nieuw: Blok3D[]; weg: Blok3D[]; rood?: Blok3D } | null;
    onsleep?: (b: Blok3D, deltaMm: number, klaar: boolean, fijn: boolean) => void;
    /** H8: vrij boetseren, gekozen deel en de handelingen. */
    vrij?: boolean;
    selectie?: string | null;
    onvlak?: (id: string, vlak: string, as: "x" | "y" | "z", deltaMm: number, klaar: boolean) => void;
    onverplaats?: (id: string, dx: number, dz: number, klaar: boolean) => void;
    /** H16.4, punt 5: kleur per blokzijde; punt 4: penseel en hover. */
    zijden?: Zijdekleuren;
    penseel?: boolean;
    onzweef?: (b: Blok3D | null, zijde: number | null) => void;
    /** KB3: onderdelen die bij de huidige stand botsen (rood). */
    rood?: string[];
    /** H21, SZ1–SZ4: weergave "Scharnieren". */
    scharnierWeergave?: ScharnierWeergave;
    /** SZ5: "Half open" (graden) of null. */
    vasteHoek?: number | null;
    /** SG3–SG6: pen, lus of lusje verslepen; dubbelklik = automatisch. */
    onsluiting?: (s: SleepAs, deltaMm: number, klaar: boolean, opties: { fijn: boolean; alleen: boolean; delta2?: number }) => void;
    onsluitingauto?: (s: SleepAs) => void;
    /** Bouwplan 0.8.4, MO2, MO3: de maatlijnen op het model (SVG-laag). */
    maten?: ToonMaat[];
    /** MO4: typen op het model: welke maten een veld hebben, en de dubbelklik op een label (plaats in px) */
    maatBewerkbaar?: (naam: string) => boolean;
    onmaat?: (naam: string, x: number, y: number) => void;
    /** MO4: iets boven op de weergave (het veld op het model) */
    bovenop?: Snippet;
  } = $props();

  // MO5: elk nieuw beeld (camera, zoom, open en dicht) tekent de maatlijnen opnieuw
  let beeld = $state(0);

  let houder: HTMLDivElement;
  let weergave = $state<Weergave | null>(null);

  let geen3d = $state(false);

  onMount(() => {
    let w: Weergave;
    try {
      w = new Weergave(houder);
    } catch {
      // Geen WebGL (bijv. zonder grafische kaart): de rest van de app werkt gewoon.
      geen3d = true;
      return;
    }
    weergave = w;
    w.onTeken = () => {
      if (maten.length > 0) beeld++;
    };
    // rooktest (H16.4): schermpunt van een blokzijde, voor een klik met het penseel
    (houder as HTMLDivElement & { schermpunt?: unknown }).schermpunt = (id: string, zijde: Zijde6) => w.schermpuntVan(id, zijde);
    // rooktest (SG3): schermpunt en px per mm van een pen, lus of lusje
    (houder as HTMLDivElement & { sleepinfo?: unknown }).sleepinfo = (id: string) => w.sleepInfo(id);
    // rooktest (MT7): het schermpunt van een punt in de maten van het ontwerp (een cel aanwijzen)
    (houder as HTMLDivElement & { kaderInfo?: unknown }).kaderInfo = () => w.kaderInfo();
    (houder as HTMLDivElement & { puntOpScherm?: unknown }).puntOpScherm = (p: [number, number, number]) => w.schermpuntVanPunt(p);
    // rooktest (bouwplan 0.8.6, MT23): het blok onder een schermpunt (een steun onder een bak aanwijzen)
    (houder as HTMLDivElement & { blokOp?: unknown }).blokOp = (x: number, y: number) => w.blokOp(x, y);
    // rooktest (bouwplan 0.9, 0.9.2, MT56): de maten van een blok in beeld (de eigen dikte, DI1)
    // rooktest (bouwplan 0.9, 0.9.3, MT56): de linten van de klepstoppen in beeld (lengte in mm)
    (houder as HTMLDivElement & { linten?: unknown }).linten = () => w.lintenInBeeld();
    (houder as HTMLDivElement & { blokMaat?: unknown }).blokMaat = (id: string) => {
      const b = blokken.find((x) => x.id === id);
      return b ? [0, 1, 2].map((i) => Math.round((b.max[i]! - b.min[i]!) * 1000) / 1000) : null;
    };
    // rooktest (0.9.6, stap D; V580): de blokken in beeld (Alleen deze) en of de greep (het bolletje van SG3) in beeld staat
    (houder as HTMLDivElement & { blokIds?: unknown }).blokIds = () => blokken.map((x) => x.id);
    (houder as HTMLDivElement & { greepInBeeld?: unknown }).greepInBeeld = () => w.greepInBeeld;
    // rooktest (bouwplan 0.9, 0.9.5, MT56): het midden van een blok in de stand van nu (een lade, een bak, een bakje)
    (houder as HTMLDivElement & { blokMidden?: unknown }).blokMidden = (id: string) => w.blokMidden(id);
    // rooktest (0.9.7, stap D; V839): de lussen van band die nu plat liggen
    (houder as HTMLDivElement & { lussenPlat?: unknown }).lussenPlat = () => w.lussenPlatInBeeld();
    // H26, PR6: het werkbeeld van een bibliotheekpapier; PR9: de UV's van een zijvlak (rooktest)
    w.papierBron = werkbeeld;
    // PR9: na elk beeld (ook als een textuur later klaar is) de kleuren en papieren in beeld
    w.naToon = () => (houder.dataset.kleuren = w.kleurenInBeeld().join(" "));
    (houder as HTMLDivElement & { uvVan?: unknown }).uvVan = (id: string, zijde: number) => w.uvVan(id, zijde);
    return () => w.vernietig();
  });

  // PR7, PR8: de bibliotheek is veranderd (toegevoegd, gewijzigd, verwijderd): de texturen opnieuw laden
  let papierVersie = 0;
  $effect(() => {
    const v = bib.beeldVersie;
    if (weergave && v !== papierVersie) {
      papierVersie = v;
      weergave.herlaadPapier();
      houder.dataset.kleuren = weergave.kleurenInBeeld().join(" ");
    }
  });

  // Li wijzigen → model wijzigt direct (bouwplan M3).
  $effect(() => {
    weergave?.toon(blokken, kleuren, beweging, zijden, scharnierWeergave);
    if (weergave) houder.dataset.kleuren = weergave.kleurenInBeeld().join(" ");
  });

  // LG3: met het logo in de achtergrond is het doek doorzichtig waar geen model staat. De kleur van de 3D-ruimte en
  // het logo liggen dan in het werkvlak eronder (.werk.ruimte en LogoSchaduw in studio/Studio.svelte).
  $effect(() => {
    weergave?.zetDoorzichtig(beeldkeuze.logoAchter);
  });

  $effect(() => {
    weergave?.zetDeksel(dekselOpen);
  });

  $effect(() => {
    weergave?.zetRood(rood);
    houder.dataset.rood = rood.join(" ");
  });

  $effect(() => {
    weergave?.zetBovenaanzicht(bovenaanzicht);
  });

  $effect(() => {
    weergave?.zetDoorsnede(doorsnede);
    // rooktest (MU27): de stand is af te lezen
    if (houder) houder.dataset.doorsnede = String(Math.round(doorsnede * 1000) / 1000);
  });

  $effect(() => {
    weergave?.zetOpen(open, scharnierStand);
    // bouwplan 0.8.4, DW4: de stand is af te lezen (rooktest Open en dicht)
    if (houder) houder.dataset.open = String(Math.round(open * 1000) / 1000);
  });

  $effect(() => {
    weergave?.zetVrijeRuimte(rechts);
  });

  $effect(() => {
    weergave?.zetGekozen(gekozen);
    if (houder) houder.dataset.gekozen = gekozen ?? "";
  });

  /** Bouwplan 0.8.4, Ctrl+0: Passend. */
  /** H27.31, RP1 (0.9.6, stap D; V581): het kader op deze blokken (Alleen deze), of (null) weer op het hele model. */
  export function kaderOp(lijst: Blok3D[] | null) {
    weergave?.kaderOp(lijst);
  }
  export function passend() {
    weergave?.passend();
  }

  $effect(() => {
    weergave?.zetVasteHoek(vasteHoek);
    if (houder) houder.dataset.halfOpen = vasteHoek === null ? "" : String(vasteHoek);
  });

  $effect(() => {
    weergave?.zetVrij(vrij, selectie);
  });

  $effect(() => {
    weergave?.zetPenseel(penseel);
  });

  $effect(() => {
    weergave?.zetWijzen(wijzen);
  });

  $effect(() => {
    weergave?.zetGeest(geest?.nieuw ?? [], [...(geest?.weg ?? []), ...(geest?.rood ? [geest.rood] : [])]);
    // EG2 (0.9.7, stap D; V835): de cel die een module weigert, is rood
    if (houder) houder.dataset.geestRood = geest?.rood?.id ?? "";
    if (houder) houder.dataset.geest = geest ? `${geest.nieuw.length}+${geest.weg.length}` : "";
    // EG2 (0.9.6, stap D; V579): de ids van de blokken van de geest (voor de tests: ook het vaste dek onder een lade)
    if (houder) houder.dataset.geestBlokken = geest ? geest.nieuw.map((b) => b.id).join(" ") : "";
  });

  $effect(() => {
    for (const [id, f] of Object.entries(ladeStand)) weergave?.zetLade(id, f);
    if (houder) houder.dataset.lades = Object.entries(ladeStand).map(([id, f]) => `${id}:${Math.round(f * 1000) / 1000}`).join(" ");
  });

  $effect(() => {
    weergave?.zetAf(af);
    if (houder) houder.dataset.af = af.join(" ");
  });

  let vorigKader = "";
  $effect(() => {
    if (!weergave || kader === vorigKader) return;
    const eerste = vorigKader === "";
    vorigKader = kader;
    if (!eerste) weergave.herkader();
  });

  $effect(() => {
    if (!weergave) return;
    weergave.onKies = onkies;
    weergave.onSleep = onsleep;
    weergave.onVlak = onvlak;
    weergave.onVerplaats = onverplaats;
    weergave.onZweef = onzweef;
    weergave.onWijs = onwijs;
    weergave.onSluiting = onsluiting;
    weergave.onSluitingAuto = onsluitingauto;
  });
</script>

<div class="weergave" bind:this={houder} data-testid="weergave3d">
  {#if geen3d}<p class="geen3d">{t("drie-d.geen")}</p>{/if}
  {#if weergave && maten.length > 0}
    {@const w = weergave}
    <Maatlaag {maten} versie={beeld} naarScherm={(p) => w.naarScherm(p)} bewerkbaar={maatBewerkbaar} onbewerk={onmaat} />
  {/if}
  {@render bovenop?.()}
</div>

<style>
  .geen3d {
    padding: 2rem;
    color: var(--inkt-55);
    text-align: center;
  }
  .weergave {
    position: relative;
    width: 100%;
    height: 100%;
    min-height: 0;
    overflow: hidden;
  }
  .weergave :global(canvas) {
    display: block;
    width: 100%;
    height: 100%;
  }
</style>
