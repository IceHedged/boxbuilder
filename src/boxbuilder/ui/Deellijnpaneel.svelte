<script lang="ts">
  import { begripVeld, torenKeuzeTekst } from "./namen";
  // H19.2, X6 (plan 0.4, K11): paneel "Deellijn". Vooraanzicht (D3: punten a en b), bovenaanzicht (D2: S, P_L,
  // P_R; bakkentoren: vaste diagonaal, alleen de hoek). Slepen met vastklikken, voorbeelden, schuif "open"
  // in graden, uitlezing (hoek, naad, kraag, per onderdeel vrij of botst) en de waarschuwingen DL1–DL3.
  import Getalveld from "./Getalveld.svelte";
  import { staat } from "./staat.svelte";
  import { getal, vul, type Sleutel } from "../../i18n";
  import { taal, t } from "../../i18n/taal.svelte";
  import { vastklikken, voorbeelden } from "../kern/deellijn";
  import type { Botsresultaat } from "../kern/botsing";
  import type { TemplateResultaat } from "../kern/templates";
  import type { Ontwerp } from "../kern/ontwerp";
  import { heeftFasen } from "../kern/stand";
  import { HELFT_B } from "../kern/modulair/toren";

  let {
    resultaat,
    botsing,
    open,
    onopen,
  }: { resultaat: TemplateResultaat; botsing: Botsresultaat | null; open: number; onopen: (stand: number) => void } = $props();

  const o = $derived(staat.ontwerp);
  const g = (w: number) => getal(taal.huidig, w);
  const af = $derived(resultaat.afgeleid);
  const soort = $derived(o.template === "d3" ? "voor" : (o.template as string) === "d2" ? "boven" : "toren");

  // vlak in mm: vooraanzicht L × H; bovenaanzicht Mx × Mz
  const vlak = $derived(
    soort === "voor"
      ? { b: o.parameters.L?.waarde ?? 0, h: o.parameters.H?.waarde ?? 0 }
      : { b: resultaat.buitenmaat.lengte, h: resultaat.buitenmaat.breedte },
  );
  const MAAT = 240;
  const RAND = 16;
  const s = $derived(MAAT / Math.max(vlak.b, vlak.h, 1));
  const X = (u: number) => RAND + u * s;
  const Y = (v: number) => RAND + (vlak.h - v) * s;

  function zet(naam: string, waarde: number | undefined) {
    if (waarde === undefined) return;
    o.parameters[naam] = { waarde, bron: "gebruiker", status: "vastgezet" };
  }

  // V652, V830 (0.9.7, stap D): de scharnierhoek van de toren. In de modulaire toren is een keuze die TO2 breekt voor
  // wat er in een bak staat, geweigerd zoals in het paneel Bakken (V583): de reden staat onder de keuze
  let hoekFout = $state<string | null>(null);
  let hoekVersie = $state(0);
  function zetHoek(waarde: number) {
    hoekFout = o.template === "modulair" ? torenKeuzeTekst($state.snapshot(o) as Ontwerp, "scharnierhoek", waarde) : null;
    // geweigerd: de keuze in beeld gaat terug naar die van het ontwerp
    if (hoekFout) hoekVersie++;
    else zet("scharnierhoek", waarde);
  }

  // punten in mm (u langs de breedte van de tekening, v omhoog)
  interface Punt {
    naam: string;
    label: string;
    u: number;
    v: number;
    as: "u" | "v";
  }
  const punten = $derived.by((): Punt[] => {
    if (soort === "voor") {
      return [
        { naam: "a", label: "a", u: 0, v: af.a ?? 0, as: "v" },
        { naam: "b", label: "b", u: vlak.b, v: af.b ?? 0, as: "v" },
      ];
    }
    if (soort === "boven") {
      // voorrand onder (v = 0), achterrand boven (v = h)
      return [
        { naam: "S", label: "S", u: af.S ?? 0, v: 0, as: "u" },
        { naam: "PL", label: "P_L", u: af.PL ?? 0, v: vlak.h, as: "u" },
        { naam: "PR", label: "P_R", u: af.PR ?? vlak.b, v: vlak.h, as: "u" },
      ];
    }
    return [];
  });
  const lijnen = $derived.by((): [number, number, number, number][] => {
    if (soort === "voor") return [[0, af.a ?? 0, vlak.b, af.b ?? 0]];
    if (soort === "boven") {
      const [S, PL, PR] = punten;
      return [
        [S!.u, 0, PL!.u, vlak.h],
        [S!.u, 0, PR!.u, vlak.h],
      ];
    }
    // bakkentoren: diagonaal van de scharnierhoek naar de open hoek (achter = boven in de tekening)
    const voor = (o.parameters.scharnierhoek?.waarde ?? 0) === 1;
    return [voor ? [0, 0, vlak.b, vlak.h] : [0, vlak.h, vlak.b, 0]];
  });

  // H19.2: slepen met vastklikken (midden, rand 10, hoekpunt binnen 3 mm)
  let sleep: { punt: Punt; svg: SVGSVGElement } | null = $state(null);
  function neer(e: PointerEvent, punt: Punt) {
    const svg = (e.currentTarget as SVGElement).ownerSVGElement!;
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
    sleep = { punt, svg };
  }
  function beweeg(e: PointerEvent) {
    if (!sleep) return;
    const r = sleep.svg.getBoundingClientRect();
    const schaal = r.width / (MAAT + 2 * RAND);
    const px = (e.clientX - r.left) / schaal;
    const py = (e.clientY - r.top) / schaal;
    if (sleep.punt.as === "v") {
      const v = Math.min(vlak.h, Math.max(0, vlak.h - (py - RAND) / s));
      zet(sleep.punt.naam, Math.round(vastklikken(v, vlak.h) * 2) / 2);
    } else {
      const u = Math.min(vlak.b, Math.max(0, (px - RAND) / s));
      zet(sleep.punt.naam, Math.round(vastklikken(u, vlak.b) * 2) / 2);
    }
  }
  function op() {
    sleep = null;
  }

  function voorbeeld(k: "standaard" | "horizontaal" | "hoekTotHoek") {
    const v = voorbeelden(vlak.h)[k];
    zet("a", v.a);
    zet("b", v.b);
  }

  // RP3, RP4, V577 (V830): een toren met inhoud beweegt in fasen: de schuif zet en toont de hoek van helft B (V845; niet die van het deksel of een
  // klep in een bak) en de botsingscontrole is KB5, in het venster Meldingen; die van H17.6 kent geen fasen
  const fasen = $derived(heeftFasen(resultaat));
  const helftHoek = $derived(Math.round((Math.abs(resultaat.scharnieren?.find((s) => s.id === HELFT_B)?.hoek ?? 0) * 180) / Math.PI));
  const maxHoek = $derived(fasen && helftHoek ? helftHoek : botsing ? Math.max(0, ...Object.values(botsing.maxHoek)) : 120);
  const botsend = $derived(botsing ? Object.entries(botsing.samen) : []);
  const DL = ["naad-te-vlak", "eindpunt-bij-hoek", "kraag-te-hoog"];
  const waarschuwingen = $derived(resultaat.meldingen.filter((m) => DL.includes(m.code)));
</script>

<section class="paneel" data-testid="deellijn">
  <h2>{t("dl.titel")} · {t(soort === "voor" ? "dl.vooraanzicht" : "dl.bovenaanzicht")}</h2>
  <svg viewBox="0 0 {MAAT + 2 * RAND} {vlak.h * s + 2 * RAND}" role="img" aria-label={t("dl.titel")}
    onpointermove={beweeg} onpointerup={op} onpointercancel={op}>
    <rect x={X(0)} y={Y(vlak.h)} width={vlak.b * s} height={vlak.h * s} class="vlak" />
    {#each lijnen as [u0, v0, u1, v1], i (i)}
      <line x1={X(u0)} y1={Y(v0)} x2={X(u1)} y2={Y(v1)} class="lijn" />
    {/each}
    {#if soort === "voor"}
      <!-- kraag (M3) en scharnier -->
      <line x1={X(0)} y1={Y(af.hk ?? 0)} x2={X(vlak.b)} y2={Y(af.hk ?? 0)} class="kraag" />
      <circle cx={X((o.parameters.scharnier?.waarde ?? 0) === 1 ? vlak.b : 0)} cy={Y((o.parameters.scharnier?.waarde ?? 0) === 1 ? (af.b ?? 0) : (af.a ?? 0))} r="3.5" class="scharnier" />
    {/if}
    {#each punten as p (p.naam)}
      <circle data-punt={p.naam} cx={X(p.u)} cy={Y(p.v)} r="7" class="punt" class:sleept={sleep?.punt.naam === p.naam}
        onpointerdown={(e) => neer(e, p)} role="slider" tabindex="0" aria-label={p.label} aria-valuenow={p.as === "v" ? p.v : p.u} />
      <text x={X(p.u) + (p.u > vlak.b / 2 ? -10 : 10)} y={Y(p.v) + (p.v > vlak.h / 2 ? 14 : -8)} class="label" text-anchor={p.u > vlak.b / 2 ? "end" : "start"}>{p.label}</text>
    {/each}
  </svg>

  {#if soort === "voor"}
    <div class="velden">
      <Getalveld id="dl-a" {...begripVeld(o.template, "a")} waarde={af.a} min={0} groter={false} onwijzig={(w) => zet("a", w)} />
      <Getalveld id="dl-b" {...begripVeld(o.template, "b")} waarde={af.b} min={0} groter={false} onwijzig={(w) => zet("b", w)} />
      <Getalveld id="dl-hk" {...begripVeld(o.template, "hk", t("param.d3.hk"))} waarde={af.hk} onwijzig={(w) => zet("hk", w)} />
    </div>
    <fieldset>
      <legend>{t("dl.scharnier")}</legend>
      <label><input type="radio" name="dl-scharnier" checked={(o.parameters.scharnier?.waarde ?? 0) === 0} onchange={() => zet("scharnier", 0)} /> {t("dl.links")}</label>
      <label><input type="radio" name="dl-scharnier" checked={(o.parameters.scharnier?.waarde ?? 0) === 1} onchange={() => zet("scharnier", 1)} /> {t("dl.rechts")}</label>
    </fieldset>
    <div class="voorbeelden">
      <button onclick={() => voorbeeld("standaard")}>{t("dl.standaard")}</button>
      <button onclick={() => voorbeeld("horizontaal")}>{t("dl.horizontaal")}</button>
      <button onclick={() => voorbeeld("hoekTotHoek")}>{t("dl.hoekTotHoek")}</button>
    </div>
  {:else if soort === "boven"}
    <div class="velden">
      <Getalveld id="dl-S" {...begripVeld(o.template, "S", "S")} waarde={af.S} min={0} groter={false} onwijzig={(w) => zet("S", w)} />
      <Getalveld id="dl-PL" {...begripVeld(o.template, "PL", "P_L")} waarde={af.PL} min={0} groter={false} onwijzig={(w) => zet("PL", w)} />
      <Getalveld id="dl-PR" {...begripVeld(o.template, "PR", "P_R")} waarde={af.PR} min={0} groter={false} onwijzig={(w) => zet("PR", w)} />
    </div>
  {:else}
    {#key hoekVersie}
    <fieldset>
      <legend>{t("bt.scharnierhoek")}</legend>
      <label><input type="radio" name="dl-hoek" checked={(o.parameters.scharnierhoek?.waarde ?? 0) === 0} onchange={() => zetHoek(0)} /> {t("bt.achter")}</label>
      <label><input type="radio" name="dl-hoek" checked={(o.parameters.scharnierhoek?.waarde ?? 0) === 1} onchange={() => zetHoek(1)} /> {t("bt.voor")}</label>
    </fieldset>
    {/key}
    {#if hoekFout}<p class="waarschuwing" role="alert" data-toren-keuze-fout="deellijn">{hoekFout}</p>{/if}
  {/if}

  <label class="schuif">{t("dl.open")}
    <input type="range" min="0" max={maxHoek} step="1" value={Math.round(open * maxHoek)} aria-label={t("dl.open")}
      oninput={(e) => onopen(Number(e.currentTarget.value) / maxHoek)} />
    <span>{Math.round(open * maxHoek)}°</span>
  </label>

  <dl class="uitlezing">
    {#if af.hoek !== undefined}<dt>{t("dl.hoek")}</dt><dd data-testid="dl-hoek">{g(Math.round(af.hoek * 10) / 10)}°</dd>{/if}
    {#if af.naad !== undefined}<dt>{t("dl.naad")}</dt><dd data-testid="dl-naad">{g(Math.round(af.naad * 10) / 10)} mm</dd>{/if}
    {#if af.hk !== undefined}<dt>{t("dl.kraag")}</dt><dd>{g(af.hk)} mm ({vul(t("dl.max"), { max: g(af.hkMax ?? 0) })})</dd>{/if}
  </dl>
  {#if fasen}
    <p class="uitleg" data-dl-kb5>{t("bt.botsingMeldingen")}</p>
  {:else if botsing}
    {#if botsend.length === 0}
      <p class="vrij">{vul(t("bt.vrijTot"), { hoek: String(maxHoek) })}</p>
    {:else}
      <ul class="botst" data-testid="dl-botst">
        {#each botsend as [id, b] (id)}<li>{vul(t("bt.botstBij"), { deel: id, hoek: g(b.hoek), met: b.met })}</li>{/each}
      </ul>
    {/if}
  {/if}
  {#each waarschuwingen as m, i (i)}
    <p class="waarschuwing" role="status">{vul(t(`melding.${m.code}` as Sleutel), Object.fromEntries(Object.entries(m.waarden ?? {}).map(([k, w]) => [k, typeof w === "number" ? g(w) : w])))}</p>
  {/each}
</section>

<style>
  .paneel {
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
  }
  h2 {
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--inkt-55);
    margin: 0 0 0.2rem;
  }
  svg {
    width: 100%;
    max-width: 272px;
    touch-action: none;
    align-self: center;
  }
  .vlak {
    fill: var(--werkvlak);
    stroke: var(--inkt-55);
    stroke-width: 1;
  }
  .lijn {
    stroke: var(--vermiljoen);
    stroke-width: 2;
  }
  .kraag {
    stroke: var(--vermiljoen);
    stroke-width: 1;
    stroke-dasharray: 4 3;
  }
  .scharnier {
    fill: var(--inkt);
  }
  .punt {
    fill: var(--vermiljoen);
    stroke: var(--papier);
    stroke-width: 2;
    cursor: grab;
  }
  .punt.sleept {
    cursor: grabbing;
    fill: var(--inkt);
  }
  .label {
    font-size: 11px;
    fill: var(--inkt);
  }
  .velden {
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
  }
  fieldset {
    border: none;
    padding: 0;
    margin: 0;
    display: flex;
    gap: 0.8rem;
    font-size: 0.82rem;
  }
  legend {
    font-size: 0.78rem;
    color: var(--inkt-70);
  }
  .voorbeelden {
    display: flex;
    gap: 0.3rem;
    flex-wrap: wrap;
  }
  .voorbeelden button {
    font-size: 0.75rem;
  }
  .schuif {
    display: flex;
    gap: 0.4rem;
    align-items: center;
    font-size: 0.82rem;
  }
  .uitlezing {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 0.1rem 0.6rem;
    font-size: 0.82rem;
    margin: 0;
  }
  dd {
    margin: 0;
  }
  .uitleg {
    color: var(--inkt-55);
    font-size: 0.78rem;
    margin: 0;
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
  .waarschuwing {
    color: var(--vermiljoen);
    background: var(--verm-zacht);
    border-radius: 4px;
    padding: 0.3rem 0.5rem;
    font-size: 0.8rem;
    margin: 0;
  }
</style>
