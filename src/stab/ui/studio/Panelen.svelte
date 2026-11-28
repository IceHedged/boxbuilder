<script lang="ts">
  // Plan 0.7, S4: de panelen van de Studio (lijst C10, C11, D5, D6, E2, E3, G1–G8).
  import { t } from "../../../i18n/taal.svelte";
  import { getal } from "../../../i18n";
  import { taal } from "../../../i18n/taal.svelte";
  import { Ontwerp, type DraadSleutel } from "../../kern/ontwerp";
  import { maakVakje, stapVan } from "../../teken/stappenblad";
  import { expand, type Patroon } from "../../kern/patroon";
  import { naarNieuw, nieuweSleutel } from "../../kern/analyse";
  import type { Analyse, Studio } from "./toestand.svelte";
  import { regel } from "./regeltaal";
  import VersiePaneel from "./VersiePaneel.svelte";
  import FotoPaneel from "./FotoPaneel.svelte";

  import type { Snippet } from "svelte";
  let { studio, analyse, ontwerpExtra }: { studio: Studio; analyse: Analyse; ontwerpExtra?: Snippet } = $props();

  const g = (v: number) => getal(taal.huidig, v);
  const d = $derived(studio.ontwerp);
  const sel = $derived(studio.selectie);

  // ------------------------------------------------------------------ inspecteur
  const eenGat = $derived(sel.gaten.length === 1 && !sel.lijnen.length && !sel.omslagen.length && !sel.punten.length ? sel.gaten[0]! : null);
  const eenLijn = $derived(sel.lijnen.length === 1 && !sel.gaten.length ? sel.lijnen[0]! : null);
  const eenOmslag = $derived(sel.omslagen.length === 1 && !sel.gaten.length && !sel.lijnen.length ? sel.omslagen[0]! : null);
  const eenPunt = $derived(sel.punten.length === 1 ? sel.punten[0]! : null);

  let gx = $state("");
  let gy = $state("");
  $effect(() => {
    void studio.rev;
    if (eenGat !== null && d?.holes.has(eenGat)) {
      const [x, y] = d.holes.get(eenGat)!;
      gx = String(x);
      gy = String(y);
    }
  });
  /** C10: x en y in mm. */
  function zetPlaats() {
    if (eenGat === null) return;
    const x = Number(gx.replace(",", "."));
    const y = Number(gy.replace(",", "."));
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    const h = eenGat;
    studio.doe("move", (o) => {
      const [ox, oy] = o.holes.get(h)!;
      o.verplaatsGroep([h], x - ox, y - oy);
    });
  }
  const lengte = (a: number, b: number) => {
    const pa = d!.holes.get(a)!;
    const pb = d!.holes.get(b)!;
    return Math.hypot(pa[0] - pb[0], pa[1] - pb[1]);
  };
  const totaal = $derived((void studio.rev, d ? d.lines.reduce((s, [a, b]) => s + (d.holes.has(a) && d.holes.has(b) ? lengte(a, b) : 0), 0) : 0));
  const draadVan = (l: [number, number]): DraadSleutel => ["line", Math.min(l[0], l[1]), Math.max(l[0], l[1])];

  // D5: de omslagen naar het punt, in naaivolgorde
  const puntOmslagen = $derived.by(() => {
    void studio.rev;
    if (eenPunt === null || !d) return [];
    const idx = d.punten().get(eenPunt) ?? [];
    const volgorde = (i: number) => {
      const h = naarNieuw(analyse, Math.trunc(d.wraps[i]!.hole));
      const s = analyse.steps.findIndex((st) => st.hole === h && st.wrap_data.some((w) => Number(w.point) === Number(d.wraps[i]!.point)));
      return s < 0 ? 1e9 + i : s;
    };
    return [...idx].sort((a, b) => volgorde(a) - volgorde(b));
  });

  // ------------------------------------------------------------------ stapvoorbeeld (G6)
  const vakje = $derived.by(() => {
    void studio.rev;
    if (!d || !analyse.naaibaar || !analyse.steps.length) return null;
    let nr: string | null = null;
    if (eenPunt !== null) nr = stapVan(analyse.steps, "punt", [eenPunt]);
    else if (sel.kruising) {
      const a = stapVan(analyse.steps, "draad", nieuweSleutel(analyse, sel.kruising[0]));
      const b = stapVan(analyse.steps, "draad", nieuweSleutel(analyse, sel.kruising[1]));
      nr = a && b ? String(Math.max(Number(a), Number(b))) : (a ?? b);
    }
    if (!nr) return null;
    try {
      return maakVakje(analyse.inst ?? expand(d.naarPatroon() as Patroon), analyse.steps, nr);
    } catch {
      return null;
    }
  });

  // ------------------------------------------------------------------ modules, notities (G4, G5)
  let moduleNaam = $state("");
  let nieuweNotitie = $state("");
  let koppelTekst = $state("");
  $effect(() => {
    void studio.rev;
    koppelTekst = d ? d.koppelingen().map(([a, b]) => `${a}-${b}`).join(", ") : "";
  });
  let licht = $state<number | null>(null);
  $effect(() => {
    if (licht !== null && d) studio.selectie = { gaten: d.modules()[licht]?.holes ?? [], lijnen: [], omslagen: [], punten: [], kruising: null };
  });
  function vraag(tekst: string, standaard = ""): string | null {
    return globalThis.prompt?.(tekst, standaard) ?? null;
  }
  let sleepModule: number | null = null;
</script>

<div class="panelen">
{#key studio.rev}
  <!-- G1: Ontwerp -->
  <section class="kaart" aria-label={t("stab.p.ontwerp")}>
    <h3>{t("stab.p.ontwerp")}</h3>
    {#if d}
      <dl>
        <dt>{t("stab.p.rug")}</dt><dd>{g(d.spine)} mm</dd>
        <dt>{t("stab.p.gaten")}</dt><dd>{d.holes.size}</dd>
        <dt>{t("stab.p.lijnen")}</dt><dd>{d.lines.length}</dd>
        <dt>{t("stab.p.omslagen")}</dt><dd>{d.wraps.length}</dd>
        <dt>{t("stab.p.raster")}</dt><dd>{g(d.grid)} mm</dd>
        <dt>{t("stab.p.diepte")}</dt><dd>{g(d.depth)} mm</dd>
        <dt>{t("stab.p.blok")}</dt><dd>{g(d.block)} mm</dd>
        {#if analyse.draadCm !== null}<dt>{t("stab.p.draad")}</dt><dd>{analyse.draadCm} cm</dd>{/if}
      </dl>
      {@render ontwerpExtra?.()}
    {:else}
      <p class="stil">{t("stab.studio.geenOntwerp")}</p>
    {/if}
  </section>

  <!-- C10, C11, D5, D6, E2, E3: Inspecteur -->
  <section class="kaart" aria-label={t("stab.p.inspecteur")}>
    <h3>{t("stab.p.inspecteur")}</h3>
    {#if !d}
      <p class="stil">{t("stab.p.niets")}</p>
    {:else if eenGat !== null && d.holes.has(eenGat)}
      <p><strong>{t("stab.p.gat")} {eenGat}</strong>{#if analyse.nummers.has(eenGat)} · {t("stab.p.genaaidAls")} {analyse.nummers.get(eenGat)}{/if}{#if d.knot === eenGat} · {t("stab.p.knoop")}{/if}</p>
      <div class="rij">
        <label>x <input bind:value={gx} onchange={zetPlaats} size="6" aria-label="x" /> mm</label>
        <label>y <input bind:value={gy} onchange={zetPlaats} size="6" aria-label="y" /> mm</label>
      </div>
      <p>{t("stab.p.doorsteken")}: {d.doorsteken(eenGat)} · {t("stab.p.lijnen")}: {d.lijnenVan(eenGat).length} · {t("stab.p.omslagen")}: {d.omslagenVan(eenGat).map((w) => t(`stab.studio.soort.${w.kind}` as never)).join(", ") || "–"}</p>
    {:else if sel.gaten.length > 1}
      {@const xs = sel.gaten.filter((h) => d.holes.has(h)).map((h) => d.holes.get(h)![0])}
      <p>{sel.gaten.length} {t("stab.p.gatenGekozen")}</p>
      {#if xs.length}<p>{t("stab.p.bereik")}: {g(Math.min(...xs))}–{g(Math.max(...xs))} mm · {t("stab.p.spiegelas")}: {g((Math.min(...xs) + Math.max(...xs)) / 2)} mm</p>{/if}
    {:else if eenLijn}
      {@const [a, b] = eenLijn}
      {@const k = draadVan(eenLijn)}
      <p><strong>{t("stab.p.lijn")} {a}–{b}</strong>{#if d.tie && new Set(d.tie).has(a) && new Set(d.tie).has(b)} · {t("stab.p.afhechtlijn")}{/if}</p>
      <p>{t("stab.p.lengte")}: {g(Math.round(lengte(a, b) * 10) / 10)} mm</p>
      <p>{t("stab.p.weven")}: {t(`stab.p.weef.${d.draadWeefToestand(k)}` as never)}</p>
      <div class="rij">
        <button onclick={() => studio.doe("weave", (o) => o.autoWeef(k, true))} title={t("stab.p.weefPlainUitleg")}>{t("stab.p.weef.plain")}</button>
        <button onclick={() => studio.doe("weave", (o) => o.wisWeef(k))}>{t("stab.p.weef.top")}</button>
      </div>
    {:else if eenOmslag !== null && d.wraps[eenOmslag]}
      {@const w = d.wraps[eenOmslag]}
      <p><strong>{t(`stab.studio.soort.${w.kind}` as never)}</strong> · {t("stab.p.gat")} {w.hole}{#if w.point !== undefined} · {d.puntNaam(Number(w.point), taal.huidig)}{/if}</p>
      {#if w.kind === "angled"}
        <label>{t("stab.p.haakstijl")}
          <select value={w.hook_style ?? ""} onchange={(e) => studio.doe("hook", (o) => o.zetOmslagHaak(eenOmslag, e.currentTarget.value || null))}>
            <option value="">{t("stab.p.haak.standaard")}</option><option value="twist">{t("stab.p.haak.twist")}</option><option value="loop">{t("stab.p.haak.loop")}</option>
          </select></label>
        <label><input type="checkbox" checked={w.hook === false} onchange={(e) => studio.doe("hook", (o) => o.zetOmslagHaakAan(eenOmslag, !e.currentTarget.checked))} /> {t("stab.p.geenHaak")}</label>
      {/if}
      {#if studio.motiefPad && (w.kind === "head" || w.kind === "tail")}
        <!-- D6 -->
        <label>{t("stab.p.alleen")}
          <select value={w.only ?? ""} onchange={(e) => studio.doe("only", (o) => { const v = e.currentTarget.value; if (v) o.wraps[eenOmslag]!.only = v; else delete o.wraps[eenOmslag]!.only; })}>
            <option value="">{t("stab.p.alleen.elke")}</option><option value="first">{t("stab.p.alleen.eerste")}</option><option value="last">{t("stab.p.alleen.laatste")}</option>
          </select></label>
      {/if}
    {:else if eenPunt !== null}
      <p><strong>{t("stab.p.punt")}</strong> · {d.puntNaam(eenPunt, taal.huidig)}{#if d.puntVergrendeld(eenPunt)} · {t("stab.p.vergrendeld")}{/if}</p>
      <label>{t("stab.p.haakstijl")}
        <select value={d.puntHaak(eenPunt)} onchange={(e) => studio.doe("hook", (o) => o.zetPuntHaak(eenPunt, e.currentTarget.value))}>
          <option value="twist">{t("stab.p.haak.twist")}</option><option value="loop">{t("stab.p.haak.loop")}</option>
          {#if d.puntHaak(eenPunt) === "mixed"}<option value="mixed" disabled>{t("stab.p.haak.mixed")}</option>{/if}
        </select></label>
      <ol class="omslaglijst">
        {#each puntOmslagen as i (i)}
          {@const w = d.wraps[i]!}
          <li>
            {t("stab.p.gat")} {w.hole}
            {#if w.kind === "angled"}
              <select value={w.hook_style ?? ""} onchange={(e) => studio.doe("hook", (o) => o.zetOmslagHaak(i, e.currentTarget.value || null))} aria-label={t("stab.p.haakstijl")}>
                <option value="">–</option><option value="twist">{t("stab.p.haak.twist")}</option><option value="loop">{t("stab.p.haak.loop")}</option>
              </select>
              <label><input type="checkbox" checked={w.hook === false} onchange={(e) => studio.doe("hook", (o) => o.zetOmslagHaakAan(i, !e.currentTarget.checked))} /> {t("stab.p.geenHaak")}</label>
            {:else}
              <em>{t("stab.studio.soort.bridge")}</em>
            {/if}
          </li>
        {/each}
      </ol>
    {:else if sel.kruising}
      {@const [ka, kb] = sel.kruising}
      {@const rel = d.weefRelatie(ka, kb)}
      {@const e = d.weefregel(ka, kb)}
      <p><strong>{t("stab.p.kruising")}</strong></p>
      <p>A: {d.draadLabel(ka)}<br />B: {d.draadLabel(kb)}</p>
      <p>{rel === "over" ? t("stab.p.aOverB") : rel === "under" ? t("stab.p.bOverA") : t("stab.p.nietGeweven")}</p>
      <div class="rij">
        <button onclick={() => studio.doe("flip", (o) => o.draaiWeef(ka, kb))}>{t("stab.p.omdraaien")}</button>
        {#if e}
          <label>{t("stab.p.achter")}
            <select value={(e[1].back as string) ?? "same"} onchange={(ev) => studio.doe("weave", (o) => o.zetWeefAchter(ka, kb, ev.currentTarget.value as "same" | "swap"))}>
              <option value="same">{t("stab.p.achter.same")}</option><option value="swap">{t("stab.p.achter.swap")}</option>
            </select></label>
        {/if}
      </div>
    {:else}
      <p class="stil">{t("stab.p.niets")} · {t("stab.p.totaleLengte")}: {g(Math.round(totaal))} mm</p>
    {/if}
  </section>

  <!-- G6 -->
  {#if vakje}
    <section class="kaart" aria-label={t("stab.p.stapvoorbeeld")}>
      <h3>{t("stab.p.stapvoorbeeld")} {vakje.label}</h3>
      <div class="vakje" data-stap={vakje.label}>{@html vakje.svg}</div>
    </section>
  {/if}

  <!-- G2 / H6 -->
  <section class="kaart" aria-label={t("stab.p.controles")}>
    <h3>{t("stab.p.controles")}</h3>
    {#if analyse.motiefRegels}
      {#if analyse.motiefRegels.length}
        <ul class="controles">{#each analyse.motiefRegels as r (r)}<li class="fout">{regel(r)}</li>{/each}</ul>
      {:else}<p class="goed">{t("stab.p.alleRegels")}</p>{/if}
    {:else if d}
      {#if !analyse.problemen.length && !analyse.waarschuwingen.length && analyse.naaibaar}<p class="goed">{t("stab.p.geslaagd")}</p>{/if}
      <ul class="controles">
        {#each analyse.problemen as r (r)}<li><button class="fout" onclick={() => studio.selecteerUitTekst(r)}>{regel(r)}</button></li>{/each}
        {#each analyse.waarschuwingen as r (r)}<li><button class="waarschuwing" onclick={() => studio.selecteerUitTekst(r)}>{regel(r)}</button></li>{/each}
      </ul>
      <p class="hint">{t("stab.p.controlesHint")}</p>
    {/if}
  </section>

  <!-- G3 -->
  <section class="kaart" aria-label={t("stab.p.reeks")}>
    <h3>{t("stab.p.reeks")}</h3>
    <label><input type="checkbox" bind:checked={studio.toonReeks} /> {t("stab.p.toonReeks")}</label>
    {#if studio.toonReeks && studio.sim}
      <!-- NS5: een klik op een stap springt erheen; de lijst volgt de schuif -->
      <div class="reeks simreeks">
        {#each analyse.reeks.split("\n") as r, i (i)}
          {@const m = /^(?:Step|Stap) (\d+):/.exec(r)}
          {#if m}<button class="stapregel" class:nu={Number(m[1]) === studio.sim.k} data-stap={m[1]} onclick={() => studio.naarStap(Number(m[1]), analyse.steps.length)}>{r}</button>
          {:else}<div>{r || "\u00a0"}</div>{/if}
        {/each}
      </div>
    {:else if studio.toonReeks}<pre class="reeks">{analyse.reeks || t("stab.p.nogNietNaaibaar")}</pre>{/if}
  </section>

  {#if d && !studio.motiefPad}
    <!-- G4 -->
    <section class="kaart" aria-label={t("stab.p.modules")}>
      <h3>{t("stab.p.modules")}</h3>
      <ol class="modules">
        {#each d.modules() as m, i (i)}
          <li
            draggable="true"
            ondragstart={() => (sleepModule = i)}
            ondragover={(e) => e.preventDefault()}
            ondrop={() => {
              if (sleepModule !== null && sleepModule !== i) {
                const [a, b] = [sleepModule, i];
                studio.doe("module", (o) => o.verplaatsModule(a, b));
              }
              sleepModule = null;
            }}
            class:licht={licht === i}
          >
            <button class="naam" onclick={() => (licht = licht === i ? null : i)}>{m.name} · {m.holes.length}</button>
            <button title={t("stab.p.omhoog")} disabled={i === 0} onclick={() => studio.doe("module", (o) => o.verplaatsModule(i, i - 1))}>↑</button>
            <button title={t("stab.p.hernoem")} onclick={() => { const n = vraag(t("stab.p.moduleNaam"), m.name); if (n) studio.doe("module", (o) => o.hernoemModule(i, n)); }}>✎</button>
            <button title={t("stab.p.verwijder")} onclick={() => studio.doe("module", (o) => o.verwijderModule(i))}>×</button>
          </li>
        {/each}
      </ol>
      <div class="rij">
        <input bind:value={moduleNaam} placeholder={t("stab.p.moduleNaam")} aria-label={t("stab.p.moduleNaam")} />
        <button disabled={!sel.gaten.length} onclick={() => { if (studio.doe("module", (o) => o.voegModuleToe(moduleNaam, sel.gaten))) moduleNaam = ""; }}>{t("stab.p.maakModule")}</button>
      </div>
      <p class="hint">{t("stab.p.modulesHint")}</p>
    </section>

    <!-- G5 -->
    <section class="kaart" aria-label={t("stab.p.notities")}>
      <h3>{t("stab.p.notities")}</h3>
      {#each Object.entries(d.notities()) as [k, v] (k)}
        <div class="notitie">
          <button class="naam" onclick={() => { const n = vraag(t("stab.p.notitieNaam"), k); if (n && n !== k) studio.doe("note", (o) => o.hernoemNotitie(k, n)); }}>{k}</button>
          <textarea value={v} onchange={(e) => studio.doe("note", (o) => o.zetNotitie(k, e.currentTarget.value))} rows="2"></textarea>
          <button title={t("stab.p.verwijder")} onclick={() => studio.doe("note", (o) => o.verwijderNotitie(k))}>×</button>
        </div>
      {/each}
      <div class="rij">
        <input bind:value={nieuweNotitie} placeholder={t("stab.p.notitieNaam")} aria-label={t("stab.p.notitieNaam")} />
        <button onclick={() => { if (studio.doe("note", (o) => o.zetNotitie(nieuweNotitie, ""))) nieuweNotitie = ""; }}>{t("stab.p.notitieErbij")}</button>
      </div>
      <label>{t("stab.p.koppelingen")}
        <input bind:value={koppelTekst} placeholder="8-9, 16-17" onchange={() => studio.doe("links", (o) => o.zetKoppelingen(Ontwerp.leesKoppelingen(koppelTekst)))} /></label>
    </section>
  {/if}

  <!-- G7 / A8 -->
  {#if d && Object.keys(d.vergrendeld()).length}
    <section class="kaart" aria-label={t("stab.p.vergrendeldeKenmerken")}>
      <h3>{t("stab.p.vergrendeldeKenmerken")}</h3>
      <ul>{#each Object.entries(d.vergrendeld()) as [k, n] (k)}<li>{t(`stab.p.slot.${k.replace(" ", "_")}` as never)}: {n}</li>{/each}</ul>
    </section>
  {/if}
{/key}
  <!-- N8 (S7): versies; buiten {#key}: de lijst en de miniaturen hoeven niet bij elke bewerking opnieuw -->
  <FotoPaneel {studio} />
  <VersiePaneel {studio} />
</div>

<style>
  .panelen {
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
    padding: 0.6rem;
    overflow-y: auto;
    font-size: 0.85rem;
  }
  .kaart {
    background: white;
    border: 1px solid #e2ddd3;
    border-radius: 4px;
    padding: 0.5rem 0.7rem;
  }
  h3 {
    margin: 0 0 0.4rem;
    font-size: 0.9rem;
    color: #4a3f30;
  }
  dl {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 0.1rem 0.7rem;
    margin: 0;
  }
  dt {
    color: #777;
  }
  dd {
    margin: 0;
  }
  .rij {
    display: flex;
    gap: 0.4rem;
    align-items: center;
    flex-wrap: wrap;
    margin: 0.3rem 0;
  }
  .stil,
  .hint {
    color: #888;
    font-size: 0.8rem;
  }
  .goed {
    color: #2d6a3e;
  }
  .simreeks {
    font-family: ui-monospace, monospace;
    font-size: 0.75rem;
    max-height: 18rem;
    overflow-y: auto;
    white-space: pre;
  }
  .stapregel {
    display: block;
    border: none;
    background: none;
    padding: 0;
    font: inherit;
    text-align: left;
    width: 100%;
    cursor: pointer;
  }
  .stapregel.nu {
    background: #f6dcc8;
  }
  .controles {
    list-style: none;
    padding: 0;
    margin: 0;
  }
  .controles button {
    border: none;
    background: none;
    text-align: left;
    padding: 0.1rem 0;
    cursor: pointer;
    font-size: 0.8rem;
  }
  .fout {
    color: #b03a2e;
  }
  .waarschuwing {
    color: #8a6d0a;
  }
  .reeks {
    max-height: 22rem;
    overflow: auto;
    font-size: 0.72rem;
    background: #faf8f4;
    padding: 0.4rem;
  }
  .modules {
    padding-left: 1.2rem;
    margin: 0;
  }
  .modules li {
    display: flex;
    gap: 0.2rem;
    align-items: center;
  }
  .modules li.licht .naam {
    font-weight: bold;
  }
  .naam {
    flex: 1;
    text-align: left;
    border: none;
    background: none;
  }
  .notitie {
    display: flex;
    gap: 0.3rem;
    align-items: flex-start;
    margin-bottom: 0.3rem;
  }
  .notitie textarea {
    flex: 2;
    font: inherit;
  }
  .omslaglijst {
    padding-left: 1.2rem;
    margin: 0.3rem 0;
  }
  .vakje :global(svg) {
    width: 100%;
    height: auto;
  }
</style>
