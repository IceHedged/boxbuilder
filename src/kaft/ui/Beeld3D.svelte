<script lang="ts">
  // KaftCraft: het 3D-beeld met de maatlijnen, de pijlen (KC:KB11, KC:RL4), het penseel (KC:KB20) en de camera (KC:KB12).
  import { onMount } from "svelte";
  import { bib } from "../../boxbuilder/ui/bibliotheekopslag.svelte";
  import Icoon from "../../gedeeld/ui/raam/Icoon.svelte";
  import Knop from "../../gedeeld/ui/raam/Knop.svelte";
  import LogoSchaduw from "../../gedeeld/ui/raam/LogoSchaduw.svelte";
  import type { Sleutel } from "../../i18n";
  import { taal, t } from "../../i18n/taal.svelte";
  import type { Kaftbeeld } from "./beeld.svelte";
  import { doelVan, sleep as sleepPijl, stapje, type Pijl } from "./pijlen";
  import { kiesErbij, kiesVormen } from "./reliefacties";
  import Speler from "./Speler.svelte";
  import Staal from "./Staal.svelte";
  import type { Kaftstaat } from "./staat.svelte";

  let { k, beeld, gesleept }: { k: Kaftstaat; beeld: Kaftbeeld; /** het papier dat de gebruiker uit de lade sleept */ gesleept: string | null } = $props();
  let doek = $state<HTMLCanvasElement | null>(null);
  let werkt = $state(true);
  let boven = $state(false);

  onMount(() => {
    werkt = beeld.start(doek!);
    // voor de tests: waar is een deel te zien?
    (doek as HTMLCanvasElement & { __kaft?: Kaftbeeld }).__kaft = beeld;
    return () => beeld.stop();
  });
  let bibVersie = -1;
  $effect(() => {
    if (!werkt || !doek) return;
    if (bibVersie !== bib.beeldVersie) {
      bibVersie = bib.beeldVersie;
      beeld.nieuweStoffen();
    }
    void bib.versie;
    beeld.werkBij();
  });
  $effect(() => {
    void [k.sel, k.rs, k.rv, k.penseel, k.boven, k.maten, k.raster, taal.huidig];
    beeld.vraag();
  });
  $effect(() => {
    if (k.flits) beeld.flits();
  });

  // ── de camera en kiezen ──
  const vingers = new Map<number, { x: number; y: number }>();
  let begin = { x: 0, y: 0 };
  let knijp = 0;
  let weg = 0;
  const plek = (e: { clientX: number; clientY: number }): [number, number] => {
    const b = doek!.getBoundingClientRect();
    return [e.clientX - b.left, e.clientY - b.top];
  };
  function neer(e: PointerEvent) {
    doek!.setPointerCapture(e.pointerId);
    vingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (vingers.size === 1) {
      begin = { x: e.clientX, y: e.clientY };
      weg = 0;
    }
  }
  let wacht = 0;
  function beweeg(e: PointerEvent) {
    const was = vingers.get(e.pointerId);
    if (!was) {
      // KC:KP1: het deel onder het penseel licht op, met zijn naam op de kaart
      if (!k.penseel || e.pointerType === "touch" || wacht) return;
      wacht = requestAnimationFrame(() => {
        wacht = 0;
        if (k.penseel) k.boven = beeld.deelOp(...plek(e));
      });
      return;
    }
    vingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (vingers.size > 1) {
      const [a, b] = [...vingers.values()] as [{ x: number; y: number }, { x: number; y: number }];
      const l = Math.hypot(a.x - b.x, a.y - b.y);
      if (knijp) beeld.zoom(l / knijp);
      knijp = l;
      weg = 99;
      return;
    }
    weg = Math.max(weg, Math.hypot(e.clientX - begin.x, e.clientY - begin.y));
    if (weg < 4) return;
    const [dx, dy] = [e.clientX - was.x, e.clientY - was.y];
    if (e.buttons & 6 || e.shiftKey) beeld.schuif(dx, dy);
    else beeld.draai(dx, dy);
  }
  function op(e: PointerEvent) {
    const was = vingers.size;
    vingers.delete(e.pointerId);
    knijp = 0;
    if (e.type !== "pointerup" || was !== 1 || weg >= 4 || e.button !== 0) return;
    const p = plek(e);
    const deel = beeld.deelOp(...p);
    if (!deel) return;
    if (k.penseel) return void k.verf(deel);
    // KC:RL15: een klik op een vorm kiest haar groep; met Shift komt zij erbij
    const h = beeld.reliefOp(...p);
    if (h?.ids.length) {
      if ((e.shiftKey || e.ctrlKey || e.metaKey) && k.sel === "relief" && k.vlak?.id === h.vlak) kiesErbij(k, h.ids);
      else kiesVormen(k, h.ids, h.vlak);
    } else if (h && k.sel === "relief" && (k.rs.length || k.rv !== h.vlak)) kiesVormen(k, [], h.vlak);
    else k.kies(deel);
  }
  function wiel(el: HTMLElement) {
    const draai = (e: WheelEvent) => {
      e.preventDefault();
      const [x, y] = plek(e);
      beeld.zoom(Math.exp(-e.deltaY * 0.0012), x - el.clientWidth / 2, y - el.clientHeight / 2);
    };
    el.addEventListener("wheel", draai, { passive: false });
    return { destroy: () => el.removeEventListener("wheel", draai) };
  }

  // ── slepen aan een pijl: één stap in de geschiedenis (KC:UI3) ──
  let trekt = $state.raw<{ p: Pijl; x: number; y: number; was: Kaftstaat["vormen"]; doel: ReturnType<typeof doelVan> } | null>(null);
  function pak(e: PointerEvent & { currentTarget: HTMLElement }, p: Pijl) {
    if (e.button) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.focus();
    trekt = { p, x: e.clientX, y: e.clientY, was: k.vormen, doel: doelVan(k) };
    k.beginSlepen();
    beeld.zetVast(true);
  }
  function trek(e: PointerEvent) {
    if (trekt) sleepPijl(k, trekt.p, trekt.was, trekt.doel, e.clientX - trekt.x, e.clientY - trekt.y);
  }
  function los() {
    if (!trekt) return;
    trekt = null;
    k.eindeSlepen();
    beeld.zetVast(false);
  }
  function toets(e: KeyboardEvent, p: Pijl) {
    if (!/^Arrow/.test(e.key)) return;
    e.preventDefault();
    stapje(k, p, e.key);
  }
  const NAAM: Record<string, string> = { W: "boek.breedte", T: "boek.dikte", kL: "veld.kL", kD: "veld.kD", hoekm: "veld.hoekm", strookb: "veld.strookBreedte", strip: "omslag.strip", "r.l": "boek.breedte", "r.b": "boek.hoogte", "r.s": "relief.maat", "r.plek": "veld.verplaats" };
  const naamVan = (p: Pijl) => t(`kaft.${NAAM[p.veld] ?? NAAM[p.veld.split(".")[0]!]}` as Sleutel);

  // ── de kaart van het penseel ──
  const penseel = $derived(k.penseel);
  const papier = $derived(penseel?.soort === "stof" ? k.regel(penseel.id) : undefined);
  const garen = $derived(penseel?.soort === "garen" ? k.garens.find((g) => g.id === penseel.id) : undefined);

  function laatVallen(e: DragEvent) {
    boven = false;
    if (!gesleept) return;
    e.preventDefault();
    const deel = beeld.deelOp(...plek(e)) === "garen" ? null : beeld.deelOp(...plek(e));
    if (deel) k.verf(deel, { soort: "stof", id: gesleept });
  }
</script>

<section class="doek" class:sleep={boven} role="presentation" data-penseel={penseel?.soort}
  ondragover={(e) => { if (gesleept) { e.preventDefault(); boven = true; } }} ondragleave={() => (boven = false)} ondrop={laatVallen}>
  <LogoSchaduw />
  <canvas bind:this={doek} aria-label="3D" use:wiel onpointerdown={neer} onpointermove={beweeg} onpointerup={op} onpointercancel={op} onpointerleave={() => (k.boven = null)} oncontextmenu={(e) => e.preventDefault()}></canvas>
  {#if !werkt}<p class="wacht">{t("kaft.geen3d")}</p>{/if}
  <svg class="laag" aria-hidden="true">
    {#each beeld.maatlijnen as l, i (i)}
      <g data-maatlijn><line x1={l.a[0]} y1={l.a[1]} x2={l.b[0]} y2={l.b[1]} /><rect x={l.x - l.w / 2} y={l.y - 10} width={l.w} height="20" rx="2" /><text x={l.x} y={l.y}>{l.tekst}</text></g>
    {/each}
    {#if beeld.omtrek.length}<polygon points={beeld.omtrek.map((q) => q.join(",")).join(" ")} />{/if}
  </svg>
  <div class="pijlen">
    {#each beeld.pijlen as p (p.id)}
      <button type="button" role="slider" class:bezig={trekt?.p.id === p.id} class:stil={p.veld === "r.s"} hidden={!p.zichtbaar && trekt?.p.id !== p.id} style:transform={`translate(${p.x}px, ${p.y}px)`}
        data-pijl={p.id} aria-label={naamVan(p)} aria-valuenow={p.waarde} aria-valuetext={p.tekst || undefined} data-tip={trekt ? undefined : t(p.dwars ? "kaft.veld.verplaats" : "kaft.veld.sleep")}
        onpointerdown={(e) => pak(e, p)} onpointermove={trek} onpointerup={los} onpointercancel={los} onkeydown={(e) => toets(e, p)}>
        {#if p.dwars}<svg viewBox="0 0 34 34"><path d="M17 2l6 7h-4v6h6v-4l7 6-7 6v-4h-6v6h4l-6 7-6-7h4v-6H9v4l-7-6 7-6v4h6V9h-4z" /></svg>
        {:else}<svg viewBox="0 0 34 24" style:transform={`rotate(${p.hoek}rad)`}><path d="M2 8h16V2l14 10-14 10v-6H2z" /></svg>{/if}
        {#if p.tekst}<b>{p.tekst}</b>{/if}
      </button>
    {/each}
  </div>
  {#if penseel}
    <div class="kaart" role="status" data-penseelkaart>
      {#if papier}<span class="staal"><Staal regel={papier} /></span>{:else if garen}<span class="staal" style:background-image={`url("${garen.beeld}")`}></span>{:else}<Icoon naam="eraser" maat={24} />{/if}
      <span class="tekst"><b>{papier?.naam ?? garen?.naam ?? t("kaft.penseel.gum")}</b><small>{k.boven ? k.naamVan(k.boven) : t("kaft.penseel.klik")}</small></span>
      <Knop icoon="sluiten" tip={t("kaft.penseel.weg")} maat={24} icoonMaat={14} onclick={() => k.pak(null)} />
    </div>
  {/if}
  <Speler {k} {beeld} />
</section>

<style>
  .doek {
    position: relative;
    overflow: hidden;
    min-width: 0;
    background: var(--ruimte);
  }
  .doek.sleep {
    outline: 2px solid var(--vermiljoen);
    outline-offset: -2px;
  }
  canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    touch-action: none;
    cursor: grab;
  }
  canvas:active {
    cursor: grabbing;
  }
  .doek[data-penseel] canvas {
    cursor: crosshair;
  }
  .laag,
  .pijlen {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    overflow: hidden;
  }
  line {
    stroke: var(--vermiljoen);
    stroke-width: 1.5;
  }
  rect {
    fill: var(--papier);
    stroke: var(--rand);
  }
  text {
    fill: var(--inkt);
    font-size: 13px;
    font-weight: 700;
    text-anchor: middle;
    dominant-baseline: central;
  }
  polygon {
    fill: none;
    stroke: var(--vermiljoen);
    stroke-width: 1.5;
    stroke-dasharray: 5 4;
  }
  .pijlen button {
    position: absolute;
    left: -22px;
    top: -22px;
    width: 44px;
    height: 44px;
    display: grid;
    place-items: center;
    padding: 0;
    border: 0;
    background: none;
    pointer-events: auto;
    touch-action: none;
    cursor: grab;
  }
  .pijlen button[hidden] {
    display: none;
  }
  .pijlen button.bezig {
    cursor: grabbing;
  }
  .pijlen button:focus-visible {
    outline: 2px solid var(--vermiljoen);
    outline-offset: -6px;
  }
  .pijlen svg {
    width: 32px;
    height: 30px;
    fill: var(--vermiljoen);
    stroke: var(--vel);
    stroke-width: 2;
    stroke-linejoin: round;
    paint-order: stroke;
  }
  .pijlen b {
    position: absolute;
    top: -16px;
    left: 50%;
    transform: translateX(-50%);
    padding: 1px 6px;
    border: 1px solid var(--rand);
    border-radius: 3px;
    background: var(--papier);
    color: var(--inkt);
    font-size: 13px;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }
  /* de hoekpijl toont haar maat alleen tijdens het slepen */
  .stil:not(.bezig) b {
    display: none;
  }
  .kaart {
    position: absolute;
    left: 14px;
    top: 14px;
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    gap: 10px;
    align-items: center;
    max-width: min(300px, 70%);
    padding: 6px 6px 6px 8px;
    border: 1px solid var(--rand);
    border-radius: 3px;
    background: var(--papier);
    box-shadow: 0 4px 14px var(--schaduw);
  }
  .staal {
    width: 36px;
    height: 36px;
    border: 1px solid var(--rand);
    border-radius: 2px;
    background-size: cover;
    overflow: hidden;
  }
  .tekst {
    display: grid;
  }
  .tekst b,
  .tekst small {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  small {
    font-size: 12px;
    color: var(--inkt-70);
  }
  .wacht {
    position: absolute;
    left: 14px;
    top: 12px;
    color: var(--inkt-70);
  }
</style>
