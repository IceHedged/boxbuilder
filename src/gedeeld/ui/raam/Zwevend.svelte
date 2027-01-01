<script module lang="ts">
  /** ZV2: Venster › Indeling herstellen wist de onthouden plaatsen. */
  export const PLEK = "bound.stab.venster.";
  export function herstelIndeling() {
    try {
      for (const k of Object.keys(globalThis.localStorage ?? {})) if (k.startsWith(PLEK)) globalThis.localStorage.removeItem(k);
    } catch {
      /* geen opslag */
    }
  }
  /** 27.35, BD1 (0.9.12): zoveel hoogte (px) houdt een venster met `passend` altijd vrij: de titelbalk en een stuk om te schuiven. */
  const VRIJ = 240;
</script>

<script lang="ts">
  // Plan UI-vernieuwing, 2.3 en 2.4 (GV1, GV5, ZV1): een zwevend venster boven het canvas. Slepen aan de titelbalk;
  // dicht bij de linker- of rechterrand (< 16 px) klikt het vast. Bound onthoudt de plaats. Het canvas verandert niet (U2).
  import type { Snippet } from "svelte";
  import { t } from "../../../i18n/taal.svelte";
  import Knop from "./Knop.svelte";

  let {
    sleutel,
    titel,
    woord = "",
    x = 8,
    y = 8,
    rechts = false,
    breedte,
    hoogte,
    doorzichtig = false,
    passend = false,
    rol = "dialog",
    sluit,
    children,
  }: {
    sleutel: string;
    titel: string;
    /** titel in één woord in de balk (leeg bij het gereedschapsvenster) */
    woord?: string;
    x?: number;
    y?: number;
    /** standaard vast aan de rechterrand */
    rechts?: boolean;
    breedte?: number;
    hoogte?: number;
    doorzichtig?: boolean;
    /** Het venster eindigt altijd boven de onderrand van het werkvlak: wat er niet in past, schuift (elke knop is te bereiken). */
    passend?: boolean;
    rol?: string;
    sluit: () => void;
    children: Snippet;
  } = $props();

  let el = $state<HTMLDivElement | null>(null);
  // svelte-ignore state_referenced_locally
  let plek = $state<{ x: number; y: number; rechts: boolean }>(lees() ?? { x, y, rechts });
  function lees(): { x: number; y: number; rechts: boolean } | null {
    try {
      return JSON.parse(globalThis.localStorage?.getItem(PLEK + sleutel) ?? "null");
    } catch {
      return null;
    }
  }
  function bewaar() {
    try {
      globalThis.localStorage?.setItem(PLEK + sleutel, JSON.stringify(plek));
    } catch {
      /* geen opslag */
    }
  }
  let start: { px: number; py: number; x: number; y: number } | null = null;
  function omlaag(e: PointerEvent) {
    if ((e.target as HTMLElement).closest("button") || !el) return;
    const ouder = el.offsetParent as HTMLElement | null;
    start = { px: e.clientX, py: e.clientY, x: el.offsetLeft, y: el.offsetTop };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    void ouder;
  }
  function beweeg(e: PointerEvent) {
    if (!start || !el) return;
    const ouder = el.offsetParent as HTMLElement | null;
    const W = ouder?.clientWidth ?? innerWidth;
    const H = ouder?.clientHeight ?? innerHeight;
    let nx = Math.max(0, Math.min(W - el.offsetWidth, start.x + e.clientX - start.px));
    const ny = Math.max(0, Math.min(H - (passend ? VRIJ : el.offsetHeight), start.y + e.clientY - start.py));
    let r = false;
    if (nx < 16) nx = 0;
    if (W - el.offsetWidth - nx < 16) r = true;
    plek = { x: nx, y: ny, rechts: r };
  }
  function los() {
    if (start) bewaar();
    start = null;
  }
  // een passend venster: ten minste VRIJ hoog in beeld, en niet hoger dan de ruimte onder zijn plaats
  const top = $derived(passend ? `min(${plek.y}px, max(0px, 100% - ${VRIJ}px))` : `${plek.y}px`);
  const stijl = $derived(
    `${plek.rechts ? "right:0" : `left:${plek.x}px`};top:${top};${passend ? `max-height:calc(100% - ${top} - 8px);` : ""}${breedte ? `width:${breedte}px;` : ""}${hoogte ? `height:${hoogte}px;` : ""}`,
  );
</script>

<div class="venster" class:doorzichtig role={rol} aria-label={titel} bind:this={el} style={stijl}>
  <div class="greep" role="presentation" data-tip={t("stab.ui.venster.slepen")} onpointerdown={omlaag} onpointermove={beweeg} onpointerup={los}>
    <svg width="10" height="12" viewBox="0 0 10 12" aria-hidden="true"
      >{#each [2, 6, 10] as gy (gy)}{#each [2, 7] as gx (gx)}<circle cx={gx} cy={gy} r="1.1" fill="var(--inkt-55)" />{/each}{/each}</svg
    >
    <span class="naam">{woord}</span>
    <Knop icoon="sluiten" tip={`${titel}: ${t("knop.sluiten")}`} maat={16} icoonMaat={12} onclick={sluit} />
  </div>
  <div class="lijf">{@render children()}</div>
</div>

<style>
  .venster {
    position: absolute;
    z-index: 20;
    background: var(--papier);
    color: var(--inkt);
    border: 1px solid var(--rand);
    box-shadow: 0 4px 14px var(--schaduw);
    display: flex;
    flex-direction: column;
    transition: opacity 0.15s;
    font-size: 13px;
    max-height: calc(100% - 8px);
  }
  /* ZV1: een venster dat de muis niet raakt, wordt iets doorzichtig */
  .venster.doorzichtig:not(:hover) {
    opacity: 0.85;
  }
  .greep {
    height: 18px;
    flex: none;
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 0 2px 0 5px;
    border-bottom: 1px solid var(--rand);
    background: var(--balk);
    cursor: grab;
    font-size: 12px;
    touch-action: none;
  }
  .naam {
    flex: 1;
    font-weight: 700;
  }
  .lijf {
    min-height: 0;
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: auto;
  }
</style>
