<script lang="ts">
  // Plan 0.7.1, 4.2 (WE1–WE11): het deel Wikkel in Export. Alleen zichtbaar als er een wikkelformaat bij een maat past (WZ2).
  import { t, taal } from "../../../i18n/taal.svelte";
  import { vul } from "../../../i18n";
  import { afbeeldingsPlan, leesAfbeelding, type Rugkant } from "../../../gedeeld/wikkel/afbeelding";
  import { leegVak, onthoudMerk, type WikkelBestand } from "../../../gedeeld/wikkel/instellingen";
  import { controleBinnen, maakBinnenSvg } from "../../../gedeeld/wikkel/binnen";
  import { aantalVakken } from "../../../gedeeld/wikkel/vel";
  import { kiesAantalVellen, VELLEN_MAX, VELLEN_MIN } from "../../../gedeeld/wikkel/vellen";
  import { expand, type Instance, type Patroon } from "../../kern/patroon";
  import { tekeningDiepte } from "../../wikkel/bron-patroon";
  import { binnenInhoud, formaatVoor, gemengdeBronnen, vakkenKopieer, voorbeeldSvg, type BinnenOpties } from "../../wikkel/maak";
  import type { PatroonKeuze } from "../../wikkel/vakken";
  import type { WikkelStatus } from "../../wikkel/status";
  import type { WikkelToestand } from "../../wikkel/toestand";
  import "../../../gedeeld/wikkel/wikkel.css";

  let {
    patroon,
    status,
    maat,
    w,
    wijzig,
    drukaf,
    patronen = [],
    vakPatronen = new Map(),
    binnenOpties,
  }: {
    patroon: Patroon;
    status: WikkelStatus;
    maat: number;
    w: WikkelToestand;
    /** Na elke wijziging: bewaren (WI1). `nieuw`: de afbeelding die erbij gekomen is, of "wis". */
    wijzig: (nieuw?: { data: Uint8Array; ext: string } | "wis") => void;
    drukaf: () => void;
    /** Plan 0.7.2, WV2: de patronen van de Bibliotheek met een wikkelformaat, en de geladen patronen van de vakken (null = bestaat niet meer, WV8). */
    patronen?: PatroonKeuze[];
    vakPatronen?: Map<string, Instance | null>;
    /** WD4, WD5: taal van Export, titel in die taal en de verborgen knoop volgens Export. */
    binnenOpties: BinnenOpties;
  } = $props();

  const KANTEN: Rugkant[] = ["onder", "boven", "links", "rechts"];
  const formaat = $derived(formaatVoor(maat, w.i.formaat));
  const inst = $derived.by(() => {
    try {
      return expand(patroon, maat);
    } catch {
      return null;
    }
  });
  const zoek = (naam: string): Instance | null => vakPatronen.get(naam) ?? null;
  let kant = $state<"buiten" | "binnen">("buiten");
  let vak = $state(0);
  const n = $derived(formaat ? aantalVakken(formaat) : 6);
  /** WV8: een vak met een patroon dat niet meer bestaat (pas als alle patronen geladen zijn). */
  const meldingen = $derived(formaat && inst && w.i.gemengd && w.i.vakken.every((k) => !k.patroon || vakPatronen.has(k.patroon)) ? gemengdeBronnen(formaat, inst, w.i, w.eigen, zoek).meldingen : []);
  const binnen = $derived(formaat && inst && w.i.dubbelzijdig ? binnenInhoud(formaat, inst, w.i, binnenOpties, zoek) : null);
  /** WD7: past de naaivolgorde? */
  const binnenControle = $derived(formaat && binnen ? controleBinnen(formaat, w.i.voorkantRechts, binnen.titel, binnen.vakken) : null);
  const svg = $derived.by(() => {
    if (!formaat || !inst) return "";
    if (kant === "binnen" && binnen && binnenControle?.past) return maakBinnenSvg(formaat, { ...binnen, voorkantRechts: w.i.voorkantRechts });
    return voorbeeldSvg(formaat, inst, w.i, w.eigen, zoek);
  });
  const vakTekst = (k: number) => {
    const keuze = w.i.vakken[k];
    return keuze?.patroon ? (patronen.find((p) => p.naam === keuze.patroon)?.titel ?? keuze.patroon) : t("wikkel.vak.geladen");
  };
  const vakKeuze = (k: number) => w.i.vakken[k] ?? leegVak();
  function zetVak(k: number, deel: Partial<ReturnType<typeof leegVak>>) {
    const lijst = Array.from({ length: n }, (_, i) => ({ ...(w.i.vakken[i] ?? leegVak()) }));
    lijst[k] = { ...lijst[k]!, ...deel };
    w.i.vakken = lijst;
    wijzig();
  }
  const kopieerVak = () => {
    w.i.vakken = vakkenKopieer(w.i.vakken, vak, n);
    wijzig();
  };
  function zetVellen(e: Event & { currentTarget: HTMLInputElement }) {
    const nieuw = kiesAantalVellen(e.currentTarget.value, w.i.vellen); // WV1: het veld weigert 0 en 21
    e.currentTarget.value = String(nieuw);
    w.i.vellen = nieuw;
    wijzig();
  }
  const diepte = $derived(formaat && inst && w.i.bron === "patroon" ? tekeningDiepte(inst, formaat) : null);
  const getal = (n: number) => (taal.huidig === "nl" ? n.toFixed(1).replace(".", ",") : n.toFixed(1));
  /** WA3 */
  const maatTekst = $derived.by(() => {
    if (!formaat || !w.eigen || w.i.bron !== "eigen") return "";
    const p = afbeeldingsPlan(w.eigen.w, w.eigen.h, w.i.rugkant, w.i.voorkantRechts, formaat);
    return vul(t(p.begrensd ? "wikkel.maat.begrensd" : "wikkel.maat"), { l: getal(p.lengte), d: getal(p.diepte), max: getal(formaat.eigenAfbeelding.maxDiepte), len: getal(formaat.eigenAfbeelding.lengte) });
  });

  let kiezer: HTMLInputElement;
  async function leesBestand(e: Event & { currentTarget: HTMLInputElement }) {
    const f = e.currentTarget.files?.[0];
    e.currentTarget.value = "";
    if (!f) return;
    const bytes = new Uint8Array(await f.arrayBuffer());
    const img = leesAfbeelding(bytes);
    if (!img) {
      w.fout = t("wikkel.fout.lezen"); // WE5: de oude keuze blijft
      return;
    }
    w.fout = null;
    w.eigen = img;
    w.i.bron = "eigen";
    wijzig({ data: bytes, ext: img.soort });
  }
  function kiesBron(v: string) {
    if (v === "eigen" && !w.eigen) {
      kiezer.click(); // pas als het bestand gelezen is wordt de bron "eigen"
      return;
    }
    w.i.bron = v as WikkelBestand["bron"];
    wijzig();
  }
  function verwijder() {
    w.eigen = null;
    w.fout = null;
    w.i.bron = "patroon";
    wijzig("wis");
  }
  const zet = <K extends keyof WikkelBestand>(k: K, v: WikkelBestand[K]) => {
    w.i[k] = v;
    if (k === "merk") onthoudMerk(String(v));
    wijzig();
  };
</script>

<section class="kaart wikkel bound-venster" aria-label={t("wikkel.vinkje")} data-wikkel>
  <h3>{vul(t("wikkel.kop"), { mm: status.maten.join(" / ") })}</h3>
  {#if status.keuzelijst}
    <label class="rij">{t("wikkel.formaat")}
      <select value={w.i.formaat} onchange={(e) => zet("formaat", e.currentTarget.value)}>
        {#each status.perMaat.find((m) => m.maat === maat)?.formaten ?? [] as f (f.id)}<option value={f.id}>{t(f.naamSleutel as never)}</option>{/each}
      </select></label>
  {/if}
  <label class="veld">{t("wikkel.naam")} <input value={w.i.naam} oninput={(e) => zet("naam", e.currentTarget.value)} /></label>
  <label class="veld">{t("wikkel.jp")} <input value={w.i.jp} oninput={(e) => zet("jp", e.currentTarget.value)} /></label>
  <label class="veld">{t("wikkel.merk")} <input value={w.i.merk} oninput={(e) => zet("merk", e.currentTarget.value)} /></label>

  <div class="rij">
    <label>{t("wikkel.afbeelding")}
      <select value={w.i.bron} onchange={(e) => { kiesBron(e.currentTarget.value); e.currentTarget.value = w.i.bron; }}>
        <option value="patroon">{t("wikkel.bron.patroon")}</option>
        <option value="eigen">{t("wikkel.bron.eigen")}</option>
        <option value="geen">{t("wikkel.bron.geen")}</option>
      </select></label>
    <input bind:this={kiezer} class="verborgen" type="file" accept=".png,.jpg,.jpeg,.svg,image/png,image/jpeg,image/svg+xml" onchange={leesBestand} aria-label={t("wikkel.kies")} />
    {#if w.eigen}<button class="klein" onclick={() => kiezer.click()}>{t("wikkel.kies")}</button>{/if}
  </div>
  {#if w.i.bron === "eigen" && w.eigen}
    <div class="rij">
      <label>{t("wikkel.rugkant")}
        <select value={w.i.rugkant} onchange={(e) => zet("rugkant", e.currentTarget.value as Rugkant)}>{#each KANTEN as k (k)}<option value={k}>{t(`wikkel.kant.${k}`)}</option>{/each}</select></label>
      <button class="klein" onclick={verwijder}>{t("wikkel.verwijder")}</button>
    </div>
    <p class="hint" data-maat>{maatTekst}</p>
  {:else if w.eigen}
    <div class="rij"><button class="klein" onclick={verwijder}>{t("wikkel.verwijder")}</button></div>
  {/if}
  {#if w.fout}<p class="fout" role="alert">{w.fout}</p>{/if}
  {#if diepte && diepte.diepte > diepte.maximaal}<p class="fout" role="status">{vul(t("wikkel.tekeningTeDiep"), { d: getal(diepte.diepte), max: getal(diepte.maximaal) })}</p>{/if}

  <label class="rij"><input type="checkbox" checked={w.i.voorkantRechts} onchange={(e) => zet("voorkantRechts", e.currentTarget.checked)} /> {t("wikkel.voorkantRechts")}</label>
  <label class="rij"><input type="checkbox" checked={w.i.snijlijnen} onchange={(e) => zet("snijlijnen", e.currentTarget.checked)} /> {t("wikkel.snijlijnen")}</label>
  {#if formaat && formaat.stempel.plaatsen.length > 1}
    <label class="rij">{t("wikkel.stempel")}
      <select value={w.i.stempel} onchange={(e) => zet("stempel", e.currentTarget.value as WikkelBestand["stempel"])}>
        {#each formaat.stempel.plaatsen as p (p)}<option value={p}>{t(`wikkel.stempel.${p}`)}</option>{/each}
      </select></label>
  {/if}
  <label class="rij">{t("wikkel.vellen")} <input type="number" min={VELLEN_MIN} max={VELLEN_MAX} step="1" value={w.i.vellen} onchange={zetVellen} data-vellen /></label>

  <label class="rij"><input type="checkbox" checked={w.i.gemengd} onchange={(e) => zet("gemengd", e.currentTarget.checked)} data-gemengd /> {t("wikkel.gemengd")}</label>
  {#if w.i.gemengd}
    <div class="vakken" role="group" aria-label={t("wikkel.gemengd")} style:grid-template-columns={`repeat(${formaat?.vel.kolommen ?? 2}, 1fr)`} data-vakken>
      {#each Array.from({ length: n }, (_, k) => k) as k (k)}
        <button class="vak" class:gekozen={vak === k} aria-pressed={vak === k} onclick={() => (vak = k)} data-vak={k}>
          <b>{vul(t("wikkel.vak"), { n: String(k + 1) })}</b><br />{vakTekst(k)}
        </button>
      {/each}
    </div>
    <fieldset class="vakinhoud">
      <legend>{vul(t("wikkel.vak.kies"), { n: String(vak + 1) })}</legend>
      <label class="veld">{t("wikkel.vak.patroon")}
        <select value={vakKeuze(vak).patroon ?? ""} onchange={(e) => zetVak(vak, { patroon: e.currentTarget.value || null })}>
          <option value="">{t("wikkel.vak.geladen")}</option>
          {#each patronen as p (p.naam)}<option value={p.naam}>{p.titel}</option>{/each}
        </select></label>
      <label class="veld">{t("wikkel.naam")} <input value={vakKeuze(vak).naam ?? ""} placeholder={w.i.naam} oninput={(e) => zetVak(vak, { naam: e.currentTarget.value || null })} /></label>
      <label class="veld">{t("wikkel.jp")} <input value={vakKeuze(vak).jp ?? ""} placeholder={w.i.jp} oninput={(e) => zetVak(vak, { jp: e.currentTarget.value || null })} /></label>
      <label class="veld">{t("wikkel.afbeelding")}
        <select value={vakKeuze(vak).bron ?? ""} onchange={(e) => zetVak(vak, { bron: (e.currentTarget.value || null) as WikkelBestand["bron"] | null })}>
          <option value="">{t(`wikkel.bron.${w.i.bron}`)}</option>
          <option value="patroon">{t("wikkel.bron.patroon")}</option>
          {#if w.eigen}<option value="eigen">{t("wikkel.bron.eigen")}</option>{/if}
          <option value="geen">{t("wikkel.bron.geen")}</option>
        </select></label>
      <button class="klein" onclick={kopieerVak}>{t("wikkel.vak.kopieer")}</button>
    </fieldset>
    {#each meldingen as m (m.vak)}<p class="fout" role="status">{vul(t("wikkel.vak.ontbreekt"), { naam: m.naam, n: String(m.vak) })}</p>{/each}
  {/if}

  <label class="rij"><input type="checkbox" checked={w.i.dubbelzijdig} onchange={(e) => { zet("dubbelzijdig", e.currentTarget.checked); if (!e.currentTarget.checked) kant = "buiten"; }} data-dubbelzijdig /> {t("wikkel.dubbelzijdig")}</label>
  {#if w.i.dubbelzijdig}
    <p class="hint">{t("wikkel.da.dubbel")}</p>
    {#if binnenControle && !binnenControle.past}
      <p class="fout" role="alert" data-past-niet>{vul(t("wikkel.naaiPastNiet"), { n: binnenControle.slecht.map((x) => x.stappen).join(", ") })}</p>
    {/if}
  {/if}

  <h4>{t("wikkel.voorbeeld")}</h4>
  {#if w.i.dubbelzijdig}
    <div class="rij" role="group" aria-label={t("wikkel.voorbeeld")}>
      <button class="klein" aria-pressed={kant === "buiten"} onclick={() => (kant = "buiten")}>{t("wikkel.buiten")}</button>
      <button class="klein" aria-pressed={kant === "binnen"} onclick={() => (kant = "binnen")} data-binnen>{t("wikkel.binnen")}</button>
    </div>
  {/if}
  <div class="vel" aria-label={t("wikkel.voorbeeld")} data-vel>{@html svg}</div>
  <p class="hint">{t("wikkel.uitleg")}</p>
  <p class="hint">{t("wikkel.afdrukUitleg")}</p>
  <button onclick={drukaf}>{t("wikkel.afdrukken")}</button>
</section>

<style>
  .wikkel .veld {
    display: flex;
    flex-direction: column;
    gap: 0.1rem;
    margin: 0.3rem 0;
  }
  .wikkel .veld input {
    max-width: 100%;
  }
  .rij {
    display: flex;
    gap: 0.5rem;
    align-items: center;
    flex-wrap: wrap;
    margin: 0.3rem 0;
  }
  .vakken {
    display: grid;
    gap: 0.25rem;
    margin: 0.3rem 0;
    max-width: 22rem;
  }
  .vak {
    text-align: left;
    /* K1: twee regels tekst; niet de vaste hoogte van een knop in een klein venster (klasse bound-venster) */
    height: auto;
    padding: 0.3rem;
    font-size: 0.8rem;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .vak.gekozen {
    outline: 2px solid var(--inkt);
  }
  .vakinhoud {
    margin: 0.3rem 0;
    border: 1px solid var(--rand);
  }
  .verborgen {
    display: none;
  }
  .vel {
    border: 1px solid var(--rand);
    max-width: 22rem;
    /* IN2: het wikkelvel is een vel: altijd licht */
    background: var(--vel);
  }
  .vel :global(svg) {
    width: 100%;
    height: auto;
    display: block;
  }
  .hint {
    color: var(--inkt-70);
    font-size: 0.8rem;
    overflow-wrap: anywhere;
  }
  .fout {
    color: var(--inkt);
    border-left: 2px solid var(--vermiljoen);
    padding-left: 6px;
  }
  h4 {
    margin: 0.6rem 0 0.2rem;
    font-size: 0.85rem;
  }
</style>
