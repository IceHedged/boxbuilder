<script lang="ts">
  // Bouwplan 0.8.4, hoofdstuk 3 en 5: Boxbuilder 3D Suite. Rij 1 (Menubalk, RM1), de schermkeuze Hoofdmenu · Studio ·
  // Export en de sneltoetsen. Stap D: de Studio is nog het oude scherm (App.svelte) onder rij 1; stap E vervangt het.
  // Export opent tot stap I het oude exportvenster in de Studio.
  import { untrack } from "svelte";
  import { taal, t, zetTaal } from "../../i18n/taal.svelte";
  import { vul } from "../../i18n";
  import Menubalk from "../../gedeeld/ui/raam/Menubalk.svelte";
  import Toast from "../../gedeeld/ui/raam/Toast.svelte";
  import type { Menu, MenuRegel, Scherm } from "../../gedeeld/ui/raam/menu";
  import { schrijfOntwerp } from "../kern/bestand";
  import type { Ontwerp } from "../kern/ontwerp";
  import { nieuwOntwerpVan } from "../kern/templates";
  import type { PapierRegel } from "../kern/papierbibliotheek";
  import App from "./App.svelte";
  import Hoofdmenu, { type Tab } from "./hoofdmenu/Hoofdmenu.svelte";
  import { kaartVan } from "./hoofdmenu/groepen";
  import { onthoud, type OntwerpRegel } from "./hoofdmenu/ontwerpen.svelte";
  import { staat } from "./staat.svelte";
  import { version } from "../../../package.json";

  let { naarStart, startTekst }: { naarStart?: () => void; startTekst?: string } = $props();

  // HM1: Boxbuilder opent in het hoofdmenu; een dubbelgeklikt bestand (of een doos voor een boek) in de Studio
  // svelte-ignore state_referenced_locally
  let scherm = $state<Scherm>(startTekst !== undefined ? "studio" : "bibliotheek");
  let tab = $state<Tab>("templates");
  let app = $state<ReturnType<typeof App> | null>(null);
  /** de regel van het huidige ontwerp in de lijst Ontwerpen (HM3) */
  let huidigId = $state<string | null>(null);
  /** de tekst zoals laatst bewaard of geopend uit een bestand (• in de titel als het ontwerp anders is) */
  let bewaard = $state<string | null>(null);
  let melding = $state<string | null>(null);

  const tekstNu = () => schrijfOntwerp($state.snapshot(staat.ontwerp) as Ontwerp);
  const gewijzigd = $derived(bewaard === null || schrijfOntwerp(staat.ontwerp) !== bewaard);

  // svelte-ignore state_referenced_locally
  if (startTekst !== undefined) bewaard = null;

  /** Het ontwerp in de lijst bijwerken als het in de Studio is veranderd. */
  function bijwerkenInLijst() {
    if (huidigId) huidigId = onthoud($state.snapshot(staat.ontwerp) as Ontwerp, { id: huidigId });
  }

  function kiesScherm(s: Scherm) {
    if (scherm === "studio" && s !== "studio") bijwerkenInLijst();
    if (s === "export") {
      // tot stap I: het oude exportvenster in de Studio
      scherm = "studio";
      app?.toonExport();
      return;
    }
    scherm = s;
  }

  function openTemplate(sleutel: string) {
    const k = kaartVan(sleutel);
    if (!k || !app) return;
    const o = nieuwOntwerpVan(k.template, taal.huidig, k.preset, t(k.naam as never));
    app.nieuw(o);
    huidigId = onthoud($state.snapshot(staat.ontwerp) as Ontwerp);
    bewaard = null;
    scherm = "studio";
  }
  function openRegel(r: OntwerpRegel) {
    if (!app?.laadTekst(r.tekst)) return;
    huidigId = r.id;
    bewaard = r.pad ? tekstNu() : null;
    scherm = "studio";
  }
  function bijBestand(o: Ontwerp, pad: string | null, soort: "geopend" | "bewaard") {
    huidigId = onthoud(o, { id: soort === "bewaard" ? huidigId : null, pad });
    bewaard = schrijfOntwerp(o);
    scherm = "studio";
  }
  function opPalet(regels: PapierRegel[]) {
    if (!regels.length || !app) return;
    app.kiesUitBibliotheek(regels);
    scherm = "studio";
  }

  // RM4: Beeld › Taal
  const taalMenu = $derived<MenuRegel>({
    icoon: "taal",
    naam: t("box.menu.taal"),
    sub: (["nl", "en"] as const).map((x) => ({ naam: t(`taal.${x}`), vink: taal.huidig === x, doe: () => zetTaal(x) })),
  });
  const overBound = $derived<MenuRegel>({ icoon: "meer", naam: t("box.menu.over"), doe: () => (melding = vul(t("box.menu.overTekst"), { versie: version })) });

  // Stap D: de menu's van de Studio (de volledige menu's van RM2 komen in stap E)
  const studioMenus = $derived<Menu[]>([
    {
      naam: t("box.menu.bestand"),
      regels: [
        { icoon: "new-document", naam: t("box.menu.nieuw"), toets: "Ctrl+N", doe: () => naarHoofdmenu() },
        { icoon: "map", naam: t("box.menu.openen"), toets: "Ctrl+O", doe: () => void app?.openen() },
        { icoon: "save", naam: t("box.menu.opslaan"), toets: "Ctrl+S", doe: () => void app?.opslaan() },
        "-",
        { icoon: "check-export", naam: t("box.menu.pdf"), toets: "Ctrl+E", doe: () => kiesScherm("export") },
        "-",
        { icoon: "library", naam: t("box.menu.naarHoofdmenu"), toets: "Ctrl+H", doe: () => kiesScherm("bibliotheek") },
        ...(naarStart ? [{ icoon: "terug", naam: t("box.menu.terug"), doe: naarStart }] : []),
      ],
    },
    { naam: t("box.menu.beeld"), regels: [taalMenu] },
    { naam: t("box.menu.help"), regels: [overBound] },
  ]);

  function naarHoofdmenu() {
    kiesScherm("bibliotheek");
    tab = "templates";
  }

  // GD6: dezelfde sneltoets doet in beide modules hetzelfde
  function toets(e: KeyboardEvent) {
    if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
    const k = e.key.toLowerCase();
    if (scherm === "studio" && k === "s") {
      e.preventDefault();
      void app?.opslaan();
    } else if (scherm === "studio" && k === "o") {
      e.preventDefault();
      void app?.openen();
    } else if (scherm === "studio" && k === "n") {
      e.preventDefault();
      naarHoofdmenu();
    } else if (k === "e" && !e.shiftKey) {
      e.preventDefault();
      kiesScherm("export");
    } else if (k === "h") {
      e.preventDefault();
      kiesScherm("bibliotheek");
    }
  }

  // I3: de venstertitel volgt het scherm (in de Studio "naam – Boxbuilder", zoals App.svelte)
  $effect(() => {
    void taal.huidig;
    const naam = staat.ontwerp.naam;
    const s = scherm;
    untrack(() => {
      document.title = s === "bibliotheek" ? `${t("start.boxbuilder")} – Bound` : `${naam} – ${t("app.titel")}`;
    });
  });
</script>

<svelte:window onkeydown={toets} />

{#if scherm === "bibliotheek"}
  <!-- het hoofdmenu alleen als het te zien is (geen 19 kaarten en hun WebGL-beelden op de achtergrond) -->
  <div class="paneel">
    <Hoofdmenu bind:tab actief {kiesScherm} {naarStart} {taalMenu} {overBound} {openTemplate} {openRegel}
      importeer={() => void app?.openen()} {opPalet} />
  </div>
{/if}
<div class="paneel studio" class:verborgen={scherm !== "studio"}>
  <Menubalk menus={studioMenus} scherm="studio" {kiesScherm} {naarStart} schermNaam={(s) => t(`box.scherm.${s}`)}>
    {#snippet titel()}<span data-titel>{staat.ontwerp.naam}{gewijzigd ? " •" : ""}</span>{/snippet}
  </Menubalk>
  <App bind:this={app} {naarStart} {startTekst} naarHoofdmenu={naarHoofdmenu} {bijBestand} />
</div>
{#if melding}
  <div class="toasts"><Toast soort="info" tekst={melding} sluit={() => (melding = null)} /></div>
{/if}

<style>
  .paneel {
    flex: 1;
    min-height: 0;
    display: flex;
    flex-direction: column;
  }
  .verborgen {
    display: none;
  }
  .toasts {
    position: fixed;
    right: 16px;
    bottom: 36px;
    z-index: 60;
  }
</style>
