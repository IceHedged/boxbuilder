<script lang="ts">
  // H27, 27.31 EG2, EG3 (V534, V535, V562, V563, V579; 0.9.6, stap D): het venster "Eigen modules": de lijst van de
  // bibliotheek met per module haar naam en de netto maat van haar cel. Een klik op de naam kiest de module om te
  // plaatsen (de geest in 3D, de klik op een lege cel: Studio.svelte); hernoemen; weghalen met een bevestiging; export
  // (één module of alles) en import met een bestandsvenster. Een bestand dat beschadigd of nieuwer is: de melding met
  // reden en remedie, en wat er met het bestand gebeurt. Elke weigering staat in het venster (AR10).
  import { t, taal } from "../../../i18n/taal.svelte";
  import { getal, vul } from "../../../i18n";
  import Icoon from "../../../gedeeld/ui/raam/Icoon.svelte";
  import Knop from "../../../gedeeld/ui/raam/Knop.svelte";
  import { rompModuleReden } from "../../kern/modulair/eigen-romp";
  import { MODULE_NAAM_MAX, type EigenModule } from "../../kern/modulair/eigen-module";
  import { kiesEnLees, kiesEnSchrijf } from "../bestanden";
  import { staat } from "../staat.svelte";
  import { weigerTekst } from "../namen";
  import { alleenLezen, eigen, exportTekst, importTekst, laadModules, moduleMeldingTekst, wijzigModules } from "../eigenmodules.svelte";

  /** `kan`: null als er geplaatst kan worden, anders de reden (geen modulaire doos, vrij tekenen). */
  let { kan = null }: { kan?: string | null } = $props();

  let fout = $state("");
  let bericht = $state("");
  let weg = $state<EigenModule | null>(null);
  let hernoem = $state<{ id: string; naam: string } | null>(null);

  $effect(() => {
    void laadModules();
  });
  const modules = $derived(eigen.bibliotheek.modules);
  const slot = $derived(alleenLezen());
  const g = (x: number) => getal(taal.huidig, Math.round(x * 10) / 10);
  const maat = (m: EigenModule) => `${g(m.maat.lengte)} × ${g(m.maat.breedte)} × ${g(m.maat.hoogte)}`;
  /** 27.35, MO6 (0.9.12): de soort: een cel, of een romp met hoeveel rompen zij is. */
  const soort = (m: EigenModule) => {
    const n = Object.keys(m.romp?.opbouw.knopen ?? {}).length;
    return n === 0 ? t("box.rompModule.soort.cel") : n === 1 ? t("box.rompModule.soort.romp") : vul(t("box.rompModule.soort.rompen"), { n: String(n) });
  };
  /** MO6: een romp is alleen te plaatsen in de opbouw van haar eigen vorm; elders is zij grijs met de reden. */
  const reden = (m: EigenModule): string | null => {
    const w = rompModuleReden(staat.ontwerp, m);
    return w ? weigerTekst(w) : kan;
  };
  const nu = $derived(modules.find((m) => m.id === eigen.plaats));
  $effect(() => {
    // MO6: een ander ontwerp waar de gekozen romp niet kan: het plaatsen stopt
    if (nu?.romp && rompModuleReden(staat.ontwerp, nu)) eigen.plaats = null;
  });
  /** EG3: de meldingen van het bestand zelf (een module die niet gelezen is, een nieuwer of een beschadigd bestand). */
  const staatMeldingen = $derived(eigen.bibliotheek.meldingen.map(moduleMeldingTekst));
  const zeg = (f: string, b = "") => ((fout = f), (bericht = b));

  function kies(m: EigenModule) {
    zeg("");
    const niet = reden(m);
    if (niet) {
      fout = niet;
      return;
    }
    eigen.zweef = "";
    eigen.plaats = eigen.plaats === m.id ? null : m.id;
  }
  /** EG3 (V563): een bibliotheek van een nieuwere versie wordt niet geschreven: de weigering met reden en remedie. */
  function magSchrijven(): boolean {
    if (!slot) return true;
    zeg(weigerTekst(slot));
    return false;
  }
  async function hernoemNu() {
    if (!hernoem) return;
    const uit = await wijzigModules((o) => o.hernoem(hernoem!.id, hernoem!.naam));
    if ("reden" in uit) return zeg(weigerTekst(uit));
    hernoem = null;
    zeg("", onleesbaar(uit));
  }
  async function verwijderNu() {
    if (!weg) return;
    const m = weg;
    weg = null;
    const uit = await wijzigModules((o) => o.verwijder(m.id));
    if ("reden" in uit) return zeg(weigerTekst(uit));
    zeg("", [vul(t("box.module.weggehaald"), { naam: m.naam }), onleesbaar(uit)].filter(Boolean).join(" "));
  }
  const onleesbaar = (uit: { onleesbaar?: string }) => (uit.onleesbaar ? vul(t("box.module.onleesbaarBewaard"), { naam: uit.onleesbaar }) : "");
  /** EG3: export als JSON, één module of alles; het bestandsvenster van de app (in de browser een download). */
  async function exporteer(m?: EigenModule) {
    zeg("");
    try {
      const pad = await kiesEnSchrijf(await exportTekst(m ? [m.id] : undefined), m ? m.naam : t("box.module.exportNaam"), t("box.module.filter"), "json");
      if (pad !== null) bericht = pad ? vul(t("box.module.geexporteerd"), { pad }) : t("box.module.geexporteerdDownload");
    } catch {
      fout = weigerTekst({ reden: "weiger.moduleExport.reden", remedie: "weiger.moduleExport.remedie" });
    }
  }
  /** EG3: import van een export: elke gelezen module komt erbij; wat niet gelezen is, wordt gemeld; het bestand blijft. */
  async function importeer() {
    zeg("");
    if (!magSchrijven()) return;
    let tekst: string | null;
    try {
      tekst = await kiesEnLees(t("box.module.filter"), "json");
    } catch {
      return zeg(weigerTekst({ reden: "weiger.moduleImport.reden", remedie: "weiger.moduleImport.remedie" }));
    }
    if (tekst === null) return;
    const voor = new Set(modules.map((m) => m.id));
    const uit = await wijzigModules((o) => o.importeer(tekst));
    if ("reden" in uit) return zeg(weigerTekst(uit));
    const erbij = uit.bibliotheek.modules.filter((m) => !voor.has(m.id)).length;
    const regel = [importTekst(erbij, uit.meldingen), onleesbaar(uit)].filter(Boolean).join(" ");
    // niets geïmporteerd of iets overgeslagen: een waarschuwing; anders een bericht
    if (erbij === 0 || uit.meldingen.length) zeg(regel);
    else zeg("", regel);
  }
  const richt = (el: HTMLInputElement) => (el.focus(), el.select());
</script>

<div class="modules" data-modules data-modules-staat={eigen.bibliotheek.staat}>
  {#each staatMeldingen as m, i (i)}
    <p class="melding" role="alert" data-modules-melding><Icoon naam="waarschuwing" maat={14} accent />{m}</p>
  {/each}

  {#if eigen.geladen && !modules.length}
    <p class="zacht" data-modules-leeg>{t("box.module.leeg")}</p>
  {/if}
  <ul class="lijst" data-modules-lijst>
    {#each modules as m (m.id)}
      <li data-module={m.id}>
        {#if hernoem?.id === m.id}
          <form class="hernoem" data-module-hernoem-vorm onsubmit={(e) => { e.preventDefault(); void hernoemNu(); }}>
            <input type="text" aria-label={t("box.module.naam")} bind:value={hernoem.naam} maxlength={MODULE_NAAM_MAX} use:richt onkeydown={(e) => { e.stopPropagation(); if (e.key === "Escape") hernoem = null; }} />
            <button type="submit" class="chip hoofd" data-module-hernoem-nu>{t("box.module.ok")}</button>
            <button type="button" class="chip" onclick={() => (hernoem = null)}>{t("box.module.annuleren")}</button>
          </form>
        {:else}
          <!-- EG1 (0.9.6, stap D; V581): een lange naam is in de lijst afgekapt: de tip begint met de hele naam -->
          <button type="button" class="chip naam" class:grijs={!!reden(m)} aria-pressed={eigen.plaats === m.id} aria-disabled={reden(m) ? "true" : undefined} data-module-kies data-module-naam={m.naam} data-tip={`${m.naam} · ${reden(m) ?? t(m.romp ? "box.rompModule.kiesTip" : "box.module.kiesTip")}`} onclick={() => kies(m)}>{m.naam}</button>
          <span class="maat" data-module-soort={m.romp ? "romp" : "cel"}>{soort(m)}</span>
          <span class="maat" data-module-maat data-tip={t(m.romp ? "box.rompModule.maatTip" : "box.module.maatTip")}>{maat(m)}</span>
          <span class="knoppen">
            <Knop icoon="rename" tip={t("box.module.hernoemen")} grijs={slot ? weigerTekst(slot) : null} maat={22} icoonMaat={14} data-module-hernoem onclick={() => { zeg(""); weg = null; hernoem = { id: m.id, naam: m.naam }; }} />
            <Knop icoon="export" tip={t("box.module.exporteren")} maat={22} icoonMaat={14} data-module-export onclick={() => void exporteer(m)} />
            <Knop icoon="delete" tip={t("box.module.weghalen")} grijs={slot ? weigerTekst(slot) : null} maat={22} icoonMaat={14} data-module-weg onclick={() => { zeg(""); hernoem = null; weg = m; }} />
          </span>
        {/if}
      </li>
    {/each}
  </ul>

  {#if weg}
    <div class="vraag" role="alertdialog" aria-label={t("box.module.weghalen")} data-module-bevestig>
      <span>{vul(t("box.module.wegVraag"), { naam: weg.naam })}</span>
      <span class="zacht">{t("box.module.wegGevolg")}</span>
      <span class="rij">
        <button type="button" class="chip hoofd" data-module-weg-ja onclick={() => void verwijderNu()}>{t("box.module.wegJa")}</button>
        <button type="button" class="chip" data-module-weg-nee onclick={() => (weg = null)}>{t("box.module.annuleren")}</button>
      </span>
    </div>
  {/if}

  {#if eigen.plaats}
    <p class="melding" role="status" data-modules-hulp><Icoon naam="modules" maat={14} />{t(nu?.romp ? "box.rompModule.hulp" : "box.module.plaatsHulp")}</p>
    {#if eigen.zweef}<p class="melding" role="alert" data-modules-zweef><Icoon naam="waarschuwing" maat={14} accent />{eigen.zweef}</p>{/if}
  {/if}
  {#if fout}<p class="melding" role="alert" data-modules-fout><Icoon naam="waarschuwing" maat={14} accent />{fout}</p>{/if}
  {#if bericht}<p class="melding" role="status" data-modules-bericht><Icoon naam="goed" maat={14} />{bericht}</p>{/if}

  <div class="rij onder">
    <button type="button" class="chip" class:grijs={!!slot} aria-disabled={slot ? "true" : undefined} data-modules-import data-tip={slot ? weigerTekst(slot) : undefined} onclick={() => void importeer()}>{t("box.module.importeren")}</button>
    <button type="button" class="chip" data-modules-export-alles disabled={!modules.length} onclick={() => void exporteer()}>{t("box.module.exporteerAlles")}</button>
  </div>
</div>

<style>
  .modules {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .lijst {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 3px;
    max-height: 260px;
    overflow-y: auto;
  }
  li {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .naam {
    flex: 1 1 auto;
    min-width: 0;
    text-align: left;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .maat {
    flex: none;
    color: var(--inkt-55);
    font-variant-numeric: tabular-nums;
  }
  .knoppen {
    display: inline-flex;
    flex: none;
  }
  .hernoem {
    display: flex;
    gap: 4px;
    flex: 1;
  }
  .hernoem input {
    flex: 1;
    min-width: 0;
  }
  input {
    font: inherit;
    padding: 2px 4px;
    /* CT2: de rand van een invoerveld; in licht --rand, zoals het was (TH9) */
    border: 1px solid var(--veld-rand);
    background: var(--papier);
    color: var(--inkt);
  }
  .rij {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }
  .onder {
    padding-top: 6px;
    border-top: 1px solid var(--rand);
  }
  .chip {
    padding: 2px 8px;
    border: 1px solid var(--rand);
    background: var(--papier);
    color: var(--inkt);
    font: inherit;
    cursor: pointer;
  }
  .chip[aria-pressed="true"],
  .chip.hoofd {
    background: var(--inkt);
    color: var(--papier);
    border-color: var(--inkt);
  }
  .chip.grijs,
  .chip:disabled {
    opacity: 0.45;
    cursor: default;
  }
  .vraag {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 6px;
    border: 1px solid var(--rand);
  }
  .zacht {
    margin: 0;
    color: var(--inkt-55);
  }
  .melding {
    display: flex;
    gap: 6px;
    align-items: flex-start;
    margin: 0;
    line-height: 1.35;
  }
  .melding :global(svg) {
    flex: none;
    margin-top: 2px;
  }
</style>
