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
  import { celOp, LADE_KANTEN, ladeIn, plateauIn, STANDAARD_MODULAIR } from "../../kern/modulair/boom";
  import { celMaat } from "../../kern/modulair/plaats";
  import { BASIS } from "../../kern/modulair/basis";
  import { draagvlakVan } from "../../kern/modulair/cellen";
  import { knopMaat } from "../../kern/modulair/grepen";
  import { HALVE_MAAN } from "../../kern/bouwstenen/uitsparing";
  import { MAAT_NIVEAU, MAAT_SPELING } from "../../kern/modulair/soorten";
  import { isWeigering, pasToe, type Gereedschap } from "../../kern/modulair/gereedschap";
  import { basisKeuzes, dekSchakelaar, deurKeuzes, dragerKeuzes, greepKeuzes, klepGereedschap, klepKeuzes, klepstopKeuzes, ladeBovenKeuze, ladeKanten, losseWandKeuzes, vensterKeuzes, acrylspiegelKeuzes, gatKeuzes, plateauKeuzes, voorwerpKeuzes, frontplaatKeuzes, bakKeuzes, ladePlank, type Keuze } from "../../kern/modulair/bediening";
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

  let { deel, cel, doe }: { deel: "basisdoos" | "cel" | "lossebak" | "lade" | "dek" | "deurtje" | "greep" | "inzet" | "plateau"; cel: string | null; doe: (g: Gereedschap, pad: string, naam: string) => boolean } = $props();

  const PROEF = typeof location === "undefined" ? false : proefAan(location.search);
  /** MB2: de reden van de laatste weigering in deze groep (een grijze chip of een veld buiten de kaders). */
  let fout = $state<string | null>(null);
  function kies(k: Keuze, pad: string, tekst: string) {
    if (k.weigering) fout = weigerTekst(k.weigering);
    else if (doe(k.gereedschap, pad, tekst)) fout = null;
  }
  /** Een gereedschap dat niet uit een chip komt: eerst de proef, zodat de reden hier staat (MB2). */
  function probeer(g: Gereedschap, pad: string, tekst: string) {
    const na = pasToe($state.snapshot(o) as Ontwerp, g, pad);
    fout = isWeigering(na) ? weigerTekst(na) : null;
    if (!fout) doe(g, pad, tekst);
  }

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
  const niveau = $derived(cel ? celOp(m, cel)?.niveau : undefined);
  const lade = $derived(ladeIn(niveau));
  const dek = $derived(niveau?.dek);
  const deur = $derived(niveau?.deur);
</script>

{#if deel === "basisdoos"}
  <!-- MA2: de soort van de basisdoos; MR15: de schakelaar Deksel bij basis bak -->
  <div class="rij" role="group" aria-label={t("bb.groep.basisdoos")}>
    <!-- MU40 (bouwplan 0.8.7): drie chips; een keuze die een module breekt (MG19) is grijs met de reden -->
    {#each basisKeuzes(o) as k (k.waarde)}
      {@render chip(k, "", t(`box.cel.basis.${k.waarde}`), "data-basis")}
    {/each}
  </div>
  {#if BASIS[m.basis].deksel === "keuze"}
    <label class="vink"><input type="checkbox" data-eg-deksel checked={!!m.deksel} onchange={(e) => doe({ soort: "deksel", aan: e.currentTarget.checked }, "", t("box.cel.deksel"))} />{t("box.cel.deksel")}</label>
  {/if}
  <!-- H27.25, KT1 (bouwplan 0.9, 0.9.3; V356): de klepstop van het deksel K3 (scharnierdoos of magneetdoos) -->
  {@render klepstop("", "basis")}
  <!-- H27.27, SPI1, V381, V401 (0.9.4): de acrylspiegel van het deksel F of K3 -->
  {@render acrylspiegel("", "basis")}
  <!-- H27.27, LW1: de losse wanden van de doos -->
  {@render losseWanden("")}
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
    {#each ladeKanten(o, pad) as k (k.waarde)}{@render chip(k, pad, t(`box.lade.kant.${k.waarde}`), "data-eg-lade-kant")}{/each}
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
  <Getalveld id="lade-speling" label={t("box.lade.speling")} icoon="b-speling" tip={t("box.lade.speling.tip")} begrip="speling" waarde={sl?.waarde ?? 1}
    slot={sl?.status === "vastgezet" ? "vrij" : "berekend"}
    onslot={() => (sl?.status === "vastgezet" ? delete staat.ontwerp.parameters.sl : (staat.ontwerp.parameters.sl = { waarde: sl?.waarde ?? 1, bron: "gebruiker", status: "vastgezet" }))}
    onwijzig={(w) => w !== undefined && (staat.ontwerp.parameters.sl = { waarde: w, bron: "gebruiker", status: "vastgezet" })} />
{:else if deel === "dek" && cel && dek && maat?.dek}
  {@const pad = cel}
  {@const spleet = maat.dek.plaat.spleet}
  {@const s = Math.min(spleet.links, spleet.rechts, spleet.achter, spleet.voor)}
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
        <button type="button" class="chip" data-eg-schuifkant={k} aria-pressed={dek.kant === k} onclick={() => probeer(klepGereedschap(o, pad, "schuif", k), pad, t("box.klep.schuifkant"))}>{t(`box.lade.kant.${k}`)}</button>
      {/each}
    </div>
  {/if}
  {@render klepstop(pad, "dek")}
  {#if dek.soort === "klep"}
    <div class="rij" role="group" aria-label={t("box.klep.scharnier")}>
      <span class="woord">{t("box.klep.scharnier")}</span>
      {#each LADE_KANTEN as k (k)}
        <button type="button" class="chip" data-eg-scharnier={k} aria-pressed={(dek.kant ?? "achter") === k} onclick={() => probeer(klepGereedschap(o, pad, "klep", k), pad, t("box.klep.scharnier"))}>{t(`box.lade.kant.${k}`)}</button>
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
    {#each dk.kanten as k (k.waarde)}{@render chip(k, pad, t(`box.lade.kant.${k.waarde}`), "data-eg-deur-kant")}{/each}
  </div>
  <div class="rij" role="group" aria-label={t("box.deur.scharnier")}>
    <span class="woord">{t("box.deur.scharnier")}</span>
    {#each dk.scharnieren as k (k.waarde)}{@render chip(k, pad, t(`box.deur.scharnier.${k.waarde}`), "data-eg-deur-scharnier")}{/each}
  </div>
  <!-- H27.25, DH1: het deurtje in een schot; VL2: de klepstop van de valklep -->
  {#if dk.schot}
    <div class="rij">{@render chip(dk.schot, pad, t("box.deur.schot"), "data-eg-deur-schot")}</div>
  {/if}
  {@render klepstop(pad, "deur")}
{:else if deel === "greep" && cel}
  {@const pad = cel}
  <!-- GP5: de eigenaar van de knop: eerst de lade, dan het deurtje, dan het dek (zoals pasToe) -->
  {@const eigenaar = lade?.greep === "knop" ? lade : deur?.greep === "knop" ? deur : dek?.greep === "knop" ? dek : undefined}
  <!-- GP1, GP5: de greep; GP4, MU21: de maat van de knop (berekend of vastgezet) -->
  <div class="rij" role="group" aria-label={t("box.greep")}>
    {#each greepKeuzes(o, pad, PROEF) as k (k.waarde)}{@render chip(k, pad, t(`box.greep.${k.waarde}` as Sleutel), "data-eg-greep")}{/each}
  </div>
  {#if eigenaar}
    {@const km = knopMaat(eigenaar.knop)}
    {#each [["doorsnee", km.doorsnee], ["hoogte", km.hoogte]] as const as [veld, w] (veld)}
      {@const vastK = eigenaar.knop?.[veld]?.status === "vastgezet"}
      <Getalveld id={`knop-${veld}`} label={t(`box.knop.${veld}`)} icoon={veld === "doorsnee" ? "b-x" : "b-y"} waarde={w}
        slot={vastK ? "vrij" : "berekend"} onslot={() => probeer({ soort: "knop", [veld]: vastK ? null : w }, pad, t(`box.knop.${veld}`))}
        onwijzig={(x) => x !== undefined && probeer({ soort: "knop", [veld]: x }, pad, t(`box.knop.${veld}`))} />
    {/each}
  {/if}
  <!-- GP3, V86 (stap K): de straal van de halve maan of de duimuitsparing (10, of vastgezet); V360: ook de duimuitsparing
       van een schuifdeksel (zoals pasToe: eerst de lade, dan de bak, dan het dek) -->
  {@const dekDuim = !lade && !bak?.bron.duim && dek?.soort === "schuif" && dek.greep === "duim" ? dek : undefined}
  {#if lade?.greep === "halveMaan" || (!lade && bak?.bron.duim) || dekDuim}
    {@const boogEigenaar = lade?.greep === "halveMaan" ? lade : !lade && bak?.bron.duim ? bak.bron : dekDuim!}
    {@const vastS = boogEigenaar.straal?.status === "vastgezet"}
    {@const ws = boogEigenaar.straal?.waarde ?? HALVE_MAAN}
    <Getalveld id="greep-straal" label={t("box.greep.straal")} icoon="b-y" tip={t("box.greep.straal.tip")} waarde={ws}
      slot={vastS ? "vrij" : "berekend"} onslot={() => probeer({ soort: "straal", waarde: vastS ? null : ws }, pad, t("box.greep.straal"))}
      onwijzig={(x) => x !== undefined && probeer({ soort: "straal", waarde: x }, pad, t("box.greep.straal"))} />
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
      <Getalveld id="plateau-hoogte" label={t("box.plateau.hoogte")} icoon="b-y" tip={t("box.plateau.hoogte.tip")} waarde={pk.maten.P} slot="alleen" uit onwijzig={() => {}} />
      <Getalveld id="plateau-steun" label={t("box.plateau.steun")} icoon="b-y" tip={t("box.plateau.steun.tip")} waarde={pk.maten.steun} slot="alleen" uit onwijzig={() => {}} />
    {/if}
  {/if}
{/if}
{#if fout}<p class="fout" role="alert">{fout}</p>{/if}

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

{#snippet vrijeGaten(pad: string)}
  {@const gk = gatKeuzes(o, pad)}
  {#if gk}
    <!-- H27.27, VV5, V414 (0.9.4): een vrij gat erbij in een wand of schot (een cirkel Ø 20 in het midden); per gat de vorm,
         het midden en de maat (door het gereedschap; grijs of een fout met de reden, MB2) -->
    <div class="rij" role="group" aria-label={t("box.gat")}>
      <span class="woord">{t("box.gat")}</span>
      {#each gk.kanten as k (k.waarde)}{@render chip(k, pad, t(`box.lade.kant.${k.waarde}`), "data-eg-gat-kant")}{/each}
    </div>
    {#each gk.gaten as { index, gat } (index)}
      <div class="gat" data-eg-gat={index}>
        <div class="rij">
          <span class="woord">{vul(t(gat.schot ? "box.gat.schot" : "box.gat.wand"), { n: String(index + 1), kant: t(`box.lade.kant.${gat.kant}`).toLowerCase() })}</span>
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

{#snippet chip(k: Keuze, pad: string, tekst: string, data: string)}
  <!-- MB2: grijs met de reden en de remedie -->
  <button type="button" class="chip" class:grijs={!!k.weigering} aria-pressed={k.aan} aria-disabled={k.weigering ? "true" : undefined} {...{ [data]: k.waarde }}
    data-tip={k.weigering ? weigerTekst(k.weigering) : undefined} onclick={() => kies(k, pad, tekst)}>{tekst}</button>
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
