<script lang="ts">
  // Plan 0.2, 2.4; plan 0.6, 8.1 (N19): "Nieuw ontwerp" toont 19 kaarten met vaste namen: tekening, naam en buitenmaat.
  // TK1–TK4: bij hover (muis of focus) speelt de kaart één keer de beweging dicht → open (0,8 s), 0,4 s stil, open →
  // dicht (0,8 s). De frames (24 per beweging, TK3) komen uit de kern (standVan) en worden bij de eerste hover gemaakt
  // en bewaard. Met prefers-reduced-motion toont de kaart bij hover de open stand (TK4).
  import { getal, type Sleutel } from "../../i18n";
  import { taal, t } from "../../i18n/taal.svelte";
  import { berekenTemplate, KAARTEN, nieuwOntwerpVan } from "../kern/templates";
  import type { Ontwerp, TemplateId } from "../kern/ontwerp";
  import { templatekaartFrames } from "../teken/templatekaart";

  let { onkies, onannuleer }: { onkies: (o: Ontwerp) => void; onannuleer: () => void } = $props();

  interface Kaart {
    sleutel: string;
    template: TemplateId;
    preset?: string;
    naam: string;
    svg: string;
    buiten: string;
  }

  const BEWEGING = 800;
  const STIL = 400;
  const N = 24;

  const kaarten = $derived.by(() => {
    const g = (w: number) => getal(taal.huidig, w);
    return KAARTEN.map((k): Kaart => {
      const naam = t(k.naam as Sleutel);
      const r = berekenTemplate(nieuwOntwerpVan(k.template, taal.huidig, k.preset, naam));
      const m = r.buitenmaat;
      return {
        sleutel: `${k.template}-${k.preset ?? ""}`,
        template: k.template,
        ...(k.preset ? { preset: k.preset } : {}),
        naam,
        svg: templatekaartFrames(r, 1)[0]!,
        buiten: t("keuze.buiten").replace("{maat}", `${g(m.lengte)} × ${g(m.breedte)} × ${g(m.hoogte)}`),
      };
    });
  });

  // TK3: frames per kaart, bij de eerste hover gemaakt en bewaard
  const frames = new Map<string, string[]>();
  let huidig = $state<Record<string, number>>({});
  let wissels = $state<Record<string, number>>({});
  const lopend = new Map<string, number>();

  function framesVan(k: Kaart): string[] {
    let f = frames.get(k.sleutel);
    if (!f) {
      f = templatekaartFrames(berekenTemplate(nieuwOntwerpVan(k.template, taal.huidig, k.preset, k.naam)), N);
      frames.set(k.sleutel, f);
    }
    return f;
  }

  function zet(k: Kaart, i: number) {
    if ((huidig[k.sleutel] ?? 0) === i) return;
    huidig = { ...huidig, [k.sleutel]: i };
    wissels = { ...wissels, [k.sleutel]: (wissels[k.sleutel] ?? 0) + 1 };
  }

  function speel(k: Kaart) {
    const f = framesVan(k);
    wissels = { ...wissels, [k.sleutel]: 0 };
    const vorige = lopend.get(k.sleutel);
    if (vorige) cancelAnimationFrame(vorige);
    // TK4: zonder beweging: meteen de open stand
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      zet(k, N);
      return;
    }
    const start = performance.now();
    const stap = (nu: number) => {
      const tijd = nu - start;
      let i: number;
      if (tijd < BEWEGING) i = Math.round((tijd / BEWEGING) * N);
      else if (tijd < BEWEGING + STIL) i = N;
      else if (tijd < 2 * BEWEGING + STIL) i = Math.round((1 - (tijd - BEWEGING - STIL) / BEWEGING) * N);
      else i = 0;
      zet(k, Math.max(0, Math.min(f.length - 1, i)));
      if (tijd < 2 * BEWEGING + STIL) lopend.set(k.sleutel, requestAnimationFrame(stap));
      else lopend.delete(k.sleutel);
    };
    lopend.set(k.sleutel, requestAnimationFrame(stap));
  }

  function stop(k: Kaart) {
    // TK4: zonder beweging terug naar dicht als de muis weggaat; met beweging speelt hij zelf uit (geen lus)
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) zet(k, 0);
  }

  function tekening(k: Kaart): string {
    const i = huidig[k.sleutel] ?? 0;
    return i === 0 ? k.svg : (frames.get(k.sleutel)?.[i] ?? k.svg);
  }

  function kies(k: Kaart) {
    onkies(nieuwOntwerpVan(k.template, taal.huidig, k.preset, k.naam));
  }
</script>

<div class="achtergrond" role="presentation" onclick={onannuleer}>
  <div class="venster" role="dialog" aria-modal="true" aria-labelledby="keuze-titel" tabindex="-1"
    onclick={(e) => e.stopPropagation()} onkeydown={(e) => e.key === "Escape" && onannuleer()}>
    <h2 id="keuze-titel">{t("keuze.titel")}</h2>
    <p class="uitleg">{t("keuze.uitleg")}</p>
    <div class="kaarten">
      {#each kaarten as k (k.sleutel)}
        <button
          class="kaart"
          data-template={k.template}
          data-preset={k.preset ?? ""}
          data-frame={huidig[k.sleutel] ?? 0}
          data-wissels={wissels[k.sleutel] ?? 0}
          onclick={() => kies(k)}
          onmouseenter={() => speel(k)}
          onfocus={() => speel(k)}
          onmouseleave={() => stop(k)}
          onblur={() => stop(k)}
        >
          <!-- eslint-disable-next-line svelte/no-at-html-tags -- eigen SVG uit de kern -->
          <span class="tekening">{@html tekening(k)}</span>
          <strong>{k.naam}</strong>
          <span class="maat">{k.buiten}</span>
        </button>
      {/each}
    </div>
    <div class="onder"><button onclick={onannuleer}>{t("keuze.annuleren")}</button></div>
  </div>
</div>

<style>
  .achtergrond {
    position: fixed;
    inset: 0;
    background: rgba(40, 35, 25, 0.35);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10;
  }
  .venster {
    background: #faf8f4;
    border-radius: 6px;
    padding: 1.2rem 1.4rem;
    width: min(52rem, 92vw);
    max-height: 85vh;
    overflow-y: auto;
    box-shadow: 0 6px 30px rgba(0, 0, 0, 0.2);
  }
  h2 {
    margin: 0;
    font-size: 1.1rem;
  }
  .uitleg {
    margin: 0.3rem 0 1rem;
    color: #777;
    font-size: 0.85rem;
  }
  .kaarten {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(11rem, 1fr));
    gap: 0.75rem;
  }
  .kaart {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.25rem;
    padding: 0.6rem;
    background: white;
  }
  .kaart:hover {
    border-color: #8a7d64;
  }
  .tekening :global(svg) {
    display: block;
    width: 160px;
    height: 110px;
  }
  .maat {
    color: #777;
    font-size: 0.8rem;
  }
  .onder {
    display: flex;
    justify-content: flex-end;
    margin-top: 1rem;
  }
</style>
