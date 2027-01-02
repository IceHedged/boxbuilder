<script lang="ts">
  // KaftCraft: het exportscherm (hoofdstuk 10): links de keuzes, de meldingen en de snijbestanden, rechts alle bladen.
  // De uitvoer is het snijdocument (PDF) en de map Cricut met een SVG per mat (KC:KE10), in de taal van de app (KC:KE11).
  import { onMount } from "svelte";
  import { metLetters } from "../../boxbuilder/ui/export/kobo";
  import { toonInVerkenner } from "../../boxbuilder/ui/bestanden";
  import { laadLetters, type Letters } from "../../gedeeld/pdf/letters";
  import MapOpenen from "../../gedeeld/ui/MapOpenen.svelte";
  import Icoon from "../../gedeeld/ui/raam/Icoon.svelte";
  import Keuzelijst from "../../gedeeld/ui/raam/Keuzelijst.svelte";
  import Knop from "../../gedeeld/ui/raam/Knop.svelte";
  import { taal, t } from "../../i18n/taal.svelte";
  import { inTauri } from "../../stab/bibliotheek/tauri-bestanden";
  import { GRENZEN, type Exportkeuzes } from "../kern/ontwerp";
  import { titelVan } from "../kern/doos";
  import { reliefstukken } from "../kern/reliefvlakken";
  import { bestandsnaam, berekenUitvoer } from "../kern/uitvoer";
  import { maakBladen, voetVan } from "../teken/bladen";
  import type { Blad } from "../teken/blad";
  import { schrijfNaarMap, type Uitbestand } from "./bestanden";
  import Maatveld from "./Maatveld.svelte";
  import type { Kaftstaat } from "./staat.svelte";

  let { k, sluit }: { k: Kaftstaat; sluit: () => void } = $props();
  const ex = $derived(k.S.ex);
  const zet = (nieuw: Partial<Exportkeuzes>, veld = "") => k.zet({ ex: { ...k.S.ex, ...nieuw } }, veld);

  // ── rekenen: net na het openen of een andere keuze, zodat het scherm er direct is ──
  type Uitkomst = { u: ReturnType<typeof berekenUitvoer>; bladen: Blad[] };
  let uit = $state.raw<Uitkomst | null>(null);
  let fout = $state<string | null>(null);
  $effect(() => {
    const [S, m, vlakken, tl] = [k.S, k.m, k.alleVlakken, taal.huidig];
    const wacht = setTimeout(() => {
      try {
        const u = berekenUitvoer(S, m, reliefstukken(S, vlakken, tl), k.regel, tl);
        uit = { u, bladen: maakBladen({ S, m, u, regel: k.regel, taal: tl }) };
        fout = null;
      } catch (e) {
        console.error(e);
        fout = String(e instanceof Error ? e.message : e);
      }
    }, 80);
    return () => clearTimeout(wacht);
  });
  let letters = $state.raw<Letters | null>(null);
  onMount(() => {
    void laadLetters().then((l) => (letters = l), (e: unknown) => console.error(e));
    el?.focus();
  });
  const GROEPEN = ["overzicht", "snijplan", "uitslagen", "relief", "legkaart"] as const;
  const bladen = $derived((uit?.bladen ?? []).map((b, i) => ({ b, i })));

  /** Een blad tekent pas als het in beeld komt. */
  function blad(vak: HTMLElement, in_: { b: Blad; i: number; totaal: number; letters: Letters | null }) {
    let nu = in_;
    let url: string | null = null;
    let zichtbaar = false;
    const teken = () => {
      if (!zichtbaar || !nu.letters) return;
      if (url) URL.revokeObjectURL(url);
      url = URL.createObjectURL(new Blob([metLetters(nu.b.maak(voetVan(k.S, nu.i, nu.totaal, taal.huidig)), nu.letters)], { type: "image/svg+xml" }));
      const img = vak.querySelector("img")!;
      img.src = url;
    };
    const kijker = new IntersectionObserver((l) => {
      const was = zichtbaar;
      zichtbaar = l.some((x) => x.isIntersecting) || zichtbaar;
      if (!was && zichtbaar) teken();
    }, { rootMargin: "400px" });
    kijker.observe(vak);
    return {
      update(ander: typeof in_) {
        nu = ander;
        teken();
      },
      destroy() {
        kijker.disconnect();
        if (url) URL.revokeObjectURL(url);
      },
    };
  }

  // ── KC:KE10: naar een map, zoals het exportscherm van Boxbuilder ──
  let documenten = $state("");
  let eigenMap = $state<string | null>(null);
  onMount(() => {
    if (!inTauri()) return;
    void import("@tauri-apps/api/path").then((p) => p.documentDir()).then((d) => (documenten = d.replaceAll("\\", "/").replace(/\/$/, "")), (e: unknown) => console.error(e));
  });
  const map = $derived(eigenMap ?? (documenten ? `${documenten}/Bound/KaftCraft/${bestandsnaam(`${titelVan(k.S)} ${k.S.maat}`)}` : ""));
  async function kiesMap() {
    const { open } = await import("@tauri-apps/plugin-dialog");
    const p = await open({ directory: true, recursive: true, ...(map ? { defaultPath: map } : {}) });
    if (typeof p === "string") eigenMap = p.replaceAll("\\", "/");
  }
  let bezig = $state(false);
  let melding = $state<string | null>(null);
  let mapPad = $state<string | null>(null);
  async function sla(wat: "alles" | "pdf") {
    if (bezig || !uit) return;
    bezig = true;
    melding = null;
    mapPad = null;
    try {
      const { u, bladen: l } = uit;
      const { maakPdf } = await import("../../boxbuilder/pdf/pdf");
      const naam = `${u.naam} – ${t("kaft.uit.snijdocument")}`;
      const pdf = await maakPdf(l.map((b, i) => ({ titel: b.titel, formaat: b.formaat, svg: b.maak(voetVan(k.S, i, l.length, taal.huidig)) })), naam);
      const bestanden: Uitbestand[] = [{ naam: `${naam}.pdf`, data: pdf, mime: "application/pdf" }];
      if (wat === "alles") bestanden.push(...u.bestanden.map((b) => ({ naam: `Cricut/${b.naam}`, data: b.svg, mime: "image/svg+xml" })));
      mapPad = await schrijfNaarMap(map, bestanden);
      melding = t("kaft.uit.klaar", { n: String(bestanden.length) });
    } catch (e) {
      console.error(e);
      melding = t("kaft.uit.mislukt", { fout: String(e instanceof Error ? e.message : e) });
    } finally {
      bezig = false;
    }
  }
  let el = $state<HTMLElement | null>(null);
</script>

<svelte:window onkeydown={(e) => {
  if (e.key === "Escape" && !e.defaultPrevented) { e.preventDefault(); sluit(); }
}} />

<div class="uitvoer" role="dialog" aria-modal="true" aria-label={t("kaft.uit.titel")} tabindex="-1" data-uitvoer bind:this={el}>
  <header>
    <h2><Icoon naam="export" maat={18} />{t("kaft.uit.titel")}</h2>
    <span class="hint" role="status" data-uitvoermelding>{melding ?? ""}</span>
    <Knop icoon="sluiten" tip={`${t("knop.sluiten")} (Esc)`} onclick={sluit} />
  </header>
  <aside>
    <div class="knoppen">
      <span class="anker">
        <button type="button" class="primair" disabled={!uit || bezig} onclick={() => void sla("alles")}><Icoon naam="export" maat={18} />{t("kaft.uit.alles")}</button>
        {#if mapPad}<MapOpenen open={() => void toonInVerkenner(mapPad!)} sluit={() => (mapPad = null)} />{/if}
      </span>
      <button type="button" class="gewoon" disabled={!uit || bezig} onclick={() => void sla("pdf")}>{t("kaft.uit.pdf")}</button>
      {#if map}<button type="button" class="gewoon" data-tip={map} onclick={() => void kiesMap()}><Icoon naam="map" maat={18} />{t("kaft.uit.map")}</button>{/if}
    </div>
    <div class="let" data-uitvoerlet>
      {#if fout}<p class="lijst">{t("kaft.uit.mislukt", { fout })}</p>
      {:else if uit?.u.meldingen.length}<ul class="lijst">{#each uit.u.meldingen as m, i (i)}<li>{t(`kaft.uit.m.${m.code}`, m.waarden)}</li>{/each}</ul>
      {:else}<p class="hint">{t(uit ? "kaft.uit.goed" : "kaft.uit.rekent")}</p>{/if}
    </div>
    <h3>{t("kaft.uit.grijsbord")}</h3>
    <div class="rijen">
      <div class="keus"><span>{t("kaft.uit.vellen")}</span><Keuzelijst label={t("kaft.uit.vellen")} waarde={ex.formaat} opties={[{ waarde: "standaard", tekst: t("kaft.uit.a5") }, { waarde: "A4", tekst: t("kaft.uit.a4") }]} kies={(w) => zet({ formaat: w as Exportkeuzes["formaat"] })} /></div>
      <label class="rij"><span>{t("kaft.uit.langs")}</span><input type="checkbox" checked={ex.langs} onchange={(e) => zet({ langs: e.currentTarget.checked })} /></label>
      <label class="rij"><span>{t("kaft.uit.karton")}</span><input type="checkbox" checked={ex.karton} onchange={(e) => zet({ karton: e.currentTarget.checked })} /></label>
    </div>
    {#if k.S.relief.length}
      <h3>{t("kaft.relief.kop")}</h3>
      <div class="rijen"><div class="keus"><span>{t("kaft.uit.vormSnijden")}</span><Keuzelijst label={t("kaft.uit.vormSnijden")} waarde={ex.relief} opties={[{ waarde: "cricut", tekst: t("kaft.uit.metCricut") }, { waarde: "hand", tekst: t("kaft.uit.metHand") }]} kies={(w) => zet({ relief: w as Exportkeuzes["relief"] })} /></div></div>
    {/if}
    <h3>{t("kaft.uit.bekleding")}</h3>
    <div class="rijen">
      <Maatveld id="kaft-uit-omslag" label={t("kaft.uit.omslag")} waarde={ex.omslag} grens={GRENZEN.omslag} zet={(omslag) => zet({ omslag }, "ex.omslag")} />
      <label class="rij"><span>{t("kaft.uit.schut")}</span><input type="checkbox" checked={ex.schut} onchange={(e) => zet({ schut: e.currentTarget.checked })} /></label>
      <div class="keus"><span>{t("kaft.uit.richting")}</span><Keuzelijst label={t("kaft.uit.richting")} waarde={ex.richting} opties={[{ waarde: "motief", tekst: t("kaft.uit.motief") }, { waarde: "langs", tekst: t("kaft.uit.langs") }, { waarde: "vrij", tekst: t("kaft.uit.vrij") }]} kies={(w) => zet({ richting: w as Exportkeuzes["richting"] })} /></div>
    </div>
    <h3>{t("kaft.uit.cricut")}</h3>
    <div class="rijen">
      <div class="keus"><span>{t("kaft.uit.mat")}</span><Keuzelijst label={t("kaft.uit.mat")} waarde={ex.mat} opties={(["auto", "klein", "groot"] as const).map((w) => ({ waarde: w, tekst: t(`kaft.uit.${w}`) }))} kies={(w) => zet({ mat: w as Exportkeuzes["mat"] })} /></div>
      <Maatveld id="kaft-uit-rand" label={t("kaft.uit.rand")} waarde={ex.rand} grens={GRENZEN.rand} zet={(rand) => zet({ rand }, "ex.rand")} />
    </div>
    <h3>{t("kaft.uit.bestanden")}</h3>
    <ul class="bestanden" data-snijbestanden>
      {#each uit?.u.bestanden ?? [] as b (b.naam)}<li><Icoon naam="schaar" maat={18} /><span>{b.kort}<small>{b.codes.join(", ")}{b.keer > 1 ? ` · ${t("kaft.uit.keer", { n: String(b.keer) })}` : ""}</small></span></li>{/each}
    </ul>
  </aside>
  <div class="bladen">
    {#each GROEPEN as groep (groep)}
      {@const l = bladen.filter((x) => x.b.groep === groep)}
      {#if l.length}
        <h3>{t(`kaft.blad.${groep}`)}</h3>
        {#each l as { b, i } (`${i}-${b.titel}`)}<figure class={b.formaat} data-blad={b.groep} use:blad={{ b, i, totaal: bladen.length, letters }}><img alt={b.titel} /></figure>{/each}
      {/if}
    {/each}
  </div>
</div>

<style>
  .uitvoer {
    position: fixed;
    inset: 0;
    z-index: 90;
    display: grid;
    grid-template: 44px minmax(0, 1fr) / 320px minmax(0, 1fr);
    background: var(--papier);
    color: var(--inkt);
    font-size: 13px;
    outline: 0;
  }
  header {
    grid-column: 1 / -1;
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 0 10px 0 14px;
    background: var(--balk);
    border-bottom: 1px solid var(--rand);
  }
  h2 {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0;
    font-size: 15px;
  }
  header .hint {
    flex: 1;
  }
  aside {
    overflow: auto;
    padding: 14px 0 20px;
    border-right: 1px solid var(--rand);
  }
  aside h3 {
    margin: 14px 14px 4px;
    font-size: 13px;
  }
  .rijen {
    display: grid;
    gap: 5px;
    padding: 0 14px 4px;
  }
  .keus {
    display: grid;
    grid-template-columns: 1fr 176px;
    align-items: center;
    gap: 8px;
  }
  .rij {
    display: grid;
    grid-template-columns: 1fr auto;
    align-items: center;
    min-height: 28px;
  }
  .rij input {
    width: 18px;
    height: 18px;
    margin: 0;
    accent-color: var(--inkt);
  }
  .knoppen {
    display: grid;
    gap: 6px;
    padding: 0 14px 6px;
  }
  .anker {
    display: grid;
  }
  .knoppen button {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    height: 32px;
    border: 1px solid var(--rand);
    border-radius: 3px;
    background: none;
    color: inherit;
    font: inherit;
  }
  .knoppen .gewoon:hover {
    border-color: var(--inkt);
    background: var(--hover);
  }
  .knoppen .primair {
    height: 34px;
    border: 0;
    background: var(--inkt);
    color: var(--papier);
    font-weight: 700;
  }
  .knoppen button:disabled {
    opacity: 0.45;
  }
  .knoppen button:focus-visible {
    outline: 2px solid var(--vermiljoen);
    outline-offset: 1px;
  }
  .let {
    padding: 4px 14px;
  }
  .lijst {
    display: grid;
    gap: 5px;
    margin: 0;
    padding: 8px 10px 8px 24px;
    background: var(--verm-zacht);
  }
  .hint {
    margin: 2px 0;
    font-size: 12px;
    color: var(--inkt-70);
  }
  .bestanden {
    list-style: none;
    margin: 0;
    padding: 0 14px;
  }
  .bestanden li {
    display: grid;
    grid-template-columns: 18px 1fr;
    gap: 10px;
    align-items: center;
    min-height: 40px;
  }
  small {
    display: block;
    font-size: 12px;
    color: var(--inkt-70);
  }
  .bladen {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(440px, 100%), 1fr));
    align-content: start;
    gap: 22px;
    padding: 18px 24px 40px;
    overflow: auto;
    background: var(--werkvlak);
  }
  .bladen h3 {
    grid-column: 1 / -1;
    margin: 8px 0 -8px;
    font-size: 15px;
  }
  figure {
    margin: 0;
    background: var(--vel);
    box-shadow: 0 3px 14px var(--schaduw);
  }
  .staand {
    aspect-ratio: 210 / 297;
  }
  .liggend {
    aspect-ratio: 297 / 210;
    align-self: start;
  }
  img {
    display: block;
    width: 100%;
    height: 100%;
  }
  .keus :global(.keuzelijst),
  .keus :global(.keuzelijst > .knop) {
    width: 100%;
    min-width: 0;
  }
</style>
