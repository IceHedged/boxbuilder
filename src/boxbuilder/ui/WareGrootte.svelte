<script lang="ts">
  // H26.8 (plan 0.8.3, PW1–PW10): "Ware grootte": het origineel over het hele scherm, 1 scanpixel = 1 schermpixel (B4).
  // Start Passend; 1 = 100 %, 0 = Passend; het wiel zoomt naar de muis (Passend … 400 %); een klik wisselt Passend en
  // 100 %; slepen schuift. Esc sluit (capture, gaat niet verder naar de bibliotheek).
  import { onDestroy } from "svelte";
  import { getal, vul } from "../../i18n";
  import { taal, t } from "../../i18n/taal.svelte";
  import type { PapierRegel } from "../kern/papierbibliotheek";
  import { gedraaideMaat, patroonMaat } from "../kern/papierlade";
  import { bib, origineel } from "./bibliotheekopslag.svelte";

  let { regel, onsluit }: { regel: PapierRegel; onsluit: () => void } = $props();

  const g = (w: number) => getal(taal.huidig, w);
  // PW3: eerst het werkbeeld (vergroot) met "Laden…", dan het origineel
  // svelte-ignore state_referenced_locally
  // PL14: een papier uit de lade heeft geen heel werkbeeld als miniatuur (de tegel is een uitsnede)
  // svelte-ignore state_referenced_locally
  const draai = regel.lade?.draai ?? 0;
  // svelte-ignore state_referenced_locally
  let src = $state<string | null>(regel.lade ? null : (bib.urls[regel.id] ?? null));
  let eigenUrl: string | null = null;
  let laden = $state(true);
  let weg = $state(false);
  /** De pixels van het origineel (of het werkbeeld zolang dat er staat). */
  let px = $state<{ breedte: number; hoogte: number } | null>(null);
  let vak = $state<HTMLElement | null>(null);
  let vakB = $state(0);
  let vakH = $state(0);
  /** CSS-px per beeldpixel; tx, ty = de linkerbovenhoek van het beeld in het vak. */
  let schaal = $state(1);
  let tx = $state(0);
  let ty = $state(0);
  let passendStand = $state(true);

  const dpr = () => window.devicePixelRatio || 1;
  /** PW5: 100 % = 1 scanpixel op 1 schermpixel. */
  const honderd = () => 1 / dpr();
  const passend = () => (px && vakB && vakH ? Math.min(vakB / px.breedte, vakH / px.hoogte) : 1);
  const kleinste = () => Math.min(passend(), honderd());
  const grootste = () => 4 / dpr();

  $effect(() => {
    let weggegaan = false;
    void origineel(regel.id).then((url) => {
      if (weggegaan) {
        if (url) URL.revokeObjectURL(url);
        return;
      }
      laden = false;
      if (url) {
        eigenUrl = url;
        src = url;
      } else weg = true; // PW4: het werkbeeld blijft staan
    });
    return () => (weggegaan = true);
  });

  // PW9: de object-URL vrijgeven
  onDestroy(() => {
    if (eigenUrl) URL.revokeObjectURL(eigenUrl);
  });

  function geladen(e: Event) {
    const img = e.currentTarget as HTMLImageElement;
    // PL14: de maat in de stand van de lade
    px = gedraaideMaat({ breedte: img.naturalWidth, hoogte: img.naturalHeight }, draai);
    zetPassend();
  }

  function zetPassend() {
    if (!px) return;
    passendStand = true;
    schaal = passend();
    tx = (vakB - px.breedte * schaal) / 2;
    ty = (vakH - px.hoogte * schaal) / 2;
  }

  /** Zoom naar `nieuw` met het punt (mx, my) in het vak vast. */
  function zoomOm(nieuw: number, mx: number, my: number) {
    const s = Math.min(grootste(), Math.max(kleinste(), nieuw));
    tx = mx - ((mx - tx) * s) / schaal;
    ty = my - ((my - ty) * s) / schaal;
    schaal = s;
    passendStand = Math.abs(s - passend()) < 1e-9;
  }

  /** PW5: 100 % rond het midden van het vak. */
  function zet100(mx = vakB / 2, my = vakH / 2) {
    zoomOm(honderd(), mx, my);
    passendStand = false;
  }

  // het vak verandert van maat: Passend blijft passend
  $effect(() => {
    void vakB;
    void vakH;
    if (passendStand) zetPassend();
  });

  function punt(e: MouseEvent): [number, number] {
    const r = vak!.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  }

  function wiel(e: WheelEvent) {
    e.preventDefault();
    const [mx, my] = punt(e);
    zoomOm(schaal * Math.exp(-e.deltaY * 0.0015), mx, my);
  }

  // PW6: slepen schuift; een klik zonder slepen wisselt Passend en 100 %
  let sleep: { x: number; y: number; tx: number; ty: number; bewogen: boolean } | null = null;
  function omlaag(e: PointerEvent) {
    if (e.button !== 0) return;
    sleep = { x: e.clientX, y: e.clientY, tx, ty, bewogen: false };
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  }
  function beweeg(e: PointerEvent) {
    if (!sleep) return;
    const dx = e.clientX - sleep.x;
    const dy = e.clientY - sleep.y;
    if (!sleep.bewogen && Math.hypot(dx, dy) < 4) return;
    sleep.bewogen = true;
    tx = sleep.tx + dx;
    ty = sleep.ty + dy;
  }
  function omhoog(e: PointerEvent) {
    if (!sleep) return;
    const bewogen = sleep.bewogen;
    sleep = null;
    if (bewogen) return;
    const [mx, my] = punt(e);
    if (passendStand) zet100(mx, my);
    else zetPassend();
  }

  // PW8: Esc sluit; 1 en 0 zoomen. Capture: de bibliotheek krijgt de toetsen niet.
  function toets(e: KeyboardEvent) {
    if (e.key === "Escape") {
      e.stopImmediatePropagation();
      e.preventDefault();
      onsluit();
    } else if (e.key === "1" || e.key === "0") {
      e.stopImmediatePropagation();
      e.preventDefault();
      if (e.key === "1") zet100();
      else zetPassend();
    }
  }

  const zoomTekst = $derived(`${Math.round(schaal * (typeof window === "undefined" ? 1 : dpr()) * 100)} %`);
  // PL3: de maat van het beeld; bij de oude bibliotheek is dat de maat van het vel
  const maat = $derived(patroonMaat(regel));
  /** PL14: het beeld draait om zijn hoek; daarna schuift het terug in het vak (vóór schaal en plaats). */
  const stand = $derived.by(() => {
    if (!px || !draai) return "";
    const x = draai === 90 || draai === 180 ? px.breedte : 0;
    const y = draai === 180 || draai === 270 ? px.hoogte : 0;
    return ` translate(${x}px, ${y}px) rotate(${draai}deg)`;
  });
  const dpi = $derived(px && !weg && !laden ? Math.round(px.breedte / (maat.breedte / 25.4)) : null);
  const pixelig = $derived(schaal * (typeof window === "undefined" ? 1 : dpr()) > 1.0001);

  function focus(el: HTMLElement) {
    el.focus();
  }
</script>

<svelte:window onkeydowncapture={toets} />

<!-- PW2: over het hele scherm, boven de bibliotheek; een klik buiten het beeld sluit niet -->
<!-- K1: de klasse bound-venster geeft de knop Sluiten de stijl van Bound (thema.css): vlak --papier met tekst --inkt -->
<div class="ware bound-venster" role="dialog" aria-modal="true" aria-label={t("bib.wareGrootte")} tabindex="-1" data-testid="ware-grootte"
  data-schaal={schaal} data-passend={passendStand} use:focus
  onclick={(e) => e.stopPropagation()} onkeydown={(e) => e.stopPropagation()}>
  <div class="vak" bind:this={vak} bind:clientWidth={vakB} bind:clientHeight={vakH} role="presentation"
    onwheel={wiel} onpointerdown={omlaag} onpointermove={beweeg} onpointerup={omhoog}>
    {#if src}
      <img {src} alt={regel.naam} draggable="false" onload={geladen} data-testid="ware-beeld" data-bron={laden || weg ? "werkbeeld" : "origineel"}
        style:transform={`translate(${tx}px, ${ty}px) scale(${schaal})${stand}`}
        style:image-rendering={pixelig ? "pixelated" : "auto"} />
    {/if}
    {#if laden}<p class="laden">{t("bib.laden")}</p>{/if}
    {#if weg}<p class="weg" role="status" data-testid="ware-weg">{t(regel.lade ? "bib.beeldWeg" : "bib.origineelWeg")}</p>{/if}
  </div>
  <!-- PW7: onderbalk -->
  <div class="balk" data-testid="ware-balk">
    <strong>{regel.naam}</strong>
    <span>{g(maat.breedte)} × {g(maat.hoogte)} mm</span>
    {#if px}<span data-testid="ware-px">{vul(t("bib.scanPx"), { b: String(px.breedte), h: String(px.hoogte) })}</span>{/if}
    {#if dpi}<span data-testid="ware-dpi">{vul(t("bib.dpi"), { dpi: String(dpi) })}</span>{/if}
    <span data-testid="ware-zoom">{zoomTekst}</span>
    <span class="ruimte"></span>
    <button type="button" onclick={onsluit}>{t("bib.sluitenEsc")}</button>
  </div>
</div>

<style>
  .ware {
    position: fixed;
    inset: 0;
    z-index: 40;
    /* TH7, IN1: het vlak rond een scan is in beide thema's donker (in licht inkt 90 %, zoals het was; in donker zwart) */
    background: color-mix(in oklab, var(--schaduw-inkt) 90%, transparent);
    display: flex;
    flex-direction: column;
    /* de tekst op dat donkere vlak is in beide thema's licht: vaste tint, in licht gelijk aan --hover (TH9) */
    color: color-mix(in oklab, var(--vel-inkt) 8%, var(--vel));
    outline: none;
  }
  .vak {
    position: relative;
    flex: 1;
    overflow: hidden;
    cursor: grab;
    touch-action: none;
  }
  img {
    position: absolute;
    left: 0;
    top: 0;
    transform-origin: 0 0;
    max-width: none;
    user-select: none;
  }
  .laden,
  .weg {
    position: absolute;
    left: 50%;
    top: 1rem;
    transform: translateX(-50%);
    margin: 0;
    padding: 0.3rem 0.7rem;
    background: color-mix(in oklab, var(--schaduw-inkt) 60%, transparent);
    border-radius: 3px;
    font-size: 0.85rem;
  }
  .balk {
    display: flex;
    gap: 1rem;
    align-items: center;
    padding: 0.5rem 1rem;
    background: color-mix(in oklab, var(--schaduw-inkt) 60%, transparent);
    font-size: 0.85rem;
  }
  .ruimte {
    flex: 1;
  }
</style>
