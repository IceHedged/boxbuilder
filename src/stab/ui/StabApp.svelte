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
  import { dikteVanPatroon } from "../../koppeling/boekdoos";
  import type { Opties } from "../export/export";
  import DoosVenster from "./DoosVenster.svelte";
  import { Ontwerp } from "../kern/ontwerp";

  let { naarStart, naarDoos, startTekst }: { naarStart?: () => void; naarDoos?: (tekst: string) => void; startTekst?: string } = $props();
  // N6 (BD1): "Maak een doos voor dit boek" in de Studio en in Export
  let doos = $state.raw<{ patroon: string; titel: string; maat: number; dikte: number } | null>(null);
  function doosVoorStudio() {
    const d = studio.ontwerp;
    if (!d) return;
    const p = d.naarPatroon() as Patroon;
    doos = { patroon: studio.item?.name ?? d.name, titel: String(d.pattern.title ?? d.name), maat: d.spine, dikte: dikteVanPatroon(p, d.spine) };
  }
  function doosVoorExport(p: Patroon, o: Opties) {
    const maat = o.sizes[0] ?? sizesOf(p)[0]!;
    doos = { patroon: p.name, titel: String(p.title ?? p.name), maat, dikte: o.block ?? dikteVanPatroon(p, maat) };
  }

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
<main>
  {#if bib}
    <div class="paneel" class:verborgen={tab !== "bibliotheek"}>
      <BibliotheekScherm {bib} {motiefMap} {stabapp} {studio} open={openInStudio} {naarExport} openMotief={() => (tab = "studio")} actief={tab === "bibliotheek"} kiesScherm={(s) => (tab = s)} {naarStart} />
    </div>
    <div class="paneel" class:verborgen={tab !== "studio"}>
      <Studio {studio} {naarExport} actief={tab === "studio"} kiesScherm={(s) => (tab = s)} {naarStart} doos={naarDoos ? doosVoorStudio : undefined} />
    </div>
    <div class="paneel" class:verborgen={tab !== "export"}>
      <ExportScherm {bib} item={exportItem} tekst={exportTekst} actief={tab === "export"} kiesScherm={(s) => (tab = s)} {naarStart} doos={naarDoos ? doosVoorExport : undefined} />
    </div>
  {/if}
</main>
<Tooltip />

{#if doos && naarDoos}
  {@const naar = naarDoos}
  <DoosVenster boek={doos} sluit={() => (doos = null)} maak={(tekst) => { doos = null; naar(tekst); }} />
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
