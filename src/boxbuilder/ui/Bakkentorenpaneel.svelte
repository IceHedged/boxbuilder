<script lang="ts">
  import { begripVeld, torenKeuzeTekst, weigerTekst } from "./namen";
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
  import { heeftFasen } from "../kern/stand";
  import { vakkenNaarAlleLagen } from "../kern/modulair/plaats";

  // TO1 (0.9.6, stap D; V574): hetzelfde paneel bij een modulaire doos met de basis toren. Daar staat de vakindeling in
  // de boom (per romp): "Vakken" kiest de bak (`kiesLaag`); de dikte t (groep Materiaal) vervalt. "Naar alle lagen" werkt daar ook (V652,
  // V831; 0.9.7, stap D), op de vakindeling in de boom.
  let { resultaat, botsing, inModulair = false, kiesLaag }: { resultaat: TemplateResultaat; botsing: Botsresultaat | null; inModulair?: boolean; kiesLaag?: (i: number) => void } = $props();

  const o = $derived(staat.ontwerp);
  const g = (w: number) => getal(taal.huidig, w);
  const keuze = (naam: string) => o.parameters[naam]?.waarde ?? 0;
  const vast = $derived(keuze("vast") === 1);
  const lagen = $derived([...(resultaat.lagen ?? [])].reverse());

  // TO2, MR22, V574 (2) (0.9.6, stap D; V583): in de modulaire toren is een keuze (dak of deksel, de scharnierhoek, de
  // helft van een laag) die TO2 breekt voor wat er in een bak staat, geweigerd: de reden en de remedie staan onder de
  // keuze en het ontwerp verandert niet. Een maat gaat door, met de melding (MR22). De Bakkentoren: zoals altijd (G22)
  let keuzeFout = $state<{ naam: string; tekst: string } | null>(null);
  let keuzeVersie = $state(0);
  function zet(naam: string, waarde: number | undefined) {
    if (waarde === undefined) return;
    if (inModulair) {
      const tekst = torenKeuzeTekst($state.snapshot(o) as Ontwerp, naam, waarde);
      if (tekst) {
        keuzeFout = { naam, tekst };
        // de keuze in beeld gaat terug naar die van het ontwerp
        keuzeVersie++;
        return;
      }
      keuzeFout = null;
    }
    o.parameters[naam] = { waarde, bron: "gebruiker", status: "vastgezet" };
  }

  // K2: wat gelijk blijft; de andere maat neemt de huidige (afgeleide) waarde over
  function zetVast(bakhoogte: boolean) {
    if (bakhoogte) zet("hb", resultaat.afgeleid.hb);
    else zet("H", resultaat.afgeleid.H);
    zet("vast", bakhoogte ? 1 : 0);
  }

  // BA2, BA4 (plan 0.8.2, D): "beweegt mee" uit → de afstand aan die kant krijgt de huidige waarde (zoals zetVast);
  // aan → de afstand is v. Ontbreekt de schakelaar (bestand van 0.8.1): aan.
  const meeOnder = $derived((o.parameters.meeOnder?.waarde ?? 1) === 1);
  const meeBoven = $derived((o.parameters.meeBoven?.waarde ?? 1) === 1);
  function zetMee(kant: "Onder" | "Boven", aan: boolean) {
    if (!aan) zet(kant === "Onder" ? "vo" : "vb", resultaat.afgeleid[kant === "Onder" ? "vo" : "vb"]);
    zet(`mee${kant}`, aan ? 1 : 0);
  }

  // BT3: helft per laag omwisselen
  function zetHelft(i: number, helft: "A" | "B") {
    zet(`helft${i}`, helft === "B" ? 1 : 0);
  }

  // K6, plan 0.4 (risico's): vakindeling van één laag naar alle lagen kopiëren
  // V652, V831 (0.9.7, stap D): in de modulaire toren staat de vakindeling in de boom: `vakkenNaarAlleLagen` van de kern;
  // past zij in een bak niet, dan verandert er niets en staan de bak, de reden en de remedie onder de lijst
  let alleFout = $state<string | null>(null);
  $effect(() => {
    // een ander ontwerp, een andere maat (V845: dan past het misschien wel), een andere taal of een andere gekozen bak: de
    // melding is voorbij
    void o.modulair;
    void JSON.stringify(o.parameters);
    void o.instellingen.t;
    void taal.huidig;
    void staat.segment;
    alleFout = null;
  });
  function naarAlle(bron: string) {
    if (inModulair) {
      const na = vakkenNaarAlleLagen($state.snapshot(o) as Ontwerp, bron);
      if ("weigering" in na) alleFout = vul(t("box.toren.naarAlleBreekt"), { bak: String(na.bak), reden: weigerTekst(na.weigering) });
      else {
        alleFout = null;
        staat.ontwerp = na;
      }
      return;
    }
    const v = o.segmenten?.[bron]?.vakindeling ?? resultaat.segmenten[bron]?.vakindeling;
    if (!v) return;
    o.segmenten ??= {};
    for (const l of resultaat.lagen ?? []) o.segmenten[`laag${l.i}`] = { ...(o.segmenten[`laag${l.i}`] ?? {}), vakindeling: structuredClone($state.snapshot(v)) };
  }

  const botsend = $derived(botsing ? Object.entries(botsing.samen) : []);
  // RP4, V577 (3), V580 (0.9.6, stap D): een toren met inhoud beweegt in fasen (deksel, helft B, modules). De controle van
  // H17.6 kent geen fasen en geen modules (zij meldde een losse bak tegen zijn eigen lus): daar geldt KB5, in het venster
  // Meldingen. De Bakkentoren en de toren zonder inhoud: de controle van H17.6, zoals altijd
  const kb5 = $derived(inModulair && heeftFasen(resultaat));
  // BT3 (V580): de zin "Oneven lagen in helft A, even lagen in B" alleen als dat zo is (de helft per laag is te kiezen)
  const standaardHelften = $derived((resultaat.lagen ?? []).every((l) => (l.helft === "A") === (l.i % 2 === 1)));
  const helftLijst = (h: "A" | "B") => (resultaat.lagen ?? []).filter((l) => l.helft === h).map((l) => String(l.i)).join(", ") || "–";
</script>

<div class="paneel" data-testid="bakkentoren">
  <!-- H22: het aantal bakken staat in de groep "Aantal", boven de maten (plan 0.5, 8.4) -->
  <section data-testid="groep-aantal">
    <h2>{t("paneel.aantal")}</h2>
    <Getalveld heel={inModulair} id="n" {...begripVeld(o.template, "n", t("bt.lagen"))} soort="aantal" eenheid="bakken" min={2} groter={false} max={12} waarde={o.parameters.n?.waarde} onwijzig={(w) => zet("n", w)} />
  </section>
  <section>
    <h2>{t("bt.maten")}</h2>
    <Getalveld heel={inModulair} id="Ab" {...begripVeld(o.template, "Ab", t("param.Ab"))} waarde={o.parameters.Ab?.waarde} onwijzig={(w) => zet("Ab", w)} />
    <Getalveld heel={inModulair} id="Db" {...begripVeld(o.template, "Db", t("param.Db"))} waarde={o.parameters.Db?.waarde} onwijzig={(w) => zet("Db", w)} />

    <fieldset>
      <legend>{t("bt.gelijk")}</legend>
      <label><input type="radio" name="vast" checked={!vast} onchange={() => zetVast(false)} /> {t("bt.totaleHoogte")}</label>
      <label><input type="radio" name="vast" checked={vast} onchange={() => zetVast(true)} /> {t("bt.bakhoogte")}</label>
    </fieldset>
    <Getalveld heel={inModulair} id="H" {...begripVeld(o.template, "H", t("bt.H"))} waarde={vast ? resultaat.afgeleid.H : o.parameters.H?.waarde} uit={vast} onwijzig={(w) => zet("H", w)} />
    <Getalveld heel={inModulair} id="hb" {...begripVeld(o.template, "hb", t("bt.hb"))} waarde={vast ? o.parameters.hb?.waarde : resultaat.afgeleid.hb} uit={!vast} onwijzig={(w) => zet("hb", w)} />

    {#key keuzeVersie}
      <fieldset>
        <legend>{t("bt.bovenkant")}</legend>
        <label><input type="radio" name="bovenkant" checked={keuze("bovenkant") === 0} onchange={() => zet("bovenkant", 0)} /> {t("bt.dak")}</label>
        <label><input type="radio" name="bovenkant" checked={keuze("bovenkant") === 1} onchange={() => zet("bovenkant", 1)} /> {t("bt.deksel")}</label>
      </fieldset>
      {#if keuzeFout?.naam === "bovenkant"}<p class="fout" role="alert" data-toren-keuze-fout="bovenkant">{keuzeFout.tekst}</p>{/if}
      <fieldset>
        <legend>{t("bt.scharnierhoek")}</legend>
        <label><input type="radio" name="scharnierhoek" checked={keuze("scharnierhoek") === 0} onchange={() => zet("scharnierhoek", 0)} /> {t("bt.achter")}</label>
        <label><input type="radio" name="scharnierhoek" checked={keuze("scharnierhoek") === 1} onchange={() => zet("scharnierhoek", 1)} /> {t("bt.voor")}</label>
      </fieldset>
      {#if keuzeFout?.naam === "scharnierhoek"}<p class="fout" role="alert" data-toren-keuze-fout="scharnierhoek">{keuzeFout.tekst}</p>{/if}
    {/key}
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
      <Getalveld heel={inModulair} id="bt-hd" {...begripVeld(o.template, "hd", t("bt.hd"))} waarde={resultaat.afgeleid.hd} uit={o.parameters.hd?.status !== "vastgezet"} onwijzig={(w) => zet("hd", w)} />
      <label class="vink">
        <input type="checkbox" checked={o.parameters.hd?.status === "vastgezet"}
          onchange={(e) => (e.currentTarget.checked ? zet("hd", resultaat.afgeleid.hd) : delete o.parameters.hd)} />
        {t("param.vast")}
      </label>
      <Getalveld heel={inModulair} id="bt-sd" {...begripVeld(o.template, "sd", t("bt.sd"))} waarde={resultaat.afgeleid.sd} groter={false} onwijzig={(w) => zet("sd", w)} />
    </section>
  {/if}

  <section>
    <h2>{t("bt.lagenKop")}</h2>
    {#if standaardHelften || !inModulair}
      <p class="uitleg">{vul(t("bt.maat"), { Sx: g(resultaat.afgeleid.Sx ?? 0), Sy: g(resultaat.afgeleid.Sy ?? 0), hb: g(resultaat.afgeleid.hb ?? 0) })}</p>
    {:else}
      <p class="uitleg" data-bt-helften>{vul(t("bt.maatEigen"), { Sx: g(resultaat.afgeleid.Sx ?? 0), Sy: g(resultaat.afgeleid.Sy ?? 0), hb: g(resultaat.afgeleid.hb ?? 0), a: helftLijst("A"), b: helftLijst("B") })}</p>
    {/if}
    <ul class="lagen">
      {#each lagen as l (l.i)}
        <li data-laag={l.i} class:gekozen={staat.segment === `laag${l.i}`}>
          <!-- RP5 (V552, V580): in de modulaire toren heet een laag overal "Bak n" (de chips, Opbouw, Meldingen) -->
          <span class="naam">{inModulair ? vul(t("box.romp.laag"), { n: String(l.i) }) : vul(t("bt.laag"), { i: String(l.i) })}</span>
          <span class="helften" role="group" aria-label={vul(t(inModulair ? "box.toren.helftVan" : "bt.helftVan"), { i: String(l.i) })}>
            {#each ["A", "B"] as const as h (h)}
              <button class:aan={l.helft === h} aria-pressed={l.helft === h} onclick={() => zetHelft(l.i, h)}>{h}</button>
            {/each}
          </span>
          <button class="vakken" data-laag-vakken={l.i} onclick={() => ((staat.segment = `laag${l.i}`), kiesLaag?.(l.i))}>{t("bt.vakken")}</button>
          {#if staat.segment === `laag${l.i}`}
            <button class="alle" data-laag-alle={l.i} data-tip={inModulair ? vul(t("box.toren.naarAlle.tip"), { n: String(l.i) }) : undefined} onclick={() => naarAlle(`laag${l.i}`)}>{t("bt.naarAlle")}</button>
          {/if}
        </li>
      {/each}
    </ul>
    {#if alleFout}<p class="fout" role="alert" data-toren-alle-fout>{alleFout}</p>{/if}
    {#if keuzeFout && /^helft/.test(keuzeFout.naam)}<p class="fout" role="alert" data-toren-keuze-fout="helft">{keuzeFout.tekst}</p>{/if}
  </section>

  {#if kb5}
    <section data-testid="botsing-kb5">
      <h2>{t("bt.botsingKop")}</h2>
      <p class="uitleg">{t("bt.botsingMeldingen")}</p>
    </section>
  {:else if botsing}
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
    {#if !inModulair}
      <Getalveld heel={inModulair} id="t" {...begripVeld(o.template, "t", t("inst.t"))} waarde={o.instellingen.t ?? standaardInstellingen.t}
        onwijzig={(w) => w !== undefined && (o.instellingen.t = w)} />
    {/if}
    <Getalveld heel={inModulair} id="c" {...begripVeld(o.template, "c", t("bt.c"))} waarde={o.parameters.c?.waarde ?? 1} onwijzig={(w) => zet("c", w)} />
    <Getalveld heel={inModulair} id="v" {...begripVeld(o.template, "v", t("bt.v"))} waarde={o.parameters.v?.waarde ?? 1} onwijzig={(w) => zet("v", w)} />
    {#if keuze("bovenkant") === 0}
      <!-- BA9: twee schakelaars; uit → een getalveld voor de vaste afstand (min 0). BA8: niet bij een deksel. -->
      <label class="vink links" data-testid="bt-mee-onder">
        <input type="checkbox" checked={meeOnder} onchange={(e) => zetMee("Onder", e.currentTarget.checked)} /> {t("bt.meeOnder")}
      </label>
      {#if !meeOnder}
        <Getalveld heel={inModulair} id="bt-vo" {...begripVeld(o.template, "vo", t("bt.vo"))} min={0} groter={false} waarde={o.parameters.vo?.waarde ?? resultaat.afgeleid.vo} onwijzig={(w) => zet("vo", w)} />
      {/if}
      <label class="vink links" data-testid="bt-mee-boven">
        <input type="checkbox" checked={meeBoven} onchange={(e) => zetMee("Boven", e.currentTarget.checked)} /> {t("bt.meeBoven")}
      </label>
      {#if !meeBoven}
        <Getalveld heel={inModulair} id="bt-vb" {...begripVeld(o.template, "vb", t("bt.vb"))} min={0} groter={false} waarde={o.parameters.vb?.waarde ?? resultaat.afgeleid.vb} onwijzig={(w) => zet("vb", w)} />
      {/if}
      <p class="uitleg">{t("bt.uitlegVast")}</p>
    {/if}
  </section>
</div>

<style>
  /* TO2, V583: de weigering van een keuze, onder de keuze */
  .fout {
    margin: 2px 0 6px;
    color: var(--vermiljoen);
    font-size: 12px;
  }

  .vink {
    font-size: 0.8rem;
    color: var(--inkt-70);
    display: flex;
    gap: 0.35rem;
    align-items: center;
    justify-content: flex-end;
  }
  .vink.links {
    justify-content: flex-start;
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
    color: var(--inkt-55);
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
    color: var(--inkt-70);
    margin-bottom: 0.2rem;
  }
  .uitleg {
    font-size: 0.78rem;
    color: var(--inkt-55);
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
    /* V831: "Naar alle lagen" komt op een eigen regel; de knoppen A en B blijven naast elkaar */
    flex-wrap: wrap;
  }
  .helften,
  .alle {
    white-space: nowrap;
  }
  .alle {
    margin-left: 4rem;
  }
  .lagen li.gekozen {
    background: var(--werkvlak);
  }
  .naam {
    min-width: 3.6rem;
  }
  .helften button {
    min-width: 1.8rem;
    padding: 0.1rem 0.3rem;
    border: 1px solid var(--inkt-30);
    background: var(--papier);
    cursor: pointer;
  }
  .helften button.aan {
    background: var(--inkt);
    color: var(--papier);
  }
  .vakken,
  .alle {
    font-size: 0.75rem;
    padding: 0.1rem 0.4rem;
  }
  .vrij {
    color: var(--inkt);
    font-size: 0.82rem;
    margin: 0;
  }
  .botst {
    color: var(--vermiljoen);
    font-size: 0.82rem;
    margin: 0;
    padding-left: 1rem;
  }
</style>
