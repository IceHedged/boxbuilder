<script lang="ts">
  // Uitslagen van de buitenbekleding (H2, H3), getekend volgens H6. Opslaan als SVG op ware grootte.
  import { getal, type Sleutel } from "../i18n";
  import { taal, t } from "../i18n/taal.svelte";
  import type { Bekledingsuitslag, Uitslagdeel, Uitslagen } from "../kern/uitslag";
  import { tekenUitslag } from "../teken/uitslag";
  import { kiesEnSchrijf } from "./bestanden";
  import { staat } from "./staat.svelte";

  let { uitslagen }: { uitslagen: Uitslagen } = $props();

  const lagen = $derived([uitslagen.buitenBak, uitslagen.buitenDeksel]);
  const g = (n: number) => getal(taal.huidig, n);
  // Alle voorbeelden op dezelfde schaal (px per mm), zodat de delen onderling te vergelijken zijn.
  const SCHAAL = 1.2;

  const titel = (deel: Uitslagdeel) =>
    `${t(`uitslag.deel.${deel.naam}` as Sleutel)} – ${t(`uitslag.laag.${deel.laag}` as Sleutel)}`;

  async function bewaar(deel: Uitslagdeel) {
    try {
      await kiesEnSchrijf(
        tekenUitslag(deel, titel(deel)),
        `${staat.ontwerp.naam} – ${titel(deel)}`,
        "SVG",
        "svg",
        "image/svg+xml",
      );
    } catch (e) {
      staat.fout = { kop: t("bestand.foutSchrijven"), regels: [String(e)] };
    }
  }

  const methoden = (laag: Bekledingsuitslag) =>
    [
      ["uitslag.methode.kruis", [laag.kruis]],
      ["uitslag.methode.band", laag.band],
    ] as const;
</script>

<div class="uitslagen">
  <p class="uitleg">{t("uitslag.uitleg")}</p>
  {#each lagen as laag (laag.laag)}
    <section>
      <h2>
        {t(`uitslag.laag.${laag.laag}` as Sleutel)}
        <span class="maat">
          {g(laag.Lo)} × {g(laag.Wo)} × {g(laag.Ho)} · o {g(laag.o)} · f {g(laag.f)}
        </span>
      </h2>
      {#each methoden(laag) as [kop, delen] (kop)}
        <h3>{t(kop)}</h3>
        <div class="rij">
          {#each delen as deel (deel.naam)}
            <figure>
              <div class="tekening" style:width="{(deel.breedte + 10) * SCHAAL}px">{@html tekenUitslag(deel, titel(deel))}</div>
              <figcaption>
                <span>{titel(deel)} · {g(deel.breedte)} × {g(deel.hoogte)}</span>
                <button onclick={() => bewaar(deel)}>{t("uitslag.opslaanSvg")}</button>
              </figcaption>
            </figure>
          {/each}
        </div>
      {/each}
    </section>
  {/each}
  <section>
    <h2>
      {t("uitslag.laag.binnen-deksel")}
      <span class="maat">{t("uitslag.binnenUitleg")}</span>
    </h2>
    <div class="rij">
      <figure>
        <div class="tekening" style:width="{(uitslagen.binnenDeksel.breedte + 10) * SCHAAL}px">
          {@html tekenUitslag(uitslagen.binnenDeksel, titel(uitslagen.binnenDeksel))}
        </div>
        <figcaption>
          <span>{titel(uitslagen.binnenDeksel)} · {g(uitslagen.binnenDeksel.breedte)} × {g(uitslagen.binnenDeksel.hoogte)}</span>
          <button onclick={() => bewaar(uitslagen.binnenDeksel)}>{t("uitslag.opslaanSvg")}</button>
        </figcaption>
      </figure>
    </div>
  </section>
</div>

<style>
  .uitslagen {
    height: 100%;
    overflow-y: auto;
    padding: 1rem 1.25rem;
    box-sizing: border-box;
  }
  .uitleg {
    margin: 0 0 1rem;
    font-size: 0.8rem;
    color: #777;
  }
  h2 {
    font-size: 0.95rem;
    margin: 0.5rem 0;
  }
  h3 {
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: #6b6358;
    margin: 0.8rem 0 0.4rem;
  }
  .maat {
    font-weight: normal;
    color: #888;
    font-size: 0.8rem;
    margin-left: 0.5rem;
  }
  .rij {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    align-items: flex-end;
  }
  figure {
    margin: 0;
    background: white;
    border: 1px solid #e2ddd3;
    padding: 0.5rem;
  }
  /* Voorbeeld verkleind; het opgeslagen SVG-bestand is op ware grootte. */
  .tekening {
    max-width: 100%;
  }
  .tekening :global(svg) {
    display: block;
    width: 100%;
    height: auto;
  }
  figcaption {
    display: flex;
    gap: 0.75rem;
    align-items: center;
    justify-content: space-between;
    font-size: 0.78rem;
    color: #555;
    margin-top: 0.4rem;
  }
</style>
