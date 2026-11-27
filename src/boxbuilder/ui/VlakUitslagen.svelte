<script lang="ts">
  // Plan 0.3, hoofdstuk 5: voor elk bekledingsvlak een uitslag (snij-, vouw- en overmaatlijnen, H6),
  // per groep in te klappen; klik op een uitslag = het vlak licht op in 3D. Opslaan als SVG op ware grootte.
  import { getal, type Sleutel } from "../../i18n";
  import { taal, t } from "../../i18n/taal.svelte";
  import type { VlakUitslag } from "../kern/bekleding/uitslagen";
  import { VLAKGROEPEN } from "../kern/bekleding/vlakken";
  import type { PapierDeel } from "../kern/papier";
  import { tekenUitslag } from "../teken/uitslag";
  import { kiesEnSchrijf } from "./bestanden";
  import { vlakNaam } from "./namen";
  import { staat } from "./staat.svelte";
  import { penseelOpVlak } from "../kern/bekleding/palet";
  import type { Ontwerp } from "../kern/ontwerp";

  let { uitslagen }: { uitslagen: VlakUitslag[] } = $props();

  const g = (n: number) => getal(taal.huidig, n);
  // Alle voorbeelden op dezelfde schaal (px per mm), zodat de delen onderling te vergelijken zijn.
  const SCHAAL = 1.2;
  const soorten = $derived(staat.ontwerp.papiersoorten ?? []);

  /** Naam van een laag (kraagdoos) of een vlak. */
  function laagNaam(laag: string): string {
    const tekst = t(`uitslag.laag.${laag}` as Sleutel);
    return tekst === `uitslag.laag.${laag}` ? vlakNaam(laag) : tekst;
  }
  function deelNaam(d: PapierDeel): string {
    const naam = d.uitslag!.naam;
    const tekst = t(`uitslag.deel.${naam}` as Sleutel);
    const basis = tekst === `uitslag.deel.${naam}` ? naam : tekst;
    // spiegels, schotpapier en fronten: de code of het nummer van het deel erbij
    return d.naam !== naam && !d.naam.startsWith(naam) ? `${basis} ${d.naam}` : basis;
  }
  const titel = (d: PapierDeel) => `${deelNaam(d)} – ${laagNaam(d.uitslag!.laag)}`;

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
            <span class="stip" style:background={p?.kleur ?? "#c9c6be"}></span>
            {laagNaam(u.vlak.extra?.laag ?? u.vlak.id)}
            <span class="maat">{p?.naam ?? t("papier.geen")}{u.vlak.maat.Ho > 0 ? ` · ${g(u.vlak.maat.Lo)} × ${g(u.vlak.maat.Wo)} × ${g(u.vlak.maat.Ho)}` : ""}</span>
          </h2>
          {#each u.meldingen as m, i (i)}<p class="melding">⚠ {t(`melding.${m.code}` as Sleutel).replace("{deel}", String(m.waarden?.deel ?? ""))}</p>{/each}
          {#each u.opties as optie (optie.methode)}
            <h3>{t(`methode.${optie.methode}` as Sleutel)}</h3>
            <div class="rij">
              {#each optie.delen as d (d.id)}
                <figure>
                  <button class="tekening" style:width="{(d.b + 10) * SCHAAL}px" onclick={() => licht(u.vlak.id)} title={t("uitslag.licht")}>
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
</div>

<style>
  .uitslagen {
    height: 100%;
    overflow: auto;
    padding: 1rem 1.25rem;
    box-sizing: border-box;
  }
  .uitleg {
    color: #666;
    font-size: 0.85rem;
    margin-top: 0;
  }
  summary {
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: #6b6358;
    cursor: pointer;
    margin: 0.6rem 0 0.2rem;
  }
  h2 {
    font-size: 0.95rem;
    margin: 0.8rem 0 0.3rem;
  }
  h3 {
    font-size: 0.8rem;
    color: #6b6358;
    margin: 0.4rem 0 0.2rem;
  }
  .maat {
    font-weight: normal;
    color: #777;
    font-size: 0.8rem;
    margin-left: 0.5rem;
  }
  .stip {
    display: inline-block;
    width: 0.75rem;
    height: 0.75rem;
    border-radius: 50%;
    border: 1px solid rgba(0, 0, 0, 0.25);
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
    background: white;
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
    color: #8a4b00;
    font-size: 0.8rem;
    margin: 0.2rem 0;
  }
</style>
