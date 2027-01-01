<script lang="ts">
  // H27, bouwplan 0.8.5 MU8: het venster Opbouw: de boom van een modulaire doos (doos → vak → niveau → bak → vak …).
  // Een klik op een niveau of een bak kiest de cel (MU5). Alleen lezen: de boom volgt het ontwerp. Bouwplan 0.8.6, MU24:
  // ook de lade en het dek van een niveau, met hun greep.
  // RP1 (0.9.6, stap D; V574): in een doos met meer rompen een knoop per romp (een klik kiest de romp waarin gewerkt wordt).
  import type { RompKnoop as OpbouwKnoop } from "../../kern/modulair/romp-bediening";
  import { t } from "../../../i18n/taal.svelte";
  import { getal, vul, type Sleutel } from "../../../i18n";
  import { taal } from "../../../i18n/taal.svelte";
  import Icoon from "../../../gedeeld/ui/raam/Icoon.svelte";
  // TO1 (0.9.6, stap D; V581): met de scharnierhoek voor noemt de boom de kant zoals de gebruiker haar ziet
  import { kantInBeeld, scharnierInBeeld } from "../../kern/modulair/romp-bediening";
  import { staat } from "../staat.svelte";
  // 27.35, BD1 (0.9.12): de bediening van de vorm boven de boom (het register vormpanelen.ts); alleen met `doe`
  import { basisInvoer } from "../../kern/modulair/romp-bediening";
  import type { Gereedschap } from "../../kern/modulair/gereedschap";
  import { OPBOUWPANELEN, type OpbouwpaneelProps } from "./vormpanelen";

  let { boom, gekozen, kies, romp = null, doe, wijs, geklikt = null }: { boom: OpbouwKnoop; gekozen: string | null; kies: (pad: string | null) => void; romp?: string | null; doe?: (g: Gereedschap, pad: string, naam: string) => boolean; wijs?: OpbouwpaneelProps["wijs"]; geklikt?: OpbouwpaneelProps["geklikt"] } = $props();
  const invoer = $derived(doe ? basisInvoer(staat.ontwerp) : null);
  const Bediening = $derived(invoer ? OPBOUWPANELEN[invoer.soort] : undefined);

  const greep = (k: OpbouwKnoop) => (k.greep ? t(`box.greep.${k.greep}` as Sleutel) : "");
  const naam = (k: OpbouwKnoop): string => {
    if (k.soort === "doos") return t("box.opbouw.doos");
    // LO1 (0.9.6, stap D; V582): het middendeel van de ladetoren en zijn lade onderin (geen cel: niet te kiezen)
    if (k.soort === "middendeel") return t("box.opbouw.middendeel");
    if (k.soort === "middenLade") return vul(t("box.opbouw.middenLade"), { greep: greep(k).toLowerCase() });
    if (k.soort === "romp") return vul(t(k.romp?.sleutel ?? "box.romp.doos"), { n: String(k.romp?.nummer ?? "") });
    if (k.soort === "bak") return t(k.schuif ? "box.opbouw.schuifbak" : "box.opbouw.bak");
    // MU24: de lade met haar kant en greep; het dek: dicht, tussenbodem, dekseltje of klep (met de greep)
    if (k.soort === "lade") return vul(t("box.opbouw.lade"), { kant: t(`box.lade.kant.${kantInBeeld(staat.ontwerp, k.kant ?? "voor")}` as Sleutel).toLowerCase(), greep: greep(k).toLowerCase() });
    // stap J: het deurtje met zijn wand, scharnierzijde en greep
    if (k.soort === "deur") return vul(t("box.opbouw.deur"), { kant: t(`box.lade.kant.${kantInBeeld(staat.ontwerp, k.kant ?? "voor")}` as Sleutel).toLowerCase(), scharnier: t(`box.deur.scharnier.${scharnierInBeeld(staat.ontwerp, k.scharnier ?? "links")}` as Sleutel).toLowerCase(), greep: greep(k).toLowerCase() });
    // MU44 (bouwplan 0.8.7): de inzet en haar uitsnedes (de vorm of het voorwerp, en de soort)
    if (k.soort === "inzet") return t("box.opbouw.inzet");
    // H27.27 (0.9.4): het plateau (bed of door, de lagen, het voorwerp), een vrij gat (wand of schot, vorm), de acrylspiegel
    if (k.soort === "plateau") return vul(t("box.opbouw.plateau"), { type: t(`box.plateau.${k.plateau?.type ?? "bed"}`).toLowerCase(), lagen: String(k.plateau?.lagen ?? 3), voorwerp: k.voorwerp ? ` · ${k.voorwerp}` : "" });
    if (k.soort === "gat") return vul(t(k.schot ? "box.opbouw.gatSchot" : "box.opbouw.gatWand"), { kant: t(`box.lade.kant.${kantInBeeld(staat.ontwerp, k.kant ?? "voor")}` as Sleutel).toLowerCase(), vorm: t(`box.inzet.vorm.${k.vorm ?? "cirkel"}`).toLowerCase() });
    if (k.soort === "acrylspiegel") return t("box.acrylspiegel");
    // FP1, LK1 (0.9.5): de frontplaat van een lade (met de dikte); de ladeplank of de bovenplaat van lades boven elkaar
    if (k.soort === "frontplaat") return vul(t("box.opbouw.frontplaat"), { dikte: getal(taal.huidig, k.dikte ?? 3) });
    if (k.soort === "ladeplank") return t(k.plank === "boven" ? "box.opbouw.bovenplaat" : "box.opbouw.ladeplank");
    // H27.25, LW1 (O-093-7): de losse wand met het nummer van haar schot
    if (k.soort === "wand") return vul(t("box.opbouw.wand"), { n: String(k.nummer ?? 1) });
    if (k.soort === "uitsnede") return vul(t("box.opbouw.uitsnede"), { vorm: k.voorwerp ?? t(`box.inzet.vorm.${k.vorm ?? "rechthoek"}`), soort: t(`box.inzet.soort.${k.uitsnede ?? "open"}`) });
    // MU44 (stap J): de magneet op een module (maat en paar) en het venster (met of zonder folie)
    if (k.soort === "magneet" && k.magneet) {
      const m = k.magneet;
      const maat = m.vorm === "schijf" ? `Ø ${getal(taal.huidig, m.l)} × ${getal(taal.huidig, m.d)}` : `${getal(taal.huidig, m.l)} × ${getal(taal.huidig, m.b)} × ${getal(taal.huidig, m.d)}`;
      return vul(t("box.opbouw.magneet"), { maat, paar: t(m.paar === "staal" ? "box.vanger.paarStaal" : "box.vanger.paarMagneet").toLowerCase() });
    }
    if (k.soort === "venster") return t(k.folie ? "box.opbouw.vensterFolie" : "box.opbouw.venster");
    if (k.soort === "dek") {
      if (k.dek === "vast") return t(k.tussen ? "box.opbouw.tussenbodem" : "box.opbouw.dicht");
      // H27.25, VZ3: een valse bodem heeft alleen een lusje; SF3: een schuifdeksel een greep
      if (k.dek === "vals") return t("box.opbouw.vals");
      return vul(t(k.dek === "klep" ? "box.opbouw.klep" : k.dek === "schuif" ? "box.opbouw.schuif" : "box.opbouw.dekseltje"), { greep: greep(k).toLowerCase() });
    }
    return vul(t(k.soort === "vak" ? "box.opbouw.vak" : "box.opbouw.niveau"), { n: String(k.nummer ?? 1) });
  };
  const ICOON = { middendeel: "bak", middenLade: "lade", romp: "bak", doos: "box", vak: "vakken", niveau: "niveau", bak: "bak", lade: "lade", deur: "deur", dek: "klep", inzet: "inzet", uitsnede: "b-straal", magneet: "magneet", venster: "hole", wand: "vakken", plateau: "plateau", gat: "hole", acrylspiegel: "hole", frontplaat: "lade", ladeplank: "niveau" } as const;
  /** MU24: een klik op een module kiest haar cel (zoals een niveau of een bak). */
  const kiesbaar = (k: OpbouwKnoop) => k.soort !== "vak" && k.soort !== "middendeel" && k.soort !== "middenLade";
</script>

{#snippet tak(k: OpbouwKnoop)}
  <li>
    {#if kiesbaar(k)}
      <button type="button" class="knoop" class:gekozen={k.soort !== "doos" && k.soort !== "romp" && k.pad === gekozen} class:werk={k.soort === "romp" && k.pad === romp} data-opbouw={k.soort} data-opbouw-pad={k.pad ?? ""}
        aria-pressed={k.soort === "romp" ? k.pad === romp : k.soort !== "doos" && k.pad === gekozen} onclick={() => kies(k.pad ?? null)}><Icoon naam={ICOON[k.soort]} maat={14} />{naam(k)}</button>
    {:else}
      <span class="knoop vak" data-opbouw={k.soort}><Icoon naam={ICOON[k.soort]} maat={14} />{naam(k)}</span>
    {/if}
    {#if k.kinderen.length}
      <ul>{#each k.kinderen as kind, i (i)}{@render tak(kind)}{/each}</ul>
    {/if}
  </li>
{/snippet}

<!-- BD6: de snelle keuzes staan boven in het venster, dus boven de boom -->
{#if Bediening && doe}<Bediening ontwerp={staat.ontwerp} {kies} {doe} {romp} {wijs} {geklikt} />{/if}
<ul class="boom" data-opbouw-boom>{@render tak(boom)}</ul>

<style>
  ul {
    list-style: none;
    margin: 0;
    padding: 0 0 0 14px;
  }
  .boom {
    padding: 0;
  }
  .knoop {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 2px 6px;
    border: 0;
    background: none;
    color: var(--inkt);
    font: inherit;
    text-align: left;
  }
  button.knoop {
    cursor: pointer;
  }
  button.knoop:hover {
    background: var(--hover);
  }
  .knoop.vak {
    color: var(--inkt-55);
  }
  .knoop.werk {
    font-weight: 600;
    text-decoration: underline;
  }
  .knoop.gekozen {
    background: var(--inkt);
    color: var(--papier);
  }
</style>
