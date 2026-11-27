<script lang="ts">
  // H8, plan 0.2 hoofdstuk 8: paneel "Vrij boetseren": gekozen deel, diktegreep (B3), verwijderen, nieuw deel.
  import Getalveld from "./Getalveld.svelte";
  import { staat } from "./staat.svelte";
  import { getal, vul, type Sleutel } from "../../i18n";
  import { taal, t } from "../../i18n/taal.svelte";
  import type { Blok3D } from "../kern/ruimte";
  import type { Wijziging } from "../kern/ontwerp";
  import { dunsteAs } from "../kern/vrij/log";

  let { blokken, selectie, onklaar }: { blokken: Blok3D[]; selectie: string | null; onklaar: () => void } = $props();

  const g = (w: number) => getal(taal.huidig, Math.round(w * 10) / 10);
  const b = $derived(selectie ? blokken.find((x) => x.id === selectie) : undefined);
  const log = $derived(staat.ontwerp.wijzigingslog ?? []);

  function leg(w: Omit<Wijziging, "tijdstip">) {
    staat.ontwerp.wijzigingslog = [...log, { ...w, tijdstip: new Date().toISOString() }];
  }

  function dikte(waarde: number | undefined) {
    if (!b || waarde === undefined) return;
    leg({ onderdeel: b.id, vlak: "", as: "y", verschuiving: 0, soort: "dikte", dikte: waarde });
  }

  function nieuwDeel() {
    // H8.3 regel 5: een nieuw deel is een vrij onderdeel (los karton 50 × 30, dikte t)
    const tt = staat.ontwerp.instellingen.t ?? 2;
    // H14, E7: een vrij deel heet V1, V2 … (de code uit het log)
    const id = `V${log.filter((w) => w.soort === "toegevoegd").length + Object.values(staat.ontwerp.onderdelen ?? {}).filter((o) => o.status === "vrij" && o.code === "vrij").length + 1}`;
    leg({
      onderdeel: id,
      vlak: "",
      as: "x",
      verschuiving: 0,
      soort: "toegevoegd",
      nieuw: { code: "vrij", lengte: 50, breedte: tt, dikte: 30, positie: { x: -25, y: tt, z: 0 }, rotatie: { x: 0, y: 0, z: 0 }, status: "vrij" },
    });
  }
</script>

<section class="vrij" data-testid="vrijpaneel">
  <h2>{t("vrij.paneel")}</h2>
  <p class="uitleg">{t("vrij.uitleg")}</p>
  {#if b}
    {@const maat = [b.max[0] - b.min[0], b.max[1] - b.min[1], b.max[2] - b.min[2]]}
    <p>{vul(t("vrij.deel"), { id: b.id, naam: t(`deel.${b.code}` as Sleutel), x: g(maat[0]!), y: g(maat[1]!), z: g(maat[2]!) })}</p>
    <Getalveld id="vrij-dikte" label={t("vrij.dikte")} waarde={maat[dunsteAs(b)]} onwijzig={dikte} />
    <button onclick={() => leg({ onderdeel: b.id, vlak: "", as: "x", verschuiving: 0, soort: "verwijderd" })}>{t("vrij.verwijder")}</button>
  {:else}
    <p class="uitleg">{t("vrij.geen")}</p>
  {/if}
  <button onclick={nieuwDeel}>{t("vrij.nieuw")}</button>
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
    color: #6b6358;
    margin: 0;
  }
  p {
    margin: 0;
  }
  .uitleg {
    font-size: 0.75rem;
    color: #888;
  }
  .klaar {
    font-weight: 600;
  }
</style>
