<script lang="ts" module>
  // RP6 (V521, V569; stap D): de melding van het wisselen van basis (`basisMaat`) blijft staan zolang die basis gekozen
  // is, ook als de groep dicht en weer open gaat
  // V580 (stap D): de melding hoort bij de stap van het wisselen: zij staat er tot de volgende wijziging van het ontwerp
  // (`na`: het ontwerp direct na het wisselen), en volgt de taal (de codes, niet de tekst)
  let basisMelding = $state<{ basis: string; na: string; meldingen: { code: string; waarden?: Record<string, string | number> }[] } | null>(null);
</script>

<script lang="ts">
  // H27, bouwplan 0.8.5 MU6: de groepen Basisdoos, Cel en Losse bak in Eigenschappen. Elke wijziging gaat door
  // `pasToe` (MK4, via `doe`): een weigering toont reden en remedie en verandert niets (MB2). Bouwplan 0.8.6, MU17,
  // MU21, MU29: in Cel de soort en de zijden van de drager en de schakelaar van het dek; de groepen Lade, Dek, Deurtje en Greep,
  // elke berekende maat met het slot "berekend" (vrij te geven).
  import Getalveld from "../Getalveld.svelte";
  import Keuzelijst from "../../../gedeeld/ui/raam/Keuzelijst.svelte";
  import { staat } from "../staat.svelte";
  import { t } from "../../../i18n/taal.svelte";
  import { begripVeld } from "../namen";
  import { LADE_KANTEN, ladeIn, plateauIn, STANDAARD_MODULAIR } from "../../kern/modulair/boom";
  import { BASIS } from "../../kern/modulair/basis";
  import { knopMaat } from "../../kern/modulair/grepen";
  import { spelingVanDek } from "../../kern/modulair/cellen";
  import { ETIKET, VOETJES, VULLING } from "../../kern/modulair/boom";
  import { HALVE_MAAN } from "../../kern/bouwstenen/uitsparing";
  import { MAAT_NIVEAU, MAAT_SPELING } from "../../kern/modulair/soorten";
  import { isWeigering, pasToe, pasToeMeldingen, type Gereedschap, type GreepDoel } from "../../kern/modulair/gereedschap";
  import { basisKeuzes, type EtiketStand, type Keuze } from "../../kern/modulair/bediening";
  import type { Kant } from "../../kern/modulair/boom";
  // RP1 (0.9.6, stap D; V574): de keuzes in elke romp (een pad met de naam van de romp), gekeurd op het hele ontwerp
  import { basisInvoer, celIn, celMaat, dekSchakelaar, deurKeuzes, draagvlakVan, dragerKeuzes, greepKeuzes, klepGereedschap, klepKeuzes, klepstopKeuzes, ladeBovenKeuze, ladeKanten, ladesInRomp, losseWandKeuzes, rompKeuzes, vensterKeuzes, acrylspiegelKeuzes, gatKeuzes, plateauKeuzes, voorwerpKeuzes, frontplaatKeuzes, bakKeuzes, ladePlank, vullingKeuzes, voetjesKeuzes, etiketKeuzes, greepDoelen, knopVanCel, ZWENK_HB, type RompNaam } from "../../kern/modulair/romp-bediening";
  import { middenLadeTerug } from "../../kern/modulair/ladetoren";
  // TO1 (0.9.6, stap D; V581): met de scharnierhoek voor noemt de tekst de kant zoals de gebruiker haar ziet
  import { kantInBeeld, scharnierInBeeld } from "../../kern/modulair/romp-bediening";
  import { proefAan } from "../../kern/modulair/register";
  import { weigerTekst } from "../namen";
  import type { Sleutel } from "../../../i18n";
  import type { Ontwerp } from "../../kern/ontwerp";
  import { getal, vul } from "../../../i18n";
  import { taal } from "../../../i18n/taal.svelte";
  import { vouwkartonKeuzes } from "../../kern/modulair/uitsnede-bewerking";
  import { STANDAARD_VOUWKARTON } from "../../kern/vouwkarton";
  import { voegBibliotheekPapierToe } from "../../kern/papierbibliotheek";
  import { bib } from "../bibliotheekopslag.svelte";
  import { uitsnedeEditor } from "./uitsnede-editor.svelte";
  import { voorwerpen } from "../voorwerpen.svelte";
  import type { VrijGat } from "../../kern/modulair/boom";
  import type { UitsnedeVorm } from "../../kern/bouwstenen/vorm";

  // H27.27, VV1, VV5, VV6 (0.9.4): de vormen die Eigenschappen zet (de veelhoek en een SVG: de vorm-editor van de inzet)
  const VORMEN: UitsnedeVorm[] = ["rechthoek", "afgerond", "cirkel", "ovaal"];
  /** IZ5, VM1: een kopie van het voorwerp uit de lijst (geen $state-proxy in het ontwerp); "" of onbekend = geen. */
  const kopieVoorwerp = (id: string) => {
    const v = voorwerpen.lijst.find((x) => x.id === id);
    return v ? ($state.snapshot(v) as typeof v) : null;
  };
  /** VV5: het gat op `index` met een ander veld (vorm, midden, maat), door het gereedschap (MK4). */
  function zetGat(pad: string, index: number, gat: VrijGat) {
    probeer({ soort: "gat", gat, index }, pad, t("box.gat"));
  }

  let { deel, cel, doe, romp = null, kiesRomp, kern = [], gebouwd = null }: { deel: "basisdoos" | "cel" | "lossebak" | "lade" | "dek" | "deurtje" | "greep" | "inzet" | "plateau"; cel: string | null; doe: (g: Gereedschap, pad: string, naam: string) => boolean; romp?: string | null; kiesRomp?: (romp: string) => void;
    /** V580 (stap D): de meldingen van de kern over de basis zelf (een kader van ZN2: de bakken en de armen zijn niet gebouwd), als tekst. */
    kern?: string[];
    /** V580: de rompen die gebouwd zijn (null: alle); een romp die er niet staat, is niet te kiezen. */
    gebouwd?: string[] | null } = $props();

  const PROEF = typeof location === "undefined" ? false : proefAan(location.search);
  /** MB2: de reden van de laatste weigering in deze groep (een grijze chip of een veld buiten de kaders). */
  let fout = $state<string | null>(null);
  /** V574 (2), V580: het veld (of de rij) waar de weigering bij hoort: de reden staat daar direct onder; null: onderaan de groep. */
  let foutBij = $state<string | null>(null);
  function kies(k: Keuze, pad: string, tekst: string, bij: string | null = null) {
    if (k.weigering) (fout = weigerTekst(k.weigering)), (foutBij = bij);
    else if (doe(k.gereedschap, pad, tekst)) fout = null;
  }
  /** Een gereedschap dat niet uit een chip komt: eerst de proef, zodat de reden hier staat (MB2). */
  function probeer(g: Gereedschap, pad: string, tekst: string, bij: string | null = null) {
    const na = pasToe($state.snapshot(o) as Ontwerp, g, pad);
    fout = isWeigering(na) ? weigerTekst(na) : null;
    foutBij = bij;
    if (!fout) doe(g, pad, tekst);
  }
  // SI3 (stap D, V580): de maten van een etiketvak dat er nog niet is (per cel; alleen in het paneel, niet in het ontwerp)
  let etiketVooraf = $state<{ pad: string; venster: { b: number; h: number }; rand: number } | null>(null);
  const voorafVan = (pad: string) => (etiketVooraf?.pad === pad ? { venster: etiketVooraf.venster, rand: etiketVooraf.rand } : undefined);
  /** De plaatsen met een eigen regel voor de weigering (`foutOnder`); elke andere weigering staat onderaan de groep. */
  const BIJ = ["basis", "zwenk-hb", "zwenk-splitpen", "ladetoren-dm", "ladetoren-lade", "ladetoren-ladevak", "ladetoren-greep"];
  /** De weigering van het veld `id` (voor het veld zelf: rood tijdens het typen). */
  const foutVan = (id: string) => (fout && foutBij === id ? fout : undefined);
  // V580: een weigering hoort bij de poging: na de volgende wijziging van het ontwerp (hier of elders) is zij weg
  let ontwerpTekst = "";
  $effect(() => {
    const nu = JSON.stringify(o.modulair ?? null) + JSON.stringify(o.parameters);
    if (ontwerpTekst !== "" && nu !== ontwerpTekst) fout = null;
    ontwerpTekst = nu;
  });

  const g = (n: number) => getal(taal.huidig, Math.round(n * 100) / 100);
  /** MU35, MU39: een vouwkarton uit de bibliotheek komt eerst in het ontwerp (als papiersoort), dan bij de inzet. */
  function kiesVouwkarton(naam: string, pad: string) {
    const k = vouwkartonKeuzes(o, bib.regels).find((x) => x.naam === naam);
    if (!k) return;
    if (k.regel) staat.ontwerp = voegBibliotheekPapierToe($state.snapshot(o) as Ontwerp, k.regel).ontwerp;
    probeer({ soort: "inzetMateriaal", materiaal: naam === STANDAARD_VOUWKARTON.naam ? null : naam }, pad, t("box.inzet.materiaal"));
  }

  const o = $derived(staat.ontwerp);
  const m = $derived(o.modulair ?? STANDAARD_MODULAIR);
  const maat = $derived(cel ? celMaat(o, cel) : undefined);
  const bak = $derived(maat?.bak);
  // bouwplan 0.8.6, B3 (MU22, besluit V2): het draagvlak per steun; verschilt het per zijde, dan het kleinste
  const draagvlak = $derived(cel ? draagvlakVan(o, cel) : []);
  const hoogte = $derived(begripVeld("modulair", MAAT_NIVEAU));
  const speling = $derived(begripVeld("modulair", MAAT_SPELING));
  const niveau = $derived(cel ? celIn(o, cel)?.niveau : undefined);
  // RP1 (stap D, V574): de rompen waarin gewerkt kan worden (leeg bij een doos met één romp) en de invoer van de basis
  const rompen = $derived(deel === "basisdoos" ? rompKeuzes(o, romp) : []);
  const werk = $derived(rompen.find((r) => r.aan));
  const invoer = $derived(deel === "basisdoos" ? basisInvoer(o) : null);
  const rompTekst = (n: RompNaam) => vul(t(n.sleutel), { n: String(n.nummer ?? "") });
  /** RP6 (V521, V569): wisselen van basis: de melding van de kern (`basisMaat`: de maten die hun standaard kregen) blijft in beeld. */
  function kiesBasis(k: Keuze) {
    if (k.weigering) {
      fout = weigerTekst(k.weigering);
      foutBij = "basis";
      return;
    }
    const meldingen = pasToeMeldingen($state.snapshot(o) as Ontwerp, k.gereedschap, "");
    if (!doe(k.gereedschap, "", t(`box.cel.basis.${k.waarde}` as Sleutel))) return;
    fout = null;
    basisMelding = meldingen.length ? { basis: k.waarde, na: JSON.stringify($state.snapshot(staat.ontwerp)), meldingen: meldingen.map((x) => ({ code: x.code, ...(x.waarden ? { waarden: x.waarden as Record<string, string | number> } : {}) })) } : null;
  }
  /** RP6 (V580): een maat in de melding van het wisselen met de naam van haar veld ("Hoogte bakken", "lengte"), niet haar letter. */
  function maatNaam(naam: string): string {
    if (invoer?.soort === "zwenk" && naam === "hb") return t("box.zwenk.hb");
    if (naam === "splitpen") return t("box.zwenk.splitpen");
    if (naam === "dm") return t("box.ladetoren.dm");
    const label = begripVeld(o.template, naam).label;
    return label.startsWith("param.") ? naam : label;
  }
  const basisRegels = $derived(
    basisMelding && basisMelding.basis === m.basis && basisMelding.na === JSON.stringify($state.snapshot(o))
      ? basisMelding.meldingen.map((x) =>
          vul(t(`melding.${x.code}` as Sleutel), Object.fromEntries(Object.entries(x.waarden ?? {}).map(([n, w]) => [n, typeof w === "number" ? g(w) : x.code === "basisMaat" && n === "maten" ? String(w).split(", ").map(maatNaam).join(", ") : w]))),
        )
      : [],
  );
  const lade = $derived(ladeIn(niveau));
  const dek = $derived(niveau?.dek);
  const deur = $derived(niveau?.deur);
  // GP5 (0.9.6, stap D; V578, O-096-8): het deel van de cel waarop Greep en Knop hier werken. Eén deel in de cel: geen
  // keuze (de groep van vóór 0.9.6). Meer delen: het eerste (zoals altijd), tot de gebruiker een ander kiest
  let doelKeuze = $state<{ cel: string; doel: GreepDoel } | null>(null);
  const delen = $derived(deel === "greep" && cel ? greepDoelen(o, cel) : []);
  const greepDeel = $derived(delen.find((d) => doelKeuze?.cel === cel && d.doel === doelKeuze.doel) ?? delen[0]);
  /** Het doel voor het gereedschap: undefined voor het eerste deel van de cel (het gereedschap van vóór 0.9.6, G22). */
  const greepDoel = $derived(greepDeel && greepDeel !== delen[0] ? greepDeel.doel : undefined);
</script>

{#if deel === "basisdoos"}
  <!-- MA2: de soort van de basisdoos; MR15: de schakelaar Deksel bij basis bak -->
  <div class="rij" role="group" aria-label={t("bb.groep.basisdoos")}>
    <!-- MU40 (bouwplan 0.8.7): drie chips; een keuze die een module breekt (MG19) is grijs met de reden -->
    {#each basisKeuzes(o) as k (k.waarde)}
      <!-- TO1, ZN1, LO1, RP6 (0.9.6, stap D; V574): ook Toren · Ladetoren · Zwenkniveaus; `basisRompen` grijs met de reden -->
      <button type="button" class="chip" class:grijs={!!k.weigering} aria-pressed={k.aan} aria-disabled={k.weigering ? "true" : undefined} data-basis={k.waarde}
        data-tip={k.weigering ? weigerTekst(k.weigering) : undefined} onclick={() => kiesBasis(k)}>{t(`box.cel.basis.${k.waarde}`)}</button>
    {/each}
  </div>
  {@render foutOnder("basis")}
  <!-- RP6 (V521, V569): wat het wisselen veranderde -->
  {#each basisRegels as regel, i (i)}<p class="melding" role="status" data-basis-melding>{regel}</p>{/each}
  <!-- ZN2 (V580): een kader van de basis is gebroken (de bakken en de armen zijn niet gebouwd): de reden en de remedie hier, bij de maten -->
  {#each kern as regel, i (i)}<p class="fout" role="alert" data-basis-kern>{regel}</p>{/each}
  {#if invoer?.soort === "zwenk"}
    <!-- ZN1, ZN3 (V525, V529): de hoogte van de zwenkbakken en de doorsnee van de splitpen; door pasToe (één stap) -->
    <Getalveld id="zwenk-hb" heel label={t("box.zwenk.hb")} icoon="b-y" begrip="hoogte" tip={t("box.zwenk.hb.tip")} waarde={invoer.hb.waarde} weigering={foutVan("zwenk-hb")}
      slot={invoer.hb.vrij ? "vrij" : "berekend"} onslot={() => probeer({ soort: "zwenk", hb: invoer.hb.vrij ? null : invoer.hb.waarde }, "", t("box.zwenk.hb"), "zwenk-hb")}
      onwijzig={(w) => w !== undefined && probeer({ soort: "zwenk", hb: w === ZWENK_HB && !invoer.hb.vrij ? null : w }, "", t("box.zwenk.hb"), "zwenk-hb")} />
    {@render foutOnder("zwenk-hb")}
    <Getalveld id="zwenk-splitpen" heel label={t("box.zwenk.splitpen")} icoon="b-straal" tip={t("box.zwenk.splitpen.tip")} waarde={invoer.splitpen.waarde} groter={false} weigering={foutVan("zwenk-splitpen")}
      slot={invoer.splitpen.vrij ? "vrij" : "berekend"} onslot={() => probeer({ soort: "zwenk", splitpen: invoer.splitpen.vrij ? null : invoer.splitpen.waarde }, "", t("box.zwenk.splitpen"), "zwenk-splitpen")}
      onwijzig={(w) => w !== undefined && probeer({ soort: "zwenk", splitpen: w }, "", t("box.zwenk.splitpen"), "zwenk-splitpen")} />
    {@render foutOnder("zwenk-splitpen")}
  {:else if invoer?.soort === "ladetoren"}
    <!-- LO1 (V530–V533): de diepte van het middendeel, de lade onderin en de sluiting over de naad; door pasToe -->
    <Getalveld id="ladetoren-dm" heel label={t("box.ladetoren.dm")} icoon="b-z" begrip="breedte" tip={t("box.ladetoren.dm.tip")} waarde={invoer.dm.waarde} weigering={foutVan("ladetoren-dm")}
      slot={invoer.dm.vrij ? "vrij" : "berekend"} onslot={() => probeer({ soort: "ladetoren", dm: invoer.dm.vrij ? null : invoer.dm.waarde }, "", t("box.ladetoren.dm"), "ladetoren-dm")}
      onwijzig={(w) => w !== undefined && probeer({ soort: "ladetoren", dm: w }, "", t("box.ladetoren.dm"), "ladetoren-dm")} />
    {@render foutOnder("ladetoren-dm")}
    <label class="vink"><input type="checkbox" data-eg-ladetoren-lade checked={invoer.lade.aan} onchange={(e) => { const aan = e.currentTarget.checked; e.currentTarget.checked = invoer.lade.aan; probeer({ soort: "ladetoren", lade: aan ? {} : null }, "", t("box.ladetoren.lade"), "ladetoren-lade"); }} />{t("box.ladetoren.lade")}</label>
    {@render foutOnder("ladetoren-lade")}
    {#if invoer.lade.aan}
      <Getalveld id="ladetoren-ladevak" heel label={t("box.ladetoren.ladevak")} icoon="b-y" begrip="hoogte" waarde={invoer.lade.hoogte.waarde} weigering={foutVan("ladetoren-ladevak")}
        slot={invoer.lade.hoogte.vrij ? "vrij" : "berekend"} onslot={() => probeer({ soort: "ladetoren", lade: invoer.lade.hoogte.vrij ? {} : { hoogte: invoer.lade.hoogte.waarde } }, "", t("box.ladetoren.ladevak"), "ladetoren-ladevak")}
        onwijzig={(w) => w !== undefined && probeer({ soort: "ladetoren", lade: { hoogte: w } }, "", t("box.ladetoren.ladevak"), "ladetoren-ladevak")} />
      {@render foutOnder("ladetoren-ladevak")}
      <!-- LO1, GP4 (0.9.6, stap D; V582): de greep van de lade onderin: een lusje of een knop (het front ligt dan terug) -->
      <div class="rij" role="group" aria-label={t("box.ladetoren.greep")} data-eg-ladetoren-greep={invoer.lade.greep}>
        <span class="woord">{t("box.ladetoren.greep")}</span>
        {#each ["lusje", "knop"] as const as gk (gk)}
          <button type="button" class="chip" aria-pressed={invoer.lade.greep === gk} data-midden-greep={gk} data-tip={gk === "knop" ? vul(t("box.ladetoren.greep.tip"), { terug: getal(taal.huidig, middenLadeTerug("knop")) }) : undefined}
            onclick={() => invoer.lade.greep !== gk && probeer({ soort: "ladetoren", lade: { ...(invoer.lade.hoogte.vrij ? { hoogte: invoer.lade.hoogte.waarde } : {}), greep: gk } }, "", t("box.ladetoren.greep"), "ladetoren-greep")}>{t(`box.greep.${gk}`)}</button>
        {/each}
      </div>
      {@render foutOnder("ladetoren-greep")}
    {/if}
    <label class="vink"><input type="checkbox" data-eg-ladetoren-sluiting checked={invoer.sluiting} onchange={(e) => { const aan = e.currentTarget.checked; e.currentTarget.checked = invoer.sluiting; probeer({ soort: "ladetoren", sluiting: aan ? "penLus" : null }, "", t("box.ladetoren.sluiting")); }} />{t("box.ladetoren.sluiting")}</label>
  {/if}
  {#if rompen.length}
    <!-- RP1 (stap D, V574): de romp waarin gewerkt wordt: elke klik, de optiezone en Eigenschappen gaan over haar cellen -->
    <div class="rij" role="group" aria-label={t("box.romp.werk")} data-rompen>
      <span class="woord">{t("box.romp.werk")}</span>
      {#each rompen as r (r.romp)}
        {@const weg = gebouwd !== null && !gebouwd.includes(r.romp)}
        <button type="button" class="chip" class:leeg={r.leeg} class:grijs={weg} aria-pressed={r.aan && !weg} aria-disabled={weg ? "true" : undefined} data-tip={weg ? (kern[0] ?? t("box.romp.nietGebouwd")) : undefined} data-romp={r.romp} onclick={() => !weg && kiesRomp?.(r.romp)}>{rompTekst(r.naam)}</button>
      {/each}
    </div>
    {#if werk}
      {@const lr = ladesInRomp(o, werk.romp)}
      {#if lr}
        <!-- LO3, V546: het aantal lades van de romp; "Lade erboven" zet het niveau en de lade in één stap -->
        <div class="rij" data-eg-lades={lr.aantal}>
          <span class="woord">{vul(t(lr.aantal === 1 ? "box.ladetoren.ladesEen" : "box.ladetoren.lades"), { romp: rompTekst(werk.naam), n: String(lr.aantal) })}</span>
          {@render chip(lr.keuze, lr.pad, t(lr.keuze.waarde === "boven" ? "box.lade.bovenElkaar" : "box.gr.lade"), "data-eg-lade-erbij")}
        </div>
      {/if}
    {/if}
  {/if}
  {#if BASIS[m.basis].deksel === "keuze"}
    <label class="vink"><input type="checkbox" data-eg-deksel checked={!!m.deksel} onchange={(e) => doe({ soort: "deksel", aan: e.currentTarget.checked }, "", t("box.cel.deksel"))} />{t("box.cel.deksel")}</label>
  {/if}
  <!-- H27.25, KT1 (bouwplan 0.9, 0.9.3; V356): de klepstop van het deksel K3 (scharnierdoos of magneetdoos) -->
  {@render klepstop("", "basis")}
  <!-- H27.27, SPI1, V381, V401 (0.9.4): de acrylspiegel van het deksel F of K3 -->
  {@render acrylspiegel("", "basis")}
  <!-- 27.31, SI1 (0.9.6, stap D; V536, V578): de vulling van het losse deksel F (basis bak) -->
  {@render vulling("", "basis")}
  <!-- 27.31, SI2 (V537, V558): de voetjes onder de doos: geen · blokjes · gekocht (grijs met de reden: voetjesBasis, voetjesKlein) -->
  {@const vo = voetjesKeuzes(o)}
  <div class="rij" role="group" aria-label={t("box.voetjes")}>
    <span class="woord">{t("box.voetjes")}</span>
    {#each vo.soorten as k (k.waarde)}{@render chip(k, "", `${t("box.voetjes")}: ${t(`box.voetjes.${k.waarde}`)}`, "data-eg-voetjes", t(`box.voetjes.${k.waarde}`))}{/each}
  </div>
  {#if vo.maat}
    <!-- SI2 (V558): de maat van een gekocht voetje: 10 × 5 (berekend) of de eigen maat (voetjesMaat: groter dan 0; voetjesKlein: de onderkant te klein) -->
    {#each ["doorsnee", "hoogte"] as const as veld (veld)}
      {@const vm = vo.maat[veld]}
      {@const ander = veld === "doorsnee" ? "hoogte" : "doorsnee"}
      {@const rest = vo.maat[ander].vrij ? { [ander]: vo.maat[ander].waarde } : {}}
      <Getalveld id={`voetjes-${veld}`} label={t(`box.voetjes.${veld}`)} icoon={veld === "doorsnee" ? "b-x" : "b-y"} tip={t("box.voetjes.tip")} waarde={vm.waarde} groter={false}
        slot={vm.vrij ? "vrij" : "berekend"} onslot={() => probeer({ soort: "voetjes", voetjes: { soort: "gekocht", ...rest, ...(vm.vrij ? {} : { [veld]: vm.waarde }) } }, "", t(`box.voetjes.${veld}`))}
        onwijzig={(w) => w !== undefined && probeer({ soort: "voetjes", voetjes: { soort: "gekocht", ...rest, ...(w === VOETJES.gekocht[veld] && !vm.vrij ? {} : { [veld]: w }) } }, "", t(`box.voetjes.${veld}`))} />
    {/each}
  {/if}
  <!-- H27.27, LW1: de losse wanden van de doos -->
  {@render losseWanden(werk?.pad ?? "")}
{:else if deel === "cel" && cel && maat}
  <!-- MR1: de netto maat van de cel (berekend); MR18, ME1: de hoogte van het niveau; MR13: de drager -->
  <Getalveld id="cel-lengte" label={t("bb.begrip.lengte")} icoon="b-x" waarde={maat.netto.lengte} slot="alleen" uit onwijzig={() => {}} />
  <Getalveld id="cel-breedte" label={t("bb.begrip.breedte")} icoon="b-z" waarde={maat.netto.breedte} slot="alleen" uit onwijzig={() => {}} />
  <Getalveld id="cel-hoogte" label={t("bb.begrip.hoogte")} icoon="b-y" waarde={maat.netto.hoogte} slot="alleen" uit onwijzig={() => {}} />
  {#if maat.hoogte !== undefined}
    {@const pad = cel}
    {@const h = maat.hoogte}
    <Getalveld id="cel-niveauhoogte" label={hoogte.label} icoon={hoogte.icoon} tip={hoogte.tip} begrip={hoogte.begrip} waarde={h}
      slot={maat.vastgezet ? "vrij" : "berekend"} onslot={() => doe({ soort: "hoogte", waarde: maat.vastgezet ? null : h }, pad, hoogte.label)}
      onwijzig={(w) => w !== undefined && doe({ soort: "hoogte", waarde: w }, pad, hoogte.label)} />
  {:else}
    <p class="uitleg">{t("weiger.hoogteBoven.reden")}</p>
  {/if}
  {@const dk = dragerKeuzes(o, cel, "niveau")}
  {@const sch = dekSchakelaar(o, cel)}
  {@const pad = cel}
  {#if dk}
    <!-- MU29 (K2): soort en zijden van de drager; grijs met de reden (DR2, DR6, LC2) -->
    <div class="rij" role="group" aria-label={t("box.cel.drager")}>
      <span class="woord">{t("box.cel.drager")}</span>
      {#each dk.soorten as k (k.waarde)}{@render chip(k, pad, t(`box.cel.dragerSoort.${k.waarde}`), "data-eg-dragersoort")}{/each}
    </div>
    <div class="rij" role="group" aria-label={t("box.cel.drager")}>
      {#each dk.zijden as k (k.waarde)}{@render chip(k, pad, t(`box.cel.drager.${k.waarde}`), "data-eg-drager")}{/each}
    </div>
  {/if}
  {@const plank = ladePlank(o, pad)}
  {#if plank}
    <!-- LK1, V452, B10 (0.9.5): lades boven elkaar: een ladeplank of de bovenplaat (afgeleid), geen tussenbodem of dek -->
    <p class="uitleg" data-eg-ladeplank={plank}>{t(`box.cel.plank.${plank}`)}</p>
  {/if}
  {#if sch}
    <!-- MU17: Bovenkant dicht (bovenste niveau) of Tussenbodem, zoals Deksel -->
    <label class="vink" data-tip={sch.weigering ? weigerTekst(sch.weigering) : undefined}><input type="checkbox" data-eg-dek-schakel={sch.waarde} checked={sch.aan} onchange={(e) => { e.currentTarget.checked = sch.aan; kies(sch, pad, t(sch.waarde === "dicht" ? "box.cel.dicht" : "box.cel.tussenbodem")); }} />{t(sch.waarde === "dicht" ? "box.cel.dicht" : "box.cel.tussenbodem")}</label>
  {/if}
  {#if draagvlak.length}
    <Getalveld id="cel-draagvlak" label={t("box.cel.draagvlak")} tip={t("box.cel.draagvlak.tip")} icoon={speling.icoon} waarde={Math.round(Math.min(...draagvlak.map((x) => x.mm)) * 100) / 100} slot="alleen" uit onwijzig={() => {}} />
  {/if}
  {@render vrijeGaten(pad)}
  {@render voorwerp(pad)}
  <!-- 27.31, SI3 (0.9.6, stap D; V538, V578): het etiketvak op een wand van het vak (grijs met de reden: etiketPast, etiketBedekt) -->
  {@const ek = etiketKeuzes(o, pad, voorafVan(pad))}
  {#if ek}
    <div class="rij" role="group" aria-label={t("box.etiket.wand")}>
      <span class="woord">{t("box.etiket")}</span>
      {#each ek.kanten as k (k.waarde)}{@render chip(k, pad, `${t("box.etiket")}: ${t(`box.lade.kant.${kantInBeeld(o, k.waarde)}`)}`, "data-eg-etiket-kant", t(`box.lade.kant.${kantInBeeld(o, k.waarde)}`))}{/each}
    </div>
    {#if ek.wand}{@render etiketMaten(pad, ek.wand, ek.wand.kant)}{:else}{@render etiketVoorafVelden(pad, "wand")}{/if}
  {/if}
{:else if deel === "lossebak" && cel && bak}
  {@const pad = cel}
  {@const vast = bak.bron.speling?.status === "vastgezet"}
  {@const bk = bakKeuzes(o, pad)}
  <!-- MR20: lussen; MR19: schuifbak; MS4, ME2: de speling per zijde (de pasregel, of vastgezet) -->
  {#if bk?.bakje}
    <!-- LR1, V447 (0.9.5): een bakje in een lade: geen lussen en geen schuif (grijs met de reden, MB2) -->
    <label class="vink grijs" data-tip={bk.lussen.weigering ? weigerTekst(bk.lussen.weigering) : undefined}><input type="checkbox" data-eg-lussen checked={false} disabled />{t("box.cel.lussen")}</label>
    <label class="vink grijs" data-tip={bk.schuif.weigering ? weigerTekst(bk.schuif.weigering) : undefined}><input type="checkbox" data-eg-schuif checked={false} disabled />{t("box.opbouw.schuifbak")}</label>
    <p class="uitleg" data-eg-bakje>{t("box.lossebak.bakje")}</p>
  {:else}
    <label class="vink"><input type="checkbox" data-eg-lussen checked={!!bak.bron.lussen} onchange={(e) => doe({ soort: "lussen", aan: e.currentTarget.checked }, pad, t("box.cel.lussen"))} />{t("box.cel.lussen")}</label>
    <label class="vink"><input type="checkbox" data-eg-schuif checked={!!bak.bron.schuif} onchange={(e) => doe({ soort: "schuif", aan: e.currentTarget.checked }, pad, t("box.opbouw.schuifbak"))} />{t("box.opbouw.schuifbak")}</label>
  {/if}
  <Getalveld id="bak-speling" label={speling.label} icoon={speling.icoon} tip={speling.tip} begrip={speling.begrip} waarde={vast ? bak.bron.speling!.waarde : bak.maten.speling.lengte}
    slot={vast ? "vrij" : "berekend"} onslot={() => doe({ soort: "speling", waarde: vast ? null : bak.maten.speling.lengte }, pad, speling.label)}
    onwijzig={(w) => w !== undefined && doe({ soort: "speling", waarde: w }, pad, speling.label)} />
  <!-- H27.25, LW1: de losse wanden van de losse bak -->
  {@render losseWanden(pad)}
{:else if deel === "lade" && cel && lade}
  {@const pad = cel}
  {@const sl = o.parameters.sl}
  <!-- MU15, MU21: de kant van de lade; MS8: de speling van de lade per zijde (sl) -->
  <div class="rij" role="group" aria-label={t("box.lade.kant")}>
    <span class="woord">{t("box.lade.kant")}</span>
    {#each ladeKanten(o, pad) as k (k.waarde)}{@render chip(k, pad, t(`box.lade.kant.${kantInBeeld(o, k.waarde)}`), "data-eg-lade-kant")}{/each}
  </div>
  <!-- LO3, V546 (0.9.6): Lade "boven elkaar": het niveau en de lade in één stap; grijs met de reden -->
  {@const lb = ladeBovenKeuze(o, pad)}
  {#if lb}
    <div class="rij">{@render chip(lb, pad, t("box.lade.bovenElkaar"), "data-eg-lade-boven")}</div>
  {/if}
  {@const fk = frontplaatKeuzes(o, pad)}
  {#if fk}
    <!-- FP1, V449, V465 (0.9.5): de frontplaat óp de wand (grijs met de reden: frontplaatMaan, frontplaatBak, frontplaatVoorklep) -->
    <div class="rij" role="group" aria-label={t("box.frontplaat")}>{@render chip(fk.aan, pad, t("box.frontplaat"), "data-eg-frontplaat")}</div>
    {#if fk.dikte}
      {@const d = fk.dikte}
      <!-- FP1 (27.23): standaard 3 (berekend) of een eigen dikte 1 tot en met 4, stap 0,5 (vrij); door pasToe (één stap) -->
      <Getalveld id="frontplaat-dikte" label={t("box.frontplaat.dikte")} icoon="b-dikte" begrip="dikte" tip={t("box.frontplaat.dikte.tip")} waarde={d.waarde} min={1} groter={false} max={4}
        slot={d.vrij ? "vrij" : "berekend"} onslot={() => probeer({ soort: "frontplaat", aan: true, dikte: d.vrij ? null : d.waarde }, pad, t("box.frontplaat.dikte"))}
        onwijzig={(w) => w !== undefined && probeer({ soort: "frontplaat", aan: true, dikte: Math.round(w * 2) / 2 }, pad, t("box.frontplaat.dikte"))} />
    {/if}
  {/if}
  <!-- 27.31, SI3 (0.9.6, stap D; V538, V559): het etiketvak op de frontplaat (grijs met de reden: etiketFront zonder frontplaat) -->
  {@const ek = etiketKeuzes(o, pad, voorafVan(pad))}
  {#if ek?.front}
    <div class="rij" role="group" aria-label={t("box.etiket.front")}>{@render chip(ek.front, pad, t("box.etiket.front"), "data-eg-etiket-front", t("box.etiket"))}</div>
    {#if ek.lade}{@render etiketMaten(pad, ek.lade, undefined)}{:else}{@render etiketVoorafVelden(pad, "front")}{/if}
  {/if}
  <Getalveld id="lade-speling" heel label={t("box.lade.speling")} icoon="b-speling" tip={t("box.lade.speling.tip")} begrip="speling" waarde={sl?.waarde ?? 1}
    slot={sl?.status === "vastgezet" ? "vrij" : "berekend"}
    onslot={() => (sl?.status === "vastgezet" ? delete staat.ontwerp.parameters.sl : (staat.ontwerp.parameters.sl = { waarde: sl?.waarde ?? 1, bron: "gebruiker", status: "vastgezet" }))}
    onwijzig={(w) => w !== undefined && (staat.ontwerp.parameters.sl = { waarde: w, bron: "gebruiker", status: "vastgezet" })} />
{:else if deel === "dek" && cel && dek && maat?.dek}
  {@const pad = cel}
  {@const s = spelingVanDek(maat.dek)}
  {@const vast = dek.speling?.status === "vastgezet"}
  {@const dk = dragerKeuzes(o, pad, "dek")}
  <!-- MU16: Klep · Dekseltje · Schuifdeksel · Dicht (op het bovenste niveau), lager Tussenbodem · Valse bodem (H27.25,
       SF1, VZ1); KP3: de scharnierzijde; SF1: de schuifkant; KT1: de klepstop; MU29: de deksteunen -->
  <div class="rij" role="group" aria-label={t("bb.groep.dek")}>
    {#each klepKeuzes(o, pad) as k (k.waarde)}{@render chip(k, pad, t(maat.dek.tussen && k.waarde === "vast" ? "box.cel.tussenbodem" : `box.klep.${k.waarde}`), "data-eg-klep")}{/each}
  </div>
  {#if dek.soort === "schuif"}
    <div class="rij" role="group" aria-label={t("box.klep.schuifkant")}>
      <span class="woord">{t("box.klep.schuifkant")}</span>
      {#each LADE_KANTEN as k (k)}
        <button type="button" class="chip" data-eg-schuifkant={k} aria-pressed={dek.kant === k} onclick={() => probeer(klepGereedschap(o, pad, "schuif", k), pad, t("box.klep.schuifkant"))}>{t(`box.lade.kant.${kantInBeeld(o, k)}`)}</button>
      {/each}
    </div>
  {/if}
  {@render klepstop(pad, "dek")}
  {#if dek.soort === "klep"}
    <div class="rij" role="group" aria-label={t("box.klep.scharnier")}>
      <span class="woord">{t("box.klep.scharnier")}</span>
      {#each LADE_KANTEN as k (k)}
        <button type="button" class="chip" data-eg-scharnier={k} aria-pressed={(dek.kant ?? "achter") === k} onclick={() => probeer(klepGereedschap(o, pad, "klep", k), pad, t("box.klep.scharnier"))}>{t(`box.lade.kant.${kantInBeeld(o, k)}`)}</button>
      {/each}
    </div>
  {/if}
  {#if dk}
    <div class="rij" role="group" aria-label={t("box.cel.deksteunen")}>
      <span class="woord">{t("box.cel.deksteunen")}</span>
      {#each dk.soorten as k (k.waarde)}{@render chip(k, pad, t(`box.cel.dragerSoort.${k.waarde}`), "data-eg-dek-dragersoort")}{/each}
    </div>
    <div class="rij" role="group" aria-label={t("box.cel.deksteunen")}>
      {#each dk.zijden as k (k.waarde)}{@render chip(k, pad, t(`box.cel.drager.${k.waarde}`), "data-eg-dek-drager")}{/each}
    </div>
  {/if}
  {@const vk = vensterKeuzes(o, pad)}
  {#if vk}
    <!-- MU42 (bouwplan 0.8.7): de schakelaars Venster en Folie; de maat van het venster als getallen (door pasToe, VN2, VN5) -->
    <div class="rij" role="group" aria-label={t("box.klep.venster")}>
      {@render chip(vk.venster, pad, t("box.klep.venster"), "data-eg-venster")}
      {#if vk.folie}{@render chip(vk.folie, pad, t("box.klep.folie"), "data-eg-folie")}{/if}
    </div>
    {#if vk.maat}
      {@const vm = vk.maat}
      {#each [["x", "b-x"], ["y", "b-z"], ["l", "b-x"], ["b", "b-z"]] as const as [veld, icoon] (veld)}
        <Getalveld id={`venster-${veld}`} label={t(`box.klep.venster.${veld}`)} {icoon} tip={t("box.klep.venster.tip")} waarde={vm[veld]} slot="vrij"
          onwijzig={(w) => w !== undefined && probeer({ soort: "venster", maat: { ...vm, vorm: dek.venster?.vorm ?? "rechthoek", [veld]: w } }, pad, t("box.klep.venster"))} />
      {/each}
      <!-- H27.27, VV6 (0.9.4): de vorm van het venster (x en y blijven de hoek van de omvattende rechthoek, V189) -->
      <div class="kies"><span>{t("box.vorm")}</span>
        <Keuzelijst label={t("box.vorm")} testid="eg-venster-vorm" waarde={dek.venster?.vorm ?? "rechthoek"} kies={(w) => probeer({ soort: "venster", maat: { ...vm, vorm: w as UitsnedeVorm } }, pad, t("box.klep.venster"))}
          opties={VORMEN.map((v) => ({ waarde: v, tekst: t(`box.inzet.vorm.${v}`) }))} />
      </div>
    {/if}
  {/if}
  <!-- H27.27, SPI1–SPI3 (0.9.4): de acrylspiegel van de klep of het dekseltje -->
  {@render acrylspiegel(pad, "dek")}
  <!-- 27.31, SI1 (0.9.6, stap D; V536, V559): de vulling van de klep of het dekseltje (grijs: vullingDek, vullingGreep, vullingVenster) -->
  {@render vulling(pad, "dek")}
  <!-- MS5, MS7, MU21: de speling per zijde: de pasregel (berekend) of vastgezet -->
  <Getalveld id="dek-speling" label={t("box.dek.speling")} icoon="b-speling" tip={t("box.dek.speling.tip")} begrip="speling" waarde={s}
    slot={vast ? "vrij" : "berekend"} onslot={() => probeer({ soort: "dekSpeling", waarde: vast ? null : s }, pad, t("box.dek.speling"))}
    onwijzig={(w) => w !== undefined && probeer({ soort: "dekSpeling", waarde: w }, pad, t("box.dek.speling"))} />
{:else if deel === "deurtje" && cel && deur}
  {@const pad = cel}
  {@const dk = deurKeuzes(o, pad)}
  <!-- MU18, MU21: de wand en de scharnierzijde van het deurtje (grijs met de reden) -->
  <div class="rij" role="group" aria-label={t("box.lade.kant")}>
    <span class="woord">{t("box.lade.kant")}</span>
    {#each dk.kanten as k (k.waarde)}{@render chip(k, pad, t(`box.lade.kant.${kantInBeeld(o, k.waarde)}`), "data-eg-deur-kant")}{/each}
  </div>
  <div class="rij" role="group" aria-label={t("box.deur.scharnier")}>
    <span class="woord">{t("box.deur.scharnier")}</span>
    {#each dk.scharnieren as k (k.waarde)}{@render chip(k, pad, t(`box.deur.scharnier.${scharnierInBeeld(o, k.waarde)}`), "data-eg-deur-scharnier")}{/each}
  </div>
  <!-- H27.25, DH1: het deurtje in een schot; VL2: de klepstop van de valklep -->
  {#if dk.schot}
    <div class="rij">{@render chip(dk.schot, pad, t("box.deur.schot"), "data-eg-deur-schot")}</div>
  {/if}
  {@render klepstop(pad, "deur")}
{:else if deel === "greep" && cel}
  {@const pad = cel}
  <!-- GP5 (0.9.6, stap D; V578, O-096-8): meer delen met een greep in de cel (een deurtje en een dekseltje, een dekseltje
       op een losse bak): de keuze van het deel, zoals het doel van Dikte. Eén deel: geen keuze, zoals altijd -->
  {#if delen.length > 1}
    <div class="rij" role="group" aria-label={t("box.greep.van")} data-eg-greep-doelen>
      <span class="woord">{t("box.greep.van")}</span>
      {#each delen as d (d.deel)}
        <button type="button" class="chip" aria-pressed={d === greepDeel} data-eg-greep-doel={d.deel} onclick={() => { doelKeuze = { cel: pad, doel: d.doel }; fout = null; }}>{t(`box.greep.van.${d.deel}`)}</button>
      {/each}
    </div>
  {/if}
  <!-- GP5: de eigenaar van de knop: van het gekozen deel; zonder keuze eerst de lade, dan het deurtje, dan het dek (zoals pasToe) -->
  {@const eigenaar = knopVanCel(o, pad, delen.length > 1 ? greepDeel?.doel : undefined)}
  <!-- GP1, GP5: de greep; GP4, MU21: de maat van de knop (berekend of vastgezet) -->
  <div class="rij" role="group" aria-label={t("box.greep")}>
    {#each greepKeuzes(o, pad, PROEF, greepDoel) as k (k.waarde)}{@render chip(k, pad, t(`box.greep.${k.waarde}` as Sleutel), "data-eg-greep")}{/each}
  </div>
  {#if eigenaar}
    {@const km = knopMaat(eigenaar.knop)}
    {@const naar = eigenaar.doel ? { doel: eigenaar.doel } : {}}
    {#each [["doorsnee", km.doorsnee], ["hoogte", km.hoogte]] as const as [veld, w] (veld)}
      {@const vastK = eigenaar.knop?.[veld]?.status === "vastgezet"}
      <Getalveld id={`knop-${veld}`} label={t(`box.knop.${veld}`)} icoon={veld === "doorsnee" ? "b-x" : "b-y"} waarde={w}
        slot={vastK ? "vrij" : "berekend"} onslot={() => probeer({ soort: "knop", [veld]: vastK ? null : w, ...naar }, pad, t(`box.knop.${veld}`))}
        onwijzig={(x) => x !== undefined && probeer({ soort: "knop", [veld]: x, ...naar }, pad, t(`box.knop.${veld}`))} />
    {/each}
  {/if}
  <!-- GP3, V86 (stap K): de straal van de halve maan of de duimuitsparing (10, of vastgezet); V360: ook de duimuitsparing
       van een schuifdeksel (zoals pasToe: eerst de lade, dan de bak, dan het dek) -->
  <!-- GP5 (0.9.7, stap D; V834, O-096-20): meer delen met een greep: de straal van het gekozen deel ("Greep van") -->
  {@const boogDoel = delen.length > 1 ? greepDeel?.doel : undefined}
  {@const boogLade = boogDoel === undefined || boogDoel === "module" ? lade : undefined}
  {@const boogBak = !boogLade && (boogDoel === undefined || boogDoel === "module") && bak?.bron.duim ? bak.bron : undefined}
  {@const dekDuim = !boogLade && !boogBak && boogDoel !== "module" && boogDoel !== "deur" && dek?.soort === "schuif" && dek.greep === "duim" ? dek : undefined}
  {#if boogLade?.greep === "halveMaan" || boogBak || dekDuim}
    {@const boogEigenaar = boogLade?.greep === "halveMaan" ? boogLade : (boogBak ?? dekDuim!)}
    {@const boogNaar = boogDoel ? { doel: boogDoel } : {}}
    {@const vastS = boogEigenaar.straal?.status === "vastgezet"}
    {@const ws = boogEigenaar.straal?.waarde ?? HALVE_MAAN}
    <Getalveld id="greep-straal" heel label={t("box.greep.straal")} icoon="b-y" tip={t("box.greep.straal.tip")} waarde={ws}
      slot={vastS ? "vrij" : "berekend"} onslot={() => probeer({ soort: "straal", waarde: vastS ? null : ws, ...boogNaar }, pad, t("box.greep.straal"))}
      onwijzig={(x) => x !== undefined && probeer({ soort: "straal", waarde: x, ...boogNaar }, pad, t("box.greep.straal"))} />
  {/if}
{:else if deel === "inzet" && cel && maat?.inzet}
  {@const pad = cel}
  {@const i = maat.inzet}
  {@const vastH = i.bron.hoogte?.status === "vastgezet"}
  {@const vastS = i.bron.speling?.status === "vastgezet"}
  <!-- MU35, MU39, MD21: het vouwkarton (de standaard, het ontwerp en de papierbibliotheek) -->
  <div class="kies"><span>{t("box.inzet.materiaal")}</span>
    <Keuzelijst label={t("box.inzet.materiaal")} testid="eg-inzet-materiaal" waarde={i.bron.materiaal ?? STANDAARD_VOUWKARTON.naam} kies={(w) => kiesVouwkarton(w, pad)}
      opties={vouwkartonKeuzes(o, bib.regels).map((k) => ({ waarde: k.naam, tekst: k.naam }))} />
  </div>
  <!-- MU35, B15: de hoogte van het plateau (IZ7) en de speling (IZ3), berekend of vastgezet -->
  <Getalveld id="inzet-hoogte" label={t("box.inzet.hoogte")} icoon="b-y" tip={t("box.inzet.hoogte.tip")} waarde={i.maten.hoogte}
    slot={vastH ? "vrij" : "berekend"} onslot={() => probeer({ soort: "inzetMaat", maat: "hoogte", waarde: vastH ? null : i.maten.hoogte }, pad, t("box.inzet.hoogte"))}
    onwijzig={(x) => x !== undefined && probeer({ soort: "inzetMaat", maat: "hoogte", waarde: x }, pad, t("box.inzet.hoogte"))} />
  <Getalveld id="inzet-speling" label={t("box.inzet.speling")} icoon="b-speling" tip={t("box.inzet.speling.tip")} begrip="speling" waarde={i.maten.speling}
    slot={vastS ? "vrij" : "berekend"} onslot={() => probeer({ soort: "inzetMaat", maat: "speling", waarde: vastS ? null : i.maten.speling }, pad, t("box.inzet.speling"))}
    onwijzig={(x) => x !== undefined && probeer({ soort: "inzetMaat", maat: "speling", waarde: x }, pad, t("box.inzet.speling"))} />
  <!-- MU35: de lijst uitsnedes en de knop "Uitsnedes bewerken" (MU36) -->
  <span class="woord">{t("box.inzet.uitsnedes")}</span>
  <ul class="uitsnedes" data-eg-uitsnedes>
    {#each i.bron.uitsnedes as u, k (k)}
      <li>{vul(t("box.inzet.regel"), { vorm: u.voorwerp?.naam ?? t(`box.inzet.vorm.${u.vorm}`), l: g(u.l), b: g(u.b), soort: t(`box.inzet.soort.${u.soort}`) })}</li>
    {:else}
      <li class="uitleg">{t("box.inzet.geen")}</li>
    {/each}
  </ul>
  <button type="button" class="chip" data-eg-uitsnedes-bewerken onclick={() => (uitsnedeEditor.pad = pad)}>{t("box.inzet.bewerken")}</button>
{:else if deel === "plateau" && cel}
  {@const pad = cel}
  {@const pk = plateauKeuzes(o, pad)}
  {#if pk}
    <!-- H27.27, BE1–BE3 (0.9.4): bed · door, de lagen, het gat voor het voorwerp en de speling; P en de steun berekend -->
    <div class="rij" role="group" aria-label={t("bb.groep.plateau")}>
      {#each pk.typen as k (k.waarde)}{@render chip(k, pad, t(`box.plateau.${k.waarde}`), "data-eg-plateau-type")}{/each}
    </div>
    <div class="rij" role="group" aria-label={t("box.plateau.lagen")}>
      <span class="woord">{t("box.plateau.lagen")}</span>
      {#each pk.lagen as k (k.waarde)}{@render chip(k, pad, k.waarde, "data-eg-plateau-lagen")}{/each}
    </div>
    <div class="kies"><span>{t("box.uitsnede.voorwerp")}</span>
      <Keuzelijst label={t("box.uitsnede.voorwerp")} testid="eg-plateau-voorwerp" waarde={plateauIn(niveau)?.uitsnede?.voorwerp?.id ?? ""}
        kies={(w) => probeer({ soort: "plateau", voorwerp: w ? kopieVoorwerp(w) : null }, pad, t("box.uitsnede.voorwerp"))}
        opties={[{ waarde: "", tekst: t("box.uitsnede.geenVoorwerp") }, ...voorwerpen.lijst.map((v) => ({ waarde: v.id, tekst: `${v.naam} (${g(v.l)} × ${g(v.b)} × ${g(v.h)})` }))]} />
    </div>
    <Getalveld id="plateau-speling" label={t("box.inzet.speling")} icoon="b-speling" tip={t("box.plateau.speling.tip")} begrip="speling" waarde={pk.speling.waarde}
      slot={pk.speling.vrij ? "vrij" : "berekend"} onslot={() => probeer({ soort: "plateau", speling: pk.speling.vrij ? null : pk.speling.waarde }, pad, t("box.inzet.speling"))}
      onwijzig={(x) => x !== undefined && probeer({ soort: "plateau", speling: x }, pad, t("box.inzet.speling"))} />
    {#if pk.maten}
      <Getalveld id="plateau-hoogte" heel label={t("box.plateau.hoogte")} icoon="b-y" tip={t("box.plateau.hoogte.tip")} waarde={pk.maten.P} slot="alleen" uit onwijzig={() => {}} />
      <Getalveld id="plateau-steun" label={t("box.plateau.steun")} icoon="b-y" tip={t("box.plateau.steun.tip")} waarde={pk.maten.steun} slot="alleen" uit onwijzig={() => {}} />
    {/if}
  {/if}
{/if}
{#if fout && (foutBij === null || !BIJ.includes(foutBij))}<p class="fout" role="alert">{fout}</p>{/if}

{#snippet klepstop(pad: string, waar: "basis" | "dek" | "deur")}
  {@const ks = klepstopKeuzes(o, pad)}
  <!-- KT1: de klep in Dek; VL2: de valklep in Deurtje; het deksel of de voorklep in Basisdoos -->
  {#if ks && ks.valklep === (waar === "deur")}
    <!-- H27.25, KT1, VL2: de schakelaar, de hoek (berekend of vastgezet) en het aantal linten -->
    <div class="rij" role="group" aria-label={t("box.klep.klepstop")}>
      {@render chip(ks.aan, pad, t("box.klep.klepstop"), "data-eg-klepstop")}
      {#each ks.linten as k (k.waarde)}{@render chip(k, pad, t(`box.klep.klepstop.linten.${k.waarde}`), "data-eg-klepstop-linten")}{/each}
    </div>
    {#if ks.aan.aan}
      {@const nu = ks.linten.find((x) => x.aan)?.waarde}
      <Getalveld id={`klepstop-hoek-${waar}`} label={t("box.klep.klepstop.hoek")} soort="hoek" icoon="b-y" tip={t("box.klep.klepstop.hoek.tip")} waarde={ks.hoek.waarde}
        slot={ks.hoek.vrij ? "vrij" : "berekend"}
        onslot={() => probeer({ soort: "klepstop", klepstop: { ...(nu ? { linten: Number(nu) as 1 | 2 } : {}), ...(ks.hoek.vrij ? {} : { hoek: ks.hoek.waarde }) } }, pad, t("box.klep.klepstop.hoek"))}
        onwijzig={(w) => w !== undefined && probeer({ soort: "klepstop", klepstop: { ...(nu ? { linten: Number(nu) as 1 | 2 } : {}), hoek: w } }, pad, t("box.klep.klepstop.hoek"))} />
    {/if}
  {/if}
{/snippet}

{#snippet losseWanden(pad: string)}
  {@const lw = losseWandKeuzes(o, pad)}
  {#if lw.length}
    <div class="rij" role="group" aria-label={t("box.losseWand")}>
      <span class="woord">{t("box.losseWand")}</span>
      {#each lw as k (k.waarde)}{@render chip(k, pad, vul(t("box.losseWand.wand"), { n: k.waarde }), "data-eg-losse-wand")}{/each}
    </div>
  {/if}
{/snippet}

{#snippet acrylspiegel(pad: string, waar: "basis" | "dek")}
  {@const ak = acrylspiegelKeuzes(o, pad)}
  {#if ak}
    <div class="rij" role="group" aria-label={t("box.acrylspiegel")}>{@render chip(ak.aan, pad, t("box.acrylspiegel"), "data-eg-acrylspiegel")}</div>
    {#if ak.dikte}
      {@const d = ak.dikte}
      <!-- SPI3, V301: de dikte zoals het karton (berekend) of vastgezet (1 tot en met 4, stap 0,5) -->
      <Getalveld id={`acrylspiegel-dikte-${waar}`} label={t("box.acrylspiegel.dikte")} icoon="b-dikte" begrip="dikte" tip={t("box.acrylspiegel.dikte.tip")} waarde={d.waarde} min={1} groter={false} max={4}
        slot={d.vrij ? "vrij" : "berekend"} onslot={() => probeer({ soort: "acrylspiegel", aan: true, dikte: d.vrij ? null : d.waarde }, pad, t("box.acrylspiegel.dikte"))}
        onwijzig={(w) => w !== undefined && probeer({ soort: "acrylspiegel", aan: true, dikte: Math.round(w * 2) / 2 }, pad, t("box.acrylspiegel.dikte"))} />
    {/if}
  {/if}
{/snippet}

{#snippet vulling(pad: string, waar: "basis" | "dek")}
  {@const vk = vullingKeuzes(o, pad)}
  {#if vk}
    <div class="rij" role="group" aria-label={t(waar === "basis" ? "box.vulling.deksel" : "box.vulling")}>{@render chip(vk.aan, pad, t(waar === "basis" ? "box.vulling.deksel" : "box.vulling"), "data-eg-vulling")}</div>
    {#if vk.dikte}
      {@const d = vk.dikte}
      <!-- SI1 (V536): standaard 3 (berekend) of een eigen dikte 1 tot en met 5 (vrij); door pasToe (één stap) -->
      <Getalveld id={`vulling-dikte-${waar}`} label={t("box.vulling.dikte")} icoon="b-dikte" begrip="dikte" tip={t("box.vulling.dikte.tip")} waarde={d.waarde} min={d.min} groter={false} max={d.max}
        slot={d.vrij ? "vrij" : "berekend"} onslot={() => probeer({ soort: "vulling", aan: true, dikte: d.vrij ? null : d.waarde }, pad, t("box.vulling.dikte"))}
        onwijzig={(w) => w !== undefined && probeer({ soort: "vulling", aan: true, dikte: w === VULLING.dikte && !d.vrij ? null : w }, pad, t("box.vulling.dikte"))} />
    {/if}
  {/if}
{/snippet}

{#snippet etiketVoorafVelden(pad: string, waar: "wand" | "front")}
  <!-- SI3 (stap D, V580): het standaard etiketvak (bord 70 × 45) past hier niet (`etiketPast`): het venster en de rand
       vóór het plaatsen, zodat "Kies een kleiner etiketvak" uit te voeren is. Past de standaard: niets (zoals het was) -->
  {@const standaard = etiketKeuzes(o, pad)}
  {@const krap = (waar === "wand" ? (standaard?.kanten ?? []) : standaard?.front ? [standaard.front] : []).some((k) => k.weigering?.reden === "weiger.etiketPast.reden")}
  {#if krap || voorafVan(pad)}
    {@const v = voorafVan(pad) ?? { venster: { ...ETIKET.venster }, rand: ETIKET.rand }}
    <p class="uitleg" data-etiket-vooraf>{t("box.etiket.vooraf")}</p>
    <Getalveld id={`etiket-b-${waar}-nieuw`} label={t("box.etiket.b")} icoon="b-x" tip={t("box.etiket.tip")} waarde={v.venster.b} groter={false}
      onwijzig={(w) => w !== undefined && (etiketVooraf = { pad, venster: { ...v.venster, b: w }, rand: v.rand })} />
    <Getalveld id={`etiket-h-${waar}-nieuw`} label={t("box.etiket.h")} icoon="b-y" tip={t("box.etiket.tip")} waarde={v.venster.h} groter={false}
      onwijzig={(w) => w !== undefined && (etiketVooraf = { pad, venster: { ...v.venster, h: w }, rand: v.rand })} />
    <Getalveld id={`etiket-rand-${waar}-nieuw`} label={t("box.etiket.rand")} icoon="b-speling" tip={t("box.etiket.tip")} waarde={v.rand} groter={false}
      onwijzig={(w) => w !== undefined && (etiketVooraf = { pad, venster: { ...v.venster }, rand: w })} />
  {/if}
{/snippet}

{#snippet etiketMaten(pad: string, e: EtiketStand, kant: Kant | undefined)}
  <!-- (een {#if}: een component met slot= direct in een snippet leest Svelte als een oud slot) -->
  {#if e.venster}
  {@const op = kant ? { kant } : {}}
  {@const waar = kant ? "wand" : "front"}
  <!-- SI3 (V538): het venster (40 × 15) en de rand (15): berekend of een eigen maat; de plaats van het bord: afgeleid
       (midden op de wand, links van de greep op de frontplaat) of een eigen plaats. Buiten de regels: de reden hieronder -->
  <Getalveld id={`etiket-b-${waar}`} label={t("box.etiket.b")} icoon="b-x" tip={t("box.etiket.tip")} waarde={e.venster.b} groter={false}
    slot={e.venster.vrij ? "vrij" : "berekend"} onslot={() => probeer({ soort: "etiketvak", ...op, venster: e.venster.vrij ? null : { b: e.venster.b, h: e.venster.h } }, pad, t("box.etiket.b"))}
    onwijzig={(w) => w !== undefined && probeer({ soort: "etiketvak", ...op, venster: { b: w, h: e.venster.h } }, pad, t("box.etiket.b"))} />
  <Getalveld id={`etiket-h-${waar}`} label={t("box.etiket.h")} icoon="b-y" tip={t("box.etiket.tip")} waarde={e.venster.h} groter={false}
    slot={e.venster.vrij ? "vrij" : "berekend"} onslot={() => probeer({ soort: "etiketvak", ...op, venster: e.venster.vrij ? null : { b: e.venster.b, h: e.venster.h } }, pad, t("box.etiket.h"))}
    onwijzig={(w) => w !== undefined && probeer({ soort: "etiketvak", ...op, venster: { b: e.venster.b, h: w } }, pad, t("box.etiket.h"))} />
  <Getalveld id={`etiket-rand-${waar}`} label={t("box.etiket.rand")} icoon="b-speling" tip={t("box.etiket.tip")} waarde={e.rand.waarde} groter={false}
    slot={e.rand.vrij ? "vrij" : "berekend"} onslot={() => probeer({ soort: "etiketvak", ...op, rand: e.rand.vrij ? null : e.rand.waarde }, pad, t("box.etiket.rand"))}
    onwijzig={(w) => w !== undefined && probeer({ soort: "etiketvak", ...op, rand: w === ETIKET.rand && !e.rand.vrij ? null : w }, pad, t("box.etiket.rand"))} />
  {#if e.plaats}
    {@const pl = e.plaats}
    {#each ["x", "y"] as const as as_ (as_)}
      <Getalveld id={`etiket-${as_}-${waar}`} label={t(`box.etiket.${as_}`)} icoon={as_ === "x" ? "b-x" : "b-y"} tip={t("box.etiket.tip")} waarde={Math.round(pl[as_] * 100) / 100} groter={false}
        slot={pl.vrij ? "vrij" : "berekend"} onslot={() => probeer({ soort: "etiketvak", ...op, plaats: pl.vrij ? null : { x: pl.x, y: pl.y } }, pad, t(`box.etiket.${as_}`))}
        onwijzig={(w) => w !== undefined && probeer({ soort: "etiketvak", ...op, plaats: { x: pl.x, y: pl.y, [as_]: w } }, pad, t(`box.etiket.${as_}`))} />
    {/each}
  {/if}
  {/if}
{/snippet}

{#snippet vrijeGaten(pad: string)}
  {@const gk = gatKeuzes(o, pad)}
  {#if gk}
    <!-- H27.27, VV5, V414 (0.9.4): een vrij gat erbij in een wand of schot (een cirkel Ø 20 in het midden); per gat de vorm,
         het midden en de maat (door het gereedschap; grijs of een fout met de reden, MB2) -->
    <div class="rij" role="group" aria-label={t("box.gat")}>
      <span class="woord">{t("box.gat")}</span>
      {#each gk.kanten as k (k.waarde)}{@render chip(k, pad, t(`box.lade.kant.${kantInBeeld(o, k.waarde)}`), "data-eg-gat-kant")}{/each}
    </div>
    {#each gk.gaten as { index, gat } (index)}
      <div class="gat" data-eg-gat={index}>
        <div class="rij">
          <span class="woord">{vul(t(gat.schot ? "box.gat.schot" : "box.gat.wand"), { n: String(index + 1), kant: t(`box.lade.kant.${kantInBeeld(o, gat.kant)}`).toLowerCase() })}</span>
          <button type="button" class="chip" data-eg-gat-weg={index} onclick={() => probeer({ soort: "gat", gat: null, index }, pad, t("box.gat"))}>{t("box.gat.weg")}</button>
        </div>
        <div class="kies"><span>{t("box.vorm")}</span>
          <Keuzelijst label={t("box.vorm")} testid={`eg-gat-vorm-${index}`} waarde={gat.vorm.vorm} kies={(w) => zetGat(pad, index, { ...gat, vorm: { ...gat.vorm, vorm: w as UitsnedeVorm } })}
            opties={VORMEN.map((v) => ({ waarde: v, tekst: t(`box.inzet.vorm.${v}`) }))} />
        </div>
        {#each [["x", "b-x"], ["y", "b-y"], ["l", "b-x"], ["b", "b-y"]] as const as [veld, icoon] (veld)}
          <Getalveld id={`gat-${index}-${veld}`} label={t(`box.gat.${veld}`)} {icoon} tip={t("box.gat.tip")} waarde={gat.vorm[veld]} slot="vrij"
            onwijzig={(w) => w !== undefined && zetGat(pad, index, { ...gat, vorm: { ...gat.vorm, [veld]: w } })} />
        {/each}
      </div>
    {/each}
  {/if}
{/snippet}

{#snippet voorwerp(pad: string)}
  {@const vk = voorwerpKeuzes(o, pad)}
  {#if vk}
    <!-- H27.27, VM1, V389 (0.9.4): het voorwerp van het vak (een kopie uit de lijst) en "Maat van het voorwerp" -->
    <div class="kies"><span>{t("box.voorwerp")}</span>
      <Keuzelijst label={t("box.voorwerp")} testid="eg-voorwerp" waarde={vk.voorwerp?.id ?? ""}
        kies={(w) => probeer({ soort: "voorwerp", voorwerp: w ? kopieVoorwerp(w) : null }, pad, t("box.voorwerp"))}
        opties={[{ waarde: "", tekst: t("box.uitsnede.geenVoorwerp") }, ...voorwerpen.lijst.map((v) => ({ waarde: v.id, tekst: `${v.naam} (${g(v.l)} × ${g(v.b)} × ${g(v.h)})` }))]} />
    </div>
    <div class="rij">{@render chip(vk.maat, pad, t("box.voorwerp.maat"), "data-eg-voorwerp-maat")}</div>
  {/if}
{/snippet}

{#snippet foutOnder(id: string)}
  <!-- V574 (2), V580: de weigering direct onder haar veld, met reden en remedie -->
  {#if fout && foutBij === id}<p class="fout" role="alert" data-fout-bij={id}>{fout}</p>{/if}
{/snippet}

{#snippet chip(k: Keuze, pad: string, tekst: string, data: string, kort?: string)}
  <!-- MB2: grijs met de reden en de remedie. `kort`: de tekst op de chip als de naam van de stap (`tekst`) langer is -->
  <button type="button" class="chip" class:grijs={!!k.weigering} aria-pressed={k.aan} aria-disabled={k.weigering ? "true" : undefined} {...{ [data]: k.waarde }}
    data-tip={k.weigering ? weigerTekst(k.weigering) : undefined} onclick={() => kies(k, pad, tekst)}>{kort ?? tekst}</button>
{/snippet}

<style>
  .rij {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    align-items: center;
    padding: 2px 0;
  }
  .woord {
    color: var(--inkt-55);
    margin-right: 4px;
  }
  .chip {
    padding: 2px 8px;
    border: 1px solid var(--rand);
    background: var(--papier);
    color: var(--inkt);
    font: inherit;
    cursor: pointer;
  }
  .chip[aria-pressed="true"] {
    background: var(--inkt);
    color: var(--papier);
    border-color: var(--inkt);
  }
  .vink.grijs {
    opacity: 0.45;
  }
  .vink {
    display: flex;
    gap: 6px;
    align-items: center;
    padding: 2px 0;
  }
  .chip.grijs {
    opacity: 0.45;
    cursor: default;
  }
  .chip.leeg:not([aria-pressed="true"]) {
    border-style: dashed;
  }
  .melding {
    margin: 2px 0;
    padding: 2px 6px;
    border-left: 2px solid var(--vermiljoen);
    font-size: 0.85em;
  }
  .fout {
    margin: 2px 0;
    color: var(--vermiljoen);
    font-size: 0.85em;
  }
  .kies {
    display: flex;
    gap: 6px;
    align-items: center;
    padding: 2px 0;
  }
  .uitsnedes {
    margin: 2px 0 4px;
    padding-left: 18px;
  }
  .gat {
    border-left: 2px solid var(--rand);
    padding-left: 6px;
    margin: 2px 0;
  }
  .uitleg {
    margin: 2px 0;
    color: var(--inkt-55);
    font-size: 0.85em;
  }
</style>
