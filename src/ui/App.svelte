<script lang="ts">
  import Taalkeuze from "./Taalkeuze.svelte";
  import Parameterpaneel from "./Parameterpaneel.svelte";
  import Resultaat from "./Resultaat.svelte";
  import Weergave3D from "./Weergave3D.svelte";
  import Uitslagen from "./Uitslagen.svelte";
  import Papierpaneel from "./Papierpaneel.svelte";
  import Templatekeuze from "./Templatekeuze.svelte";
  import Templatepaneel from "./Templatepaneel.svelte";
  import Templateresultaat from "./Templateresultaat.svelte";
  import { staat } from "./staat.svelte";
  import { kiesEnLees, kiesEnSchrijf, kiesEnSchrijfBinair } from "./bestanden";
  import { taal, t } from "../i18n/taal.svelte";
  import type { Sleutel } from "../i18n";
  import { berekenMaten } from "../kern/maten";
  import { leesOntwerp, schrijfOntwerp, type Bestandsfout } from "../kern/bestand";
  import type { Ontwerp } from "../kern/ontwerp";
  import { berekenTemplate, TEMPLATE_INFO } from "../kern/templates";
  import { berekenUitslagen } from "../kern/uitslag";
  import { berekenPapier, lagenVan } from "../kern/papier";

  // H9: berekende gegevens worden altijd opnieuw berekend uit het ontwerp.
  // Plan 0.2: elke template geeft karton, 3D-blokken en buitenmaat; de kraagdoos heeft daarnaast
  // uitslagen, papier en handleiding (de andere templates volgen in T8–T11).
  const resultaat = $derived(berekenTemplate(staat.ontwerp));
  const kraagdoos = $derived(staat.ontwerp.template === "kraagdoos");
  const maten = $derived(kraagdoos ? berekenMaten(staat.ontwerp) : null);
  const blokken = $derived(resultaat.blokken);
  const uitslagen = $derived(maten ? berekenUitslagen(maten) : null);
  const papier = $derived(maten ? berekenPapier(staat.ontwerp, maten) : []);
  // Bouwplan H2: in 3D een kleur per papiersoort.
  const GROEP: Record<string, string> = { "buiten-bak": "bak", "buiten-deksel": "deksel", kraag: "kraag", binnenbodem: "binnenbodem" };
  const kleuren = $derived.by(() => {
    const uit: Record<string, string> = {};
    for (const b of staat.ontwerp.bekleding ?? []) {
      const kleur = staat.ontwerp.papiersoorten?.find((p) => p.id === b.papier)?.kleur;
      if (!kleur) continue;
      for (const laag of lagenVan(b.vlakken)) {
        const groep = GROEP[laag];
        if (groep) uit[groep] = kleur;
      }
    }
    return uit;
  });

  $effect(() => {
    document.documentElement.lang = taal.huidig;
    document.title = `${staat.ontwerp.naam} – ${t("app.titel")}`;
  });

  function foutregel(f: Bestandsfout): string {
    const tekst = t(`bestand.fout.${f.code}` as Sleutel);
    return f.pad && f.code !== "nieuwere-versie" ? `${f.pad}: ${tekst}` : tekst;
  }

  async function openen() {
    try {
      const tekst = await kiesEnLees(t("bestand.gefilterd"));
      if (tekst === null) return;
      const gelezen = leesOntwerp(tekst);
      if (gelezen.ok && !TEMPLATE_INFO[gelezen.ontwerp.template]) {
        staat.fout = { kop: t("bestand.fout"), regels: [t("bestand.fout.template-volgt")] };
      } else if (gelezen.ok) {
        staat.ontwerp = gelezen.ontwerp;
        staat.fout = null;
      } else {
        staat.fout = { kop: t("bestand.fout"), regels: gelezen.fouten.map(foutregel) };
      }
    } catch (e) {
      staat.fout = { kop: t("bestand.fout"), regels: [String(e)] };
    }
  }

  async function opslaan() {
    try {
      await kiesEnSchrijf(
        schrijfOntwerp($state.snapshot(staat.ontwerp)),
        staat.ontwerp.naam,
        t("bestand.gefilterd"),
      );
    } catch (e) {
      staat.fout = { kop: t("bestand.foutSchrijven"), regels: [String(e)] };
    }
  }

  // Bouwplan M7: handleiding als PDF, in de taal van de app. De PDF-code laadt pas als hij nodig is.
  let pdfBezig = $state(false);
  async function pdf() {
    pdfBezig = true;
    try {
      const [{ maakHandleiding }, { maakPdf }] = await Promise.all([import("../pdf/handleiding"), import("../pdf/pdf")]);
      const ontwerp = $state.snapshot(staat.ontwerp);
      if (!maten) return;
      const h = maakHandleiding(ontwerp, maten, papier, taal.huidig);
      const data = await maakPdf(h.paginas, ontwerp.naam);
      await kiesEnSchrijfBinair(data, ontwerp.naam, "PDF", "pdf", "application/pdf");
      if (h.pastNiet.length > 0) {
        staat.fout = { kop: t("handleiding.pastNiet", { soorten: h.pastNiet.join(", ") }), regels: [] };
      }
    } catch (e) {
      staat.fout = { kop: t("handleiding.fout"), regels: [String(e)] };
    } finally {
      pdfBezig = false;
    }
  }

  // Plan 0.2, 2.4: "Nieuw" opent de templatekeuze.
  let keuzeOpen = $state(false);
  function nieuw(o: Ontwerp) {
    staat.ontwerp = o;
    staat.weergave = "3d";
    staat.fout = null;
    keuzeOpen = false;
  }
</script>

<header>
  <div class="titel">
    <strong>{t("app.titel")}</strong>
    <span class="ondertitel">{t("app.ondertitel")}</span>
  </div>
  <nav>
    <button onclick={() => (keuzeOpen = true)}>{t("knop.nieuw")}</button>
    <button onclick={openen}>{t("knop.openen")}</button>
    <button onclick={opslaan}>{t("knop.opslaan")}</button>
    <button onclick={pdf} disabled={pdfBezig || !kraagdoos}>{pdfBezig ? t("handleiding.bezig") : t("handleiding.knop")}</button>
  </nav>
  <Taalkeuze />
</header>

{#if keuzeOpen}
  <Templatekeuze onkies={nieuw} onannuleer={() => (keuzeOpen = false)} />
{/if}

{#if staat.fout}
  <div class="fout" role="alert">
    <div>
      <strong>{staat.fout.kop}</strong>
      <ul>
        {#each staat.fout.regels as regel, i (i)}<li>{regel}</li>{/each}
      </ul>
    </div>
    <button onclick={() => (staat.fout = null)}>{t("knop.sluiten")}</button>
  </div>
{/if}

<div class="werkvlak">
  <aside>
    {#if maten}
      <Parameterpaneel {maten} />
    {:else}
      <Templatepaneel {resultaat} />
    {/if}
  </aside>
  <main>
    <div class="tabs" role="tablist">
      <button role="tab" aria-selected={staat.weergave === "3d"} class:actief={staat.weergave === "3d"}
        onclick={() => (staat.weergave = "3d")}>{t("knop.weergave3d")}</button>
      {#if kraagdoos}
      <button role="tab" aria-selected={staat.weergave === "uitslagen"} class:actief={staat.weergave === "uitslagen"}
        onclick={() => (staat.weergave = "uitslagen")}>{t("knop.uitslagen")}</button>
      <button role="tab" aria-selected={staat.weergave === "papier"} class:actief={staat.weergave === "papier"}
        onclick={() => (staat.weergave = "papier")}>{t("knop.papier")}</button>
      {/if}
    </div>
    <div class="vlak">
      {#if staat.weergave === "3d"}
        <Weergave3D {blokken} {kleuren} dekselOpen={staat.dekselOpen} />
        <button class="deksel" onclick={() => (staat.dekselOpen = !staat.dekselOpen)}>
          {staat.dekselOpen ? t("knop.dekselDicht") : t("knop.dekselOpen")}
        </button>
      {:else if staat.weergave === "uitslagen" && uitslagen}
        <Uitslagen {uitslagen} />
      {:else}
        <Papierpaneel resultaten={papier} />
      {/if}
    </div>
  </main>
  <aside class="rechts">
    {#if maten && uitslagen}
      <Resultaat {maten} uitslagMeldingen={uitslagen.meldingen} />
    {:else}
      <Templateresultaat {resultaat} />
    {/if}
  </aside>
</div>

<style>
  :global(html, body) {
    margin: 0;
    height: 100%;
    font-family: system-ui, sans-serif;
    background: #faf8f4;
    color: #222;
  }
  :global(body) {
    display: flex;
    flex-direction: column;
  }
  :global(#app) {
    display: flex;
    flex-direction: column;
    height: 100vh;
  }
  :global(button) {
    font: inherit;
    font-size: 0.85rem;
    padding: 0.3rem 0.7rem;
    border: 1px solid #cfc8ba;
    border-radius: 3px;
    background: white;
    cursor: pointer;
  }
  :global(button:hover) {
    background: #f3efe7;
  }
  header {
    display: flex;
    align-items: center;
    gap: 1.5rem;
    padding: 0.6rem 1rem;
    border-bottom: 1px solid #e2ddd3;
  }
  .titel {
    flex: 1;
  }
  .ondertitel {
    margin-left: 0.75rem;
    color: #777;
    font-size: 0.9rem;
  }
  nav {
    display: flex;
    gap: 0.4rem;
  }
  .fout {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 1rem;
    background: #fdf0ee;
    border-bottom: 1px solid #e6b8b0;
    color: #7a2218;
    padding: 0.6rem 1rem;
    font-size: 0.85rem;
  }
  .fout ul {
    margin: 0.3rem 0 0;
    padding-left: 1.2rem;
  }
  .werkvlak {
    flex: 1;
    min-height: 0;
    display: grid;
    grid-template-columns: 19rem 1fr 20rem;
  }
  aside {
    overflow-y: auto;
    padding: 1rem;
    border-right: 1px solid #e2ddd3;
  }
  aside.rechts {
    border-right: none;
    border-left: 1px solid #e2ddd3;
  }
  main {
    min-width: 0;
    min-height: 0;
    display: flex;
    flex-direction: column;
  }
  .tabs {
    display: flex;
    gap: 0.25rem;
    padding: 0.5rem 0.75rem 0;
    border-bottom: 1px solid #e2ddd3;
  }
  .tabs button {
    border-bottom: none;
    border-radius: 3px 3px 0 0;
    background: #f3efe7;
  }
  .tabs button.actief {
    background: white;
    font-weight: 600;
  }
  .vlak {
    position: relative;
    flex: 1;
    min-height: 0;
  }
  .deksel {
    position: absolute;
    right: 1rem;
    bottom: 1rem;
  }
</style>
