<script lang="ts">
  // Plan 0.3, hoofdstuk 5: voor elk bekledingsvlak een uitslag (snij-, vouw- en overmaatlijnen, H6),
  // per groep in te klappen; klik op een uitslag = het vlak licht op in 3D. Opslaan als SVG op ware grootte.
  import { getal, vul, type Sleutel } from "../../i18n";
  import type { Vouwkartondeel } from "../kern/modulair/module/inzet";
  import { vouwkartonUitslag, vouwkartonVan } from "../kern/vouwkarton";
  import { taal, t } from "../../i18n/taal.svelte";
  import type { VlakUitslag } from "../kern/bekleding/uitslagen";
  import { VLAKGROEPEN } from "../kern/bekleding/vlakken";
  import type { PapierDeel } from "../kern/papier";
  import { tekenUitslag } from "../teken/uitslag";
  import { kiesEnSchrijf } from "./bestanden";
  import { inzetNaam, laagNaam, uitslagTitel } from "./uitslagnamen";
  import { staat } from "./staat.svelte";
  import { penseelOpVlak } from "../kern/bekleding/palet";
  import type { Ontwerp } from "../kern/ontwerp";

  let { uitslagen, vouwkarton = [] }: { uitslagen: VlakUitslag[]; vouwkarton?: Vouwkartondeel[] } = $props();

  // H29, IZ9, MU45 (bouwplan 0.8.7): de uitslag van elke inzet, met snijlijnen, rillijnen en uitsnedes
  async function bewaarInzet(d: Vouwkartondeel) {
    const naam = `${d.code} ${inzetNaam(d.id)}`;
    try {
      await kiesEnSchrijf(tekenUitslag(vouwkartonUitslag(d), naam), `${staat.ontwerp.naam} – ${naam}`, "SVG", "svg", "image/svg+xml");
    } catch (e) {
      staat.fout = { kop: t("bestand.foutSchrijven"), regels: [String(e)] };
    }
  }

  const g = (n: number) => getal(taal.huidig, n);
  // Alle voorbeelden op dezelfde schaal (px per mm), zodat de delen onderling te vergelijken zijn.
  const SCHAAL = 1.2;
  const soorten = $derived(staat.ontwerp.papiersoorten ?? []);

  const titel = uitslagTitel;

  async function bewaar(d: PapierDeel) {
    try {
      await kiesEnSchrijf(tekenUitslag(d.uitslag!, titel(d)), `${staat.ontwerp.naam} – ${titel(d)}`, "SVG", "svg", "image/svg+xml");
    } catch (e) {
      staat.fout = { kop: t("bestand.foutSchrijven"), regels: [String(e)] };
    }
  }

  /** Klik op een uitslag: het vlak licht op in 3D. */
  function licht(id: string) {
    // PS5: met het penseel aan krijgt het vlak de rol van het penseel
    if (staat.penseel) {
      staat.ontwerp = penseelOpVlak($state.snapshot(staat.ontwerp) as Ontwerp, id, staat.penseel);
      return;
    }
    staat.oplichten = id;
    staat.weergave = "3d";
  }

  const groepen = $derived(VLAKGROEPEN.map((groep) => ({ groep, lijst: uitslagen.filter((u) => u.vlak.groep === groep && u.opties.length > 0) })).filter((x) => x.lijst.length > 0));
</script>

<div class="uitslagen">
  <p class="uitleg">{t("uitslag.uitleg")}</p>
  {#each groepen as { groep, lijst } (groep)}
    <details open>
      <summary>{t(`vlakgroep.${groep}` as Sleutel)}</summary>
      {#each lijst as u (u.vlak.id)}
        {@const p = soorten.find((x) => x.id === u.papier)}
        <section data-vlak={u.vlak.id}>
          <h2>
            <span class="stip" style:background={p?.kleur ?? "var(--inkt-30)"}></span>
            {laagNaam(u.vlak.extra?.laag ?? u.vlak.id)}
            <span class="maat">{p?.naam ?? t("papier.geen")}{u.vlak.maat.Ho > 0 ? ` · ${g(u.vlak.maat.Lo)} × ${g(u.vlak.maat.Wo)} × ${g(u.vlak.maat.Ho)}` : ""}</span>
          </h2>
          {#each u.meldingen as m, i (i)}<p class="melding">⚠ {t(`melding.${m.code}` as Sleutel).replace("{deel}", String(m.waarden?.deel ?? ""))}</p>{/each}
          {#each u.opties as optie (optie.methode)}
            <h3>{t(`methode.${optie.methode}` as Sleutel)}</h3>
            <div class="rij">
              {#each optie.delen as d (d.id)}
                <figure>
                  <button class="tekening" style:width="{(d.b + 10) * SCHAAL}px" onclick={() => licht(u.vlak.id)} data-tip={t("uitslag.licht")}>
                    <!-- eslint-disable-next-line svelte/no-at-html-tags -- eigen SVG -->
                    {@html tekenUitslag(d.uitslag!, titel(d))}
                  </button>
                  <figcaption>
                    <span>{titel(d)} · {g(d.b)} × {g(d.h)}</span>
                    <button onclick={() => bewaar(d)}>{t("uitslag.opslaanSvg")}</button>
                  </figcaption>
                </figure>
              {/each}
            </div>
          {/each}
        </section>
      {/each}
    </details>
  {/each}
  {#if vouwkarton.length}
    <details open>
      <summary>{t("stuklijst.vouwkarton")}</summary>
      {#each vouwkarton as d (d.id)}
        {@const p = vouwkartonVan(staat.ontwerp, d.materiaal)}
        {@const u = vouwkartonUitslag(d)}
        <section data-inzet={d.id}>
          <h2>
            <span class="stip" style:background={p.kleur}></span>
            {d.code} {inzetNaam(d.id)}
            <span class="maat">{p.naam} · {g(u.breedte)} × {g(u.hoogte)} · {d.aantal}×</span>
          </h2>
          <div class="rij">
            <figure>
              <div class="tekening" style:width="{(u.breedte + 10) * SCHAAL}px">
                <!-- eslint-disable-next-line svelte/no-at-html-tags -- eigen SVG -->
                {@html tekenUitslag(u, `${d.code} ${inzetNaam(d.id)}`)}
              </div>
              <figcaption>
                <span>{d.code} · {g(u.breedte)} × {g(u.hoogte)}</span>
                <button onclick={() => bewaarInzet(d)}>{t("uitslag.opslaanSvg")}</button>
              </figcaption>
            </figure>
          </div>
        </section>
      {/each}
    </details>
  {/if}
</div>

<style>
  .uitslagen {
    height: 100%;
    overflow: auto;
    padding: 1rem 1.25rem;
    box-sizing: border-box;
  }
  .uitleg {
    color: var(--inkt-70);
    font-size: 0.85rem;
    margin-top: 0;
  }
  summary {
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--inkt-55);
    cursor: pointer;
    margin: 0.6rem 0 0.2rem;
  }
  h2 {
    font-size: 0.95rem;
    margin: 0.8rem 0 0.3rem;
  }
  h3 {
    font-size: 0.8rem;
    color: var(--inkt-55);
    margin: 0.4rem 0 0.2rem;
  }
  .maat {
    font-weight: normal;
    color: var(--inkt-55);
    font-size: 0.8rem;
    margin-left: 0.5rem;
  }
  .stip {
    display: inline-block;
    width: 0.75rem;
    height: 0.75rem;
    border-radius: 50%;
    border: 1px solid var(--rand);
    margin-right: 0.3rem;
  }
  .rij {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    align-items: flex-start;
  }
  figure {
    margin: 0;
  }
  .tekening {
    display: block;
    padding: 0;
    border: none;
    /* IN2: een uitslag is een vel: altijd licht, de lijnen van de tekening zijn vast en donker */
    background: var(--vel);
    cursor: pointer;
  }
  .tekening :global(svg) {
    width: 100%;
    height: auto;
  }
  figcaption {
    display: flex;
    gap: 0.5rem;
    align-items: center;
    font-size: 0.78rem;
    margin-top: 0.2rem;
  }
  .melding {
    color: var(--vermiljoen);
    font-size: 0.8rem;
    margin: 0.2rem 0;
  }
</style>
