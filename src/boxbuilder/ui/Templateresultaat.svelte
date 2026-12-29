<script lang="ts">
  // Stuklijst karton en buitenmaat van een template (H9.2, H11).
  import { vormVan } from "../kern/contract/vormen";
  import { getal, vul, type Sleutel } from "../../i18n";
  import { taal, t } from "../../i18n/taal.svelte";
  import type { TemplateResultaat } from "../kern/templates";
  import { hulpmiddelTekst } from "../kern/bouwstenen/magneet";
  import type { Stuklijst as StuklijstData } from "../kern/stuklijst";
  import Stuklijst from "./Stuklijst.svelte";
  import Papierlijst from "./Papierlijst.svelte";
  import type { PapierPerVlak } from "../kern/bekleding/papier";
  import { lusBandVan } from "../kern/sluiting3d";
  import { vouwkartonVan } from "../kern/vouwkarton";
  import { staat } from "./staat.svelte";
  import { inzetNaam } from "./uitslagnamen";
  import { namenMetRomp } from "./namen";
  import Materiaalmelding from "./Materiaalmelding.svelte";
  import { MATERIAALMELDINGEN } from "../kern/materiaal";

  let { resultaat, stuklijst, dikte, papier }: { resultaat: TemplateResultaat; stuklijst: StuklijstData; dikte: number; papier: PapierPerVlak[] } = $props();

  const g = (w: number) => getal(taal.huidig, w);
  const waarden = (w: Record<string, number | string> = {}) =>
    Object.fromEntries(Object.entries(w).map(([k, v]) => [k, typeof v === "number" ? g(v) : v]));
  const m = $derived(resultaat.buitenmaat);
  /** V600: de code van een plaat op de tekening (de rompen van een ladetoren dragen dezelfde code). */
  const plaatVan = (id: string): string => resultaat.blokken.find((b) => b.id === id)?.code ?? id;
  /** Naam van een deel; per template mag een code een eigen naam hebben (deel.<template>.<code>). */
  function naam(code: string): string {
    const groep = resultaat.template.startsWith("chitsu") ? "chitsu" : resultaat.template;
    const eigen = `deel.${groep}.${code}`;
    const tekst = t(eigen as Sleutel);
    return tekst === eigen ? t(`deel.${code}` as Sleutel) : tekst;
  }
</script>

<section>
  <h2>{t("paneel.resultaat")}</h2>
  <!-- H14, F1: de effectieve stuklijst -->
  <Stuklijst {stuklijst} template={resultaat.template} {dikte} namen={namenMetRomp(resultaat)} />
  {#each stuklijst.meldingen as melding, i (i)}
    <p class="melding" role="status">⚠ {vul(t(`melding.${melding.code}` as Sleutel), waarden(melding.waarden))}</p>
  {/each}
  <!-- plan 0.3, hoofdstuk 5: papier per soort; linnen is een papiersoort (F3) -->
  <Papierlijst resultaten={papier} />
  {#if resultaat.vouwkarton?.length}
    <!-- H29, MD22 (bouwplan 0.8.7): het vouwkarton als eigen groep -->
    <h3>{t("stuklijst.vouwkarton")}</h3>
    <ul class="band" data-testid="vouwkarton">
      {#each resultaat.vouwkarton as d (d.id)}
        <li>{d.code} {vul(t("stuklijst.vouwkartonDeel"), { naam: inzetNaam(d.id), l: g(d.uitslag.lengte), b: g(d.uitslag.breedte), n: String(d.aantal) })} · {vouwkartonVan(staat.ontwerp, d.materiaal).naam}</li>
      {/each}
    </ul>
  {/if}
  {#if resultaat.sluiting}
    {@const s = resultaat.sluiting}
    <!-- V600, V618: de naad van een ladetoren of een toren: de naam van de romp en de lengte van het band voor de lus -->
    {@const band = lusBandVan(resultaat)}
    <h3>{t("resultaat.sluiting")}</h3>
    <p class="sluiting">
      {#if vormVan(resultaat).sluitingOverNaad}
        {vul(t("sluiting.regelNaad"), { n: String(s.posities.length), pen: plaatVan(s.penAan), lus: plaatVan(s.lusOp), vrij: g(s.vrijeLengte) })}<br />
      {:else}
        {vul(t("sluiting.regel"), { n: String(s.posities.length), pen: s.penAan, lus: s.lusOp, vrij: g(s.vrijeLengte) })}<br />
      {/if}
      {vul(t(band === undefined ? "sluiting.delen" : "sluiting.delenBand"), { pen: `${g(s.pen.lengte)} × ${g(s.pen.breedte)}`, lipje: `${g(s.lipje.lengte)} × ${g(s.lipje.breedte)}`, lus: band === undefined ? g(s.lus.breedte) : `${g(band)} × ${g(s.lus.breedte)}` })}
    </p>
  {/if}
  {#if resultaat.band?.length}
    <!-- LT5, M5: lusjes en lint -->
    <h3>{t("resultaat.band")}</h3>
    <ul class="band" data-testid="band">
      {#each resultaat.band as b (`${b.code} ${b.lengte} ${b.breedte}`)}
        <li>{t(`band.${b.code}` as Sleutel)}{b.bij ? ` (${b.bij.join(", ")})` : ""}: {b.aantal}× {g(b.lengte)} × {g(b.breedte)}</li>
      {/each}
    </ul>
  {/if}
  {#if resultaat.hulpmiddelen?.length}
    <!-- GV3 (plan 0.6.1): de mal voor de legplanken -->
    <h3>{t("stuklijst.hulpmiddelen")}</h3>
    <ul class="band" data-testid="hulpmiddelen">
      {#each resultaat.hulpmiddelen as h, i (i)}
        <!-- H28, MG4 (MM6): magneten en staalplaatjes met hun eigen regel -->
        <li>{hulpmiddelTekst(h, taal.huidig)}</li>
      {/each}
    </ul>
  {/if}
  <dl>
    <dt>{t("resultaat.buitenmaat")}</dt>
    <dd>{g(m.lengte)} × {g(m.breedte)} × {g(m.hoogte)}</dd>
  </dl>
  {#each resultaat.meldingen as melding, i (i)}
    <!-- H27.23, LP3, TG1: een melding over het materiaal met haar remedie (TG2: de knop "Tegenkasjeren") -->
    <p class="melding" role="status">⚠ {#if MATERIAALMELDINGEN.includes(melding.code)}<Materiaalmelding {melding} />{:else}{vul(t(`melding.${melding.code}` as Sleutel), waarden(melding.waarden))}{/if}</p>
  {/each}
</section>

<style>
  h2 {
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--inkt-55);
    margin: 0 0 0.5rem;
  }
  dl {
    font-size: 0.82rem;
  }
  dt {
    color: var(--inkt-55);
  }
  dd {
    margin: 0 0 0.4rem;
  }
  .melding {
    color: var(--vermiljoen);
    font-size: 0.82rem;
  }
  h3 {
    font-size: 0.75rem;
    color: var(--inkt-55);
    margin: 0.8rem 0 0.3rem;
  }
  .band {
    font-size: 0.8rem;
    margin: 0 0 0.5rem;
    padding-left: 1rem;
  }
  .sluiting {
    font-size: 0.8rem;
    margin: 0;
  }
</style>
