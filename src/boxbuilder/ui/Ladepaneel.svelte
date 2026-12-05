<script lang="ts">
  import { begripVeld } from "./namen";
  // H12.8 (plan 0.5, hoofdstuk 7, LD2–LD3): paneel "Lade": hoogte (O5: Hk per lade), lusje (plaats, SG5),
  // papier (Alle lades / Per lade, K14) en "Kopieer naar alle lades"; de vakken staan in het paneel "Vakken".
  import Getalveld from "./Getalveld.svelte";
  import { staat } from "./staat.svelte";
  import { getal, vul } from "../../i18n";
  import { taal, t } from "../../i18n/taal.svelte";
  import type { Ontwerp } from "../kern/ontwerp";
  import { alleLades, perLade } from "../kern/bekleding/toewijzing";
  import { kopieerNaarAlleLades, ladeSegmentIds } from "../kern/templates/lades";
  import type { TemplateResultaat } from "../kern/templates";

  let { resultaat, segment }: { resultaat: TemplateResultaat; segment: string } = $props();

  const o = $derived(staat.ontwerp);
  const i = $derived(Number(segment.replace(/^lade/, "")));
  const lade = $derived(ladeSegmentIds(resultaat).find((x) => x.segment === segment)?.lade ?? segment);
  // O5 en D2: Hk per lade (Hk1 = onderste); andere templates: de hoogte volgt het ladevak
  const hkPerLade = $derived(o.template === "o5" || o.template === "d2");
  const hk = $derived(o.parameters[`Hk${i}`]?.waarde ?? o.parameters.Hk?.waarde);
  const lusje = $derived(o.lusjes?.[lade]);

  function zetHk(w: number | undefined) {
    if (w === undefined) return;
    o.parameters[`Hk${i}`] = { waarde: w, bron: "gebruiker", status: "vastgezet" };
  }
  function lusjeMidden() {
    if (!o.lusjes) return;
    delete o.lusjes[lade];
    if (Object.keys(o.lusjes).length === 0) delete o.lusjes;
  }
  function wisselPapier() {
    const huidig = $state.snapshot(staat.ontwerp) as Ontwerp;
    staat.ontwerp = huidig.ladesApart ? alleLades(huidig) : perLade(huidig);
  }
  function kopieer() {
    staat.ontwerp = kopieerNaarAlleLades($state.snapshot(staat.ontwerp) as Ontwerp, resultaat, segment);
  }
</script>

<section class="lade" data-testid="ladepaneel">
  <h2>{vul(t("ladepaneel.titel"), { i: String(i) })}</h2>
  {#if hkPerLade}
    <Getalveld id={`Hk${i}`} {...begripVeld(o.template, "Hk", t("ladepaneel.hoogte"))} waarde={hk} onwijzig={zetHk} />
  {/if}
  <p class="regel">{t("ladepaneel.lusje")}:
    {#if lusje !== undefined}
      🔒 {vul(t("ladepaneel.lusjeVast"), { x: getal(taal.huidig, lusje) })}
      <button class="klein" onclick={lusjeMidden}>{t("sluitingpaneel.automatisch")}</button>
    {:else}{t("ladepaneel.lusjeMidden")}{/if}
  </p>
  <p class="regel">{t("ladepaneel.papier")}:
    <button class="klein" onclick={wisselPapier}>{o.ladesApart ? t("papier.alleLades") : t("papier.perLade")}</button>
  </p>
  <button data-testid="kopieer-lades" onclick={kopieer}>{t("ladepaneel.kopieer")}</button>
  <p class="uitleg">{t("ladepaneel.uitleg")}</p>
</section>

<style>
  .lade {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    font-size: 0.85rem;
  }
  h2 {
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--inkt-55);
    margin: 0 0 0.2rem;
  }
  .regel {
    margin: 0;
  }
  .klein {
    font-size: 0.75rem;
  }
  .uitleg {
    margin: 0;
    font-size: 0.75rem;
    color: var(--inkt-55);
  }
</style>
