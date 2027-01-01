<script lang="ts">
  // H27, 27.35 BD4, BD8, SA1–SA6, FA6, OB5 (0.9.12, fase F): de eigenschappen van de kap in het venster Opbouw: de hoogte en de open
  // hoek (afgeleid of vastgezet), de sluiting (pen en lus of een lint, één of twee) en het handvat. De twee helften zijn altijd
  // gelijk; een kap heeft geen vakken en geen modules (SA6). Elke wijziging gaat door het gereedschap van de vorm (één stap
  // Ongedaan maken); een weigering staat bij haar veld, met reden en remedie.
  import type { Sleutel } from "../../../i18n";
  import { getal, vul } from "../../../i18n";
  import { t, taal } from "../../../i18n/taal.svelte";
  import { isWeigering, pasToe, type Gereedschap, type Weigering } from "../../kern/modulair/gereedschap";
  import type { Ontwerp } from "../../kern/ontwerp";
  import { berekenTemplate } from "../../kern/templates";
  import Getalveld from "../../ui/Getalveld.svelte";
  import { weigerTekst } from "../../ui/namen";
  import type { Opbouw } from "./opbouw";
  import { kapStand, metKapHoek, metKapHoogte, metKapVelden } from "./opbouw-kap";

  let { ontwerp, doe }: { ontwerp: Ontwerp; doe: (g: Gereedschap, pad: string, naam: string) => boolean } = $props();

  const stand = $derived(kapStand(ontwerp, berekenTemplate));
  const kap = $derived(t("box.romp.kap"));
  const nu = () => $state.snapshot(ontwerp) as Ontwerp;
  const weigerVan = (code: string, waarden: NonNullable<Weigering["waarden"]>) => weigerTekst({ reden: `weiger.${code}.reden`, remedie: `weiger.${code}.remedie`, waarden });

  // FA9: de weigering van de laatste poging, bij haar veld; na een wijziging van het ontwerp is zij weg
  let fout = $state<{ bij: string; tekst: string } | null>(null);
  $effect(() => {
    void JSON.stringify(ontwerp.modulair);
    fout = null;
  });
  const foutVan = (bij: string) => (fout?.bij === bij ? fout.tekst : undefined);
  function probeer(opbouw: Opbouw, tekst: string, bij: string) {
    const g = { soort: "zwenk", opbouw } as Gereedschap;
    const uit = pasToe(nu(), g, "");
    fout = !doe(g, "", tekst) && isWeigering(uit) ? { bij, tekst: weigerTekst(uit) } : null;
  }
  /** SA2, OB5: lager dan wat er onder staat kan niet: de reden met de kleinste hoogte, en er verandert niets. */
  function zetHoogte(w: number | null) {
    if (w !== null && stand && w < stand.hoogte.min - 1e-9) fout = { bij: "hoogte", tekst: weigerVan("opbouwMaatKlein", { maat: "Hi", waarde: w, min: stand.hoogte.min }) };
    else probeer(metKapHoogte(nu(), w), `${t("box.opbouwb.kap.hoogte")}: ${kap}`, "hoogte");
  }
  const zetHoek = (w: number | null) => probeer(metKapHoek(nu(), w), `${t("box.opbouwb.armstel.openHoek")}: ${kap}`, "hoek");
  const zet = (w: Parameters<typeof metKapVelden>[1], tekst: Sleutel, bij: string) => probeer(metKapVelden(nu(), w), `${kap}: ${t(tekst).toLowerCase()}`, bij);
  const SLUITINGEN = { penLus: "sluitingpaneel.penEnLus", lint: "box.opbouwb.kap.lint" } as const;
</script>

{#snippet bij(id: string)}
  {#if foutVan(id)}<p class="fout" role="alert" data-ob-fout={id}>{foutVan(id)}</p>{/if}
{/snippet}

{#if stand}
  <div class="romp" role="group" aria-label={vul(t("box.opbouwb.romp"), { naam: kap })} data-ob-kap>
    <span class="kop sterk">{vul(t("box.opbouwb.romp"), { naam: kap })}</span>
    {#if stand.fout}
      <p class="fout" role="alert" data-ob-kap-niet>{stand.fout.gebouwd ? "" : `${t(stand.fout.trap ? "box.opbouwb.kap.nietTrap" : "box.opbouwb.kap.niet")} `}{weigerVan(stand.fout.code, stand.fout.waarden)}</p>
    {/if}

    <!-- ET5, BD8: is de kap niet gebouwd, dan is er geen uitkomst om te tonen; een vastgezette maat blijft te wijzigen -->
    {#if stand.fout?.gebouwd !== false || stand.hoogte.vrij}
    <Getalveld id="ob-kap-hoogte" heel label={t("box.opbouwb.kap.hoogte")} icoon="b-y" tip={vul(t("box.opbouwb.kap.hoogte.tip"), { min: getal(taal.huidig, stand.hoogte.min) })} waarde={stand.hoogte.waarde} weigering={foutVan("hoogte")}
      slot={stand.hoogte.vrij ? "vrij" : "berekend"} onslot={() => zetHoogte(stand.hoogte.vrij ? null : stand.hoogte.waarde)}
      onwijzig={(w) => w !== undefined && (w !== stand.hoogte.waarde || !stand.hoogte.vrij) && zetHoogte(w)} />
    {@render bij("hoogte")}
    {/if}

    {#if stand.fout?.gebouwd !== false || stand.hoek.vrij}
    <!-- FA9, BD8: het veld laat elke waarde door: het gereedschap weigert haar, met de grens onder het veld -->
    <Getalveld id="ob-kap-hoek" heel label={t("box.opbouwb.armstel.openHoek")} icoon="b-hoek" tip={vul(t("box.opbouwb.kap.hoek.tip"), { min: String(stand.hoek.min), max: String(stand.hoek.max) })} soort="hoek" waarde={stand.hoek.waarde} groter={false} weigering={foutVan("hoek")}
      slot={stand.hoek.vrij ? "vrij" : "berekend"} onslot={() => zetHoek(stand.hoek.vrij ? null : stand.hoek.waarde)}
      onwijzig={(w) => w !== undefined && (w !== stand.hoek.waarde || !stand.hoek.vrij) && zetHoek(w)} />
    {@render bij("hoek")}
    {/if}
    {#if stand.hoek.tafel !== undefined}<p class="uitkomst" data-ob-uitkomst="tafel">{vul(t("box.opbouwb.kap.hoekTafel"), { hoek: getal(taal.huidig, stand.hoek.tafel) })}</p>{/if}
    {#if stand.hoek.achter !== undefined}<p class="uitkomst" data-ob-uitkomst="achter">{vul(t("box.opbouwb.kap.hoekAchter"), { hoek: getal(taal.huidig, stand.hoek.achter) })}</p>{/if}

    <!-- SA4, FA6: pen en lus of een lint (een magneet heeft op de kap geen vlak), één of twee -->
    <span class="kop">{t("sluitingpaneel.titel")}</span>
    <span class="rij">
      {#each ["penLus", "lint"] as const as s (s)}
        <button type="button" class="chip" data-ob-kap-sluiting={s} aria-pressed={stand.sluiting === s} onclick={() => stand.sluiting !== s && zet({ sluiting: s }, SLUITINGEN[s], "sluiting")}>{t(SLUITINGEN[s])}</button>
      {/each}
    </span>
    <span class="rij">
      {#each [1, 2] as const as n (n)}
        {@const kan = n === 1 || stand.kanTwee}
        <button type="button" class="chip" class:grijs={!kan} data-ob-kap-aantal={n} aria-pressed={stand.aantal === n} aria-disabled={kan ? undefined : "true"} data-tip={kan ? undefined : t("box.opbouwb.kap.kort")} onclick={() => kan && stand.aantal !== n && zet({ aantal: n }, `box.opbouwb.kap.aantal${n}`, "sluiting")}>{t(`box.opbouwb.kap.aantal${n}`)}</button>
      {/each}
    </span>
    {@render bij("sluiting")}

    <!-- SA5: het handvat op het dak -->
    <span class="rij">
      <button type="button" class="chip" role="switch" data-ob-kap-handvat aria-checked={stand.handvat} data-tip={t("box.opbouwb.kap.handvat.tip")} onclick={() => zet({ handvat: !stand.handvat }, "box.opbouwb.handvat", "handvat")}>{t("box.opbouwb.handvat")}</button>
    </span>
    {@render bij("handvat")}
  </div>
{/if}

<style>
  .romp {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 6px;
    border: 1px solid var(--rand);
  }
  .kop {
    color: var(--inkt-55);
  }
  .kop.sterk {
    color: var(--inkt);
    font-weight: 600;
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
  .chip[aria-checked="true"] {
    background: var(--inkt);
    color: var(--papier);
    border-color: var(--inkt);
  }
  .chip.grijs {
    opacity: 0.45;
    cursor: default;
  }
  .uitkomst {
    margin: 0;
    color: var(--inkt-55);
    font-size: 0.85em;
  }
  .fout {
    margin: 0;
    color: var(--vermiljoen);
    font-size: 0.85em;
  }
</style>
