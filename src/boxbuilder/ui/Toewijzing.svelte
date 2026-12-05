<script lang="ts">
  // H16.4: papier toewijzen per bekledingsvlak (gegroepeerd), meer vlakken tegelijk (Shift / Ctrl),
  // sjablonen (één klik) en het penseel in 3D (F4). Status per vlak uit de papierindeling (H16.5).
  import { staat } from "./staat.svelte";
  import { t } from "../../i18n/taal.svelte";
  import type { Sleutel } from "../../i18n";
  import type { Bekledingslaag } from "../kern/ontwerp";
  import type { PapierPerVlak } from "../kern/bekleding/papier";
  import { aantalLades, alleLades, draaiVan, laagVoor, pasSjabloonToe, perLade, sjablonenVoor, wijsToe, zetDraai, type Sjabloon } from "../kern/bekleding/toewijzing";
  import { normaliseerDraai } from "../kern/bekleding/papieruv";
  import { VLAKGROEPEN, type Bekledingsvlak } from "../kern/bekleding/vlakken";
  import type { Papierstatus } from "../kern/papier";
  import { vlakNaam } from "./namen";
  import { palet, penseelOpVlak } from "../kern/bekleding/palet";

  let { vlakken, resultaten, nietBekleed }: { vlakken: Bekledingsvlak[]; resultaten: PapierPerVlak[]; nietBekleed: string[] } = $props();

  const o = $derived(staat.ontwerp);
  // H16.6: de keuzelijst volgt het palet (vaste rollen eerst)
  const soorten = $derived(palet(o));
  let gekozen = $state<string[]>([]);
  let laatste: string | null = null;


  const status = $derived(Object.fromEntries(resultaten.flatMap((r) => r.vlakken.map((v) => [v.vlak, v.status]))) as Record<string, Papierstatus>);
  const kleur = (id: string | null | undefined) => soorten.find((p) => p.id === id)?.kleur;

  /** H16.4, punt 2: klik = één vlak; Ctrl = erbij of eraf; Shift = een reeks. */
  function kies(id: string, e: MouseEvent) {
    // PS5: het penseel werkt ook in de lijst "Toewijzen"
    if (staat.penseel) {
      staat.ontwerp = penseelOpVlak($state.snapshot(staat.ontwerp) as typeof o, id, staat.penseel);
      return;
    }
    const ids = vlakken.map((v) => v.id);
    if (e.shiftKey && laatste) {
      const [a, b] = [ids.indexOf(laatste), ids.indexOf(id)].sort((x, y) => x - y);
      gekozen = [...new Set([...gekozen, ...ids.slice(a!, b! + 1)])];
    } else if (e.ctrlKey || e.metaKey) {
      gekozen = gekozen.includes(id) ? gekozen.filter((x) => x !== id) : [...gekozen, id];
    } else gekozen = gekozen.length === 1 && gekozen[0] === id ? [] : [id];
    laatste = id;
  }

  function zetPapier(ids: string[], papier: string) {
    staat.ontwerp = wijsToe($state.snapshot(staat.ontwerp) as typeof o, ids, papier === "" ? null : papier);
  }

  function zetMethode(id: string, methode: Bekledingslaag["methode"]) {
    const oud = laagVoor(o, id);
    staat.ontwerp = wijsToe($state.snapshot(staat.ontwerp) as typeof o, [id], oud?.papier ?? null);
    const laag = laagVoor(staat.ontwerp, id);
    if (laag) laag.methode = methode;
  }

  // PO5 (H26, plan 0.8.2): de draai van een bibliotheekpapier (alleen 3D, PO6)
  const bibliotheek = (papier: string | null | undefined) => !!soorten.find((p) => p.id === papier)?.bibliotheek;
  function draai(id: string, stap: number) {
    staat.ontwerp = zetDraai($state.snapshot(staat.ontwerp) as typeof o, id, normaliseerDraai(draaiVan(o, id) + stap));
  }

  function sjabloon(s: Sjabloon) {
    staat.ontwerp = pasSjabloonToe($state.snapshot(staat.ontwerp) as typeof o, s);
  }

  // K14: "Per lade" / "Alle lades"
  function wisselLades() {
    const huidig = $state.snapshot(staat.ontwerp) as typeof o;
    staat.ontwerp = huidig.ladesApart ? alleLades(huidig) : perLade(huidig);
  }

  const groepen = $derived(VLAKGROEPEN.map((g) => ({ groep: g, vlakken: vlakken.filter((v) => v.groep === g) })).filter((g) => g.vlakken.length > 0));
  const methodeKeuze = (v: Bekledingsvlak) => v.type === "bak-buiten" || v.type === "bak-buiten-zonder-bodem" || v.type === "deksel-buiten";
</script>

<section class="toewijzing" data-testid="toewijzing">
  <h2>{t("papier.toewijzen")}</h2>

  <div class="sjablonen" role="group" aria-label={t("papier.sjablonen")}>
    {#each sjablonenVoor(vlakken) as s (s)}
      <button class="klein" onclick={() => sjabloon(s)}>{t(`sjabloon.${s}` as Sleutel)}</button>
    {/each}
  </div>


  {#each groepen as g (g.groep)}
    <h3>{t(`vlakgroep.${g.groep}` as Sleutel)}
      {#if g.groep === "lade" && (o.ladesApart || aantalLades(vlakken) > 1)}
        <!-- K14: standaard "Alle lades"; "Per lade" geeft elke lade een eigen toewijzing -->
        <button class="lades" data-testid="per-lade" onclick={wisselLades}>{o.ladesApart ? t("papier.alleLades") : t("papier.perLade")}</button>
      {/if}
    </h3>
    <ul>
      {#each g.vlakken as v (v.id)}
        {@const laag = laagVoor(o, v.id)}
        <li class:gekozen={gekozen.includes(v.id)} data-vlak={v.id}>
          <button class="naam" onclick={(e) => kies(v.id, e)} aria-pressed={gekozen.includes(v.id)}>
            <span class="stip" style:background={kleur(laag?.papier) ?? "var(--inkt-30)"}></span>{vlakNaam(v.id)}
          </button>
          <select value={laag?.papier ?? ""} aria-label={`${t("papier.soort")} ${vlakNaam(v.id)}`}
            onchange={(e) => zetPapier(gekozen.includes(v.id) ? gekozen : [v.id], e.currentTarget.value)}>
            <option value="">{t("papier.geen")}</option>
            {#each soorten as p (p.id)}<option value={p.id}>● {p.naam}</option>{/each}
          </select>
          {#if methodeKeuze(v) && laag?.papier}
            <select value={laag.methode} aria-label={t("papier.methode")} onchange={(e) => zetMethode(v.id, e.currentTarget.value as Bekledingslaag["methode"])}>
              {#each ["automatisch", "kruis", "band", "strook", "stuk"] as m (m)}<option value={m}>{t(`methode.${m}` as Sleutel)}</option>{/each}
            </select>
          {/if}
          {#if bibliotheek(laag?.papier)}
            <span class="draai" role="group" aria-label={t("papier.draai")} data-testid="toewijzing-draai">
              <button class="klein" title={t("papier.draaiLinks")} aria-label={t("papier.draaiLinks")} onclick={() => draai(v.id, -90)}>⟲</button>
              <button class="klein" title={t("papier.draaiRechts")} aria-label={t("papier.draaiRechts")} onclick={() => draai(v.id, 90)}>⟳</button>
              <span class="hoek">{draaiVan(o, v.id)}°</span>
            </span>
          {/if}
          {#if status[v.id]}<span class={`status ${status[v.id]}`}>{t(`status.${status[v.id]}` as Sleutel)}</span>{/if}
        </li>
      {/each}
    </ul>
  {/each}

  {#if gekozen.length > 1}
    <p class="meer">{t("papier.meerGekozen").replace("{n}", String(gekozen.length))}</p>
  {/if}
  {#each nietBekleed as id (id)}
    <p class="melding">{t("papier.nietBekleed").replace("{vlak}", vlakNaam(id))}</p>
  {/each}
</section>

<style>
  .toewijzing {
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
    font-size: 0.8rem;
    margin-top: 0.8rem;
  }
  h2 {
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--inkt-55);
    margin: 0;
  }
  h3 {
    font-size: 0.72rem;
    color: var(--inkt-55);
    margin: 0.4rem 0 0;
  }
  ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  li {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.25rem;
    padding: 0.1rem 0.15rem;
    border-radius: 3px;
  }
  li.gekozen {
    background: var(--hover);
  }
  .naam {
    border: none;
    background: none;
    padding: 0;
    flex: 1;
    text-align: left;
    font-size: 0.8rem;
  }
  select {
    font-size: 0.75rem;
    max-width: 8.5rem;
  }
  .stip {
    display: inline-block;
    width: 0.7rem;
    height: 0.7rem;
    border-radius: 50%;
    border: 1px solid var(--rand);
    margin-right: 0.3rem;
    vertical-align: -0.1rem;
  }
  .sjablonen,
  .penseel {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem;
    align-items: center;
  }
  .klein {
    font-size: 0.72rem;
    padding: 0.15rem 0.4rem;
  }
  .stipknop.aan {
    outline: 2px solid var(--vermiljoen);
  }
  .status {
    font-size: 0.68rem;
    padding: 0 0.3rem;
    border-radius: 2px;
    background: var(--hover);
    color: var(--inkt);
  }
  .status.krap {
    background: var(--verm-zacht);
    color: var(--vermiljoen);
  }
  .status.past-niet {
    background: var(--verm-zacht);
    color: var(--vermiljoen);
  }
  .status.geen-maat {
    background: var(--hover);
    color: var(--inkt-70);
  }
  .melding {
    color: var(--vermiljoen);
    margin: 0;
  }
  .meer {
    color: var(--inkt-55);
    margin: 0;
  }
  .lades {
    margin-left: 0.5rem;
    font-size: 0.7rem;
    padding: 0.05rem 0.4rem;
    text-transform: none;
    letter-spacing: 0;
  }
  .draai {
    display: inline-flex;
    gap: 2px;
    align-items: center;
    font-size: 0.75rem;
  }
</style>
