<script lang="ts">
  // Plan 0.7.1, 4.2 (WE1–WE11): het deel Wikkel in Export. Alleen zichtbaar als er een wikkelformaat bij een maat past (WZ2).
  import { t, taal } from "../../../i18n/taal.svelte";
  import { vul } from "../../../i18n";
  import { afbeeldingsPlan, leesAfbeelding, type Rugkant } from "../../../gedeeld/wikkel/afbeelding";
  import { onthoudMerk, type WikkelBestand } from "../../../gedeeld/wikkel/instellingen";
  import { expand, type Patroon } from "../../kern/patroon";
  import { tekeningDiepte } from "../../wikkel/bron-patroon";
  import { formaatVoor, voorbeeldSvg } from "../../wikkel/maak";
  import type { WikkelStatus } from "../../wikkel/status";
  import type { WikkelToestand } from "../../wikkel/toestand";
  import "../../../gedeeld/wikkel/wikkel.css";

  let {
    patroon,
    status,
    maat,
    w,
    wijzig,
    drukaf,
  }: {
    patroon: Patroon;
    status: WikkelStatus;
    maat: number;
    w: WikkelToestand;
    /** Na elke wijziging: bewaren (WI1). `nieuw`: de afbeelding die erbij gekomen is, of "wis". */
    wijzig: (nieuw?: { data: Uint8Array; ext: string } | "wis") => void;
    drukaf: () => void;
  } = $props();

  const KANTEN: Rugkant[] = ["onder", "boven", "links", "rechts"];
  const formaat = $derived(formaatVoor(maat, w.i.formaat));
  const inst = $derived.by(() => {
    try {
      return expand(patroon, maat);
    } catch {
      return null;
    }
  });
  const svg = $derived(formaat && inst ? voorbeeldSvg(formaat, inst, w.i, w.eigen) : "");
  const diepte = $derived(formaat && inst && w.i.bron === "patroon" ? tekeningDiepte(inst, formaat) : null);
  const getal = (n: number) => (taal.huidig === "nl" ? n.toFixed(1).replace(".", ",") : n.toFixed(1));
  /** WA3 */
  const maatTekst = $derived.by(() => {
    if (!formaat || !w.eigen || w.i.bron !== "eigen") return "";
    const p = afbeeldingsPlan(w.eigen.w, w.eigen.h, w.i.rugkant, w.i.voorkantRechts, formaat);
    return vul(t(p.begrensd ? "wikkel.maat.begrensd" : "wikkel.maat"), { l: getal(p.lengte), d: getal(p.diepte), max: getal(formaat.eigenAfbeelding.maxDiepte), len: getal(formaat.eigenAfbeelding.lengte) });
  });

  let kiezer: HTMLInputElement;
  async function leesBestand(e: Event & { currentTarget: HTMLInputElement }) {
    const f = e.currentTarget.files?.[0];
    e.currentTarget.value = "";
    if (!f) return;
    const bytes = new Uint8Array(await f.arrayBuffer());
    const img = leesAfbeelding(bytes);
    if (!img) {
      w.fout = t("wikkel.fout.lezen"); // WE5: de oude keuze blijft
      return;
    }
    w.fout = null;
    w.eigen = img;
    w.i.bron = "eigen";
    wijzig({ data: bytes, ext: img.soort });
  }
  function kiesBron(v: string) {
    if (v === "eigen" && !w.eigen) {
      kiezer.click(); // pas als het bestand gelezen is wordt de bron "eigen"
      return;
    }
    w.i.bron = v as WikkelBestand["bron"];
    wijzig();
  }
  function verwijder() {
    w.eigen = null;
    w.fout = null;
    w.i.bron = "patroon";
    wijzig("wis");
  }
  const zet = <K extends keyof WikkelBestand>(k: K, v: WikkelBestand[K]) => {
    w.i[k] = v;
    if (k === "merk") onthoudMerk(String(v));
    wijzig();
  };
</script>

<section class="kaart wikkel" aria-label={t("wikkel.vinkje")} data-wikkel>
  <h3>{vul(t("wikkel.kop"), { mm: status.maten.join(" / ") })}</h3>
  {#if status.keuzelijst}
    <label class="rij">{t("wikkel.formaat")}
      <select value={w.i.formaat} onchange={(e) => zet("formaat", e.currentTarget.value)}>
        {#each status.perMaat.find((m) => m.maat === maat)?.formaten ?? [] as f (f.id)}<option value={f.id}>{t(f.naamSleutel as never)}</option>{/each}
      </select></label>
  {/if}
  <label class="veld">{t("wikkel.naam")} <input value={w.i.naam} oninput={(e) => zet("naam", e.currentTarget.value)} /></label>
  <label class="veld">{t("wikkel.jp")} <input value={w.i.jp} oninput={(e) => zet("jp", e.currentTarget.value)} /></label>
  <label class="veld">{t("wikkel.merk")} <input value={w.i.merk} oninput={(e) => zet("merk", e.currentTarget.value)} /></label>

  <div class="rij">
    <label>{t("wikkel.afbeelding")}
      <select value={w.i.bron} onchange={(e) => { kiesBron(e.currentTarget.value); e.currentTarget.value = w.i.bron; }}>
        <option value="patroon">{t("wikkel.bron.patroon")}</option>
        <option value="eigen">{t("wikkel.bron.eigen")}</option>
        <option value="geen">{t("wikkel.bron.geen")}</option>
      </select></label>
    <input bind:this={kiezer} class="verborgen" type="file" accept=".png,.jpg,.jpeg,.svg,image/png,image/jpeg,image/svg+xml" onchange={leesBestand} aria-label={t("wikkel.kies")} />
    {#if w.eigen}<button class="klein" onclick={() => kiezer.click()}>{t("wikkel.kies")}</button>{/if}
  </div>
  {#if w.i.bron === "eigen" && w.eigen}
    <div class="rij">
      <label>{t("wikkel.rugkant")}
        <select value={w.i.rugkant} onchange={(e) => zet("rugkant", e.currentTarget.value as Rugkant)}>{#each KANTEN as k (k)}<option value={k}>{t(`wikkel.kant.${k}`)}</option>{/each}</select></label>
      <button class="klein" onclick={verwijder}>{t("wikkel.verwijder")}</button>
    </div>
    <p class="hint" data-maat>{maatTekst}</p>
  {:else if w.eigen}
    <div class="rij"><button class="klein" onclick={verwijder}>{t("wikkel.verwijder")}</button></div>
  {/if}
  {#if w.fout}<p class="fout" role="alert">{w.fout}</p>{/if}
  {#if diepte && diepte.diepte > diepte.maximaal}<p class="fout" role="status">{vul(t("wikkel.tekeningTeDiep"), { d: getal(diepte.diepte), max: getal(diepte.maximaal) })}</p>{/if}

  <label class="rij"><input type="checkbox" checked={w.i.voorkantRechts} onchange={(e) => zet("voorkantRechts", e.currentTarget.checked)} /> {t("wikkel.voorkantRechts")}</label>
  <label class="rij"><input type="checkbox" checked={w.i.snijlijnen} onchange={(e) => zet("snijlijnen", e.currentTarget.checked)} /> {t("wikkel.snijlijnen")}</label>

  <h4>{t("wikkel.voorbeeld")}</h4>
  <div class="vel" aria-label={t("wikkel.voorbeeld")} data-vel>{@html svg}</div>
  <p class="hint">{t("wikkel.uitleg")}</p>
  <p class="hint">{t("wikkel.afdrukUitleg")}</p>
  <button onclick={drukaf}>{t("wikkel.afdrukken")}</button>
</section>

<style>
  .wikkel .veld {
    display: flex;
    flex-direction: column;
    gap: 0.1rem;
    margin: 0.3rem 0;
  }
  .wikkel .veld input {
    max-width: 100%;
  }
  .rij {
    display: flex;
    gap: 0.5rem;
    align-items: center;
    flex-wrap: wrap;
    margin: 0.3rem 0;
  }
  .verborgen {
    display: none;
  }
  .vel {
    border: 1px solid #ddd;
    max-width: 22rem;
    background: white;
  }
  .vel :global(svg) {
    width: 100%;
    height: auto;
    display: block;
  }
  .hint {
    color: #777;
    font-size: 0.8rem;
    overflow-wrap: anywhere;
  }
  .fout {
    color: #b03a2e;
  }
  h4 {
    margin: 0.6rem 0 0.2rem;
    font-size: 0.85rem;
  }
</style>
