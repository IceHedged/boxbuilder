<script lang="ts">
  // H24, GB2 (plan 0.6): paneel "Grijsbord": de beschikbare formaten (standaard A5 en A4), "Formaat toevoegen" met
  // breedte × hoogte, naam, looprichting en voorraad. Het ontwerp bewaart de gekozen lijst; de app onthoudt de
  // eigen formaten (localStorage) als begin voor een volgend ontwerp. Daaronder de indeling: aantal vellen per formaat.
  import { getal, vul } from "../../i18n";
  import { taal, t } from "../../i18n/taal.svelte";
  import { grijsbordKeuze, grijsbordPerDikte, STANDAARD_FORMATEN, type Grijsbordformaat } from "../kern/kartonindeling";
  import type { Stuklijst } from "../kern/stuklijst";
  import { staat } from "./staat.svelte";
  import Keuzelijst from "../../gedeeld/ui/raam/Keuzelijst.svelte";
  import Looprichtingkeuze from "./Looprichtingkeuze.svelte";
  import { herzien } from "../kern/herzien";

  let { stuklijst }: { stuklijst: Stuklijst } = $props();
  const g = (w: number) => getal(taal.huidig, w);
  const SLEUTEL = "boxbuilder.grijsbordFormaten";

  function appLijst(): Grijsbordformaat[] {
    try {
      const x = JSON.parse(localStorage.getItem(SLEUTEL) ?? "null") as Grijsbordformaat[] | null;
      return Array.isArray(x) && x.length ? x : [...STANDAARD_FORMATEN];
    } catch {
      return [...STANDAARD_FORMATEN];
    }
  }

  const formaten = $derived<Grijsbordformaat[]>(staat.ontwerp.grijsbord?.formaten?.length ? staat.ontwerp.grijsbord.formaten : [...STANDAARD_FORMATEN]);
  // GB8, GB13 (plan 0.6.1): formaat (A5 met A4 als nodig, A4 of een eigen formaat) en velrand
  const keuze = $derived(grijsbordKeuze(staat.ontwerp.grijsbord, staat.ontwerp.template, staat.ontwerp.looprichting));
  const indeling = $derived(grijsbordPerDikte(stuklijst, keuze.formaten, keuze.instelling));
  function zetSamen(aan: boolean): void {
    const { samenPlaatsen: _oud, ...rest } = staat.ontwerp.grijsbord ?? {};
    staat.ontwerp = { ...staat.ontwerp, grijsbord: aan ? rest : { ...rest, samenPlaatsen: false } };
  }
  function zetKeuze(veld: "formaat" | "velrand", waarde: string | number): void {
    staat.ontwerp = { ...staat.ontwerp, grijsbord: { ...(staat.ontwerp.grijsbord ?? {}), [veld]: waarde } };
  }
  // H27.23, LP1 (V309: alleen modulair en magneetdoos): de looprichting per kartondeel; de app kiest vrij (V304)
  const kartonCodes = $derived(herzien(staat.ontwerp) ? [...new Set([...stuklijst.karton, ...stuklijst.vrij].filter((r) => r.aantal > 0).map((r) => r.code))] : []);
  const telling = $derived(
    indeling.map((x) => {
      const tel = new Map<string, number>();
      for (const v of x.vellen) tel.set(v.naam, (tel.get(v.naam) ?? 0) + 1);
      return { dikte: x.dikte, vellen: [...tel].map(([n, k]) => `${k} × ${n}`).join(", "), meldingen: x.meldingen };
    }),
  );

  function zet(lijst: Grijsbordformaat[]): void {
    staat.ontwerp = { ...staat.ontwerp, grijsbord: { ...(staat.ontwerp.grijsbord ?? {}), formaten: lijst } };
    try {
      localStorage.setItem(SLEUTEL, JSON.stringify(lijst));
    } catch {
      /* geen opslag: alleen in het ontwerp */
    }
  }

  let naam = $state("");
  let breedte = $state(500);
  let hoogte = $state(350);
  let looprichting = $state<"lang" | "kort">("lang");
  let voorraad = $state<number | null>(null);

  function voegToe(): void {
    if (!(breedte > 0 && hoogte > 0)) return;
    const basis = staat.ontwerp.grijsbord?.formaten?.length ? staat.ontwerp.grijsbord.formaten : appLijst();
    const nieuw: Grijsbordformaat = { naam: naam.trim() || `${g(breedte)} × ${g(hoogte)}`, breedte, hoogte, ...(looprichting === "kort" ? { looprichting } : {}), ...(voorraad ? { voorraad } : {}) };
    zet([...basis, nieuw]);
    naam = "";
  }
</script>

<section class="grijsbord" data-testid="grijsbord">
  <h3>{t("grijsbord.kop")}</h3>
  <p class="uitleg">{t("grijsbord.uitleg")}</p>
  <label>{t("grijsbord.formaat")}
    <Keuzelijst testid="grijsbord-formaat" label={t("grijsbord.formaat")} waarde={staat.ontwerp.grijsbord?.formaat ?? "standaard"} kies={(w) => zetKeuze("formaat", w)}
      opties={[
        { waarde: "standaard", tekst: t("grijsbord.formaatStandaard") },
        { waarde: "A4", tekst: t("grijsbord.formaatA4") },
        ...formaten.filter((f) => f.naam !== "A5" && f.naam !== "A4").map((f) => ({ waarde: f.naam, tekst: f.naam })),
      ]} />
  </label>
  <label>{t("grijsbord.velrand")}
    <Keuzelijst testid="grijsbord-velrand" label={t("grijsbord.velrand")} waarde={String(staat.ontwerp.grijsbord?.velrand ?? 0)} kies={(w) => zetKeuze("velrand", Number(w))}
      opties={[0, 2, 5].map((r) => ({ waarde: String(r), tekst: `${r} mm` }))} />
  </label>
  <!-- SM21 (H5.1): schuine delen samen plaatsen; ontbreekt = aan, uit = de indeling van 0.8.2 -->
  <label data-tip={t("indeling.samenPlaatsenUitleg")}>
    <input type="checkbox" data-testid="grijsbord-samen" checked={staat.ontwerp.grijsbord?.samenPlaatsen !== false} onchange={(e) => zetSamen(e.currentTarget.checked)} />
    {t("indeling.samenPlaatsen")}
  </label>
  <ul>
    {#each formaten as f, i (i)}
      <li data-formaat={f.naam}>
        <span>{f.naam} – {g(f.breedte)} × {g(f.hoogte)}{f.looprichting === "kort" ? ` (${t("grijsbord.kort")})` : ""}{f.voorraad ? ` · ${t("grijsbord.voorraad")} ${f.voorraad}` : ""}</span>
        {#if formaten.length > 1}
          <button type="button" onclick={() => zet(formaten.filter((_, j) => j !== i))}>{t("grijsbord.weg")}</button>
        {/if}
      </li>
    {/each}
  </ul>
  {#if staat.ontwerp.grijsbord}
    <button type="button" onclick={() => (staat.ontwerp = { ...staat.ontwerp, grijsbord: undefined })}>{t("grijsbord.standaard")}</button>
  {/if}
  <form onsubmit={(e) => (e.preventDefault(), voegToe())}>
    <label>{t("grijsbord.naam")} <input bind:value={naam} data-testid="grijsbord-naam" /></label>
    <label>{t("grijsbord.breedte")} <input type="number" min="1" bind:value={breedte} data-testid="grijsbord-breedte" /></label>
    <label>{t("grijsbord.hoogte")} <input type="number" min="1" bind:value={hoogte} data-testid="grijsbord-hoogte" /></label>
    <label
      >{t("grijsbord.looprichting")}
      <Keuzelijst label={t("grijsbord.looprichting")} waarde={looprichting} kies={(w) => (looprichting = w as typeof looprichting)}
        opties={[{ waarde: "lang", tekst: t("grijsbord.lang") }, { waarde: "kort", tekst: t("grijsbord.kort") }]} /></label
    >
    <label>{t("grijsbord.voorraad")} <input type="number" min="0" bind:value={voorraad} /></label>
    <button type="submit" data-testid="grijsbord-toevoegen">{t("grijsbord.toevoegen")}</button>
  </form>
  {#if kartonCodes.length}
    <h4>{t("looprichting.kop")}</h4>
    <p class="uitleg">{t("looprichting.uitleg")}</p>
    <ul class="looprichting" data-testid="looprichting-karton">
      {#each kartonCodes as code (code)}<Looprichtingkeuze sleutel={`karton:${code}`} naam={code} app={null} />{/each}
    </ul>
  {/if}
  {#each telling as x (x.dikte)}
    <p class="telling" data-testid="grijsbord-telling">{vul(t("grijsbord.voorblad"), { vellen: x.vellen, dikte: g(x.dikte) })}</p>
    {#each x.meldingen as m, i (i)}
      <p class="melding" role="status">⚠ {vul(t("melding.groter-vel"), m.waarden)}</p>
    {/each}
  {/each}
</section>

<style>
  .grijsbord ul {
    list-style: none;
    padding: 0;
    margin: 0.3em 0;
  }
  .grijsbord li {
    display: flex;
    justify-content: space-between;
    gap: 0.5em;
  }
  .grijsbord form {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 0.3em;
    margin: 0.4em 0;
  }
  .grijsbord input {
    width: 6em;
  }
  .grijsbord h4 {
    font-size: 0.8rem;
    margin: 0.6em 0 0.2em;
  }
  .uitleg {
    font-size: 0.85em;
    color: var(--inkt-70);
  }
</style>
