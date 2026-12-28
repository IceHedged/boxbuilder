<script lang="ts">
  // Plan 0.7, S7, N4 (NP1, NP3, NP4): naaiproeven in Export, bij de draadberekening.
  import { t, taal } from "../../../i18n/taal.svelte";
  import { getal, vul } from "../../../i18n";
  import { leesPatroon, sizesOf, type Patroon } from "../../kern/patroon";
  import type { Marges } from "../../kern/draad";
  import { proefUitkomst, proevenVan, STARTPROEVEN, stelMargesVoor, voegProefToe, type Naaiproef, type Voorstel } from "../../kern/naaiproef";
  import type { Bibliotheek, Item } from "../../bibliotheek/bibliotheek";

  let {
    bib,
    item,
    patroon,
    marges,
    dikte,
    neemOver,
    herlaad,
  }: {
    bib: Bibliotheek;
    item: Item | null;
    patroon: Patroon;
    marges: Marges;
    /** De genaaide dikte uit Export (of die van het patroon). */
    dikte: number;
    /** NP4: "Overnemen" zet de voorgestelde marges in de instellingen van Export. */
    neemOver: (m: { SLACK: number; START_TAIL: number; END_TAIL: number }) => void;
    herlaad: (tekst: string) => void;
  } = $props();

  const g = (v: number) => getal(taal.huidig, v);
  const vandaag = () => new Date().toISOString().slice(0, 10);
  let open = $state(false);
  let nieuw = $state<Naaiproef>({ date: vandaag(), size: 0, thickness: 0, cut: 0, left: 0, trimmed: 0, hidden_knot: false, note: "" });
  let voorstel = $state.raw<Voorstel | null | "teWeinig">(null);
  let bezig = $state(false);

  const proeven = $derived(proevenVan(patroon));
  const uitkomsten = $derived(
    proeven.map((p) => {
      try {
        return proefUitkomst(patroon, p, marges);
      } catch {
        return null;
      }
    }),
  );

  function begin() {
    nieuw = { date: vandaag(), size: sizesOf(patroon)[0]!, thickness: dikte, cut: 0, left: 0, trimmed: 0, hidden_knot: Boolean((patroon as Record<string, unknown>).hidden_knot), note: "" };
    open = true;
  }
  async function bewaar() {
    if (!item) return;
    const tekst = voegProefToe(await bib.fs.lees(item.path), { ...nieuw });
    await bib.fs.schrijf(item.path, tekst);
    herlaad(tekst);
    open = false;
  }
  /** NP4: alle proeven in de Bibliotheek plus de startproeven. */
  async function stelVoor() {
    bezig = true;
    try {
      const pool: { patroon: Patroon; proef: Naaiproef }[] = STARTPROEVEN.map((s) => ({ patroon: s.patroon, proef: s.proef }));
      for (const it of await bib.items()) {
        const r = leesPatroon(await bib.fs.lees(it.path));
        if (r.ok) for (const p of proevenVan(r.patroon)) pool.push({ patroon: r.patroon, proef: p });
      }
      voorstel = stelMargesVoor(pool, marges) ?? "teWeinig";
    } finally {
      bezig = false;
    }
  }
  const pct = (x: number) => `${x > 0 ? "+" : ""}${g(x)} %`;
</script>

<section class="kaart bound-venster" aria-label={t("stab.np.titel")}>
  <h3>{t("stab.np.titel")}</h3>
  {#if proeven.length}
    <table>
      <thead><tr><th>{t("stab.np.datum")}</th><th>mm</th><th>{t("stab.np.gebruikt")}</th><th>{t("stab.np.berekend")}</th><th>{t("stab.np.verschil")}</th></tr></thead>
      <tbody>
        {#each proeven as p, i (i)}
          {@const u = uitkomsten[i]}
          <tr title={p.note ?? ""}>
            <td>{p.date}</td><td>{p.size}</td>
            {#if u}
              <td>{g(u.gebruikt)} cm</td><td>{g(u.berekend)} cm</td>
              <td class={u.kleur} data-kleur={u.kleur}>{u.verschilCm > 0 ? "+" : ""}{g(u.verschilCm)} cm ({pct(u.verschilPct)})</td>
            {:else}<td colspan="3" class="rood">{t("stab.np.nietTeBerekenen")}</td>{/if}
          </tr>
        {/each}
      </tbody>
    </table>
  {:else}<p class="hint">{t("stab.np.geen")}</p>{/if}

  {#if !open}
    <button disabled={!item} title={item ? "" : t("stab.np.alleenBibliotheek")} onclick={begin}>{t("stab.np.toevoegen")}</button>
  {:else}
    <form class="formulier" onsubmit={(e) => { e.preventDefault(); void bewaar(); }}>
      <label>{t("stab.np.datum")} <input type="date" bind:value={nieuw.date} /></label>
      <label>{t("stab.np.maat")} <select bind:value={nieuw.size}>{#each sizesOf(patroon) as s (s)}<option value={s}>{s} mm</option>{/each}</select></label>
      <label>{t("stab.np.dikte")} <input type="number" min="0.5" step="0.1" bind:value={nieuw.thickness} /> mm</label>
      <label>{t("stab.np.gesneden")} <input type="number" min="1" step="1" bind:value={nieuw.cut} /> cm</label>
      <label>{t("stab.np.rest")} <input type="number" min="0" step="1" bind:value={nieuw.left} /> cm</label>
      <label>{t("stab.np.afgeknipt")} <input type="number" min="0" step="1" bind:value={nieuw.trimmed} /> cm</label>
      <label><input type="checkbox" bind:checked={nieuw.hidden_knot} /> {t("stab.np.verborgen")}</label>
      <label>{t("stab.np.notitie")} <input bind:value={nieuw.note} /></label>
      <div class="knoppen"><button type="button" onclick={() => (open = false)}>{t("stab.annuleren")}</button><button class="primair" type="submit" disabled={!(nieuw.cut > 0)}>{t("stab.np.bewaar")}</button></div>
    </form>
  {/if}

  <button disabled={bezig} onclick={() => void stelVoor()}>{t("stab.np.voorstellen")}</button>
  {#if voorstel === "teWeinig"}
    <p class="hint" role="status">{t("stab.np.teWeinig")}</p>
  {:else if voorstel}
    <div class="voorstel" role="status">
      <p>{vul(t("stab.np.voorstelUitleg"), { n: String(voorstel.aantal) })}</p>
      <table>
        <thead><tr><th></th><th>{t("stab.np.nu")}</th><th>{t("stab.np.nieuw")}</th></tr></thead>
        <tbody>
          <tr><td>{t("stab.e.speling")}</td><td>{g((marges.SLACK ?? 0.05) * 100)} %</td><td>{g(voorstel.marges.SLACK * 100)} %</td></tr>
          <tr><td>{t("stab.e.beginstaart")}</td><td>{g(marges.START_TAIL ?? 6)} cm</td><td>{g(voorstel.marges.START_TAIL)} cm</td></tr>
          <tr><td>{t("stab.e.eindstaart")}</td><td>{g(marges.END_TAIL ?? 10)} cm</td><td>{g(voorstel.marges.END_TAIL)} cm</td></tr>
          <tr><td>{t("stab.np.gemiddeld")}</td><td>{g(voorstel.voor.gemiddeldPct)} %</td><td>{g(voorstel.na.gemiddeldPct)} %</td></tr>
        </tbody>
      </table>
      <div class="knoppen">
        <button onclick={() => (voorstel = null)}>{t("stab.annuleren")}</button>
        <button class="primair" onclick={() => { neemOver((voorstel as Voorstel).marges); voorstel = null; }}>{t("stab.np.overnemen")}</button>
      </div>
    </div>
  {/if}
</section>

<style>
  table {
    border-collapse: collapse;
    font-size: 0.8rem;
    margin: 0.3rem 0;
  }
  th,
  td {
    text-align: left;
    padding: 0.1rem 0.4rem;
    border-bottom: 1px solid var(--balk);
  }
  .groen {
    color: var(--inkt);
  }
  .oranje {
    color: var(--inkt);
    border-left: 2px solid var(--vermiljoen);
    padding-left: 6px;
  }
  .rood {
    color: var(--inkt);
    border-left: 2px solid var(--vermiljoen);
    padding-left: 6px;
  }
  .formulier label {
    display: block;
    margin: 0.15rem 0;
  }
  .formulier input[type="number"] {
    width: 5rem;
  }
  .knoppen {
    display: flex;
    gap: 0.4rem;
    margin-top: 0.3rem;
  }
  .hint {
    color: var(--inkt-70);
  }
  .voorstel {
    border: 1px solid var(--rand);
    border-radius: 4px;
    padding: 0.4rem;
    margin-top: 0.4rem;
  }
</style>
