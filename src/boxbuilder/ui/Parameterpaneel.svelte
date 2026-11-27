<script lang="ts">
  // Parameterpaneel (bouwplan H2: Li, Wi, Hi, u, s, hd; instellingen t, l, sk, o, f; binnenbodem; nagemeten).
  import Getalveld from "./Getalveld.svelte";
  import { staat } from "./staat.svelte";
  import { t } from "../../i18n/taal.svelte";
  import type { Maten } from "../kern/maten";
  import type { Instellingen, ParameterNaam } from "../kern/ontwerp";
  import { standaardInstellingen, standaardParameters } from "../kern/ontwerp";

  let { maten }: { maten: Maten } = $props();

  const o = $derived(staat.ontwerp);

  function zetParameter(naam: ParameterNaam, waarde: number | undefined) {
    if (waarde === undefined) return;
    const huidig = o.parameters[naam];
    o.parameters[naam] = {
      waarde,
      bron: huidig?.bron === "nagemeten" ? "nagemeten" : "gebruiker",
      status: "vastgezet",
    };
  }

  function zetInstelling(naam: "t" | "l" | "sk" | "o" | "f", waarde: number | undefined) {
    if (waarde !== undefined) o.instellingen[naam] = waarde;
  }

  // H8.2, B2: hd afgeleid (u + 1 + t) of vastgezet.
  function zetHdVast(vast: boolean) {
    o.parameters.hd = vast
      ? { waarde: maten.hd, bron: "gebruiker", status: "vastgezet" }
      : { waarde: maten.hd, bron: "template", status: "afgeleid" };
  }

  // H9.1: een nagemeten uitsteek is parameter u met bron "nagemeten".
  function zetUNagemeten(nagemeten: boolean) {
    o.parameters.u = {
      waarde: o.parameters.u?.waarde ?? standaardParameters.u,
      bron: nagemeten ? "nagemeten" : "gebruiker",
      status: "vastgezet",
    };
  }

  function zetNagemeten(
    deel: "binnenmaatBak" | "kraagBuiten",
    as: "lengte" | "breedte",
    waarde: number | undefined,
  ) {
    o.nagemeten ??= {};
    const huidig = { ...(o.nagemeten[deel] ?? {}) };
    if (waarde === undefined) delete huidig[as];
    else huidig[as] = waarde;
    if (Object.keys(huidig).length === 0) delete o.nagemeten[deel];
    else o.nagemeten[deel] = huidig;
    if (Object.keys(o.nagemeten).length === 0) delete o.nagemeten;
  }

  const inst = (naam: keyof Instellingen) => o.instellingen[naam] ?? standaardInstellingen[naam];
  const hdVast = $derived(o.parameters.hd?.status === "vastgezet");
</script>

<div class="paneel">
  <section>
    <h2>{t("paneel.bak")}</h2>
    <Getalveld id="Li" label={t("param.Li")} waarde={o.parameters.Li?.waarde} onwijzig={(w) => zetParameter("Li", w)} />
    <Getalveld id="Wi" label={t("param.Wi")} waarde={o.parameters.Wi?.waarde} onwijzig={(w) => zetParameter("Wi", w)} />
    <Getalveld id="Hi" label={t("param.Hi")} waarde={o.parameters.Hi?.waarde} onwijzig={(w) => zetParameter("Hi", w)} />
    <label class="keuze">
      <span>{t("inst.binnenbodem")}</span>
      <select
        value={inst("binnenbodem")}
        onchange={(e) => (o.instellingen.binnenbodem = e.currentTarget.value === "papier" ? "papier" : "karton")}
      >
        <option value="karton">{t("inst.binnenbodem.karton")}</option>
        <option value="papier">{t("inst.binnenbodem.papier")}</option>
      </select>
    </label>
  </section>

  <section>
    <h2>{t("paneel.kraagDeksel")}</h2>
    <Getalveld id="u" label={t("param.u")} waarde={maten.u} onwijzig={(w) => zetParameter("u", w)} />
    <label class="vink">
      <input
        type="checkbox"
        checked={o.parameters.u?.bron === "nagemeten"}
        onchange={(e) => zetUNagemeten(e.currentTarget.checked)}
      />
      {t("param.uNagemeten")}
    </label>
    <Getalveld id="s" label={t("param.s")} waarde={maten.s} groter={false} onwijzig={(w) => zetParameter("s", w)} />
    <Getalveld id="hd" label={t("param.hd")} waarde={maten.hd} uit={!hdVast} onwijzig={(w) => zetParameter("hd", w)} />
    <label class="vink">
      <input type="checkbox" checked={hdVast} onchange={(e) => zetHdVast(e.currentTarget.checked)} />
      {t("param.hdVast")}
    </label>
  </section>

  <section>
    <h2>{t("paneel.nagemeten")}</h2>
    <p class="uitleg">{t("paneel.nagemetenUitleg")}</p>
    <Getalveld id="Lb" label={t("nagemeten.Lb")} leegMag waarde={o.nagemeten?.binnenmaatBak?.lengte}
      onwijzig={(w) => zetNagemeten("binnenmaatBak", "lengte", w)} />
    <Getalveld id="Wb" label={t("nagemeten.Wb")} leegMag waarde={o.nagemeten?.binnenmaatBak?.breedte}
      onwijzig={(w) => zetNagemeten("binnenmaatBak", "breedte", w)} />
    <Getalveld id="kraagL" label={t("nagemeten.kraagL")} leegMag waarde={o.nagemeten?.kraagBuiten?.lengte}
      onwijzig={(w) => zetNagemeten("kraagBuiten", "lengte", w)} />
    <Getalveld id="kraagB" label={t("nagemeten.kraagB")} leegMag waarde={o.nagemeten?.kraagBuiten?.breedte}
      onwijzig={(w) => zetNagemeten("kraagBuiten", "breedte", w)} />
  </section>

  <section>
    <h2>{t("paneel.instellingen")}</h2>
    <Getalveld id="t" label={t("inst.t")} waarde={inst("t") as number} onwijzig={(w) => zetInstelling("t", w)} />
    <Getalveld id="l" label={t("inst.l")} waarde={inst("l") as number} groter={false} onwijzig={(w) => zetInstelling("l", w)} />
    <Getalveld id="sk" label={t("inst.sk")} waarde={inst("sk") as number} groter={false} onwijzig={(w) => zetInstelling("sk", w)} />
    <Getalveld id="o" label={t("inst.o")} waarde={inst("o") as number} onwijzig={(w) => zetInstelling("o", w)} />
    <Getalveld id="f" label={t("inst.f")} waarde={inst("f") as number} onwijzig={(w) => zetInstelling("f", w)} />
  </section>
</div>

<style>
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
  .keuze {
    display: grid;
    grid-template-columns: 1fr 7.7rem;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.85rem;
  }
  select {
    font: inherit;
  }
  .vink {
    font-size: 0.8rem;
    color: #555;
    display: flex;
    gap: 0.35rem;
    align-items: center;
    justify-content: flex-end;
    margin-right: 2.2rem;
  }
  .uitleg {
    margin: 0;
    font-size: 0.75rem;
    color: #888;
  }
</style>
