<script lang="ts">
  // H17.2, X4 (plan 0.4): paneel van de bakkentoren: maten, lagen n, schakelaar (K2), bovenkant, scharnierhoek
  // (K4), per laag de helft A/B (BT3) en de vakindeling (K6, "naar alle lagen"); uitslag van de botsingscontrole.
  import Getalveld from "./Getalveld.svelte";
  import { staat } from "./staat.svelte";
  import { getal, vul } from "../../i18n";
  import { taal, t } from "../../i18n/taal.svelte";
  import { standaardInstellingen, type Ontwerp } from "../kern/ontwerp";
  import { alleBakken, perBak } from "../kern/bekleding/toewijzing";
  import type { Botsresultaat } from "../kern/botsing";
  import type { TemplateResultaat } from "../kern/templates";

  let { resultaat, botsing }: { resultaat: TemplateResultaat; botsing: Botsresultaat | null } = $props();

  const o = $derived(staat.ontwerp);
  const g = (w: number) => getal(taal.huidig, w);
  const keuze = (naam: string) => o.parameters[naam]?.waarde ?? 0;
  const vast = $derived(keuze("vast") === 1);
  const lagen = $derived([...(resultaat.lagen ?? [])].reverse());

  function zet(naam: string, waarde: number | undefined) {
    if (waarde === undefined) return;
    o.parameters[naam] = { waarde, bron: "gebruiker", status: "vastgezet" };
  }

  // K2: wat gelijk blijft; de andere maat neemt de huidige (afgeleide) waarde over
  function zetVast(bakhoogte: boolean) {
    if (bakhoogte) zet("hb", resultaat.afgeleid.hb);
    else zet("H", resultaat.afgeleid.H);
    zet("vast", bakhoogte ? 1 : 0);
  }

  // BT3: helft per laag omwisselen
  function zetHelft(i: number, helft: "A" | "B") {
    zet(`helft${i}`, helft === "B" ? 1 : 0);
  }

  // K6, plan 0.4 (risico's): vakindeling van één laag naar alle lagen kopiëren
  function naarAlle(bron: string) {
    const v = o.segmenten?.[bron]?.vakindeling ?? resultaat.segmenten[bron]?.vakindeling;
    if (!v) return;
    o.segmenten ??= {};
    for (const l of resultaat.lagen ?? []) o.segmenten[`laag${l.i}`] = { ...(o.segmenten[`laag${l.i}`] ?? {}), vakindeling: structuredClone($state.snapshot(v)) };
  }

  const botsend = $derived(botsing ? Object.entries(botsing.samen) : []);
</script>

<div class="paneel" data-testid="bakkentoren">
  <!-- H22: het aantal bakken staat in de groep "Aantal", boven de maten (plan 0.5, 8.4) -->
  <section data-testid="groep-aantal">
    <h2>{t("paneel.aantal")}</h2>
    <Getalveld id="n" label={t("bt.lagen")} soort="aantal" eenheid="bakken" min={2} groter={false} max={12} waarde={o.parameters.n?.waarde} onwijzig={(w) => zet("n", w)} />
  </section>
  <section>
    <h2>{t("bt.maten")}</h2>
    <Getalveld id="Ab" label={t("param.Ab")} waarde={o.parameters.Ab?.waarde} onwijzig={(w) => zet("Ab", w)} />
    <Getalveld id="Db" label={t("param.Db")} waarde={o.parameters.Db?.waarde} onwijzig={(w) => zet("Db", w)} />

    <fieldset>
      <legend>{t("bt.gelijk")}</legend>
      <label><input type="radio" name="vast" checked={!vast} onchange={() => zetVast(false)} /> {t("bt.totaleHoogte")}</label>
      <label><input type="radio" name="vast" checked={vast} onchange={() => zetVast(true)} /> {t("bt.bakhoogte")}</label>
    </fieldset>
    <Getalveld id="H" label={t("bt.H")} waarde={vast ? resultaat.afgeleid.H : o.parameters.H?.waarde} uit={vast} onwijzig={(w) => zet("H", w)} />
    <Getalveld id="hb" label={t("bt.hb")} waarde={vast ? o.parameters.hb?.waarde : resultaat.afgeleid.hb} uit={!vast} onwijzig={(w) => zet("hb", w)} />

    <fieldset>
      <legend>{t("bt.bovenkant")}</legend>
      <label><input type="radio" name="bovenkant" checked={keuze("bovenkant") === 0} onchange={() => zet("bovenkant", 0)} /> {t("bt.dak")}</label>
      <label><input type="radio" name="bovenkant" checked={keuze("bovenkant") === 1} onchange={() => zet("bovenkant", 1)} /> {t("bt.deksel")}</label>
    </fieldset>
    <fieldset>
      <legend>{t("bt.scharnierhoek")}</legend>
      <label><input type="radio" name="scharnierhoek" checked={keuze("scharnierhoek") === 0} onchange={() => zet("scharnierhoek", 0)} /> {t("bt.achter")}</label>
      <label><input type="radio" name="scharnierhoek" checked={keuze("scharnierhoek") === 1} onchange={() => zet("scharnierhoek", 1)} /> {t("bt.voor")}</label>
    </fieldset>
    <!-- N35 (plan 0.6.1): aan = één vlak voor alle bakken; uit = elke bak zijn eigen vlakken (penseel per bak) -->
    <label class="vink">
      <input type="checkbox" data-testid="alle-bakken" checked={!o.bakkenApart} onchange={(e) => (staat.ontwerp = e.currentTarget.checked ? alleBakken($state.snapshot(o) as Ontwerp) : perBak($state.snapshot(o) as Ontwerp, resultaat))} />
      {t("bt.alleBakken")}
    </label>
  </section>

  {#if keuze("bovenkant") === 1}
    <!-- plan 0.5, 8.4: dekselhoogte hd (afgeleid 0,45 × H, vast te zetten) en speling sd -->
    <section data-testid="bt-deksel">
      <h2>{t("bt.dekselKop")}</h2>
      <Getalveld id="bt-hd" label={t("bt.hd")} waarde={resultaat.afgeleid.hd} uit={o.parameters.hd?.status !== "vastgezet"} onwijzig={(w) => zet("hd", w)} />
      <label class="vink">
        <input type="checkbox" checked={o.parameters.hd?.status === "vastgezet"}
          onchange={(e) => (e.currentTarget.checked ? zet("hd", resultaat.afgeleid.hd) : delete o.parameters.hd)} />
        {t("param.vast")}
      </label>
      <Getalveld id="bt-sd" label={t("bt.sd")} waarde={resultaat.afgeleid.sd} groter={false} onwijzig={(w) => zet("sd", w)} />
    </section>
  {/if}

  <section>
    <h2>{t("bt.lagenKop")}</h2>
    <p class="uitleg">{vul(t("bt.maat"), { Sx: g(resultaat.afgeleid.Sx ?? 0), Sy: g(resultaat.afgeleid.Sy ?? 0), hb: g(resultaat.afgeleid.hb ?? 0) })}</p>
    <ul class="lagen">
      {#each lagen as l (l.i)}
        <li data-laag={l.i} class:gekozen={staat.segment === `laag${l.i}`}>
          <span class="naam">{vul(t("bt.laag"), { i: String(l.i) })}</span>
          <span class="helften" role="group" aria-label={vul(t("bt.helftVan"), { i: String(l.i) })}>
            {#each ["A", "B"] as const as h (h)}
              <button class:aan={l.helft === h} aria-pressed={l.helft === h} onclick={() => zetHelft(l.i, h)}>{h}</button>
            {/each}
          </span>
          <button class="vakken" onclick={() => (staat.segment = `laag${l.i}`)}>{t("bt.vakken")}</button>
          {#if staat.segment === `laag${l.i}`}
            <button class="alle" onclick={() => naarAlle(`laag${l.i}`)}>{t("bt.naarAlle")}</button>
          {/if}
        </li>
      {/each}
    </ul>
  </section>

  {#if botsing}
    <section data-testid="botsing">
      <h2>{t("bt.botsingKop")}</h2>
      {#if botsend.length === 0}
        <p class="vrij">{vul(t("bt.vrijTot"), { hoek: String(Math.max(0, ...Object.values(botsing.maxHoek))) })}</p>
      {:else}
        <ul class="botst">
          {#each botsend as [id, b] (id)}
            <li>{vul(t("bt.botstBij"), { deel: id, hoek: g(b.hoek), met: b.met })}</li>
          {/each}
        </ul>
      {/if}
    </section>
  {/if}

  <section>
    <h2>{t("paneel.instellingen")}</h2>
    <Getalveld id="t" label={t("inst.t")} waarde={o.instellingen.t ?? standaardInstellingen.t}
      onwijzig={(w) => w !== undefined && (o.instellingen.t = w)} />
    <Getalveld id="c" label={t("bt.c")} waarde={o.parameters.c?.waarde ?? 1} onwijzig={(w) => zet("c", w)} />
    <Getalveld id="v" label={t("bt.v")} waarde={o.parameters.v?.waarde ?? 1} onwijzig={(w) => zet("v", w)} />
  </section>
</div>

<style>
  .vink {
    font-size: 0.8rem;
    color: #555;
    display: flex;
    gap: 0.35rem;
    align-items: center;
    justify-content: flex-end;
  }
  .paneel {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }
  section {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
  }
  h2 {
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: #6b6358;
    margin: 0 0 0.2rem;
  }
  fieldset {
    border: none;
    padding: 0;
    margin: 0.2rem 0;
    display: flex;
    gap: 0.8rem;
    font-size: 0.82rem;
    flex-wrap: wrap;
  }
  legend {
    font-size: 0.78rem;
    color: #555;
    margin-bottom: 0.2rem;
  }
  .uitleg {
    font-size: 0.78rem;
    color: #6b6358;
    margin: 0;
  }
  .lagen {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
  }
  .lagen li {
    display: flex;
    gap: 0.4rem;
    align-items: center;
    font-size: 0.82rem;
    padding: 0.1rem 0.2rem;
    border-radius: 4px;
  }
  .lagen li.gekozen {
    background: #f1ebe0;
  }
  .naam {
    min-width: 3.6rem;
  }
  .helften button {
    min-width: 1.8rem;
    padding: 0.1rem 0.3rem;
    border: 1px solid #b9ae9c;
    background: #fff;
    cursor: pointer;
  }
  .helften button.aan {
    background: #5b4a32;
    color: #fff;
  }
  .vakken,
  .alle {
    font-size: 0.75rem;
    padding: 0.1rem 0.4rem;
  }
  .vrij {
    color: #2e6b3a;
    font-size: 0.82rem;
    margin: 0;
  }
  .botst {
    color: #b02020;
    font-size: 0.82rem;
    margin: 0;
    padding-left: 1rem;
  }
</style>
