<script lang="ts">
  // H8.4: pop-up bij uitschakelen van vrij boetseren: voor/na, één regel per wijziging met het aantal
  // onderdelen dat meeverandert, Doorvoeren / Uitzondering bij lokale wijzigingen, en drie keuzes.
  import { getal, vul, type Sleutel } from "../../i18n";
  import { taal, t } from "../../i18n/taal.svelte";
  import type { Ontwerp } from "../kern/ontwerp";
  import type { Blok3D } from "../kern/ruimte";
  import { berekenTemplate } from "../kern/templates";
  import { blokkenMetLog } from "../kern/vrij/log";
  import { pasOnderdelenToe, pasToe, vertaalOntwerp, zetTerug, type Keuze, type Voorstel } from "../kern/vrij/vertaal";
  import { voorNaSvg } from "../teken/templatekaart";

  let { ontwerp, onklaar, onblijf }: { ontwerp: Ontwerp; onklaar: (o: Ontwerp) => void; onblijf: () => void } = $props();

  const g = (w: number) => getal(taal.huidig, Math.round(w * 100) / 100);
  const plus = (w: number) => (w > 0 ? `+${g(w)}` : g(w));
  const vertaling = $derived(vertaalOntwerp(ontwerp));
  let keuzes = $state<Record<number, Keuze>>({});
  const voorlopig = $derived(pasToe(ontwerp, vertaling, keuzes));
  const voor = $derived(blokkenMetLog(pasOnderdelenToe(berekenTemplate(ontwerp).blokken, ontwerp.onderdelen), []));
  const na = $derived(pasOnderdelenToe(berekenTemplate(voorlopig).blokken, voorlopig.onderdelen));
  const vorm = $derived(blokkenMetLog(voor, ontwerp.wijzigingslog ?? []));

  /** H8.4: aantal onderdelen dat meeverandert (maat anders dan vóór). */
  const meer = $derived.by(() => {
    // alleen een andere maat telt, niet een andere plaats
    const id = (b: Blok3D) => b.max.map((v, i) => Math.round((v - b.min[i]!) * 10)).join(",");
    const oud = new Map(voor.map((b) => [b.id, id(b)]));
    return na.filter((b) => oud.get(b.id) !== id(b)).length;
  });

  function regel(v: Voorstel): string {
    switch (v.soort) {
      case "consistent":
        return vul(t("vrij.consistent"), { eigenaar: v.eigenaar, delta: plus(v.delta), onderdelen: v.onderdelen.join(", ") });
      case "lokaal":
        if (v.eigenaar === "vakindeling") return vul(t("vrij.vakErbij"), { rij: String((v.rij ?? 0) + 1) });
        return v.eigenaar
          ? vul(t("vrij.lokaal"), { onderdelen: v.onderdelen.join(", "), eigenaar: v.eigenaar, delta: plus(v.delta) })
          : vul(t("vrij.lokaalZonder"), { onderdelen: v.onderdelen.join(", "), delta: plus(v.delta) });
      case "tegenstrijdig":
        return vul(t("vrij.tegenstrijdig"), {
          eigenaar: v.eigenaar,
          delta: plus(v.delta),
          onderdelen: v.onderdelen.join(", "),
          uitzonderingen: v.uitzonderingen.map((u) => `${u.onderdeel} ${plus(u.afwijking)}`).join(", "),
        });
      case "vrij":
        return vul(t("vrij.vrij"), { onderdeel: v.onderdeel, reden: t(`vrij.reden.${v.reden}` as Sleutel) });
      case "dikte":
        return vul(t("vrij.dikteVoorstel"), { onderdelen: v.onderdelen.join(", "), waarde: g(v.waarde) });
    }
  }
  const waarden = (w: Record<string, number | string> = {}) =>
    Object.fromEntries(Object.entries(w).map(([k, v]) => [k, typeof v === "number" ? g(v) : v]));
</script>

<div class="achtergrond" role="presentation">
  <!-- K1 (KL3, TH8): de klasse bound-venster geeft de knoppen en de keuzerondjes de stijl van Bound (thema.css) -->
  <div class="venster bound-venster" role="dialog" aria-modal="true" aria-labelledby="vrij-titel">
    <h2 id="vrij-titel">{t("vrij.titel")}</h2>
    <div class="tekening">
      <!-- eslint-disable-next-line svelte/no-at-html-tags -- eigen SVG -->
      {@html voorNaSvg(vorm, na)}
      <span>{t("vrij.voorNa")}</span>
    </div>
    <ul>
      {#each vertaling.voorstellen as v, i (i)}
        <li data-voorstel={v.soort}>
          {regel(v)}
          {#if (v.soort === "lokaal" || v.soort === "dikte") && v.keuzes.length > 1}
            <span class="keuze">
              {#each v.keuzes as k (k)}
                <label><input type="radio" name="keuze-{i}" checked={(keuzes[i] ?? v.keuzes[0]) === k} onchange={() => (keuzes = { ...keuzes, [i]: k })} />
                  {t(`vrij.${k}` as Sleutel)}</label>
              {/each}
            </span>
          {/if}
        </li>
      {/each}
    </ul>
    <p class="klein">{vul(t("vrij.meeveranderen"), { n: String(meer) })}</p>
    {#if vertaling.genegeerd.length > 0}<p class="klein">{vul(t("vrij.genegeerd"), { n: String(vertaling.genegeerd.length) })}</p>{/if}
    {#each vertaling.meldingen as m, i (i)}
      <p class="melding" role="status">⚠ {vul(t(`melding.${m.code}` as Sleutel), waarden(m.waarden))}</p>
    {/each}
    <div class="knoppen">
      <button class="primair" onclick={() => onklaar(pasToe(ontwerp, vertaling, keuzes))}>{t("vrij.aanpassen")}</button>
      <button onclick={() => onklaar(zetTerug(ontwerp))}>{t("vrij.terugzetten")}</button>
      <button onclick={onblijf}>{t("vrij.blijf")}</button>
    </div>
  </div>
</div>

<style>
  .achtergrond {
    position: fixed;
    inset: 0;
    background: var(--sluier-zwaar);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10;
  }
  .venster {
    background: var(--papier);
    border-radius: 6px;
    padding: 1.2rem 1.4rem;
    width: min(40rem, 92vw);
    max-height: 88vh;
    overflow-y: auto;
    /* TH7: een haarlijn om het zwevende venster; in licht doorzichtig, zoals het was (TH9) */
    box-shadow: 0 0 0 1px var(--tip-rand), 0 6px 30px var(--schaduw);
    font-size: 0.85rem;
  }
  h2 {
    margin: 0 0 0.6rem;
    font-size: 1.05rem;
  }
  .tekening {
    display: flex;
    flex-direction: column;
    align-items: center;
    /* IN2: de tekening voor en na ligt op een vel (vaste kleuren uit teken/) */
    background: var(--vel);
    border: 1px solid var(--rand);
    padding: 0.4rem;
  }
  .tekening :global(svg) {
    width: 100%;
    height: auto;
    max-height: 14rem;
  }
  .tekening span,
  .klein {
    color: var(--inkt-55);
    font-size: 0.75rem;
  }
  /* IN2, CT1: tekst op een vel is --vel-inkt, nooit --inkt en geen eigen tint (TH3) */
  .tekening span {
    color: var(--vel-inkt);
  }
  ul {
    padding-left: 1.1rem;
  }
  li {
    margin-bottom: 0.4rem;
  }
  .keuze {
    display: flex;
    gap: 0.8rem;
    margin-top: 0.2rem;
  }
  .melding {
    color: var(--vermiljoen);
    margin: 0.2rem 0;
  }
  .knoppen {
    display: flex;
    gap: 0.4rem;
    justify-content: flex-end;
    margin-top: 0.8rem;
  }
</style>
