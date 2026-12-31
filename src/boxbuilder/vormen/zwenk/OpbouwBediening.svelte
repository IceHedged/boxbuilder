<script lang="ts">
  // H27, 27.35 BD1, BD4, OB6, FA9, FA10, BO4, BO5 (0.9.12, fase D): de bediening van de opbouw in het venster Opbouw
  // (ui/studio/vormpanelen.ts): de keuzelijst Voorbeeld, de werkwijze voor de gaten en het been van de splitpen, de rompen
  // op de rand met hun titel, een romp weghalen (de app vraagt eerst en noemt wat vervalt) en "+ Romp" (zone, koppeling).
  // Elke wijziging gaat door het gereedschap van de vorm (één stap Ongedaan maken); een weigering staat bij de muis (FA9).
  import Keuzelijst from "../../../gedeeld/ui/raam/Keuzelijst.svelte";
  import { vul, type Sleutel } from "../../../i18n";
  import { t } from "../../../i18n/taal.svelte";
  import Getalveld from "../../ui/Getalveld.svelte";
  import type { OpbouwpaneelProps } from "../../ui/studio/vormpanelen";
  import { rompNaamVan } from "./namen";
  import type { Zone } from "./opbouw";
  import { haalWeg, KOPPELINGEN, koppelingKan, metTitel, opbouwStand, TITEL_MAX, vervalt, voegRomp, type KoppelSoort, type OpbouwWijziging } from "./opbouw-bediening";
  import { VOORBEELDEN_OPBOUW } from "./voorbeeld-opbouw";

  let { ontwerp, kies, doe }: OpbouwpaneelProps = $props();

  const stand = $derived(opbouwStand(ontwerp));
  const naamVan = (romp: string): string => {
    const n = rompNaamVan(ontwerp, romp);
    return n ? vul(t(n.sleutel as Sleutel), { n: String(n.nummer ?? "") }) : romp;
  };
  /** Eén weg naar het ontwerp: het gereedschap van de vorm; FA9: een weigering toont de Studio bij de muis. */
  const pas = (w: OpbouwWijziging, naam: string): boolean => doe({ soort: "zwenk", ...w }, "", naam);

  // BD1: "+ Romp": eerst de zone, dan de koppeling
  let nieuw = $state<{ zone: Zone | null; koppeling: KoppelSoort } | null>(null);
  // OB6: de romp waarvoor de vraag "weghalen?" open staat
  let weg = $state<string | null>(null);
  $effect(() => {
    // de romp van de vraag is er niet meer (Ongedaan maken, een voorbeeld): de vraag gaat dicht
    if (weg !== null && !stand.rompen.some((r) => r.naam === weg)) weg = null;
  });

  function begin() {
    weg = null;
    const vrij = stand.zones.find((z) => z.vrij)?.zone ?? null;
    nieuw = { zone: vrij, koppeling: vrij && koppelingKan(vrij, "zwenk") ? "zwenk" : "vast" };
  }
  function kiesZone(zone: Zone) {
    if (!nieuw) return;
    nieuw = { zone, koppeling: koppelingKan(zone, nieuw.koppeling) ? nieuw.koppeling : "vast" };
  }
  function voegToe() {
    if (!nieuw?.zone) return;
    const { opbouw, naam } = voegRomp($state.snapshot(ontwerp), { zone: nieuw.zone, koppeling: nieuw.koppeling });
    if (!pas({ opbouw }, t("box.opbouwb.nieuw"))) return;
    nieuw = null;
    // BD2: de nieuwe romp is de romp waarin gewerkt wordt
    kies(`${naam}~`);
  }
  function haalNu() {
    if (weg === null) return;
    const opbouw = haalWeg($state.snapshot(ontwerp), weg);
    if (pas({ opbouw }, vul(t("box.opbouwb.weg"), { naam: naamVan(weg) }))) weg = null;
  }
  function zetTitel(romp: string, veld: HTMLInputElement) {
    const titel = veld.value.trim();
    if (titel === (stand.rompen.find((r) => r.naam === romp)?.titel ?? "")) return;
    const naam = naamVan(romp);
    if (!pas({ opbouw: metTitel($state.snapshot(ontwerp), romp, titel) }, vul(t("box.opbouwb.titel"), { naam }))) veld.value = stand.rompen.find((r) => r.naam === romp)?.titel ?? "";
  }
  function kiesVoorbeeld(id: string) {
    const v = VOORBEELDEN_OPBOUW.find((x) => x.id === id);
    if (v && pas({ voorbeeld: v.ontwerp() }, `${t("box.opbouwb.voorbeeld")}: ${t(v.naam)}`)) nieuw = null;
  }
  const zoneTekst = (z: Zone) => t(`box.opbouwb.zone.${z}` as Sleutel);
  const koppelTekst = (k: string) => (KOPPELINGEN as readonly string[]).includes(k) ? t(`box.opbouwb.koppeling.${k}` as Sleutel) : k;
</script>

<div class="bediening" data-ob-bediening role="group" aria-label={t("box.opbouwb.groep")}>
  <!-- FA10: een voorbeeld vervangt het ontwerp (met Ongedaan maken terug) -->
  <div class="regel">
    <span class="kop">{t("box.opbouwb.voorbeeld")}</span>
    <Keuzelijst waarde="" opties={[{ waarde: "", tekst: t("box.opbouwb.voorbeeld.kies") }, ...VOORBEELDEN_OPBOUW.map((v) => ({ waarde: v.id, tekst: t(v.naam) }))]} kies={kiesVoorbeeld} label={t("box.opbouwb.voorbeeld")} tip={t("box.opbouwb.voorbeeld.tip")} testid="ob-voorbeeld" />
  </div>

  <!-- BO4: de werkwijze voor de gaten; een ontwerp zonder het veld blijft zonder tot de gebruiker kiest -->
  <div class="regel">
    <span class="kop">{t("box.opbouwb.gaten")}</span>
    <span class="rij">
      <button type="button" class="chip" data-ob-gaten="prikken" aria-pressed={!stand.boren} data-tip={t("box.opbouwb.gaten.prikken.tip")} onclick={() => stand.boren && pas({ gaten: null }, `${t("box.opbouwb.gaten")}: ${t("box.opbouwb.gaten.prikken").toLowerCase()}`)}>{t("box.opbouwb.gaten.prikken")}</button>
      <button type="button" class="chip" data-ob-gaten="boren" aria-pressed={stand.boren} data-tip={t("box.opbouwb.gaten.boren.tip")} onclick={() => !stand.boren && pas({ gaten: "boren" }, `${t("box.opbouwb.gaten")}: ${t("box.opbouwb.gaten.boren").toLowerCase()}`)}>{t("box.opbouwb.gaten.boren")}</button>
    </span>
  </div>
  {#if stand.boren}
    <!-- BO5: het been van de splitpen is bij boren een gegeven: 8 tot en met 25, standaard 12 -->
    <Getalveld id="ob-been" heel label={t("box.opbouwb.been")} icoon="b-straal" tip={t("box.opbouwb.been.tip")} waarde={stand.been.waarde} min={stand.been.min} max={stand.been.max} groter={false}
      slot={stand.been.vrij ? "vrij" : "berekend"} onslot={() => pas({ been: stand.been.vrij ? null : stand.been.waarde }, t("box.opbouwb.been"))}
      onwijzig={(w) => w !== undefined && pas({ been: w }, t("box.opbouwb.been"))} />
  {/if}

  <!-- BD4, OB6: de rompen op de rand van de doos: de titel en weghalen -->
  <div class="regel">
    <span class="kop">{t("box.opbouwb.rompen")}</span>
    {#if !stand.rompen.length}<span class="zacht" data-ob-geen>{t("box.opbouwb.geen")}</span>{/if}
    <ul class="rompen">
      {#each stand.rompen as r (r.naam)}
        <li data-ob-romp={r.naam} data-ob-zone={r.zone ?? ""} data-ob-koppeling={r.koppeling}>
          <input type="text" value={r.titel} placeholder={naamVan(r.naam)} maxlength={TITEL_MAX} aria-label={vul(t("box.opbouwb.titel"), { naam: naamVan(r.naam) })} data-ob-titel
            onchange={(e) => zetTitel(r.naam, e.currentTarget)} onkeydown={(e) => { e.stopPropagation(); if (e.key === "Enter") e.currentTarget.blur(); }} />
          <span class="zacht soort">{r.zone ? zoneTekst(r.zone) : ""} · {koppelTekst(r.koppeling).toLowerCase()}</span>
          <button type="button" class="chip" data-ob-weg aria-label={vul(t("box.opbouwb.weg"), { naam: naamVan(r.naam) })} data-tip={vul(t("box.opbouwb.weg"), { naam: naamVan(r.naam) })} onclick={() => { nieuw = null; weg = r.naam; }}>×</button>
        </li>
      {/each}
    </ul>
  </div>

  {#if weg !== null}
    <!-- OB6: de app vraagt eerst, en noemt wat vervalt -->
    <div class="vraag" role="alertdialog" aria-label={vul(t("box.opbouwb.wegVraag"), { naam: naamVan(weg) })} data-ob-bevestig>
      <span>{vul(t("box.opbouwb.wegVraag"), { naam: naamVan(weg) })}</span>
      <span class="zacht">{vul(t("box.opbouwb.wegGevolg"), { delen: vervalt(ontwerp, weg).map(naamVan).join(", ") })}</span>
      <span class="rij">
        <button type="button" class="chip hoofd" data-ob-weg-ja onclick={haalNu}>{t("box.opbouwb.wegJa")}</button>
        <button type="button" class="chip" data-ob-weg-nee onclick={() => (weg = null)}>{t("box.opbouwb.annuleren")}</button>
      </span>
    </div>
  {/if}

  {#if nieuw}
    <!-- BD1: een plaats (zone) en een koppeling; een keuze die niet kan, is grijs en toont haar reden -->
    <div class="vraag" data-ob-nieuw-vorm>
      <span class="kop">{t("box.opbouwb.zone")}</span>
      <span class="rij">
        {#each stand.zones as z (z.zone)}
          <button type="button" class="chip" class:grijs={!z.vrij} data-ob-zone-keuze={z.zone} aria-pressed={nieuw.zone === z.zone} aria-disabled={z.vrij ? undefined : "true"} data-tip={z.vrij ? undefined : t("box.opbouwb.zone.bezet")}
            onclick={() => z.vrij && kiesZone(z.zone)}>{zoneTekst(z.zone)}</button>
        {/each}
      </span>
      <span class="kop">{t("box.opbouwb.koppeling")}</span>
      <span class="rij">
        {#each KOPPELINGEN as k (k)}
          {@const kan = nieuw.zone !== null && koppelingKan(nieuw.zone, k)}
          <button type="button" class="chip" class:grijs={!kan} data-ob-koppeling-keuze={k} aria-pressed={kan && nieuw.koppeling === k} aria-disabled={kan ? undefined : "true"} data-tip={kan || nieuw.zone === null ? undefined : t("box.opbouwb.koppeling.kanNiet")}
            onclick={() => kan && nieuw && (nieuw = { ...nieuw, koppeling: k })}>{t(`box.opbouwb.koppeling.${k}` as Sleutel)}</button>
        {/each}
      </span>
      <span class="rij">
        <button type="button" class="chip hoofd" data-ob-voeg-toe disabled={nieuw.zone === null} onclick={voegToe}>{t("box.opbouwb.voegToe")}</button>
        <button type="button" class="chip" data-ob-nieuw-nee onclick={() => (nieuw = null)}>{t("box.opbouwb.annuleren")}</button>
      </span>
    </div>
  {:else}
    <div class="rij"><button type="button" class="chip" data-ob-nieuw onclick={begin}>{t("box.opbouwb.nieuw")}</button></div>
  {/if}
</div>

<style>
  .bediening {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-top: 8px;
    padding-top: 8px;
    border-top: 1px solid var(--rand);
  }
  .regel {
    display: flex;
    flex-direction: column;
    gap: 3px;
  }
  .kop {
    color: var(--inkt-55);
  }
  .rij {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }
  .rompen {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 3px;
  }
  .rompen li {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 2px 4px;
    align-items: center;
  }
  .soort {
    grid-column: 1 / -1;
    grid-row: 2;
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
  input {
    min-width: 0;
    font: inherit;
    padding: 2px 4px;
    border: 1px solid var(--veld-rand);
    background: var(--papier);
    color: var(--inkt);
  }
</style>
