<script lang="ts">
  // Plan 0.7: StabApp Studio, module van Bound: Bibliotheek (S5), Studio (S4) en Export (S6).
  import { onMount } from "svelte";
  import Tooltip from "../../gedeeld/ui/raam/Tooltip.svelte";
  import { t } from "../../i18n/taal.svelte";
  import { Bibliotheek, type Item } from "../bibliotheek/bibliotheek";
  import { stabMappen } from "../bibliotheek/tauri-bestanden";
  import Studio from "./studio/Studio.svelte";
  import { Studio as StudioToestand } from "./studio/toestand.svelte";
  import BibliotheekScherm from "./bibliotheek/BibliotheekScherm.svelte";
  import ExportScherm from "./export/ExportScherm.svelte";
  import { leesPatroon, sizesOf, type Patroon } from "../kern/patroon";
  import { dikteVanPatroon, leesBreedte, standaardBreedte } from "../../koppeling/boekdoos";
  import type { Opties } from "../export/export";
  import DoosVenster, { type Boekdoos } from "./DoosVenster.svelte";
  import { Ontwerp } from "../kern/ontwerp";

  let {
    naarStart,
    naarKaft,
    startTekst,
    actief = true,
  }: {
    naarStart?: () => void;
    naarKaft?: (boek: { patroon: Patroon; maat: number; dikte: number; doos: Boekdoos }) => void;
    startTekst?: string;
    /** KC:KS9: false = geladen maar verborgen achter KaftCraft: geen toetsen, geen tooltip, de naaisimulatie staat stil */
    actief?: boolean;
  } = $props();
  // KC:KS1–KC:KS6: "Ontwerp kaft en doos…" in de Studio en in Export: het patroon zoals het op het scherm staat
  let boek = $state.raw<{ patroon: Patroon; maat: number; dikte: number } | null>(null);
  function kaftVoorStudio() {
    const d = studio.ontwerp;
    if (!d) return;
    const p = JSON.parse(JSON.stringify(d.naarPatroon())) as Patroon; // KC:KS3: een kopie; verder werken in de Studio verandert haar niet
    // de naam in de Bibliotheek: daar horen de naaiproeven en de bewaarde breedte bij (BD4, KC:KS5)
    boek = { patroon: { ...p, name: studio.item?.name ?? d.name }, maat: d.spine, dikte: dikteVanPatroon(p, d.spine) };
  }
  function kaftVoorExport(p: Patroon, o: Opties) {
    const maat = o.sizes[0] ?? sizesOf(p)[0]!; // KC:KS6
    boek = { patroon: p, maat, dikte: o.block ?? dikteVanPatroon(p, maat) };
  }
  function kiesDoos(doos: Boekdoos) {
    const nu = boek;
    boek = null;
    if (nu) naarKaft?.({ ...nu, doos });
  }
  // KC:KS9: de naaisimulatie staat stil zolang StabApp verborgen is
  $effect(() => {
    if (!actief && studio.sim?.speelt) studio.sim = { ...studio.sim, speelt: false };
  });

  type Tab = "bibliotheek" | "studio" | "export";
  let tab = $state<Tab>("bibliotheek");
  let bib = $state.raw<Bibliotheek | null>(null);
  let motiefMap = $state<string>("");
  let stabapp = $state<string | null>(null);
  const studio = new StudioToestand(null);
  let exportItem = $state.raw<Item | null>(null);
  let exportTekst = $state<string | null>(null);

  onMount(async () => {
    const m = await stabMappen();
    bib = new Bibliotheek(m.fs, m.patronen);
    motiefMap = m.motieven;
    studio.motiefMap = m.motieven; // deel H: Motief invoegen leest de motiefbibliotheek
    stabapp = m.stabapp;
    studio.bib = bib;
    // 3.1: een dubbelgeklikt patroonbestand opent in de Studio (eerst in de Bibliotheek gezet)
    // svelte-ignore state_referenced_locally
    if (startTekst) {
      const r = leesPatroon(startTekst);
      if (r.ok) {
        const it = await bib.importeer(startTekst);
        await studio.open(it);
        tab = "studio";
      }
    }
  });

  async function openInStudio(it: Item) {
    if (studio.gewijzigd && !globalThis.confirm?.(t("stab.studio.vraagOpslaan"))) return;
    await studio.open(it);
    studio.motiefPad = null;
    tab = "studio";
  }
  function naarExport(it: Item) {
    exportItem = it;
    exportTekst = null;
    tab = "export";
  }
  void Ontwerp;
</script>

<!-- Plan UI-vernieuwing: geen kop meer; elk scherm heeft zijn eigen menubalk (rij 1) met de schermkeuze (MB4). -->
<main class:verborgen={!actief}>
  {#if bib}
    <div class="paneel" class:verborgen={tab !== "bibliotheek"}>
      <BibliotheekScherm {bib} {motiefMap} {stabapp} {studio} open={openInStudio} {naarExport} openMotief={() => (tab = "studio")} actief={actief && tab === "bibliotheek"} kiesScherm={(s) => (tab = s)} {naarStart} />
    </div>
    <div class="paneel" class:verborgen={tab !== "studio"}>
      <Studio {studio} {naarExport} actief={actief && tab === "studio"} kiesScherm={(s) => (tab = s)} {naarStart} doos={naarKaft ? kaftVoorStudio : undefined} />
    </div>
    <div class="paneel" class:verborgen={tab !== "export"}>
      <ExportScherm {bib} item={exportItem} tekst={exportTekst} actief={actief && tab === "export"} kiesScherm={(s) => (tab = s)} {naarStart} doos={naarKaft ? kaftVoorExport : undefined} />
    </div>
  {/if}
</main>
{#if actief}<Tooltip />{/if}

{#if boek && naarKaft}
  <DoosVenster boek={{ titel: String(boek.patroon.title ?? boek.patroon.name), maat: boek.maat, breedte: leesBreedte(boek.patroon, boek.maat) ?? standaardBreedte(boek.maat), dikte: boek.dikte }} sluit={() => (boek = null)} kies={kiesDoos} />
{/if}

<style>
  main {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
    background: var(--papier);
  }
  .paneel {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
  }
  .paneel > :global(*) {
    flex: 1;
    min-height: 0;
  }
  .verborgen {
    display: none;
  }
</style>
