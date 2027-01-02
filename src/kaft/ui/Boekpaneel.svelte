<script lang="ts">
  // KaftCraft: de eigenschappen van het boek (KC:UI2): maten, omslag, bekleding, binding en de berekende maten.
  import { getal, type Sleutel } from "../../i18n";
  import { taal, t } from "../../i18n/taal.svelte";
  import Icoon from "../../gedeeld/ui/raam/Icoon.svelte";
  import { GRENZEN, KANTEN, stofVan, type Kant, type Optioneel, type Scharniersoort, type Stofdeel } from "../kern/ontwerp";
  import { kadogireVan } from "../kern/maten";
  import type { Kaftbeeld } from "./beeld.svelte";
  import Groep from "./Groep.svelte";
  import Maatveld from "./Maatveld.svelte";
  import Scharnierbeeld from "./Scharnierbeeld.svelte";
  import Stofrij from "./Stofrij.svelte";
  import type { Kaftstaat } from "./staat.svelte";

  let { k, beeld }: { k: Kaftstaat; beeld: Kaftbeeld } = $props();
  const S = $derived(k.S);
  const m = $derived(k.m);
  const f = (v: number) => getal(taal.huidig, Math.round(v * 100) / 100);
  const SOORTEN: Scharniersoort[] = ["geen", "enkel", "notebook"];
  /** KC:KR10: het scherm noemt hoeveel breder het rugdeel is. */
  const breder = $derived(Math.max(m.extra.voor.erbij, m.extra.achter.erbij));
  const naam = (d: Stofdeel) => k.regel(stofVan(S, d).id)?.naam ?? t("kaft.effen");
  const G = $derived(kadogireVan(S, m.H));
  const BLADEN = [["#ffffff", "wit"], ["#f3ecdc", "creme"], ["#e2d2b0", "bruin"]] as const;

  function zetSoort(q: Kant, soort: Scharniersoort) {
    k.zet({ sch: { ...S.sch, [q]: { ...S.sch[q], soort } } });
    beeld.allesDicht();
    beeld.zicht(q);
    if (soort !== "geen") beeld.naar(q, 1);
  }
  const zetSch = (q: Kant, nieuw: { k?: number; strip?: number }, veld: string) => k.zet({ sch: { ...S.sch, [q]: { ...S.sch[q], ...nieuw } } }, veld);
  const schakel = (d: Optioneel) => ({
    aan: S[d],
    zet: (aan: boolean) => {
      k.zet({ [d]: aan });
      if (aan) k.kies(d);
    },
  });
  /** KC:KP6: het achterplat volgt het voorplat, of krijgt een eigen papier (eerst hetzelfde). */
  const zetZelfde = (aan: boolean) => k.zet(aan ? { achterZelfde: true } : { achterZelfde: false, mat: { ...S.mat, achter: { ...S.mat.voor } } });
  const garen = $derived(k.garen);
</script>

<section class="boek">
  <h2><Icoon naam="ontwerpen" maat={18} />{t("kaft.boek.kop")}</h2>
  <div class="hoofd" data-tip={t("kaft.boek.rugTip")}>
    <Icoon naam="b-y" maat={22} /><span>{t("kaft.boek.rug")}</span><span class="vast"><Icoon naam="slot" maat={14} /><output data-rug>{f(m.H)}</output><em>mm</em></span>
  </div>
  <Maatveld id="kaft-W" groot icoon="b-x" label={t("kaft.boek.breedte")} waarde={S.W} grens={GRENZEN.W} zet={(W) => k.zetBreedte(W)} />
  <Maatveld id="kaft-T" groot icoon="b-dikte" label={t("kaft.boek.dikte")} waarde={S.T} grens={GRENZEN.T} zet={(T) => k.zet({ T }, "T")} />
</section>

<Groep {k} id="omslag" kop={t("kaft.omslag.kop")} sam={`${t(`kaft.omslag.${S.sch.voor.soort}`)} / ${t(`kaft.omslag.${S.sch.achter.soort}`)}`}>
  {#each KANTEN as q (q)}
    <div role="group" aria-label={t(`kaft.omslag.${q}`)} class="kant">
      <h3>{t(`kaft.omslag.${q}`)}</h3>
      <div class="types">
        {#each SOORTEN as s (s)}
          <button type="button" aria-pressed={S.sch[q].soort === s} onclick={() => zetSoort(q, s)}><Scharnierbeeld soort={s} om={q === "achter"} />{t(`kaft.omslag.${s}`)}</button>
        {/each}
      </div>
      {#if S.sch[q].soort !== "geen"}
        <Maatveld id={`kaft-${q}-k`} label={t("kaft.omslag.kneep")} waarde={S.sch[q].k} grens={GRENZEN.k} zet={(v) => zetSch(q, { k: v }, `${q}.k`)} />
        <Maatveld id={`kaft-${q}-strip`} auto label={t("kaft.omslag.strip")} waarde={S.sch[q].strip} grens={GRENZEN.strip} zet={(strip) => zetSch(q, { strip }, `${q}.strip`)} />
      {/if}
    </div>
  {/each}
  {#if breder}<p class="hint" data-breder>{t("kaft.omslag.breder", { n: f(breder) })}</p>{/if}
  <Maatveld id="kaft-c" stap={0.5} label={t("kaft.omslag.bord")} waarde={S.c} grens={GRENZEN.c} zet={(c) => k.zet({ c }, "c")} />
  <Maatveld id="kaft-o" label={t("kaft.omslag.overstek")} waarde={S.o} grens={GRENZEN.o} zet={(o) => k.zet({ o }, "o")} />
</Groep>

<Groep {k} id="voor" verf kop={t("kaft.deel.voor")} sam={naam("voor")}><Stofrij {k} deel="voor" /></Groep>
<Groep {k} id="achter" verf kop={t("kaft.deel.achter")} sam={S.achterZelfde ? "" : naam("achter")}>
  <label class="rij"><span>{t("kaft.veld.zelfde")}</span><input type="checkbox" checked={S.achterZelfde} onchange={(e) => zetZelfde(e.currentTarget.checked)} /></label>
  {#if !S.achterZelfde}<Stofrij {k} deel="achter" />{/if}
</Groep>
<Groep {k} id="strook" verf kop={t("kaft.deel.strook")} schakel={schakel("strook")} sam={S.strook ? (m.linnen.voor === m.linnen.achter ? `${f(m.linnen.voor)} mm` : `${f(m.linnen.voor)} / ${f(m.linnen.achter)}`) : ""}>
  <Stofrij {k} deel="strook" />
  <Maatveld id="kaft-strookb-voor" auto label={t("kaft.veld.strookVoor")} waarde={S.strookb.voor} grens={GRENZEN.strookb} zet={(voor) => k.zet({ strookb: { ...S.strookb, voor } }, "strookb.voor")} />
  <Maatveld id="kaft-strookb-achter" auto label={t("kaft.veld.strookAchter")} waarde={S.strookb.achter} grens={GRENZEN.strookb} zet={(achter) => k.zet({ strookb: { ...S.strookb, achter } }, "strookb.achter")} />
</Groep>
<Groep {k} id="kado" verf kop={t("kaft.deel.kado")} schakel={schakel("kado")} sam={S.kado ? `${f(S.kL)} × ${f(S.kD)} mm` : ""}>
  <Stofrij {k} deel="kado" />
  <Maatveld id="kaft-kL" label={t("kaft.veld.kL")} waarde={S.kL} grens={GRENZEN.kL} zet={(kL) => k.zet({ kL }, "kL")} />
  <Maatveld id="kaft-kD" label={t("kaft.veld.kD")} waarde={S.kD} grens={GRENZEN.kD} zet={(kD) => k.zet({ kD }, "kD")} />
  <!-- KC:KR6: de uitslag van één hoekje -->
  <svg class="net" viewBox={`-6 -4 ${G.W + 12} ${G.H + 8}`} role="img" aria-label={t("kaft.veld.uitslag")}>
    <polygon points={G.P.map((q) => q.join(",")).join(" ")} />
    {#each G.vouw as v, i (i)}<line x1={v[0]} y1={v[1]} x2={v[2]} y2={v[3]} />{/each}
  </svg>
  <p class="hint">{t("kaft.veld.uitslagMaat", { b: f(G.W), h: f(G.H) })}</p>
</Groep>
<Groep {k} id="hoek" verf kop={t("kaft.deel.hoek")} schakel={schakel("hoek")} sam={S.hoek ? `${f(m.hoek)} mm` : ""}>
  <Stofrij {k} deel="hoek" />
  <Maatveld id="kaft-hoekm" label={t("kaft.veld.hoekm")} waarde={S.hoekm} grens={GRENZEN.hoekm} zet={(hoekm) => k.zet({ hoekm }, "hoekm")} />
</Groep>
<Groep {k} id="garen" verf kop={t("kaft.deel.garen")} sam={`${f(m.d)} mm`}>
  {#if garen}
    <div class="garen">
      <button type="button" aria-label={`${t("kaft.penseel.neem")}: ${t("kaft.deel.garen")}`} data-tip={t("kaft.penseel.neem")} style:background-image={`url("${garen.beeld}")`} onclick={() => (k.penseel ? k.verf("garen") : k.pak(k.opDeel("garen")))}></button>
      <span>{garen.naam}<small>{garen.id}</small></span>
    </div>
  {/if}
  <label class="rij" data-tip={t("kaft.veld.verborgenTip")}><span>{t("kaft.veld.verborgen")}</span><input type="checkbox" checked={S.verborgen} onchange={(e) => k.zet({ verborgen: e.currentTarget.checked })} /></label>
  <Maatveld id="kaft-d" auto stap={0.05} label={t("kaft.veld.draad")} waarde={S.d} grens={GRENZEN.d} zet={(d) => k.zet({ d }, "d")} />
  <table>
    <tbody>
      {#if garen}
        <tr><td>{t("kaft.veld.garenScan")}</td><td>{f(garen.dikte)} mm</td></tr>
        <tr><td>{t("kaft.veld.twijn")}</td><td>{garen.twijn === "vlecht" ? t("kaft.veld.vlecht") : `${garen.twijn}${garen.twijnhoek ? `, ${f(garen.twijnhoek)}°` : ""}`}</td></tr>
      {/if}
      <tr><td>{t("kaft.veld.lengte")}</td><td>{f(k.draadlengte / 1000)} m</td></tr>
    </tbody>
  </table>
</Groep>
<Groep {k} id="schut" verf kop={t("kaft.deel.schut")} sam={naam("schut")}><Stofrij {k} deel="schut" /></Groep>
<Groep {k} id="blok" verf kop={t("kaft.deel.blok")}>
  <div class="rij">
    <span>{t("kaft.veld.bladkleur")}</span>
    <span class="stalen">{#each BLADEN as [kleur, n] (kleur)}<button type="button" aria-pressed={S.blok === kleur} aria-label={t(`kaft.veld.${n}`)} data-tip={t(`kaft.veld.${n}`)} style:background={kleur} onclick={() => k.zet({ blok: kleur })}></button>{/each}</span>
  </div>
</Groep>
<Groep {k} id="berekend" kop={t("kaft.deel.berekend")}>
  <table data-berekend>
    <tbody>
      {#each KANTEN as q (q)}
        <tr><td><b>{t(`kaft.deel.${q}`)}</b></td><td></td></tr>
        {#each m.keten[q] as d, i (i)}{#if !d.kneep}<tr><td>{t(`kaft.bord.${d.naam}` as Sleutel)}</td><td>{f(d.b - d.a)} × {f(m.y1 - m.y0)} mm</td></tr>{/if}{/each}
        {#if m.keten[q].length > 1}<tr><td>{t("kaft.bord.kneep")}</td><td>{m.keten[q].filter((d) => d.kneep).length} × {f(m.k[q])} mm</td></tr>{/if}
        {#if S.strook}<tr><td>{t("kaft.veld.strookBreedte")}</td><td>{f(m.linnen[q])} mm</td></tr>{/if}
      {/each}
      {#if S.kado}<tr><td><b>{t("kaft.veld.uitslag")}</b></td><td>{f(G.W)} × {f(G.H)} mm</td></tr>{/if}
    </tbody>
  </table>
</Groep>

<style>
  .boek {
    display: grid;
    gap: 6px;
    padding: 12px 14px;
    border-bottom: 1px solid var(--rand);
  }
  h2 {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0;
    font-size: 15px;
  }
  .hoofd {
    display: grid;
    grid-template-columns: 24px 1fr auto;
    align-items: center;
    gap: 8px;
    font-size: 14px;
  }
  .vast {
    display: flex;
    align-items: center;
    gap: 6px;
    height: 36px;
    padding-right: 9px;
    font-size: 18px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }
  em {
    font-style: normal;
    font-weight: 400;
    font-size: 12px;
    color: var(--inkt-70);
  }
  .kant {
    display: grid;
    gap: 5px;
  }
  h3 {
    margin: 4px 0 0;
    font-size: 12px;
    font-weight: 400;
    color: var(--inkt-70);
  }
  .types {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 6px;
  }
  .types button {
    display: grid;
    gap: 5px;
    justify-items: center;
    padding: 8px 4px 7px;
    border: 1px solid var(--rand);
    border-radius: 3px;
    background: none;
    color: inherit;
    font: inherit;
    font-size: 12px;
  }
  .types button:hover {
    border-color: var(--inkt);
  }
  .types button[aria-pressed="true"] {
    border-color: var(--inkt);
    box-shadow: inset 0 0 0 1px var(--inkt);
    font-weight: 700;
  }
  .types button:focus-visible,
  .garen button:focus-visible {
    outline: 2px solid var(--vermiljoen);
    outline-offset: 1px;
  }
  .hint {
    margin: 2px 0;
    font-size: 12px;
    color: var(--inkt-70);
  }
  .rij {
    display: grid;
    grid-template-columns: 1fr auto;
    align-items: center;
    gap: 8px;
    min-height: 28px;
  }
  .rij input {
    width: 18px;
    height: 18px;
    margin: 0;
    accent-color: var(--inkt);
  }
  .net {
    display: block;
    width: 100%;
    max-height: 170px;
    margin-top: 6px;
  }
  .net polygon {
    fill: var(--balk);
    stroke: var(--inkt);
    stroke-width: 1.2;
    vector-effect: non-scaling-stroke;
  }
  .net line {
    stroke: var(--vermiljoen);
    stroke-width: 1.2;
    stroke-dasharray: 3 2.4;
    vector-effect: non-scaling-stroke;
  }
  .garen {
    display: grid;
    grid-template-columns: 92px minmax(0, 1fr);
    gap: 10px;
    align-items: center;
  }
  .garen button {
    height: 44px;
    padding: 0;
    border: 1px solid var(--rand);
    border-radius: 3px;
    background-size: 46px auto;
  }
  small {
    display: block;
    font-size: 12px;
    color: var(--inkt-70);
  }
  table {
    width: 100%;
    border-collapse: collapse;
    font-variant-numeric: tabular-nums;
  }
  td {
    padding: 3px 0;
    border-top: 1px solid var(--rand);
  }
  tr:first-child td {
    border: 0;
  }
  td:last-child {
    text-align: right;
    white-space: nowrap;
  }
  .stalen {
    display: flex;
    gap: 6px;
  }
  .stalen button {
    width: 28px;
    height: 28px;
    padding: 0;
    border: 1px solid var(--inkt-55);
    border-radius: 3px;
  }
  .stalen button[aria-pressed="true"] {
    outline: 2px solid var(--vermiljoen);
    outline-offset: 2px;
  }
</style>
