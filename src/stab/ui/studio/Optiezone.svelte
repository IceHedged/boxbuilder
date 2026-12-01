<script lang="ts">
  // Plan UI-vernieuwing, 2.2: de optiezone van rij 2 (zoals de "tool bar" van Paint.NET). De inhoud volgt het gereedschap
  // of de selectie; het was het paneel Inspecteur (plan 0.7: C10, C11, D5, D6, E2, E3). Eén regel; te lang: afgekapt (WB1).
  import { t, taal } from "../../../i18n/taal.svelte";
  import { getal, vul, type Sleutel } from "../../../i18n";
  import type { DraadSleutel } from "../../kern/ontwerp";
  import { naarNieuw } from "../../kern/analyse";
  import type { Analyse, Studio } from "./toestand.svelte";
  import Knop from "../raam/Knop.svelte";
  import Icoon from "../raam/Icoon.svelte";

  let { studio, analyse }: { studio: Studio; analyse: Analyse } = $props();

  const g = (v: number) => getal(taal.huidig, v);
  const d = $derived((void studio.rev, studio.ontwerp));
  const sel = $derived(studio.selectie);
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
      gx = g(x);
      gy = g(y);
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
  let puntOpen = $state(false);
  const gereedschapIcoon: Record<string, string> = { select: "selection", line: "line", hole: "hole", knot: "knot", tie: "tie-off", erase: "eraser" };
  const fo = $derived(studio.foto?.o ?? null);
</script>

<div class="zone" data-optiezone>
  {#if studio.spook}
    <!-- spook actief: Verplaatsen, Kopiëren, Motief invoegen -->
    <Icoon naam={studio.spook.modus === "motief" ? "insert_motif" : studio.spook.modus === "copy" ? "copy" : "move"} maat={16} />
    {#if studio.spook.motief}<b>{studio.spook.motief.naam}</b>{/if}
    <span>{t("stab.ui.o.spook")}</span>
    {#if studio.spook.motief && studio.spook.motief.afwijking > 0}<span class="zacht">{t("stab.ui.o.afwijking")} {g(studio.spook.motief.afwijking)} mm</span>{/if}
  {:else if fo && studio.fotoModus}
    <!-- foto bewerken -->
    <Icoon naam="foto" maat={16} />
    <label class="zacht">{t("stab.f.dekking")} <input type="range" min="0" max="100" step="1" value={Math.round(fo.dekking * 100)} oninput={(e) => studio.wijzigFoto({ ...fo, dekking: Number(e.currentTarget.value) / 100 })} aria-label={t("stab.f.dekking")} /></label>
    <Knop icoon="foto" tip={t("stab.f.tonen")} aan={fo.zichtbaar} maat={24} onclick={() => studio.wijzigFoto({ ...fo, zichtbaar: !fo.zichtbaar })} />
    <Knop icoon="slot" tip={t("stab.f.vergrendel")} aan={fo.vergrendeld} maat={24} onclick={() => studio.wijzigFoto({ ...fo, vergrendeld: !fo.vergrendeld })} />
    <Knop icoon="move" tip={t("stab.f.verschuif")} aan={studio.fotoModus === "verschuif"} maat={24} grijs={fo.vergrendeld ? t("stab.melding.fotoVergrendeld") : null} onclick={() => (studio.fotoModus = "verschuif")} />
    {#if studio.fotoModus === "punten"}<span>{vul(t("stab.f.puntenNog"), { n: String(studio.fotoPunten.length) })}</span>{/if}
    <button type="button" class="tknop" onclick={() => (studio.fotoModus = null)}><Icoon naam="goed" maat={16} />{t("stab.f.klaar")}</button>
  {:else if d && eenGat !== null && d.holes.has(eenGat)}
    <!-- C10, C11: één gat -->
    <Icoon naam={d.knot === eenGat ? "knot" : "hole"} maat={16} />
    <b data-tip={analyse.nummers.has(eenGat) ? `${t("stab.p.gat")} ${eenGat}, ${t("stab.p.genaaidAls")} ${analyse.nummers.get(eenGat)}` : undefined}
      >{t("stab.p.gat")} {eenGat}{#if analyse.nummers.has(eenGat)} → {analyse.nummers.get(eenGat)}{/if}</b
    >
    <label class="veld" data-tip={t("stab.ui.o.x")}><span class="as">x</span><input bind:value={gx} onchange={zetPlaats} aria-label="x" /><span class="eenheid">mm</span></label>
    <label class="veld" data-tip={t("stab.ui.o.y")}><span class="as">d</span><input bind:value={gy} onchange={zetPlaats} aria-label="y" /><span class="eenheid">mm</span></label>
    <span class="teller" data-tip={t("stab.p.doorsteken")}><Icoon naam="needle" maat={14} />{d.doorsteken(eenGat)}</span>
    <span class="teller" data-tip={t("stab.p.lijnen")}><Icoon naam="line" maat={14} />{d.lijnenVan(eenGat).length}</span>
    <span class="teller" data-tip={`${t("stab.p.omslagen")}: ${d.omslagenVan(eenGat).map((w) => t(`stab.studio.soort.${w.kind}` as Sleutel)).join(", ") || "–"}`}><Icoon naam="omslag" maat={14} />{d.omslagenVan(eenGat).length}</span>
  {:else if d && sel.gaten.length > 1}
    {@const xs = sel.gaten.filter((h) => d.holes.has(h)).map((h) => d.holes.get(h)![0])}
    <Icoon naam="hole" maat={16} />
    <b>{sel.gaten.length} {t("stab.p.gatenGekozen")}</b>
    {#if xs.length}<span>{g(Math.min(...xs))}–{g(Math.max(...xs))} mm · {t("stab.p.spiegelas")} {g((Math.min(...xs) + Math.max(...xs)) / 2)} mm</span>{/if}
  {:else if d && eenLijn}
    {@const [a, b] = eenLijn}
    {@const k = draadVan(eenLijn)}
    {@const toestand = d.draadWeefToestand(k)}
    <Icoon naam={d.tie && new Set(d.tie).has(a) && new Set(d.tie).has(b) ? "tie-off" : "line"} maat={16} />
    <b>{t("stab.p.lijn")} {a}–{b} · {g(Math.round(lengte(a, b) * 10) / 10)} mm</b>
    <span class="chips" role="group" aria-label={t("stab.p.weven")}>
      <button type="button" aria-pressed={toestand === "plain"} data-tip={t("stab.p.weefPlainUitleg")} onclick={() => studio.doe("weave", (o) => o.autoWeef(k, true))}>{t("stab.p.weef.plain")}</button>
      <button type="button" aria-pressed={toestand === "top"} onclick={() => studio.doe("weave", (o) => o.wisWeef(k))}>{t("stab.p.weef.top")}</button>
    </span>
    <span class="zacht">{t(`stab.p.weef.${toestand}` as Sleutel)}</span>
  {:else if d && eenOmslag !== null && d.wraps[eenOmslag]}
    {@const w = d.wraps[eenOmslag]}
    <Icoon naam="omslag" maat={16} />
    <b>{t(`stab.studio.soort.${w.kind}` as Sleutel)} · {t("stab.p.gat")} {w.hole}{#if w.point !== undefined} · {d.puntNaam(Number(w.point), taal.huidig)}{/if}</b>
    {#if w.kind === "angled"}
      <select class="keuze" value={w.hook_style ?? ""} aria-label={t("stab.p.haakstijl")} data-tip={t("stab.p.haakstijl")} onchange={(e) => studio.doe("hook", (o) => o.zetOmslagHaak(eenOmslag, e.currentTarget.value || null))}>
        <option value="">{t("stab.p.haak.standaard")}</option><option value="twist">{t("stab.p.haak.twist")}</option><option value="loop">{t("stab.p.haak.loop")}</option>
      </select>
      <label class="zacht"><input type="checkbox" checked={w.hook === false} onchange={(e) => studio.doe("hook", (o) => o.zetOmslagHaakAan(eenOmslag, !e.currentTarget.checked))} /> {t("stab.p.geenHaak")}</label>
    {/if}
    {#if studio.motiefPad && (w.kind === "head" || w.kind === "tail")}
      <!-- D6 -->
      <select class="keuze" value={w.only ?? ""} aria-label={t("stab.p.alleen")} data-tip={t("stab.p.alleen")} onchange={(e) => studio.doe("only", (o) => { const v = e.currentTarget.value; if (v) o.wraps[eenOmslag]!.only = v; else delete o.wraps[eenOmslag]!.only; })}>
        <option value="">{t("stab.p.alleen.elke")}</option><option value="first">{t("stab.p.alleen.eerste")}</option><option value="last">{t("stab.p.alleen.laatste")}</option>
      </select>
    {/if}
  {:else if d && eenPunt !== null}
    <Icoon naam="omslag" maat={16} />
    <b>{t("stab.p.punt")} · {d.puntNaam(eenPunt, taal.huidig)}{#if d.puntVergrendeld(eenPunt)} · {t("stab.p.vergrendeld")}{/if}</b>
    <select class="keuze" value={d.puntHaak(eenPunt)} aria-label={t("stab.p.haakstijl")} data-tip={t("stab.p.haakstijl")} onchange={(e) => studio.doe("hook", (o) => o.zetPuntHaak(eenPunt, e.currentTarget.value))}>
      <option value="twist">{t("stab.p.haak.twist")}</option><option value="loop">{t("stab.p.haak.loop")}</option>
      {#if d.puntHaak(eenPunt) === "mixed"}<option value="mixed" disabled>{t("stab.p.haak.mixed")}</option>{/if}
    </select>
    <span class="uitklap">
      <button type="button" class="tknop" aria-expanded={puntOpen} onclick={() => (puntOpen = !puntOpen)}>{t("stab.p.omslagen")} ({puntOmslagen.length}) ▾</button>
      {#if puntOpen}
        <ol class="lijst">
          {#each puntOmslagen as i (i)}
            {@const w = d.wraps[i]!}
            <li>
              {t("stab.p.gat")} {w.hole}
              {#if w.kind === "angled"}
                <select class="keuze" value={w.hook_style ?? ""} onchange={(e) => studio.doe("hook", (o) => o.zetOmslagHaak(i, e.currentTarget.value || null))} aria-label={t("stab.p.haakstijl")}>
                  <option value="">–</option><option value="twist">{t("stab.p.haak.twist")}</option><option value="loop">{t("stab.p.haak.loop")}</option>
                </select>
                <label><input type="checkbox" checked={w.hook === false} onchange={(e) => studio.doe("hook", (o) => o.zetOmslagHaakAan(i, !e.currentTarget.checked))} /> {t("stab.p.geenHaak")}</label>
              {:else}<em>{t("stab.studio.soort.bridge")}</em>{/if}
            </li>
          {/each}
        </ol>
      {/if}
    </span>
  {:else if d && sel.kruising}
    {@const [ka, kb] = sel.kruising}
    {@const rel = d.weefRelatie(ka, kb)}
    {@const e = d.weefregel(ka, kb)}
    <Icoon naam="kruising" maat={16} />
    <b data-tip={`A: ${d.draadLabel(ka)} · B: ${d.draadLabel(kb)}`}>{rel === "over" ? t("stab.p.aOverB") : rel === "under" ? t("stab.p.bOverA") : t("stab.p.nietGeweven")}</b>
    <Knop icoon="repeat" tip={t("stab.p.omdraaien")} maat={24} onclick={() => studio.doe("flip", (o) => o.draaiWeef(ka, kb))} />
    {#if e}
      <span class="zacht">{t("stab.p.achter")}</span>
      <select class="keuze" value={(e[1].back as string) ?? "same"} aria-label={t("stab.p.achter")} onchange={(ev) => studio.doe("weave", (o) => o.zetWeefAchter(ka, kb, ev.currentTarget.value as "same" | "swap"))}>
        <option value="same">{t("stab.p.achter.same")}</option><option value="swap">{t("stab.p.achter.swap")}</option>
      </select>
    {/if}
  {:else if studio.gereedschap === "select"}
    <!-- Selecteren, niets gekozen: het filter (drie keuzes, besluit van de gebruiker) -->
    <span class="groep" role="group" aria-label={t("stab.studio.filter")}>
      {#each [["all", "selection"], ["holes", "hole"], ["lines", "line"]] as const as [f, i] (f)}
        <Knop icoon={i} tip={`${t("stab.studio.filter")}: ${t(`stab.studio.filter.${f}`)}`} aan={studio.filter === f} maat={24} onclick={() => (studio.filter = f)} />
      {/each}
    </span>
  {:else if studio.gereedschap === "line"}
    <Knop icoon="hoek45" tip={t("stab.ui.o.hoek45")} aan={studio.hoek45} maat={24} onclick={() => (studio.hoek45 = !studio.hoek45)} />
  {:else}
    <Icoon naam={gereedschapIcoon[studio.gereedschap] ?? "selection"} maat={16} />
  {/if}
  {#if studio.bekeken}
    <span class="zacht">{vul(t("stab.melding.versieBekijken"), { tijd: new Date(studio.bekeken.versie.tijd).toLocaleString() })}</span>
  {/if}
</div>

<style>
  .zone {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 6px;
    overflow: hidden;
    white-space: nowrap;
    padding-left: 4px;
    font-variant-numeric: tabular-nums;
  }
  .zacht {
    color: var(--inkt-70);
  }
  .groep {
    display: flex;
    gap: 1px;
    border: 1px solid var(--rand);
    border-radius: 3px;
    padding: 1px;
    flex: none;
  }
  .teller {
    display: flex;
    align-items: center;
    gap: 3px;
    flex: none;
  }
  .veld {
    display: inline-flex;
    align-items: center;
    border: 1px solid var(--rand);
    background: var(--papier);
    border-radius: 2px;
    height: 24px;
    padding-right: 6px;
    flex: none;
  }
  .veld input {
    border: 0;
    background: transparent;
    width: 52px;
    text-align: right;
    padding: 0 4px;
    font: inherit;
    color: inherit;
  }
  .veld .as {
    color: var(--inkt-70);
    padding-left: 6px;
  }
  .veld .eenheid {
    color: var(--inkt-55);
    font-size: 12px;
  }
  .keuze,
  .tknop,
  .chips button {
    height: 24px;
    border: 1px solid var(--rand);
    background: var(--papier);
    color: var(--inkt);
    border-radius: 2px;
    font: inherit;
    padding: 0 6px;
    flex: none;
  }
  .tknop {
    display: inline-flex;
    align-items: center;
    gap: 5px;
  }
  .chips {
    display: flex;
    gap: 2px;
  }
  .chips button[aria-pressed="true"] {
    background: var(--inkt);
    color: var(--papier);
    border-color: var(--inkt);
  }
  .uitklap {
    position: relative;
  }
  .uitklap .lijst {
    position: fixed;
    margin: 2px 0 0;
    padding: 6px 10px 6px 26px;
    background: var(--papier);
    border: 1px solid var(--rand);
    box-shadow: 0 6px 18px var(--schaduw);
    z-index: 60;
  }
  input[type="range"],
  input[type="checkbox"] {
    accent-color: var(--inkt);
  }
</style>
