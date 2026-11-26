<script lang="ts">
  // Plan 0.2, 2.4: "Nieuw ontwerp" toont een kaart per template: tekening, naam en buitenmaat van de standaard.
  import { getal, type Sleutel } from "../i18n";
  import { taal, t } from "../i18n/taal.svelte";
  import { berekenTemplate, nieuwOntwerpVan, TEMPLATE_INFO } from "../kern/templates";
  import type { Ontwerp, TemplateId } from "../kern/ontwerp";
  import { templatekaartSvg } from "../teken/templatekaart";

  let { onkies, onannuleer }: { onkies: (o: Ontwerp) => void; onannuleer: () => void } = $props();

  interface Kaart {
    sleutel: string;
    template: TemplateId;
    preset?: string;
    naam: string;
    svg: string;
    buiten: string;
  }

  const kaarten = $derived.by(() => {
    const uit: Kaart[] = [];
    const g = (w: number) => getal(taal.huidig, w);
    for (const info of Object.values(TEMPLATE_INFO)) {
      // Een preset met dezelfde doos als de standaard (O2 "speelkaarten", chitsu "3 × A5 × 5") krijgt geen eigen kaart.
      const standaard = JSON.stringify(berekenTemplate(nieuwOntwerpVan(info.id, taal.huidig)).buitenmaat);
      const anders = info.presets.filter(
        (p) => JSON.stringify(berekenTemplate(nieuwOntwerpVan(info.id, taal.huidig, p.id)).buitenmaat) !== standaard,
      );
      const varianten: (string | undefined)[] = [undefined, ...anders.map((p) => p.id)];
      for (const preset of varianten) {
        const naam = t(`template.${info.id}` as Sleutel) + (preset ? ` – ${t(`preset.${preset}` as Sleutel)}` : "");
        const r = berekenTemplate(nieuwOntwerpVan(info.id, taal.huidig, preset, naam));
        const m = r.buitenmaat;
        uit.push({
          sleutel: `${info.id}-${preset ?? ""}`,
          template: info.id,
          ...(preset ? { preset } : {}),
          naam,
          svg: templatekaartSvg(r.blokken),
          buiten: t("keuze.buiten").replace("{maat}", `${g(m.lengte)} × ${g(m.breedte)} × ${g(m.hoogte)}`),
        });
      }
    }
    return uit;
  });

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
        <button class="kaart" data-template={k.template} data-preset={k.preset ?? ""} onclick={() => kies(k)}>
          <!-- eslint-disable-next-line svelte/no-at-html-tags -- eigen SVG uit de kern -->
          <span class="tekening">{@html k.svg}</span>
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
