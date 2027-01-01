<script lang="ts">
  // H27, 27.31 EG1 (V533, V561, V579; 0.9.6, stap D): "Bewaar als module…" in het venster Opbouw: de gekozen cel met
  // haar inhoud, of (27.35, MO6, 0.9.12) zonder cel de romp van de opbouw waarin gewerkt wordt, komt met een naam in de bibliotheek "Eigen modules". De melding `moduleNietMee` zegt wat niet mee gaat.
  // Een weigering (geen cel, een lege cel, de naam, een bibliotheek die alleen te lezen is, de opslag) staat bij de knop
  // of onder het veld, met reden en remedie (AR10). Het ontwerp verandert niet.
  import { t } from "../../../i18n/taal.svelte";
  import { vul } from "../../../i18n";
  import Icoon from "../../../gedeeld/ui/raam/Icoon.svelte";
  import type { Ontwerp } from "../../kern/ontwerp";
  import { bewaarAlsModule, MODULE_NAAM_MAX } from "../../kern/modulair/eigen-module";
  import { bewaarReden, bewaarRompAlsModule } from "../../kern/modulair/eigen-romp";
  import { rompTekst, weigerTekst } from "../namen";
  import { alleenLezen, eigen, laadModules, moduleMeldingTekst, wijzigModules } from "../eigenmodules.svelte";

  // `reeks`: het nummer van het ontwerp (elk nieuw of geopend ontwerp telt): dezelfde cel in een ander ontwerp is een andere cel
  let { ontwerp, pad, romp: werkromp = null, reeks = 0 }: { ontwerp: Ontwerp; pad: string | null; romp?: string | null; reeks?: number } = $props();

  // 27.35, MO6, BD2 (0.9.12): de romp die in het venster gekozen is, gaat vóór de romp waarin gewerkt wordt
  const romp = $derived(eigen.romp ?? werkromp);

  let open = $state(false);
  let naam = $state("");
  let fout = $state("");
  let bericht = $state("");
  let bezig = $state(false);

  $effect(() => {
    if (!eigen.geladen) void laadModules();
  });
  /** EG1, EG3: waarom de knop grijs is: geen cel, een lege cel, of een bibliotheek van een nieuwere versie. */
  const grijs = $derived(bewaarReden(ontwerp, pad, romp) ?? alleenLezen());
  $effect(() => {
    // een andere cel (of een ander ontwerp): het formulier en de oude meldingen horen bij de vorige
    void pad;
    void romp;
    void reeks;
    open = false;
    fout = "";
    bericht = "";
  });

  function begin() {
    bericht = "";
    if (grijs) {
      fout = weigerTekst(grijs);
      return;
    }
    fout = "";
    naam = "";
    open = true;
  }
  async function bewaar() {
    if (bezig) return;
    const o = $state.snapshot(ontwerp) as Ontwerp;
    const uit = pad !== null ? bewaarAlsModule(o, pad, naam) : bewaarRompAlsModule(o, romp ?? "", naam);
    if ("reden" in uit) {
      fout = weigerTekst(uit);
      return;
    }
    bezig = true;
    const op = await wijzigModules((o) => o.bewaar(uit.module));
    bezig = false;
    if ("reden" in op) {
      fout = weigerTekst(op);
      return;
    }
    fout = "";
    open = false;
    // EG1: wat niet mee ging; EG3 (V579): het bestand dat niet te lezen was, is bewaard onder een andere naam
    bericht = [...uit.meldingen.map(moduleMeldingTekst), ...(op.onleesbaar ? [vul(t("box.module.onleesbaarBewaard"), { naam: op.onleesbaar })] : [])].join(" ");
  }
  const richt = (el: HTMLInputElement) => el.focus();
</script>

<div class="bewaren" data-module-bewaren>
  <div class="rij">
    <button type="button" class="chip" class:grijs={!!grijs} aria-disabled={grijs ? "true" : undefined} data-module-bewaar data-tip={grijs ? weigerTekst(grijs) : undefined} onclick={begin}>{t("box.module.bewaar")}</button>
    <button type="button" class="chip" aria-pressed={eigen.venster} data-modules-open onclick={() => (eigen.venster = !eigen.venster)}>{t("box.module.bibliotheek")}</button>
  </div>
  {#if open}
    <form class="vorm" data-module-vorm onsubmit={(e) => { e.preventDefault(); void bewaar(); }}>
      {#if pad === null && romp !== null}<span data-module-romp>{vul(t("box.rompModule.wat"), { naam: rompTekst(ontwerp, romp) })}</span>{/if}
      <label>{t("box.module.naam")}
        <input type="text" bind:value={naam} maxlength={MODULE_NAAM_MAX} data-module-naam use:richt onkeydown={(e) => { e.stopPropagation(); if (e.key === "Escape") open = false; }} />
      </label>
      <div class="rij">
        <button type="submit" class="chip hoofd" data-module-bewaar-nu disabled={bezig}>{t("box.module.bewaarNu")}</button>
        <button type="button" class="chip" data-module-annuleer onclick={() => { open = false; fout = ""; }}>{t("box.module.annuleren")}</button>
      </div>
    </form>
  {/if}
  {#if fout}<p class="melding" role="alert" data-module-fout><Icoon naam="waarschuwing" maat={14} accent />{fout}</p>{/if}
  {#if bericht}<p class="melding" role="status" data-module-bericht><Icoon naam="goed" maat={14} />{bericht}</p>{/if}
</div>

<style>
  .bewaren {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-top: 8px;
    padding-top: 8px;
    border-top: 1px solid var(--rand);
  }
  .rij {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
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
  .chip.grijs {
    opacity: 0.45;
    cursor: default;
  }
  .vorm {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  label {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  input {
    font: inherit;
    padding: 2px 4px;
    /* CT2: de rand van een invoerveld; in licht --rand, zoals het was (TH9) */
    border: 1px solid var(--veld-rand);
    background: var(--papier);
    color: var(--inkt);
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
