<script lang="ts">
  // Bouwplan 0.8.7, MU36–MU38: de uitsnede-editor. Het plateau van boven op ware verhouding, met een liniaal in mm en de
  // rillijnen als rand. Links de vormen (K6); klik op een vorm: de uitsnede komt in het midden. Slepen verplaatst, een
  // greep op de rand verandert de maat; rechts de getallen, Open · Met lippen, Vingeruitsparing en het voorwerp (IZ5).
  // Een controle van IZ8 die faalt, kleurt de uitsnede en toont de melding met de remedie. Ctrl + Z, Ctrl + Y. Sluiten
  // bewaart (één stap, door `pasToe`, MK4). Alle rekenwerk in kern/modulair/uitsnede-bewerking.ts; hier alleen de muis.
  // Hotfix 0.9.1, SV1–SV7: "SVG inlezen" opent een venster: een bestand kiezen of tekst plakken, de vorm met haar maat
  // (vaste verhouding) en naam, en "Plaatsen" (midden van het plateau, één stap). Het XML leest ui/svg-lezen.ts, de vorm
  // rekent kern/svgpad.ts. Een deel smaller dan 3 krijgt een rode stip op zijn plaats (SV7, inzetSmal).
  import Dialoog from "../../../gedeeld/ui/raam/Dialoog.svelte";
  import Knop from "../../../gedeeld/ui/raam/Knop.svelte";
  import Keuzelijst from "../../../gedeeld/ui/raam/Keuzelijst.svelte";
  import { t } from "../../../i18n/taal.svelte";
  import { getal, vul, type Sleutel } from "../../../i18n";
  import { taal } from "../../../i18n/taal.svelte";
  import { smallePlaatsen, straalVan, uitsnedeGeometrie, INZET as INZET_MATEN, type Punt, type Uitsnede, type UitsnedeVorm } from "../../kern/bouwstenen/inzet";
  import { beginMaat, leesSvgPad, svgVeelhoek, type SvgVorm, type SvgWeigering } from "../../kern/svgpad";
  import { leesSvgTekst, naamVanBestand } from "../svg-lezen";
  // RP1 (0.9.7, stap D; V833): de maat van de inzet ook in een andere romp (een zwenkbak, een torenbak, de rechter ladetoren)
  import { celMaat } from "../../kern/modulair/romp-bediening";
  import {
    begin,
    doe as doeBewerking,
    foutenPerUitsnede,
    metVoorwerp,
    nieuweUitsnede,
    ongedaan,
    opnieuw,
    puntenInPlateau,
    sleepGreep,
    svgUitsnede,
    veelhoekUit,
    verplaats,
    verplaatsPunt,
    verwijderPunt,
    voegPuntIn,
    zetMaat,
    type Bewerking,
    type Greep,
    type Veld,
  } from "../../kern/modulair/uitsnede-bewerking";
  import { vouwkartonVan } from "../../kern/vouwkarton";
  import { staat } from "../staat.svelte";
  import { weigerTekst } from "../namen";
  import { haalVoorwerpWeg, nieuwVoorwerp, pasVoorwerpAan, voorwerpen } from "../voorwerpen.svelte";

  let { pad, vak, niveau, bewaar, sluit }: { pad: string; vak: number; niveau: number; bewaar: (u: Uitsnede[]) => string | null; sluit: () => void } = $props();

  const inzet = $derived(celMaat(staat.ontwerp, pad)?.inzet);
  const L = $derived(inzet?.maten.tussenRil.lengte ?? 100);
  const B = $derived(inzet?.maten.tussenRil.breedte ?? 100);
  const H = $derived(inzet?.maten.hoogte ?? 20);
  const opties = $derived(inzet ? { ...(inzet.bron.speling ? { speling: inzet.bron.speling.waarde } : {}), ...(inzet.bron.hoogte?.status === "vastgezet" ? { hoogte: inzet.bron.hoogte.waarde } : {}) } : {});
  const vel = $derived(vouwkartonVan(staat.ontwerp, inzet?.bron.materiaal).vellen[0]);

  // ---- de bewerking (MU36: Ctrl + Z, Ctrl + Y) ----
  // De editor opent per pad (de {#if} in de Studio maakt hem opnieuw): de beginwaarde is bedoeld.
  // svelte-ignore state_referenced_locally
  let b = $state<Bewerking>(begin(structuredClone($state.snapshot(celMaat(staat.ontwerp, pad)?.inzet?.bron.uitsnedes ?? []) as Uitsnede[])));
  /** Tijdens slepen: de lijst zonder geschiedenis (pas bij loslaten één stap). */
  let voorlopig = $state<Uitsnede[] | null>(null);
  const lijst = $derived(voorlopig ?? b.nu);
  // svelte-ignore state_referenced_locally
  let gekozen = $state<number | null>(b.nu.length ? 0 : null);
  let gekozenPunt = $state<number | null>(null);
  const u = $derived(gekozen !== null ? lijst[gekozen] : undefined);
  /** MU37: de punten van een nieuwe veelhoek (null = niet aan het tekenen). */
  let teken = $state<Punt[] | null>(null);
  let melding = $state<string | null>(null);

  function zet(nieuw: Uitsnede[], kies?: number | null) {
    b = doeBewerking(b, nieuw);
    if (kies !== undefined) gekozen = kies;
    melding = null;
  }
  const vervang = (i: number, n: Uitsnede) => lijst.map((x, j) => (j === i ? n : x));

  // ---- IZ8: de controles per uitsnede ----
  const fouten = $derived(inzet ? foutenPerUitsnede(inzet.cel, opties, lijst, vel) : { alle: [], per: [] });
  const g = (n: number) => getal(taal.huidig, Math.round(n * 10) / 10);
  function foutTekst(f: { code: string; waarden: Record<string, number> }): string {
    return weigerTekst({ reden: `melding.kader-${f.code}`, remedie: `melding.kader-${f.code}.remedie`, waarden: { vak, niveau, ...f.waarden } });
  }

  // ---- het doek: mm van het plateau ↔ scherm ----
  const MARGE = 14;
  let svg = $state<SVGSVGElement | null>(null);
  /** Het plateau in het svg: x naar rechts, y naar achter = omhoog op het scherm. */
  const sy = (y: number) => B - y;
  function mm(e: PointerEvent | MouseEvent): Punt {
    const m = svg!.getScreenCTM()!.inverse();
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m);
    return [Math.round(p.x * 2) / 2, Math.round((B - p.y) * 2) / 2];
  }
  const pad2 = (p: Punt[], dicht = true) => p.map((q, i) => `${i ? "L" : "M"}${q[0].toFixed(2)} ${sy(q[1]).toFixed(2)}`).join(" ") + (dicht ? "Z" : "");
  const geo = (x: Uitsnede) => uitsnedeGeometrie(x, H);

  // ---- slepen: de uitsnede, een greep of een punt ----
  type Sleep = { soort: "lijf"; i: number; van: Punt; basis: Uitsnede } | { soort: "greep"; i: number; greep: Greep; van: Punt; basis: Uitsnede } | { soort: "punt"; i: number; k: number; basis: Uitsnede };
  let sleep: Sleep | null = null;
  function grijp(e: PointerEvent, s: Sleep) {
    e.stopPropagation();
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    sleep = s;
    gekozen = s.i;
    gekozenPunt = s.soort === "punt" ? s.k : null;
  }
  function beweeg(e: PointerEvent) {
    if (!sleep) return;
    const p = mm(e);
    let n: Uitsnede;
    if (sleep.soort === "lijf") n = verplaats(sleep.basis, p[0] - sleep.van[0], p[1] - sleep.van[1]);
    else if (sleep.soort === "punt") n = verplaatsPunt(sleep.basis, sleep.k, p);
    else {
      const a = ((sleep.basis.draai ?? 0) * Math.PI) / 180;
      const langs = sleep.greep === "links" || sleep.greep === "rechts";
      const as: Punt = langs ? [Math.cos(a), Math.sin(a)] : [-Math.sin(a), Math.cos(a)];
      const teken = sleep.greep === "rechts" || sleep.greep === "achter" ? 1 : -1;
      const d = ((p[0] - sleep.van[0]) * as[0] + (p[1] - sleep.van[1]) * as[1]) * teken;
      n = sleepGreep(sleep.basis, sleep.greep, d);
    }
    voorlopig = b.nu.map((x, j) => (j === sleep!.i ? n : x));
  }
  function los() {
    if (!sleep) return;
    sleep = null;
    if (voorlopig) {
      const n = voorlopig;
      voorlopig = null;
      if (JSON.stringify(n) !== JSON.stringify(b.nu)) zet(n);
    }
  }

  /** De grepen op de rand (in de assen van de uitsnede); een veelhoek heeft punten in plaats van grepen. */
  function grepen(x: Uitsnede): { greep: Greep; p: Punt }[] {
    const a = ((x.draai ?? 0) * Math.PI) / 180;
    const e: Punt = [Math.cos(a), Math.sin(a)];
    const n: Punt = [-Math.sin(a), Math.cos(a)];
    const at = (s: number, t2: number): Punt => [x.x + e[0] * s + n[0] * t2, x.y + e[1] * s + n[1] * t2];
    return [
      { greep: "links", p: at(-x.l / 2, 0) },
      { greep: "rechts", p: at(x.l / 2, 0) },
      { greep: "voor", p: at(0, -x.b / 2) },
      { greep: "achter", p: at(0, x.b / 2) },
    ];
  }

  // ---- MU37: de veelhoek tekenen ----
  function klikDoek(e: MouseEvent) {
    if (!teken) {
      gekozen = null;
      gekozenPunt = null;
      return;
    }
    const p = mm(e);
    const eerste = teken[0];
    if (eerste && teken.length >= 3 && Math.hypot(p[0] - eerste[0], p[1] - eerste[1]) <= 3) {
      const n = veelhoekUit(teken);
      teken = null;
      zet([...lijst, n], lijst.length);
      return;
    }
    teken = [...teken, p];
  }
  function dubbelLijn(e: MouseEvent, i: number, k: number) {
    e.stopPropagation();
    zet(vervang(i, voegPuntIn(lijst[i]!, k, mm(e))));
    gekozenPunt = k + 1;
  }

  // ---- de vormen (K6) ----
  const VORMEN: UitsnedeVorm[] = ["rechthoek", "afgerond", "cirkel", "ovaal", "veelhoek"];
  function kiesVorm(v: UitsnedeVorm) {
    if (v === "veelhoek") {
      teken = [];
      gekozen = null;
      return;
    }
    teken = null;
    zet([...lijst, nieuweUitsnede(v, { lengte: L, breedte: B })], lijst.length);
  }

  // ---- rechts: de getallen en de schakelaars ----
  function getalVeld(v: Veld, w: number) {
    if (gekozen === null || !u || !Number.isFinite(w)) return;
    zet(vervang(gekozen, zetMaat(u, v, w)));
  }
  function soort(s: Uitsnede["soort"]) {
    if (gekozen === null || !u) return;
    zet(vervang(gekozen, { ...u, soort: s }));
  }
  function vinger(aan: boolean) {
    if (gekozen === null || !u) return;
    const { vinger: _v, ...rest } = u;
    zet(vervang(gekozen, aan ? { ...rest, vinger: true } : rest));
  }
  function kiesVoorwerp(id: string) {
    if (gekozen === null || !u) return;
    const v = voorwerpen.lijst.find((x) => x.id === id);
    if (v) zet(vervang(gekozen, metVoorwerp(u, v)));
    else {
      const { voorwerp: _v, speling: _s, ...rest } = u;
      zet(vervang(gekozen, rest));
    }
  }
  function verwijder() {
    if (gekozen === null) return;
    if (u?.vorm === "veelhoek" && gekozenPunt !== null) {
      zet(vervang(gekozen, verwijderPunt(u, gekozenPunt)));
      gekozenPunt = null;
      return;
    }
    const i = gekozen;
    zet(
      lijst.filter((_, j) => j !== i),
      lijst.length > 1 ? Math.max(0, i - 1) : null,
    );
  }

  // ---- toetsen (MU36, MU37): niet naar de Studio eronder ----
  function toets(e: KeyboardEvent) {
    const typen = e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || (e.target instanceof HTMLElement && e.target.getAttribute("role") === "combobox");
    // SV1: in het tekstvak van "SVG inlezen" horen Ctrl + Z en Delete bij de tekst
    const ctrl = (e.ctrlKey || e.metaKey) && !(e.target instanceof HTMLTextAreaElement);
    if (ctrl && (e.key === "z" || e.key === "Z")) {
      e.preventDefault();
      b = e.shiftKey ? opnieuw(b) : ongedaan(b);
    } else if (ctrl && (e.key === "y" || e.key === "Y")) {
      e.preventDefault();
      b = opnieuw(b);
    } else if (e.key === "Delete" && !typen) verwijder();
    else if (e.key === "Escape" || e.key === "Enter") return;
    e.stopPropagation();
  }
  /** Esc tijdens het tekenen stopt het tekenen; anders sluit hij zonder te bewaren. */
  function annuleer() {
    if (svgOpen) {
      svgOpen = null;
      return;
    }
    if (teken) {
      teken = null;
      return;
    }
    sluit();
  }
  function opslaan() {
    if (teken) return;
    if (svgOpen) return plaatsSvg();
    const f = bewaar($state.snapshot(b.nu) as Uitsnede[]);
    if (f) melding = f;
    else sluit();
  }

  // ---- SV1–SV6: een SVG-pad inlezen ----
  type SvgStaat = { tekst: string; bestand: string; vorm: SvgVorm | null; fout: SvgWeigering | null; genegeerd: number; l: number; b: number; naam: string; punten: Punt[] | null };
  let svgOpen = $state<SvgStaat | null>(null);
  function openSvg() {
    teken = null;
    svgOpen = { tekst: "", bestand: "", vorm: null, fout: null, genegeerd: 0, l: 0, b: 0, naam: "", punten: null };
  }
  /** SV1–SV4: lees de tekst (een bestand of geplakt); bij succes de beginmaat (SV3) en het voorbeeld (SV5). */
  function leesSvg(tekst: string, bestand = "") {
    if (!svgOpen) return;
    const x = leesSvgTekst(tekst);
    const r = x.ok ? leesSvgPad(x.invoer) : x;
    if (!r.ok) {
      svgOpen = { ...svgOpen, tekst, bestand, vorm: null, fout: r.weigering, genegeerd: 0, punten: null };
      return;
    }
    const m = beginMaat(r.waarde, { lengte: L, breedte: B });
    const naam = naamVanBestand(bestand) || svgOpen.naam || t("box.uitsnede.svgStandaardNaam");
    svgOpen = { ...svgOpen, tekst, bestand, vorm: r.waarde, fout: null, genegeerd: x.ok ? x.genegeerd : 0, l: r2(m.l), b: r2(m.b), naam };
    svgVoorbeeld();
  }
  const r2 = (n: number) => Math.round(n * 10) / 10;
  /** SV5: de veelhoek op de maat van nu (het voorbeeld en wat "Plaatsen" neemt). */
  function svgVoorbeeld() {
    if (!svgOpen?.vorm) return;
    const v = svgVeelhoek(svgOpen.vorm, svgOpen.l);
    svgOpen = v.ok ? { ...svgOpen, fout: null, punten: v.waarde.punten } : { ...svgOpen, fout: v.weigering, punten: null };
  }
  /** SV6: de maat met vaste verhouding. */
  function svgMaat(veld: "l" | "b", w: number) {
    if (!svgOpen?.vorm || !Number.isFinite(w) || w <= 0) return;
    const f = svgOpen.vorm.hoogte / svgOpen.vorm.breedte;
    const l = veld === "l" ? w : w / f;
    svgOpen = { ...svgOpen, l: r2(l), b: r2(l * f) };
    svgVoorbeeld();
  }
  async function svgBestand(e: Event) {
    const f = (e.currentTarget as HTMLInputElement).files?.[0];
    if (f) leesSvg(await f.text(), f.name);
  }
  /** SV6: "Plaatsen": de vorm in het midden van het plateau, één stap in Ctrl + Z. */
  function plaatsSvg() {
    if (!svgOpen?.vorm || !svgOpen.punten) return;
    const u = svgUitsnede({ punten: svgOpen.punten }, { lengte: L, breedte: B }, svgOpen.naam || t("box.uitsnede.svgStandaardNaam"));
    svgOpen = null;
    zet([...lijst, u], lijst.length);
  }
  function svgFoutTekst(f: SvgWeigering): string {
    const g1 = (n: number) => getal(taal.huidig, Math.round(n * 100) / 100);
    const sg = f.segmenten ?? [];
    const reden =
      f.reden === "kruist"
        ? sg.length === 0
          ? t("box.svg.reden.kruistNa")
          : sg.length === 1
            ? vul(t("box.svg.reden.kruistEen"), { a: String(sg[0]) })
            : vul(t("box.svg.reden.kruist"), { a: String(sg[0]), b: String(sg[1]) })
        : f.reden === "open"
          ? vul(t("box.svg.reden.open"), { segment: String(sg[0] ?? ""), x: g1(f.punt?.[0] ?? 0), y: g1(f.punt?.[1] ?? 0) })
          : t(`box.svg.reden.${f.reden}`);
    return `${reden} ${t(`box.svg.remedie.${f.reden}`)}`;
  }
  /** Het voorbeeld in het venster: de punten (mm, y naar boven) in een vak van 200 × 120. */
  const voorbeeldPad = (p: Punt[]) => {
    const xs = p.map((q) => q[0]);
    const ys = p.map((q) => q[1]);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const f = Math.min(190 / Math.max(x1 - x0, 1e-9), 110 / Math.max(y1 - y0, 1e-9));
    return p.map((q, i) => `${i ? "L" : "M"}${(100 + (q[0] - (x0 + x1) / 2) * f).toFixed(2)} ${(60 - (q[1] - (y0 + y1) / 2) * f).toFixed(2)}`).join(" ") + "Z";
  };

  // ---- de liniaal (mm) ----
  const streepjes = (n: number) => Array.from({ length: Math.floor(n / 10) + 1 }, (_, i) => i * 10);
  const VELDEN: [Veld, Sleutel][] = [
    ["x", "box.uitsnede.x"],
    ["y", "box.uitsnede.y"],
    ["l", "box.uitsnede.l"],
    ["b", "box.uitsnede.b"],
  ];
</script>

<Dialoog titel={vul(t("box.uitsnede.titel"), { vak: String(vak), niveau: String(niveau) })} sluit={annuleer} primair={t("box.uitsnede.sluiten")} doe={opslaan} breedte={1080}>
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div class="editor" data-uitsnede-editor onkeydown={toets}>
    <!-- links: de vormen (K6) -->
    <div class="vormen" role="toolbar" aria-label={t("box.uitsnede.vormen")}>
      {#each VORMEN as v (v)}
        <button type="button" class="vorm" data-uitsnede-vorm={v} aria-pressed={v === "veelhoek" && !!teken} onclick={() => kiesVorm(v)}>{t(`box.inzet.vorm.${v}`)}</button>
      {/each}
      <!-- SV1: een SVG-pad inlezen -->
      <button type="button" class="vorm" data-uitsnede-svg aria-pressed={!!svgOpen} onclick={openSvg}>{t("box.uitsnede.svg")}</button>
      <span class="ruimte"></span>
      <Knop icoon="undo" tip={t("box.uitsnede.ongedaan")} grijs={b.terug.length ? null : t("box.uitsnede.ongedaan")} onclick={() => (b = ongedaan(b))} data-uitsnede-ongedaan />
      <Knop icoon="redo" tip={t("box.uitsnede.opnieuw")} grijs={b.vooruit.length ? null : t("box.uitsnede.opnieuw")} onclick={() => (b = opnieuw(b))} data-uitsnede-opnieuw />
    </div>

    <!-- midden: het plateau van boven, op ware verhouding (MU36) -->
    <div class="doek">
      <!-- Het toetsenbord werkt via de velden rechts en de toetsen van de editor (Delete, Ctrl + Z/Y). -->
      <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
      <svg bind:this={svg} viewBox={`${-MARGE} ${-MARGE} ${L + 2 * MARGE} ${B + 2 * MARGE}`} data-uitsnede-doek role="application" aria-label={t("box.uitsnede.doek")}
        onpointermove={beweeg} onpointerup={los} onpointercancel={los} onclick={klikDoek}>
        <!-- het plateau; de rillijnen als rand (gestreept) -->
        <rect x="0" y="0" width={L} height={B} class="plateau" />
        <!-- de liniaal in mm, onder en links -->
        <g class="liniaal">
          {#each streepjes(L) as s (s)}<line x1={s} y1={B} x2={s} y2={B + (s % 50 === 0 ? 4 : 2)} />{#if s % 50 === 0}<text x={s} y={B + 9}>{s}</text>{/if}{/each}
          {#each streepjes(B) as s (s)}<line x1={0} y1={sy(s)} x2={s % 50 === 0 ? -4 : -2} y2={sy(s)} />{#if s % 50 === 0}<text x={-5} y={sy(s) + 1.2} class="rechts">{s}</text>{/if}{/each}
        </g>
        {#each lijst as x, i (i)}
          {@const gx = geo(x)}
          {@const fout = (fouten.per[i] ?? []).length > 0}
          <g class="uitsnede" class:gekozen={gekozen === i} class:fout data-uitsnede={i} data-fout={fout ? (fouten.per[i] ?? []).join(" ") : undefined}>
            <!-- svelte-ignore a11y_click_events_have_key_events -->
            <path d={pad2(gx.omtrek)} class="lijf" onpointerdown={(e) => grijp(e, { soort: "lijf", i, van: mm(e), basis: x })} onclick={(e) => e.stopPropagation()} />
            {#each gx.snij as s, k (k)}<path d={pad2(s, false)} class="snede" />{/each}
            {#each gx.ril as r, k (k)}<path d={pad2(r, false)} class="ril" />{/each}
            <!-- SV7: te smal om te snijden: een stip op elke plaats -->
            {#if x.vorm === "veelhoek"}
              {#each smallePlaatsen(gx.omtrek, INZET_MATEN.minSmal) as sm, k (k)}<circle cx={sm.plaats[0]} cy={sy(sm.plaats[1])} r="1.8" class="smal" data-uitsnede-smal={k}><title>{t("box.uitsnede.smal")}</title></circle>{/each}
            {/if}
            {#if gekozen === i}
              {#if x.vorm === "veelhoek"}
                {@const pp = puntenInPlateau(x)}
                {#each pp as p, k (k)}
                  {@const q = pp[(k + 1) % pp.length]!}
                  <line x1={p[0]} y1={sy(p[1])} x2={q[0]} y2={sy(q[1])} class="lijn" ondblclick={(e) => dubbelLijn(e, i, k)} />
                {/each}
                {#each pp as p, k (k)}
                  <!-- svelte-ignore a11y_click_events_have_key_events -->
                  <circle cx={p[0]} cy={sy(p[1])} r="1.6" class="greep" class:gekozen={gekozenPunt === k} data-uitsnede-punt={k} onpointerdown={(e) => grijp(e, { soort: "punt", i, k, basis: x })} onclick={(e) => e.stopPropagation()} />
                {/each}
              {:else}
                {#each grepen(x) as gr (gr.greep)}
                  <!-- svelte-ignore a11y_click_events_have_key_events -->
                  <rect x={gr.p[0] - 1.5} y={sy(gr.p[1]) - 1.5} width="3" height="3" class="greep" data-uitsnede-greep={gr.greep}
                    onpointerdown={(e) => grijp(e, { soort: "greep", i, greep: gr.greep, van: mm(e), basis: x })} onclick={(e) => e.stopPropagation()} />
                {/each}
              {/if}
            {/if}
          </g>
        {/each}
        {#if teken}
          <path d={pad2(teken, false)} class="teken" />
          {#each teken as p, k (k)}<circle cx={p[0]} cy={sy(p[1])} r={k === 0 ? 2 : 1.2} class="tekenpunt" />{/each}
        {/if}
      </svg>
      <p class="uitleg">{teken ? t("box.uitsnede.veelhoekUitleg") : t("box.uitsnede.uitleg")}</p>
    </div>

    <!-- SV1–SV6: het venster "SVG inlezen" -->
    {#if svgOpen}
      <div class="svgvenster" role="group" aria-label={t("box.uitsnede.svgTitel")} data-svg-venster>
        <h3>{t("box.uitsnede.svgTitel")}</h3>
        <label class="kies">{t("box.uitsnede.svgBestand")} <input type="file" accept=".svg,image/svg+xml" data-svg-bestand onchange={svgBestand} /></label>
        <label for="svg-tekst">{t("box.uitsnede.svgPlak")}</label>
        <textarea id="svg-tekst" rows="4" data-svg-tekst value={svgOpen.tekst} oninput={(e) => svgOpen && (svgOpen = { ...svgOpen, tekst: e.currentTarget.value })}></textarea>
        <div class="rij"><button type="button" class="chip" data-svg-lees onclick={() => svgOpen && leesSvg(svgOpen.tekst, svgOpen.bestand)}>{t("box.uitsnede.svgLees")}</button></div>
        {#if svgOpen.fout}<p class="fout" role="alert" data-svg-fout={svgOpen.fout.reden}>{svgFoutTekst(svgOpen.fout)}</p>{/if}
        {#if svgOpen.vorm}
          {#if svgOpen.genegeerd}<p class="uitleg" data-svg-genegeerd>{svgOpen.genegeerd === 1 ? t("box.uitsnede.svgGenegeerdEen") : vul(t("box.uitsnede.svgGenegeerd"), { n: String(svgOpen.genegeerd) })}</p>{/if}
          {#if svgOpen.vorm.mmPerEenheid === null}<p class="uitleg">{t("box.uitsnede.svgZonderEenheid")}</p>{/if}
          {#if svgOpen.punten}
            <svg viewBox="0 0 200 120" class="voorbeeld" data-svg-voorbeeld><path d={voorbeeldPad(svgOpen.punten)} /></svg>
            <p class="uitleg" data-svg-punten={svgOpen.punten.length}>{vul(t("box.uitsnede.svgPunten"), { n: String(svgOpen.punten.length) })}</p>
          {/if}
          <div class="velden">
            <label for="svg-l">{t("box.uitsnede.svgBreedte")}</label>
            <input id="svg-l" type="number" step="0.5" min="1" data-svg-l value={svgOpen.l} onchange={(e) => svgMaat("l", e.currentTarget.valueAsNumber)} />
            <label for="svg-b">{t("box.uitsnede.svgHoogte")}</label>
            <input id="svg-b" type="number" step="0.5" min="1" data-svg-b value={svgOpen.b} onchange={(e) => svgMaat("b", e.currentTarget.valueAsNumber)} />
            <label for="svg-naam">{t("box.uitsnede.svgNaam")}</label>
            <input id="svg-naam" type="text" maxlength="80" data-svg-naam value={svgOpen.naam} oninput={(e) => svgOpen && (svgOpen = { ...svgOpen, naam: e.currentTarget.value })} />
          </div>
        {/if}
        <div class="rij">
          <button type="button" class="chip" data-svg-plaats disabled={!svgOpen.punten} onclick={plaatsSvg}>{t("box.uitsnede.svgPlaats")}</button>
          <button type="button" class="chip" data-svg-annuleer onclick={() => (svgOpen = null)}>{t("box.uitsnede.svgAnnuleer")}</button>
        </div>
      </div>
    {/if}

    <!-- rechts: de getallen, de schakelaars en het voorwerp -->
    <div class="paneel">
      {#if u && gekozen !== null}
        <div class="velden">
          {#each VELDEN as [v, s] (v)}
            <label for={`uits-${v}`}>{t(s)}</label>
            <input id={`uits-${v}`} type="number" step="0.5" data-uitsnede-veld={v} value={u[v]} onchange={(e) => getalVeld(v, e.currentTarget.valueAsNumber)} />
          {/each}
          {#if u.vorm === "afgerond" || u.vorm === "veelhoek"}
            <label for="uits-straal">{t("box.uitsnede.straal")}</label>
            <input id="uits-straal" type="number" step="0.5" min="0" data-uitsnede-veld="straal" value={straalVan(u)} onchange={(e) => getalVeld("straal", e.currentTarget.valueAsNumber)} />
          {/if}
          <label for="uits-draai">{t("box.uitsnede.draai")}</label>
          <input id="uits-draai" type="number" step="1" data-uitsnede-veld="draai" value={u.draai ?? 0} onchange={(e) => getalVeld("draai", e.currentTarget.valueAsNumber)} />
          {#if u.voorwerp && u.speling !== undefined}
            <label for="uits-speling">{t("box.uitsnede.speling")}</label>
            <input id="uits-speling" type="number" step="0.5" min="0" data-uitsnede-veld="speling" value={u.speling} onchange={(e) => getalVeld("speling", e.currentTarget.valueAsNumber)} />
          {/if}
        </div>
        <!-- K10: Open · Met lippen (een veelhoek is alleen open); IZ8: de vingeruitsparing -->
        <div class="rij" role="radiogroup" aria-label={t("box.uitsnede.soort")}>
          {#each ["open", "lippen"] as const as s (s)}
            <button type="button" class="chip" role="radio" aria-checked={u.soort === s} data-uitsnede-soort={s} disabled={s === "lippen" && u.vorm === "veelhoek"} onclick={() => soort(s)}>{t(`box.uitsnede.${s}`)}</button>
          {/each}
        </div>
        {#if u.vorm !== "veelhoek"}
          <label class="vink"><input type="checkbox" data-uitsnede-vinger checked={!!u.vinger} onchange={(e) => vinger(e.currentTarget.checked)} />{t("box.uitsnede.vinger")}</label>
        {/if}
        <!-- MU38, IZ5: het voorwerp -->
        <div class="kies"><span>{t("box.uitsnede.voorwerp")}</span>
          <Keuzelijst label={t("box.uitsnede.voorwerp")} testid="uitsnede-voorwerp" waarde={u.voorwerp?.id ?? ""} kies={kiesVoorwerp}
            opties={[{ waarde: "", tekst: t("box.uitsnede.geenVoorwerp") }, ...voorwerpen.lijst.map((v) => ({ waarde: v.id, tekst: `${v.naam} (${g(v.l)} × ${g(v.b)} × ${g(v.h)})` }))]} />
        </div>
        <button type="button" class="chip" data-uitsnede-verwijder onclick={verwijder}>{gekozenPunt !== null && u.vorm === "veelhoek" ? t("box.uitsnede.puntWeg") : t("box.uitsnede.verwijder")}</button>
      {:else}
        <p class="uitleg">{t("box.uitsnede.kies")}</p>
      {/if}

      <!-- IZ8: de meldingen met de remedie -->
      <div class="meldingen" data-uitsnede-meldingen>
        {#each fouten.alle as f, k (k)}<p class="fout" role="alert">{foutTekst(f)}</p>{:else}<p class="goed">{t("box.uitsnede.goed")}</p>{/each}
        {#if melding}<p class="fout" role="alert">{melding}</p>{/if}
      </div>

      <!-- MU38: de voorwerpenlijst (de bibliotheek): toevoegen, wijzigen, verwijderen -->
      <details class="voorwerpen" data-voorwerpen>
        <summary>{t("box.uitsnede.voorwerpen")}</summary>
        {#each voorwerpen.lijst as v (v.id)}
          <div class="voorwerp" data-voorwerp={v.id}>
            <input type="text" aria-label={t("box.uitsnede.voorwerpNaam")} value={v.naam} onchange={(e) => pasVoorwerpAan(v.id, { naam: e.currentTarget.value })} />
            <Keuzelijst label={t("box.uitsnede.vorm")} waarde={v.vorm} kies={(w) => pasVoorwerpAan(v.id, { vorm: w as UitsnedeVorm })}
              opties={VORMEN.map((f) => ({ waarde: f, tekst: t(`box.inzet.vorm.${f}`) }))} />
            {#each ["l", "b", "h"] as const as m (m)}
              <input type="number" step="0.5" min="1" aria-label={t(`box.uitsnede.${m}`)} value={v[m]} onchange={(e) => e.currentTarget.valueAsNumber > 0 && pasVoorwerpAan(v.id, { [m]: e.currentTarget.valueAsNumber })} />
            {/each}
            <Knop icoon="delete" tip={t("box.uitsnede.voorwerpWeg")} maat={22} icoonMaat={14} onclick={() => haalVoorwerpWeg(v.id)} />
          </div>
        {/each}
        <button type="button" class="chip" data-voorwerp-nieuw onclick={() => nieuwVoorwerp({ naam: t("box.uitsnede.nieuwVoorwerp"), vorm: "rechthoek", l: 50, b: 30, h: 20 })}>{t("box.uitsnede.voorwerpNieuw")}</button>
      </details>
    </div>
  </div>
</Dialoog>

<style>
  .editor {
    position: relative;
    display: grid;
    grid-template-columns: 150px minmax(0, 1fr) 300px;
    gap: 12px;
    min-height: 420px;
  }
  .vormen {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .vormen .ruimte {
    flex: 1;
  }
  .vorm,
  .chip {
    padding: 4px 8px;
    border: 1px solid var(--rand);
    background: var(--papier);
    color: var(--inkt);
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .vorm[aria-pressed="true"],
  .chip[aria-checked="true"] {
    background: var(--inkt);
    color: var(--papier);
  }
  .chip:disabled {
    opacity: 0.45;
    cursor: default;
  }
  .doek svg {
    width: 100%;
    height: auto;
    max-height: 60vh;
    background: var(--hover);
    touch-action: none;
    user-select: none;
  }
  .plateau {
    fill: var(--papier);
    stroke: var(--inkt-55);
    stroke-width: 0.4;
    stroke-dasharray: 2.5 1.2;
  }
  .liniaal line {
    stroke: var(--inkt-55);
    stroke-width: 0.25;
  }
  .liniaal text {
    font-size: 3.2px;
    fill: var(--inkt-55);
    text-anchor: middle;
  }
  .liniaal text.rechts {
    text-anchor: end;
  }
  .uitsnede .lijf {
    fill: color-mix(in oklab, var(--inkt) 10%, transparent);
    stroke: var(--inkt);
    stroke-width: 0.3;
    cursor: move;
  }
  .uitsnede.gekozen .lijf {
    stroke: var(--vermiljoen);
    stroke-width: 0.6;
  }
  .uitsnede.fout .lijf {
    fill: color-mix(in oklab, var(--vermiljoen) 25%, transparent);
    stroke: var(--vermiljoen);
  }
  .snede {
    fill: none;
    stroke: var(--inkt);
    stroke-width: 0.3;
    pointer-events: none;
  }
  .ril {
    fill: none;
    stroke: var(--inkt-55);
    stroke-width: 0.3;
    stroke-dasharray: 1.5 0.8;
    pointer-events: none;
  }
  .lijn {
    stroke: transparent;
    stroke-width: 2.5;
    cursor: copy;
  }
  .greep {
    fill: var(--papier);
    stroke: var(--vermiljoen);
    stroke-width: 0.4;
    cursor: pointer;
  }
  .greep.gekozen {
    fill: var(--vermiljoen);
  }
  .teken {
    fill: none;
    stroke: var(--vermiljoen);
    stroke-width: 0.4;
    stroke-dasharray: 1 0.6;
  }
  .tekenpunt {
    fill: var(--vermiljoen);
  }
  .smal {
    fill: var(--vermiljoen);
    stroke: var(--papier);
    stroke-width: 0.3;
  }
  .svgvenster {
    position: absolute;
    z-index: 2;
    top: 0;
    left: 160px;
    width: 360px;
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 10px 12px;
    background: var(--papier);
    border: 1px solid var(--rand);
    /* TH7: in donker een zwarte schaduw; in licht inkt 20 %, zoals het was (TH9) */
    box-shadow: 0 4px 16px var(--schaduw-20);
  }
  .svgvenster h3 {
    margin: 0 0 2px;
    font-size: 1em;
  }
  .svgvenster textarea {
    font: inherit;
    font-family: monospace;
    font-size: 0.85em;
    resize: vertical;
  }
  .svgvenster .velden {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: 4px 8px;
    align-items: center;
  }
  .voorbeeld {
    width: 100%;
    height: auto;
    background: var(--hover);
  }
  .voorbeeld path {
    fill: color-mix(in oklab, var(--inkt) 12%, transparent);
    stroke: var(--inkt);
    stroke-width: 0.8;
  }
  .paneel {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .rij {
    display: flex;
    gap: 4px;
  }
  .vink,
  .kies {
    display: flex;
    gap: 6px;
    align-items: center;
  }
  .uitleg,
  .goed {
    margin: 2px 0;
    color: var(--inkt-55);
    font-size: 0.9em;
  }
  .fout {
    margin: 2px 0;
    color: var(--vermiljoen);
    font-size: 0.9em;
  }
  .voorwerp {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 72px 44px 44px 44px 22px;
    gap: 3px;
    align-items: center;
    margin: 3px 0;
  }
  .voorwerp input[type="number"] {
    width: 100%;
  }
</style>
