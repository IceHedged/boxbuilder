<script lang="ts">
  import { regel } from "./regeltaal";
  // Plan 0.7, S4: de Studio (lijst A–I). Werkbalk, canvas, panelen, dialogen en toetsen.
  import { onMount } from "svelte";
  import type { Snippet } from "svelte";
  import { t } from "../../../i18n/taal.svelte";
  import { vul, type Sleutel } from "../../../i18n";
  import { lijndiagramSvg, diagramNaam } from "../../teken/schets";
  import { expand, type Patroon } from "../../kern/patroon";
  import type { Item } from "../../bibliotheek/bibliotheek";
  import Canvas from "./Canvas.svelte";
  import Panelen from "./Panelen.svelte";
  import RijVenster from "./RijVenster.svelte";
  import { simulatie, stapZin } from "../../kern/simulatie";
  import { taal } from "../../../i18n/taal.svelte";
  import MotiefPaneel from "./MotiefPaneel.svelte";
  import MotiefKiezer from "./MotiefKiezer.svelte";
  import FormaatVenster from "./FormaatVenster.svelte";
  import { AUTOSAVE_MS, GEREEDSCHAP, type Studio } from "./toestand.svelte";

  let {
    studio,
    naarExport,
    extraKnoppen,
    ontwerpExtra,
    actief = true,
  }: { studio: Studio; naarExport?: (it: Item) => void; extraKnoppen?: Snippet; ontwerpExtra?: Snippet; actief?: boolean } = $props();

  let canvas = $state<ReturnType<typeof Canvas> | null>(null);
  const analyse = $derived((void studio.rev, studio.analyse()));
  const ontwikkel = import.meta.env.DEV; // I1: foutzoeken alleen in de ontwikkelversie (Q3)

  // ------------------------------------------------------------------ dialogen
  let nieuwOpen = $state(false);
  let nTitel = $state("");
  let nRug = $state("210");
  let nRugEigen = $state(210);
  let nDiepte = $state(40);
  let nRaster = $state("2.5");
  let nRasterEigen = $state(2.5);
  let nBlok = $state(5);
  async function maakNieuw() {
    const spine = nRug === "eigen" ? nRugEigen : Number(nRug);
    const grid = nRaster === "eigen" ? nRasterEigen : Number(nRaster);
    if (!(spine >= 50 && spine <= 1000 && nDiepte >= 5 && nDiepte <= 200 && grid >= 0.25 && grid <= 25 && nBlok >= 0.5 && nBlok <= 100)) return;
    if (studio.gewijzigd && !vraagVerwerpen()) return;
    await studio.nieuw(nTitel.trim() || t("stab.studio.naamloos"), spine, nDiepte, grid, nBlok);
    nieuwOpen = false;
    nTitel = "";
  }
  /** A2: Opslaan / Niet opslaan / Annuleren. */
  function vraagVerwerpen(): boolean {
    const r = globalThis.confirm?.(t("stab.studio.vraagOpslaan"));
    return r ?? true;
  }

  $effect(() => {
    if (studio.vraagNieuw) {
      nieuwOpen = true;
      studio.vraagNieuw = false;
    }
  });

  const KAL = "bound.stab.pxPerMm";
  let kalOpen = $state(false);
  let kalWaarde = $state(Number(globalThis.localStorage?.getItem(KAL)) || 96 / 25.4);
  function bewaarKal() {
    globalThis.localStorage?.setItem(KAL, String(kalWaarde));
    kalOpen = false;
  }
  const pxPerMm = () => Number(globalThis.localStorage?.getItem(KAL)) || null;

  // ------------------------------------------------------------------ acties
  async function bewaar() {
    if (await studio.bewaar()) studio.melding = { soort: "info", code: "bewaard" };
  }
  /** A10 */
  async function controleerEnExporteer() {
    const a = studio.analyse();
    if (!a.naaibaar || a.problemen.length) {
      studio.melding = { soort: "waarschuwing", code: "nietKlaar", waarden: { reden: regel(a.problemen[0] ?? "") } };
      return;
    }
    if (await studio.bewaar()) naarExport?.(studio.item!);
  }
  /** A9: lijntekening (PNG, 2400 px) in de exportmap. */
  async function exporteerDiagram() {
    const d = studio.ontwerp;
    if (!d || !studio.bib || !studio.item) return;
    const inst = studio.analyse().inst ?? expand(d.naarPatroon() as Patroon); // dezelfde nummers als het bestand
    const { svg, breedte, hoogte } = lijndiagramSvg(inst, 2400);
    const png = await svgNaarPng(svg, breedte, hoogte);
    const pad = `${studio.item.exports}/${diagramNaam(d.name, inst.spine)}`;
    await studio.bib.fs.schrijfBinair(pad, png);
    studio.melding = { soort: "info", code: "diagramGeschreven", waarden: { pad } };
  }
  async function svgNaarPng(svg: string, b: number, h: number): Promise<Uint8Array> {
    const img = new Image();
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    await img.decode();
    const c = document.createElement("canvas");
    c.width = b;
    c.height = h;
    c.getContext("2d")!.drawImage(img, 0, 0);
    const blob = await new Promise<Blob>((ok) => c.toBlob((x) => ok(x!), "image/png"));
    return new Uint8Array(await blob.arrayBuffer());
  }

  // ------------------------------------------------------------------ toetsen (B, C, F, I)
  const GEEN_TEKST = new Set(["checkbox", "radio", "button", "submit", "reset", "range", "color", "file"]);
  /** Alleen echte tekstvelden houden de toetsen voor zich; een vinkje of knop niet. */
  function isTypen(e: KeyboardEvent) {
    const el = e.target as HTMLElement | null;
    if (!el) return false;
    if (el instanceof HTMLInputElement) return !GEEN_TEKST.has(el.type);
    return el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable;
  }
  function toets(e: KeyboardEvent) {
    if (!actief || nieuwOpen || kalOpen || studio.kiesMotief || studio.formaatOpen) return;
    // NS5: de bediening van de simulatie gaat voor
    if (studio.sim && !e.ctrlKey && !e.metaKey && !isTypen(e)) {
      const n = simStappen.length;
      const k = studio.sim.k;
      const zet: Record<string, () => void> = {
        ArrowLeft: () => studio.naarStap(k - 1, n),
        ArrowRight: () => studio.naarStap(k + 1, n),
        Home: () => studio.naarStap(1, n),
        End: () => studio.naarStap(n, n),
        " ": () => speel(!studio.sim!.speelt),
        Escape: () => studio.stopSim(),
        s: () => studio.stopSim(),
        S: () => studio.stopSim(),
      };
      if (zet[e.key]) {
        e.preventDefault();
        zet[e.key]!();
        return;
      }
    }
    // A3: Ctrl+S werkt overal in het venster, ook in een tekstveld (zoals de snelkoppeling van StabApp)
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === "s") {
      e.preventDefault();
      void bewaar();
      return;
    }
    if (isTypen(e)) return;
    const ctrl = e.ctrlKey || e.metaKey;
    const k = e.key;
    const kl = k.toLowerCase();
    let gedaan = true;
    if (ctrl && e.shiftKey && kl === "d" && ontwikkel) studio.foutzoeken = !studio.foutzoeken;
    else if (ctrl && e.shiftKey && kl === "z") studio.redo();
    else if (ctrl && kl === "z") studio.undo();
    else if (ctrl && kl === "y") studio.redo();
    else if (ctrl && kl === "c") studio.kopieer();
    else if (ctrl && kl === "v") studio.plak();
    else if (ctrl && kl === "d") studio.dupliceer();
    else if (ctrl && kl === "a") studio.selecteerAlles();
    else if (ctrl && !e.shiftKey && kl === "r") studio.openRij(); // RK1 (de browser zou anders herladen)
    else if (ctrl && kl === "s") void bewaar();
    else if (ctrl && k === "0") canvas?.passend();
    else if (ctrl && k === "1") canvas?.wareGrootte(pxPerMm());
    else if (ctrl) gedaan = false;
    else if (studio.spook && k.startsWith("Arrow")) {
      const [sx, sy] = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k as "ArrowLeft"]!;
      canvas?.verschuifSpook(sx!, sy!, e.shiftKey);
    } else if (studio.spook && k === "Enter") studio.zetSpookNeer();
    else if (k === "Escape") studio.esc();
    else if (k === "Delete" || k === "Backspace") studio.verwijderSelectie();
    else if (k === " ") canvas?.zetSpatie(true);
    else if (kl === "m") studio.startGroep("move");
    else if (kl === "c") studio.startGroep("copy");
    else if (kl === "i") studio.openMotiefKiezer(); // MI1
    else if (kl === "n") studio.nummers = !studio.nummers;
    else if (kl === "u") studio.zetMm(!studio.mm); // MM1
    else if (kl === "b") studio.achterkant = !studio.achterkant;
    else if (kl === "r") zetRechtop(!studio.rechtop);
    else if (kl === "s" && !studio.sim) startSim(); // NS1
    else if (kl === "p" && studio.foto) studio.wijzigFoto({ ...studio.foto.o, zichtbaar: !studio.foto.o.zichtbaar }); // FO4
    else {
      const g = GEREEDSCHAP.find(([, toetsLetter]) => toetsLetter.toLowerCase() === kl);
      if (g) kiesGereedschap(g[0]);
      else gedaan = false;
    }
    if (gedaan) e.preventDefault();
  }
  function los(e: KeyboardEvent) {
    if (e.key === " ") canvas?.zetSpatie(false);
  }
  function kiesGereedschap(g: (typeof GEREEDSCHAP)[number][0]) {
    studio.gereedschap = g;
    studio.lijnStart = null;
    studio.randStart = null;
    studio.spook = null;
  }
  /** F7: rechtop wordt met het ontwerp bewaard. */
  function zetRechtop(aan: boolean) {
    studio.rechtop = aan;
    const d = studio.ontwerp;
    if (d && d.editable) {
      if (aan) d.studio.upright = true;
      else delete d.studio.upright;
      studio.gewijzigd = true;
    }
  }

  onMount(() => {
    const id = setInterval(() => void studio.autosave(), AUTOSAVE_MS);
    const blur = () => canvas?.schoon();
    window.addEventListener("blur", blur);
    return () => {
      clearInterval(id);
      window.removeEventListener("blur", blur);
    };
  });

  // ------------------------------------------------------------------ naaisimulatie (N2)
  /** NS2: alleen als het ontwerp naaibaar is; anders grijs met de reden. */
  const simKan = $derived(analyse.naaibaar && analyse.inst !== null && analyse.steps.length > 0 && !analyse.motiefRegels);
  const simReden = $derived(simKan ? "" : analyse.problemen[0] ? regel(analyse.problemen[0]) : t("stab.sim.nietNaaibaar"));
  const simStappen = $derived(studio.sim && analyse.inst ? simulatie(analyse.inst, analyse.steps).stappen : []);
  function startSim() {
    if (!simKan) {
      studio.melding = { soort: "info", code: "simKanNiet", waarden: { reden: simReden } };
      return;
    }
    studio.startSim();
  }
  let klok: ReturnType<typeof setInterval> | null = null;
  function speel(aan: boolean) {
    if (!studio.sim) return;
    studio.sim = { ...studio.sim, speelt: aan };
  }
  // NS5: afspelen met 1, 2 of 4 stappen per seconde; stopt aan het eind
  $effect(() => {
    const s = studio.sim;
    if (klok) clearInterval(klok);
    klok = null;
    if (!s?.speelt) return;
    klok = setInterval(() => {
      const nu = studio.sim;
      if (!nu) return;
      if (nu.k >= simStappen.length) studio.sim = { ...nu, speelt: false };
      else studio.naarStap(nu.k + 1, simStappen.length);
    }, 1000 / s.snelheid);
    return () => {
      if (klok) clearInterval(klok);
    };
  });

  const meldingTekst = $derived.by(() => {
    const m = studio.melding;
    if (!m) return "";
    const w = Object.fromEntries(Object.entries(m.waarden ?? {}).map(([a, b]) => [a, String(b)]));
    return vul(t(`stab.melding.${m.code}` as Sleutel), w);
  });
  const hint = $derived(
    studio.spook
      ? t(studio.spook.modus === "motief" ? "stab.studio.hint.motief" : "stab.studio.hint.spook")
      : studio.gereedschap === "line"
        ? studio.randStart
          ? t("stab.studio.hint.randOmslag")
          : studio.lijnStart !== null
          ? t("stab.studio.hint.lijnVerder")
          : t("stab.studio.hint.line")
        : t(`stab.studio.hint.${studio.gereedschap}` as Sleutel),
  );
</script>

<svelte:window onkeydown={toets} onkeyup={los} />

<div class="studio">
  <div class="balk">
    <strong class="titel" title={studio.ontwerp ? studio.ontwerp.title : ""}>{studio.ontwerp ? studio.ontwerp.title : t("stab.studio.geenOntwerp")}{studio.gewijzigd ? " •" : ""}</strong>
    {#if studio.motiefPad}<span class="label">{t("stab.studio.motiefmodus")}</span>{/if}
    <span class="ruimte"></span>
    <button onclick={bewaar} disabled={!studio.ontwerp} title="Ctrl+S">{t("stab.studio.opslaan")}</button>
    <button class="primair" onclick={controleerEnExporteer} disabled={!studio.ontwerp || !!studio.motiefPad}>{t("stab.studio.controleerExporteer")}</button>
    <button onclick={exporteerDiagram} disabled={!studio.ontwerp || !studio.item}>{t("stab.studio.diagram")}</button>
    {@render extraKnoppen?.()}
    <span class="tussen"></span>
    <button onclick={() => (nieuwOpen = true)}>{t("stab.studio.nieuw")}</button>
    <button onclick={() => canvas?.passend()} title="Ctrl+0">{t("stab.studio.passend")}</button>
    <button onclick={() => canvas?.wareGrootte(pxPerMm())} title="Ctrl+1">{t("stab.studio.wareGrootte")}</button>
    <button onclick={() => (kalOpen = true)}>{t("stab.studio.kalibreren")}</button>
    <label><input type="checkbox" bind:checked={studio.raster} /> {t("stab.studio.raster")}</label>
    <label title="N"><input type="checkbox" bind:checked={studio.nummers} /> {t("stab.studio.nummers")}</label>
  </div>
  <div class="balk">
    {#each GEREEDSCHAP as [g, letter] (g)}
      <button class="gereedschap" class:aan={studio.gereedschap === g} aria-pressed={studio.gereedschap === g} title={`${t(`stab.studio.gereedschap.${g}` as Sleutel)} (${letter})`} onclick={() => kiesGereedschap(g)}>{t(`stab.studio.gereedschap.${g}` as Sleutel)}</button>
      {#if g === "select"}
        <select bind:value={studio.filter} aria-label={t("stab.studio.filter")} title={t("stab.studio.filterUitleg")}>
          <option value="all">{t("stab.studio.filter.all")}</option><option value="holes">{t("stab.studio.filter.holes")}</option><option value="lines">{t("stab.studio.filter.lines")}</option>
        </select>
      {/if}
    {/each}
    <span class="tussen"></span>
    <button disabled={!studio.heeftSelectie} onclick={() => studio.startGroep("move")} title={t("stab.studio.verplaatsenUitleg")}>{t("stab.studio.verplaatsen")}</button>
    <button disabled={!studio.heeftSelectie} onclick={() => studio.startGroep("copy")} title={t("stab.studio.kopierenUitleg")}>{t("stab.studio.kopieren")}</button>
    <span class="tussen"></span>
    <button class="ongedaan" disabled={!studio.undoLabel} onclick={() => studio.undo()} title={studio.undoLabel ? `Ctrl+Z: ${t("stab.studio.ongedaan")} (${t(`stab.handeling.${studio.undoLabel}` as Sleutel)})` : "Ctrl+Z"}>{t("stab.studio.ongedaan")}{studio.undoLabel ? ` (${t(`stab.handeling.${studio.undoLabel}` as Sleutel)})` : ""}</button>
    <button disabled={!studio.redoLabel} onclick={() => studio.redo()} title="Ctrl+Y">{t("stab.studio.opnieuw")}</button>
    <button disabled={!studio.heeftSelectie} onclick={() => studio.spiegel()}>{t("stab.studio.spiegelen")}</button>
    <button disabled={!studio.heeftSelectie} onclick={() => studio.openRij()} title="Ctrl+R">{t("stab.rij.knop")}</button>
    <!-- MI1, MI9: uit (grijs, met de reden) in de motiefmodus -->
    <button disabled={!!studio.motiefInvoegenReden} onclick={() => studio.openMotiefKiezer()} title={studio.motiefInvoegenReden ? t(`stab.melding.motiefInvoegenReden.${studio.motiefInvoegenReden}` as Sleutel) : t("stab.studio.motiefInvoegen.uitleg")}>{t("stab.studio.motiefInvoegen.knop")}</button>
    <!-- FW1: Formaat wijzigen; grijs met de reden als er geen bewerkbaar ontwerp open is -->
    <button disabled={!!studio.formaatReden} data-formaat-knop onclick={() => studio.openFormaat()} title={studio.formaatReden ? t(`stab.melding.motiefInvoegenReden.${studio.formaatReden}` as Sleutel) : t("stab.studio.formaat.uitleg")}>{t("stab.studio.formaat.knop")}</button>
    <button class:aan={!!studio.sim} aria-pressed={!!studio.sim} disabled={!simKan && !studio.sim} title={simKan ? "S" : simReden} onclick={() => (studio.sim ? studio.stopSim() : startSim())}>{t("stab.sim.knop")}</button>
    <button disabled={!studio.heeftSelectie} onclick={() => studio.verwijderSelectie()}>{t("stab.studio.verwijderen")}</button>
    <span class="tussen"></span>
    <label title={t("stab.studio.achterkantUitleg")}><input type="checkbox" bind:checked={studio.achterkant} /> {t("stab.studio.achterkant")}</label>
    <label title={t("stab.studio.rechtopUitleg")}><input type="checkbox" checked={studio.rechtop} onchange={(e) => zetRechtop(e.currentTarget.checked)} /> {t("stab.studio.rechtop")}</label>
    <!-- MM1: schakelaar in de werkbalk (er is geen apart menu Weergave; de weergave-schakelaars staan in de balk); toets U -->
    <label title={t("stab.studio.mm.uitleg")}><input type="checkbox" checked={studio.mm} onchange={(e) => studio.zetMm(e.currentTarget.checked)} aria-label={t("stab.studio.mm.uitleg")} /> {t("stab.studio.mm.label")}</label>
  </div>
  <!-- VF2, VF3, VF5: vaste statusrij. De ruimte is er altijd, ook zonder tekst; te lange tekst: één regel met "…" en de hele tekst in een tooltip. -->
  <div class="statusrij" data-studio-status>
    <div class="melding {studio.melding?.soort ?? 'leeg'}" role={studio.melding ? "status" : undefined}>
      {#if studio.melding}
        <span class="tekst" title={meldingTekst}>{meldingTekst}</span>
        {#if studio.melding.actie}
          {@const a = studio.melding.actie}
          <button onclick={() => { a.doe(); studio.melding = null; }}>{t(`stab.melding.actie.${a.code}` as Sleutel)}</button>
        {/if}
        <button class="sluit" aria-label={t("knop.sluiten")} onclick={() => (studio.melding = null)}>×</button>
      {/if}
    </div>
    <span class="hint" title={hint}>{hint}</span>
  </div>
  <div class="werk">
    <div class="vlak">
      {#if studio.ontwerp}
        {#if studio.sim && simStappen[studio.sim.k - 1]}<div class="simzin" role="status" aria-label={t("stab.sim.stap")}>{stapZin(simStappen[studio.sim.k - 1]!, taal.huidig)}</div>{/if}
        <Canvas bind:this={canvas} {studio} {analyse} />
        <RijVenster {studio} />
        {#if studio.sim}
          {@const n = simStappen.length}
          <div class="simbalk" role="group" aria-label={t("stab.sim.knop")}>
            <button onclick={() => studio.naarStap(studio.sim!.k - 1, n)} aria-label={t("stab.sim.vorige")}>◀</button>
            <button onclick={() => speel(!studio.sim!.speelt)} aria-label={studio.sim.speelt ? t("stab.sim.pauze") : t("stab.sim.speel")}>{studio.sim.speelt ? "❚❚" : "▶"}</button>
            <button onclick={() => studio.naarStap(studio.sim!.k + 1, n)} aria-label={t("stab.sim.volgende")}>▶▶</button>
            <input type="range" min="1" max={n} step="1" value={studio.sim.k} oninput={(e) => studio.naarStap(Number(e.currentTarget.value), n)} aria-label={t("stab.sim.schuif")} />
            <span>{studio.sim.k} / {n}</span>
            <label>{t("stab.sim.snelheid")} <select value={String(studio.sim.snelheid)} onchange={(e) => (studio.sim = { ...studio.sim!, snelheid: Number(e.currentTarget.value) as 1 | 2 | 4 })}>
              <option value="1">1/s</option><option value="2">2/s</option><option value="4">4/s</option></select></label>
            <button onclick={() => studio.stopSim()}>{t("stab.sim.sluit")}</button>
          </div>
        {/if}
      {:else}
        <div class="leeg"><p>{t("stab.studio.leeg")}</p><button onclick={() => (nieuwOpen = true)}>{t("stab.studio.nieuw")}</button></div>
      {/if}
    </div>
    <aside>
      <Panelen {studio} {analyse} {ontwerpExtra} />
      {#if studio.motiefPad}<MotiefPaneel {studio} />{/if}
    </aside>
  </div>
  {#if studio.foutzoeken}
    <pre class="logboek" aria-label="debug">{studio.logboek.slice(-40).join("\n")}</pre>
  {/if}
</div>

<MotiefKiezer {studio} />
{#if studio.formaatOpen && studio.formaatBron()}
  <FormaatVenster patroon={studio.formaatBron()!} voorbeeld={(r) => (studio.formaatVoorbeeld = r)} toepassen={(r, kopie) => studio.formaatToepassen(r, kopie)} sluit={() => studio.sluitFormaat()} />
{/if}

{#if nieuwOpen}
  <div class="dialoog" role="dialog" aria-label={t("stab.nieuw.titel")}>
    <form onsubmit={(e) => { e.preventDefault(); void maakNieuw(); }}>
      <h3>{t("stab.nieuw.titel")}</h3>
      <label>{t("stab.nieuw.naam")} <input bind:value={nTitel} /></label>
      <label>{t("stab.nieuw.rug")}
        <select bind:value={nRug}><option value="210">210 mm</option><option value="297">297 mm</option><option value="eigen">{t("stab.nieuw.eigen")}</option></select>
        {#if nRug === "eigen"}<input type="number" min="50" max="1000" step="0.1" bind:value={nRugEigen} aria-label={t("stab.nieuw.eigenRug")} /> mm{/if}
      </label>
      <label>{t("stab.nieuw.diepte")} <input type="number" min="5" max="200" step="0.1" bind:value={nDiepte} /> mm</label>
      <p class="hint">{t("stab.nieuw.diepteUitleg")}</p>
      <label>{t("stab.nieuw.raster")}
        <select bind:value={nRaster}><option value="1">1 mm</option><option value="1.25">1,25 mm</option><option value="2.5">2,5 mm</option><option value="5">5 mm</option><option value="eigen">{t("stab.nieuw.eigen")}</option></select>
        {#if nRaster === "eigen"}<input type="number" min="0.25" max="25" step="0.01" bind:value={nRasterEigen} aria-label={t("stab.nieuw.eigenRaster")} /> mm{/if}
      </label>
      <label>{t("stab.nieuw.blok")} <input type="number" min="0.5" max="100" step="0.1" bind:value={nBlok} /> mm</label>
      <div class="knoppen"><button type="button" onclick={() => (nieuwOpen = false)}>{t("stab.annuleren")}</button><button class="primair" type="submit">{t("stab.nieuw.maak")}</button></div>
    </form>
  </div>
{/if}

{#if kalOpen}
  <div class="dialoog" role="dialog" aria-label={t("stab.kal.titel")}>
    <div>
      <h3>{t("stab.kal.titel")}</h3>
      <p>{t("stab.kal.uitleg")}</p>
      <div class="meetlat" style={`width:${kalWaarde * 100}px`} data-meetlat></div>
      <input type="range" min="1.5" max="12" step="0.01" bind:value={kalWaarde} aria-label={t("stab.kal.schuif")} />
      <p>{kalWaarde.toFixed(2)} px/mm</p>
      <div class="knoppen"><button onclick={() => (kalOpen = false)}>{t("stab.annuleren")}</button><button class="primair" onclick={bewaarKal}>{t("stab.kal.bewaar")}</button></div>
    </div>
  </div>
{/if}

<style>
  .studio {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 0;
  }
  /* VF2: de balken hebben nooit tekst die van breedte wisselt (titel en de knop Ongedaan maken hebben een vaste breedte,
     de hulptekst en de melding staan in de vaste statusrij). Daardoor hangt het aantal regels alleen af van de breedte
     van het venster, nooit van wat er gebeurt. */
  .balk {
    display: flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.35rem 0.8rem;
    flex: none;
    border-bottom: 1px solid #e2ddd3;
    flex-wrap: wrap;
    font-size: 0.85rem;
  }
  .balk > :global(*) {
    white-space: nowrap;
  }
  .titel {
    font-size: 1rem;
    width: 12rem;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .ongedaan {
    width: 12.5rem;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .ruimte {
    flex: 1;
  }
  .tussen {
    width: 0.8rem;
  }
  .label {
    background: #efe7d6;
    padding: 0.1rem 0.4rem;
    border-radius: 3px;
  }
  .gereedschap.aan {
    background: #3a3328;
    color: white;
  }
  .primair {
    background: #6b5a45;
    color: white;
    border-color: #6b5a45;
  }
  .statusrij {
    display: flex;
    align-items: center;
    gap: 0.8rem;
    height: 2.1rem;
    flex: none;
    box-sizing: border-box;
    overflow: hidden;
    border-bottom: 1px solid #e2ddd3;
    font-size: 0.85rem;
  }
  .hint {
    color: #888;
    font-size: 0.8rem;
    flex: 0 1 40%;
    text-align: right;
    padding-right: 0.8rem;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    min-width: 0;
  }
  .melding {
    display: flex;
    flex: 1 1 60%;
    min-width: 0;
    height: 100%;
    gap: 0.8rem;
    align-items: center;
    padding: 0 1rem;
    background: #eef3f6;
    white-space: nowrap;
  }
  .melding.leeg {
    background: transparent;
  }
  .melding .tekst {
    overflow: hidden;
    text-overflow: ellipsis;
    min-width: 0;
  }
  .melding button {
    flex: none;
  }
  .melding.waarschuwing {
    background: #fbf3dc;
  }
  .melding.fout {
    background: #fdf0ee;
    color: #7a2218;
  }
  .melding .sluit {
    margin-left: auto;
    border: none;
    background: none;
  }
  .werk {
    flex: 1;
    min-height: 0;
    display: grid;
    grid-template-columns: 1fr minmax(18rem, 22rem);
  }
  .simzin {
    position: absolute;
    top: calc(0.5rem + 18px); /* onder de liniaal (deel I) */
    left: 50%;
    transform: translateX(-50%);
    background: #3a3328;
    color: white;
    padding: 0.2rem 0.8rem;
    border-radius: 4px;
    z-index: 4;
    font-size: 0.95rem;
  }
  .simbalk {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    display: flex;
    align-items: center;
    gap: 0.4rem;
    padding: 0.35rem 0.8rem;
    background: rgba(250, 248, 244, 0.95);
    border-top: 1px solid #e2ddd3;
    z-index: 4;
  }
  .simbalk input[type="range"] {
    flex: 1;
  }
  .vlak {
    position: relative;
    min-height: 0;
    min-width: 0;
  }
  aside {
    border-left: 1px solid #e2ddd3;
    min-height: 0;
    overflow-y: auto;
    background: #faf8f4;
  }
  .leeg {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;
    color: #777;
  }
  .logboek {
    max-height: 10rem;
    overflow: auto;
    font-size: 0.7rem;
    margin: 0;
    background: #222;
    color: #ddd;
  }
  .dialoog {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.25);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 20;
  }
  .dialoog > * {
    background: white;
    padding: 1rem 1.3rem;
    border-radius: 4px;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    min-width: 24rem;
  }
  .dialoog label {
    display: flex;
    gap: 0.4rem;
    align-items: center;
  }
  .knoppen {
    display: flex;
    justify-content: flex-end;
    gap: 0.5rem;
  }
  .meetlat {
    height: 14px;
    background: repeating-linear-gradient(90deg, #3a3328 0 2px, transparent 2px 10%);
    border: 1px solid #3a3328;
  }
</style>
