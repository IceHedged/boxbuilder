<script lang="ts">
  // H8, plan 0.2 hoofdstuk 8: paneel "Vrij boetseren": gekozen deel, diktegreep (B3), verwijderen, nieuw deel.
  import Getalveld from "./Getalveld.svelte";
  import { staat } from "./staat.svelte";
  import { getal, vul, type Sleutel } from "../../i18n";
  import { taal, t } from "../../i18n/taal.svelte";
  import type { Plaat } from "../kern/bouwstenen/karton";
  import type { Blok3D } from "../kern/ruimte";
  import type { Wijziging } from "../kern/ontwerp";
  import { dunsteAs } from "../kern/vrij/log";
  import { legWijziging, nieuwDeel, verwijderDeel } from "./studio/vrij";

  let { blokken, selectie, onklaar, karton = [] }: { /** V883: de platen met hun eigen naam (HS9). */ karton?: readonly Plaat[]; blokken: Blok3D[]; selectie: string | null; onklaar: () => void } = $props();

  const g = (w: number) => getal(taal.huidig, Math.round(w * 10) / 10);
  const b = $derived(selectie ? blokken.find((x) => x.id === selectie) : undefined);
  const naamVan = (code: string) => t((karton.find((p) => p.code === code)?.naam ?? `deel.${code}`) as Sleutel);
  const log = $derived(staat.ontwerp.wijzigingslog ?? []);

  function leg(w: Omit<Wijziging, "tijdstip">) {
    legWijziging(staat.ontwerp, w);
  }

  function dikte(waarde: number | undefined) {
    if (!b || waarde === undefined) return;
    leg({ onderdeel: b.id, vlak: "", as: "y", verschuiving: 0, soort: "dikte", dikte: waarde });
  }
</script>

<section class="vrij" data-testid="vrijpaneel">
  <h2>{t("vrij.paneel")}</h2>
  <p class="uitleg">{t("vrij.uitleg")}</p>
  {#if b}
    {@const maat = [b.max[0] - b.min[0], b.max[1] - b.min[1], b.max[2] - b.min[2]]}
    <p>{vul(t("vrij.deel"), { id: b.toon ?? b.id, naam: naamVan(b.code), x: g(maat[0]!), y: g(maat[1]!), z: g(maat[2]!) })}</p>
    <Getalveld id="vrij-dikte" label={t("bb.begrip.dikte")} icoon="b-dikte" begrip="dikte" tip={t("vrij.dikte")} waarde={maat[dunsteAs(b)]} onwijzig={dikte} />
    <button onclick={() => verwijderDeel(staat.ontwerp, b.id)}>{t("vrij.verwijder")}</button>
  {:else}
    <p class="uitleg">{t("vrij.geen")}</p>
  {/if}
  <button onclick={() => nieuwDeel(staat.ontwerp)}>{t("vrij.nieuw")}</button>
  <p class="uitleg">{vul(t("vrij.log"), { n: String(log.length) })}</p>
  <button class="klaar" onclick={onklaar}>{t("vrij.klaar")}</button>
</section>

<style>
  .vrij {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
    font-size: 0.85rem;
  }
  h2 {
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--inkt-55);
    margin: 0;
  }
  p {
    margin: 0;
  }
  .uitleg {
    font-size: 0.75rem;
    color: var(--inkt-55);
  }
  .klaar {
    font-weight: 600;
  }
</style>
