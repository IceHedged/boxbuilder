<script lang="ts">
  // H29, MD22, IZ9, MU45 (bouwplan 0.8.7): paneel "Vouwkarton" in de weergave Vellen: per soort vouwkarton de delen
  // (VK1 Inzet: l × b, n×), het aantal vellen en de aftekening per vel (dezelfde motor als papier, H5 en H6).
  import { getal, vul } from "../../i18n";
  import { taal, t } from "../../i18n/taal.svelte";
  import { aftekeningen, type Aftekening } from "../kern/aftekenen";
  import type { PapierResultaat } from "../kern/papier";
  import type { TemplateResultaat } from "../kern/templates";
  import { berekenVouwkarton, vouwkartonVan } from "../kern/vouwkarton";
  import { tekenAftekening, velTekens } from "../teken/aftekentekening";
  import { herzien } from "../kern/herzien";
  import { kiesEnSchrijf } from "./bestanden";
  import { staat } from "./staat.svelte";
  import { inzetNaam } from "./uitslagnamen";

  let { resultaat }: { resultaat: TemplateResultaat } = $props();
  const g = (n: number) => getal(taal.huidig, n);
  const soorten = $derived(berekenVouwkarton(staat.ontwerp, resultaat));
  const delenVan = (r: PapierResultaat) => (resultaat.vouwkarton ?? []).filter((d) => vouwkartonVan(staat.ontwerp, d.materiaal) === r.papier);

  function titel(r: PapierResultaat, a: Aftekening, i: number, n: number): string {
    return vul(t("afteken.vel"), { soort: r.papier.naam, nr: String(i + 1), totaal: String(n), breedte: g(a.vel.breedte), hoogte: g(a.vel.hoogte) });
  }

  function svg(r: PapierResultaat, a: Aftekening, i: number, n: number): string {
    const namen = new Map((resultaat.vouwkarton ?? []).map((d) => [d.code, `${t("stuklijst.vouwkarton")} – ${inzetNaam(d.id)}`]));
    return tekenAftekening(
      a,
      {
        titel: titel(r, a, i, n),
        vanafLinks: t("afteken.vanafLinks"),
        vanafBoven: t("afteken.vanafBoven"),
        controleblok: t("afteken.controleblok"),
        details: t("afteken.details"),
        recht: t("afteken.recht"),
        schuin: t("afteken.schuin"),
        inzetPunt: (x, y) => vul(t("afteken.inzetPunt"), { x, y }),
        gedeeldeSnee: (as, waarde, delen) => vul(t("afteken.gedeeldeSnee"), { as, waarde, delen }),
        gedeeldeSchuin: (x1, y1, x2, y2, delen) => vul(t("afteken.gedeeldeSchuin"), { x1, y1, x2, y2, delen }),
        snijSchuinNa: (p, q) => vul(t("handleiding.snijSchuinNa"), { a: p, b: q }),
        inzetAantal: (k, gespiegeld) => vul(t(gespiegeld ? "afteken.inzetGespiegeld" : "afteken.inzetAantal"), { n: String(k) }),
        legenda: [
          [t("afteken.snij"), "snij"],
          [t("afteken.vouw"), "vouw"],
          [t("afteken.naDrogen"), "naDrogen"],
          [r.papier.naam, "papier"],
        ],
        getal: g,
        deelnaam: (label) => namen.get(label) ?? label,
        // 0.9.7, V704 … V707: dezelfde opmaak als in de PDF
        ...(herzien(staat.ontwerp) ? { vrijVel: true, tekens: velTekens(t) } : {}),
      },
      r.papier.kleur,
    );
  }

  async function bewaar(r: PapierResultaat, a: Aftekening, i: number, n: number) {
    try {
      await kiesEnSchrijf(svg(r, a, i, n), titel(r, a, i, n), "SVG", "svg", "image/svg+xml");
    } catch (e) {
      staat.fout = { kop: t("bestand.foutSchrijven"), regels: [String(e)] };
    }
  }
</script>

{#if soorten.length}
  <section class="vouwkarton" data-vouwkarton>
    <h2>{t("stuklijst.vouwkarton")}</h2>
    {#each soorten as r (r.papier.id)}
      {@const lijst = aftekeningen(r)}
      <h3><span class="stip" style:background={r.papier.kleur}></span>{r.papier.naam} · {vul(t("stuklijst.vellen"), { n: String(r.vellen.length) })}</h3>
      <ul>
        {#each delenVan(r) as d (d.id)}
          <li>{d.code} {vul(t("stuklijst.vouwkartonDeel"), { naam: inzetNaam(d.id), l: g(d.uitslag.lengte), b: g(d.uitslag.breedte), n: String(d.aantal) })}</li>
        {/each}
      </ul>
      {#each lijst as a, i (i)}
        <details>
          <summary>{titel(r, a, i, lijst.length)}</summary>
          <div class="tekening">
            <!-- eslint-disable-next-line svelte/no-at-html-tags -- eigen SVG -->
            {@html svg(r, a, i, lijst.length)}
          </div>
          <button onclick={() => bewaar(r, a, i, lijst.length)}>{t("uitslag.opslaanSvg")}</button>
        </details>
      {/each}
    {/each}
  </section>
{/if}

<style>
  .vouwkarton {
    padding: 0.5rem 1.25rem;
  }
  h2 {
    font-size: 0.95rem;
    margin: 0.8rem 0 0.3rem;
  }
  h3 {
    font-size: 0.85rem;
    margin: 0.4rem 0 0.2rem;
  }
  ul {
    margin: 0 0 0.4rem;
    padding-left: 1.2rem;
    font-size: 0.8rem;
  }
  .stip {
    display: inline-block;
    width: 0.75rem;
    height: 0.75rem;
    border-radius: 50%;
    border: 1px solid var(--rand);
    margin-right: 0.3rem;
  }
  .tekening :global(svg) {
    max-width: 100%;
    height: auto;
    /* IN2: de aftekening is een vel (de SVG heeft zelf een wit blad: inhoud, IN1) */
    background: var(--vel);
  }
</style>
