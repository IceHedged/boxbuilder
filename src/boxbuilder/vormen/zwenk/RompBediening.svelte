<script lang="ts">
  // H27, 27.35 BD4, BD5, KL5, OB5, OB8, ZO7, AK3, AK4, AK7, AT1, AT7, MO3, FA9, FA24 (0.9.12, fase D en E): de eigenschappen van de gekozen romp in het venster
  // Opbouw: haar koppeling, haar plaats, links en rechts gelijk, Li, Wi en Hi (afgeleid of vastgezet), de velden van haar
  // armstel en het handvat; van een bak op een bak hoeveel korter zij is; van een trap het aantal bakjes en de open hoek (elke
  // maat geldt voor alle bakjes); van de romp onder de doos de soort, de rijen lades en de hoogte. Elke wijziging gaat door het gereedschap van de vorm (één stap Ongedaan maken). FA9: een
  // weigering staat bij haar veld, met reden en remedie (en bij de muis, zoals elke weigering: BD8).
  import type { Sleutel } from "../../../i18n";
  import { getal, vul } from "../../../i18n";
  import { t, taal } from "../../../i18n/taal.svelte";
  import { isWeigering, pasToe, type Gereedschap } from "../../kern/modulair/gereedschap";
  import type { Ontwerp } from "../../kern/ontwerp";
  import Getalveld from "../../ui/Getalveld.svelte";
  import { weigerTekst } from "../../ui/namen";
  import type { EronderSoort } from "./eronder";
  import { opbouwVan, type Zone } from "./opbouw";
  import { KOPPELINGEN, koppelingKan, type KoppelSoort, type OpbouwWijziging } from "./opbouw-bediening";
  import { handvatVervalt } from "./handvat-vraag";
  import { handvatKanten, kantNu, WAND, type HandvatKant } from "./opbouw-handvat";
  import { metNok, metOnderHoogte, onderStand, trapNok } from "./opbouw-lagen";
  import { metArmstel, metKoppeling, metKorter, metMaat, metPaar, metPlaats, rompStand, type ArmVeld, type Maat } from "./opbouw-romp";
  import { trapUitleg } from "./trap-regels";

  let { ontwerp, romp, naam, doe, kiesOnder }: { ontwerp: Ontwerp; romp: string; naam: string; doe: (g: Gereedschap, pad: string, naam: string) => boolean; /** OB6, OB8: de andere soort onder de doos kiezen (het venster vraagt eerst als er iets vervalt). */ kiesOnder: (soort: EronderSoort) => void } = $props();

  const stand = $derived(rompStand(ontwerp, romp));
  // OB8: de romp onder de doos heeft haar eigen velden
  const onder = $derived.by(() => {
    const x = onderStand(ontwerp);
    return x?.naam === romp ? x : undefined;
  });
  // FA24, AT7: een trap: haar stopnok, haar kleinste maten, en de reden als zij niet gebouwd is
  const nok = $derived(trapNok(ontwerp, romp));
  const uitleg = $derived(trapUitleg(ontwerp, romp));
  const nu = () => $state.snapshot(ontwerp) as Ontwerp;

  // FA9: de weigering van de laatste poging, bij haar veld; na een wijziging van het ontwerp of een andere romp is zij weg
  let fout = $state<{ bij: string; tekst: string } | null>(null);
  $effect(() => {
    void JSON.stringify(ontwerp.modulair);
    void romp;
    fout = null;
  });
  // (AK7, FA9: de velden met een kader laten elke waarde door: het gereedschap weigert, en de grens staat onder het veld)
  const foutVan = (bij: string) => (fout?.bij === bij ? fout.tekst : undefined);

  /** Eén weg naar het ontwerp: het gereedschap van de vorm. Weigert het, dan staat de reden met de remedie bij het veld `bij`. */
  function probeer(w: OpbouwWijziging, tekst: string, bij: string): boolean {
    const g = { soort: "zwenk", ...w } as Gereedschap;
    const uit = pasToe(nu(), g, "");
    const gelukt = doe(g, "", tekst);
    fout = !gelukt && isWeigering(uit) ? { bij, tekst: weigerTekst(uit) } : null;
    return gelukt;
  }

  const MATEN: readonly Maat[] = ["Li", "Wi", "Hi"];
  const ARMVELDEN = ["lagen", "breedte", "splitpen"] as const;
  const maatTekst = (m: Maat) => t(`box.opbouwb.maat.${m}` as Sleutel);
  const armTekst = (v: ArmVeld) => t(`box.opbouwb.armstel.${v}` as Sleutel);
  const zetMaat = (m: Maat, w: number | null) => probeer({ opbouw: metMaat(nu(), romp, m, w) }, `${maatTekst(m)}: ${naam}`, `maat-${m}`);
  const zetArm = (v: ArmVeld, w: number | null) => probeer({ opbouw: metArmstel(nu(), romp, v, w) }, `${armTekst(v)}: ${naam}`, `arm-${v}`);
  const zetKorter = (w: number | null) => probeer({ opbouw: metKorter(nu(), romp, w) }, `${t("box.opbouwb.korter")}: ${naam}`, "korter");
  const zetBakjes = (aantal: number) => probeer({ trap: { romp, aantal } }, `${t("box.opbouwb.trap.aantal")}: ${aantal}`, "trap-aantal");
  const zetNok = (aan: boolean) => probeer({ opbouw: metNok(nu(), romp, aan) }, t("box.opbouwb.trap.nok"), "trap-nok");
  const zetRijen = (rijen: number) => probeer({ rijen }, `${t("box.opbouwb.onder.rijen")}: ${rijen}`, "onder-rijen");
  const zetOnderHi = (w: number | null) => probeer({ opbouw: opbouwVan(metOnderHoogte(nu(), w)) }, `${t("box.opbouwb.onder.Hi")}: ${naam}`, "onder-Hi");
  /** ZO6, KL3, FA27, FA32: waarom een koppeling op deze plaats niet kan. */
  const kanNiet = (zone: Zone, k: KoppelSoort) => t(stand?.ouder.kap ? (k === "zwenk" ? "box.opbouwb.kap.ketting" : "box.opbouwb.kap.bak") : zone === "heleRand" ? "box.opbouwb.koppeling.kanNietHeel" : "box.opbouwb.koppeling.kanNiet");
  // FA22: de kant van het handvat: het schot langs de lange of langs de korte zijde
  const kanten = $derived(stand ? handvatKanten(ontwerp, romp).map((k) => ({ ...k, kan: stand.handvat.kan && k.past })) : []);
  const kant = $derived(stand ? kantNu(ontwerp, romp) : undefined);
  const kantTip = (k: (typeof kanten)[number]) => (k.kan ? t(`box.opbouwb.handvat.${k.kant}.tip` as Sleutel) : !stand?.handvat.kan ? t("box.opbouwb.handvat.kanNiet") : vul(t("weiger.handvatSmal.reden"), { breedte: getal(taal.huidig, k.breedte) }));
  // OB6: draait de indeling en past er iets niet meer, dan vraagt de app eerst; een andere romp of een ander ontwerp: de vraag is weg
  let draai = $state<{ kant: HandvatKant; zonder: string[] } | null>(null);
  $effect(() => {
    void JSON.stringify(ontwerp.modulair);
    void romp;
    draai = null;
  });
  const handvatAan = (k: HandvatKant, zonder: string[]): OpbouwWijziging => {
    const h = stand!.handvat;
    return { handvat: { romp, kant: k, zonder, keuze: handvatMet(h.aan && kant === k ? h.schot : 0, h.aan && h.uitsteek.vrij ? h.uitsteek.waarde : null) } };
  };
  /** FA22: het handvat aan deze kant; standaard: waar het schot al loopt, anders langs de lange zijde. */
  function kiesKant(k: HandvatKant) {
    const weg = handvatVervalt(nu(), romp, k);
    if (isWeigering(weg)) fout = { bij: "handvat", tekst: weigerTekst(weg) };
    else if (weg.length) draai = { kant: k, zonder: weg };
    else zetKant(k, []);
  }
  function zetKant(k: HandvatKant, zonder: string[]) {
    draai = null;
    probeer(handvatAan(k, zonder), `${t("box.opbouwb.handvat")}: ${naam}, ${t(`box.opbouwb.handvat.${k}` as Sleutel).toLowerCase()}`, "handvat");
  }
  const delenTekst = (zonder: string[]) => zonder.map((s) => (s === WAND ? t("lid.losseWand") : vul(t("box.opbouwb.handvat.draaiVak"), { rij: String(Number(s.split(".")[0]) + 1), vak: String(Number(s.split(".")[1]) + 1) }))).join(", ");
  const inBeeld = (el: HTMLElement) => el.scrollIntoView({ block: "nearest" });
  const zetHandvat = (keuze: { schot: number; uitsteek?: number } | null) => probeer({ handvat: { romp, keuze } }, `${t("box.opbouwb.handvat")}: ${naam}`, "handvat");
  /** MO3: de keuze van nu met een andere uitsteek (null: de standaard) of een ander schot. */
  const handvatMet = (schot: number, uitsteek: number | null) => ({ schot, ...(uitsteek !== null ? { uitsteek } : {}) });
</script>

{#snippet bij(id: string)}
  {#if foutVan(id)}<p class="fout" role="alert" data-ob-fout={id}>{foutVan(id)}</p>{/if}
{/snippet}

{#if onder}
  <!-- OB8, MO5, BD4: de romp onder de doos: een ladevak of een ladekast, het aantal rijen lades en de hoogte -->
  <div class="romp" role="group" aria-label={vul(t("box.opbouwb.romp"), { naam })} data-ob-eigenschappen={romp}>
    <span class="kop sterk">{vul(t("box.opbouwb.romp"), { naam })}</span>
    <span class="rij">
      {#each ["ladevak", "ladekast"] as const as s (s)}
        <button type="button" class="chip" data-ob-onder={s} aria-pressed={onder.soort === s} onclick={() => onder.soort !== s && kiesOnder(s)}>{t(s === "ladevak" ? "box.romp.onder" : "box.romp.ladekast")}</button>
      {/each}
    </span>
    {#if onder.rijen !== undefined}
      <Getalveld id="ob-onder-rijen" heel label={t("box.opbouwb.onder.rijen")} icoon="b-aantal" tip={t("box.opbouwb.onder.rijen.tip")} soort="aantal" eenheid="stuks" waarde={onder.rijen} groter={false} weigering={foutVan("onder-rijen")}
        onwijzig={(w) => w !== undefined && w !== onder.rijen && zetRijen(w)} />
      {@render bij("onder-rijen")}
    {/if}
    <Getalveld id="ob-onder-Hi" heel label={t("box.opbouwb.onder.Hi")} icoon="b-y" tip={t("box.opbouwb.onder.Hi.tip")} waarde={onder.Hi.waarde} weigering={foutVan("onder-Hi")}
      slot={onder.Hi.vrij ? "vrij" : "berekend"} onslot={onder.Hi.vrij ? () => zetOnderHi(null) : undefined}
      onwijzig={(w) => w !== undefined && w !== onder.Hi.waarde && zetOnderHi(w)} />
    {@render bij("onder-Hi")}
  </div>
{/if}

{#if stand}
  <div class="romp" role="group" aria-label={vul(t("box.opbouwb.romp"), { naam })} data-ob-eigenschappen={romp}>
    <span class="kop sterk">{vul(t("box.opbouwb.romp"), { naam })}</span>

    {#if stand.trap}
      <!-- AT1, AT4, BD4: een trap: het aantal bakjes; haar plaats en haar koppeling liggen vast -->
      <Getalveld id="ob-trap-aantal" heel label={t("box.opbouwb.trap.aantal")} icoon="b-aantal" tip={t("box.opbouwb.trap.aantal.tip")} soort="aantal" eenheid="stuks" waarde={stand.trap.aantal.waarde} groter={false} weigering={foutVan("trap-aantal")}
        onwijzig={(w) => w !== undefined && w !== stand.trap!.aantal.waarde && zetBakjes(w)} />
      {@render bij("trap-aantal")}
      {#if uitleg?.fout}
        <p class="fout" role="alert" data-ob-trap-niet>{t("box.opbouwb.trap.niet")} {weigerTekst({ reden: `weiger.${uitleg.fout.code}.reden`, remedie: `weiger.${uitleg.fout.code}.remedie`, waarden: uitleg.fout.waarden })}</p>
      {:else if uitleg}
        {@const { min, lengte, hb, breedte } = uitleg.kleinst}
        <p class="uitkomst" data-ob-uitkomst="kleinst">{vul(t(`box.opbouwb.trap.kleinst${uitleg.opDoos ? "Doos" : ""}`), { min: getal(taal.huidig, min), kleinst: getal(taal.huidig, lengte), hb: getal(taal.huidig, hb), breedte: getal(taal.huidig, breedte) })}</p>
      {/if}
    {:else}
    <!-- BD4, KL5: de koppeling; een koppeling die de plaats niet aanneemt, is grijs met haar reden -->
    <span class="kop">{t("box.opbouwb.koppeling")}</span>
    <span class="rij">
      {#each KOPPELINGEN as k (k)}
        {@const kan = koppelingKan(stand.zone, k, stand.ouder)}
        <button type="button" class="chip" class:grijs={!kan} data-ob-rk={k} aria-pressed={stand.koppeling === k} aria-disabled={kan ? undefined : "true"} data-tip={kan ? undefined : kanNiet(stand.zone, k)}
          onclick={() => kan && stand.koppeling !== k && probeer({ opbouw: metKoppeling(nu(), romp, k) }, `${t("box.opbouwb.koppeling")}: ${naam}`, "koppeling")}>{t(`box.opbouwb.koppeling.${k}` as Sleutel)}</button>
      {/each}
    </span>
    {@render bij("koppeling")}

    <!-- BD4, ZO1: de plaats; een bezette zone is grijs met haar reden -->
    <span class="kop">{t("box.opbouwb.plaats")}</span>
    <span class="rij">
      {#each stand.zones as z (z.zone)}
        <button type="button" class="chip" class:grijs={!z.vrij} data-ob-rp={z.zone} aria-pressed={stand.zone === z.zone} aria-disabled={z.vrij ? undefined : "true"} data-tip={z.vrij ? undefined : t(z.niet ? "box.opbouwb.zone.zwenk" : "box.opbouwb.zone.bezet")}
          onclick={() => z.vrij && stand.zone !== z.zone && probeer({ opbouw: metPlaats(nu(), romp, z.zone as Zone) }, `${t("box.opbouwb.plaats")}: ${naam}`, "plaats")}>{t(`box.opbouwb.zone.${z.zone}` as Sleutel)}</button>
      {/each}
    </span>
    {@render bij("plaats")}
    {/if}

    <!-- BD5: links en rechts gelijk houden; de schakelaar zet de koppeling van het paar uit -->
    {#if stand.paar !== undefined || stand.paarKan}
      <span class="rij">
        <button type="button" class="chip" role="switch" data-ob-paar aria-checked={stand.paar !== undefined} data-tip={t("box.opbouwb.paar.tip")}
          onclick={() => probeer({ opbouw: metPaar(nu(), romp, stand.paar === undefined) }, t("box.opbouwb.paar"), "paar")}>{t("box.opbouwb.paar")}</button>
      </span>
      {@render bij("paar")}
    {/if}

    <!-- BD4, OB5: Li, Wi en Hi: afgeleid (slot dicht) of vastgezet (slot open) -->
    {#each MATEN as m (m)}
      {@const v = stand.maten[m]}
      {@const vast = m === "Wi" && stand.wiVast}
      <Getalveld id={`ob-${m}`} heel label={maatTekst(m)} icoon={m === "Li" ? "b-lengte" : m === "Wi" ? "b-z" : "b-y"} tip={vast ? t("box.opbouwb.maat.wiVast") : t("box.opbouwb.maat.tip")} waarde={v.waarde} uit={vast} weigering={foutVan(`maat-${m}`)}
        slot={vast ? "alleen" : v.vrij ? "vrij" : "berekend"} onslot={vast ? undefined : () => zetMaat(m, v.vrij ? null : v.waarde)}
        onwijzig={(w) => w !== undefined && (w !== v.waarde || !v.vrij) && zetMaat(m, w)} />
      {@render bij(`maat-${m}`)}
    {/each}

    {#if stand.korter}
      {@const v = stand.korter}
      <!-- ZO7: een zwenkbak op een bak: zoveel korter dan de bak eronder -->
      <Getalveld id="ob-korter" heel label={t("box.opbouwb.korter")} icoon="b-lengte" tip={t(v.uit ? "box.opbouwb.korter.vast" : "box.opbouwb.korter.tip")} waarde={v.waarde} groter={false} uit={v.uit} weigering={foutVan("korter")}
        onwijzig={(w) => w !== undefined && w !== v.waarde && zetKorter(w)} />
      {@render bij("korter")}
    {/if}

    <!-- BD4, AK7: het armstel van een zwenkbak (ketting): de lagen, de breedte en de splitpen -->
    {#if stand.armstel}
      <span class="kop">{t("box.opbouwb.armstel")}</span>
      {#each ARMVELDEN as a (a)}
        {@const v = stand.armstel[a]}
        <Getalveld id={`ob-arm-${a}`} heel label={armTekst(a)} icoon={a === "lagen" ? "b-aantal" : a === "breedte" ? "b-dikte" : "b-straal"} tip={t(`box.opbouwb.armstel.${a}.tip` as Sleutel)} soort={a === "lagen" ? "aantal" : "maat"} eenheid={a === "lagen" ? "stuks" : "mm"} waarde={v.waarde} groter={false} weigering={foutVan(`arm-${a}`)}
          slot={v.vrij ? "vrij" : "berekend"} onslot={() => zetArm(a, v.vrij ? null : v.waarde)}
          onwijzig={(w) => w !== undefined && (w !== v.waarde || !v.vrij) && zetArm(a, w)} />
        {@render bij(`arm-${a}`)}
      {/each}
      {#if stand.trap}
        {@const h = stand.trap.openHoek}
        <!-- AT4: de open hoek van de strips -->
        <Getalveld id="ob-arm-openHoek" heel label={t("box.opbouwb.armstel.openHoek")} icoon="b-hoek" tip={t("box.opbouwb.armstel.openHoek.tip")} soort="hoek" waarde={h.waarde} groter={false} weigering={foutVan("arm-openHoek")}
          slot={h.vrij ? "vrij" : "berekend"} onslot={() => zetArm("openHoek", h.vrij ? null : h.waarde)}
          onwijzig={(w) => w !== undefined && (w !== h.waarde || !h.vrij) && zetArm("openHoek", w)} />
        {@render bij("arm-openHoek")}
        <!-- FA24: de stopnok aan of uit -->
        <span class="rij">
          <button type="button" class="chip" role="switch" data-ob-nok aria-checked={nok} data-tip={t("box.opbouwb.trap.nok.tip")} onclick={() => zetNok(!nok)}>{t("box.opbouwb.trap.nok")}</button>
        </span>
        {@render bij("trap-nok")}
      {/if}
      <!-- AK3, AK4: waar de armen terechtkomen, is een uitkomst -->
      {#if stand.armplaats?.schuif}<p class="uitkomst" data-ob-uitkomst="schuif">{vul(t("box.opbouwb.uitkomst.schuif"), { maat: getal(taal.huidig, stand.armplaats.schuif) })}</p>{/if}
      {#if stand.armplaats?.buiten}<p class="uitkomst" data-ob-uitkomst="buiten">{vul(t("box.opbouwb.uitkomst.buiten"), { maat: getal(taal.huidig, stand.armplaats.buiten) })}</p>{/if}
    {/if}

    {#if !stand.trap}
    <!-- MO3, FA22: het handvat op een doorlopend schot, aan de lange of de korte zijde, met de uitsteek (25 tot en met 80) -->
    <span class="kop">{t("box.opbouwb.handvat")}</span>
    <span class="rij">
      <button type="button" class="chip" class:grijs={!stand.handvat.kan && !stand.handvat.aan} role="switch" data-ob-handvat aria-checked={stand.handvat.aan} aria-disabled={stand.handvat.kan || stand.handvat.aan ? undefined : "true"}
        data-tip={stand.handvat.kan || stand.handvat.aan ? t("box.opbouwb.handvat.tip") : t("box.opbouwb.handvat.kanNiet")}
        onclick={() => (stand.handvat.aan ? zetHandvat(null) : stand.handvat.kan && kiesKant(kanten.find((k) => k.kant === kant && k.past)?.kant ?? "lang"))}>{t("box.opbouwb.handvat")}</button>
    </span>
    <span class="rij">
      {#each kanten as k (k.kant)}
        <button type="button" class="chip" class:grijs={!k.kan} data-ob-handvat-kant={k.kant} aria-pressed={stand.handvat.aan && kant === k.kant} aria-disabled={k.kan ? undefined : "true"} data-tip={kantTip(k)}
          onclick={() => k.kan && !(stand.handvat.aan && kant === k.kant) && kiesKant(k.kant)}>{t(`box.opbouwb.handvat.${k.kant}` as Sleutel)}</button>
      {/each}
    </span>
    {#if draai}
      {@const d = draai}
      <!-- OB6, FA22: de app vraagt eerst, en noemt wat vervalt -->
      <div class="vraag" role="alertdialog" aria-label={t("box.opbouwb.handvat.draai")} data-ob-handvat-vraag use:inBeeld>
        <span>{t("box.opbouwb.handvat.draai")}</span>
        <span class="kop">{vul(t("box.opbouwb.handvat.draaiGevolg"), { delen: delenTekst(d.zonder) })}</span>
        <span class="rij">
          <button type="button" class="chip hoofd" data-ob-handvat-ja onclick={() => zetKant(d.kant, d.zonder)}>{t("vakken.draai")}</button>
          <button type="button" class="chip" data-ob-handvat-nee onclick={() => (draai = null)}>{t("box.opbouwb.annuleren")}</button>
        </span>
      </div>
    {/if}
    {#if stand.handvat.aan && stand.handvat.schotten > 1}
      <span class="rij">
        {#each Array.from({ length: stand.handvat.schotten }, (_, i) => i) as i (i)}
          <button type="button" class="chip" data-ob-handvat-schot={i} aria-pressed={stand.handvat.schot === i}
            onclick={() => stand.handvat.schot !== i && zetHandvat(handvatMet(i, stand.handvat.uitsteek.vrij ? stand.handvat.uitsteek.waarde : null))}>{vul(t("box.opbouwb.handvat.schot"), { n: String(i + 1) })}</button>
        {/each}
      </span>
    {/if}
    {#if stand.handvat.aan}
      {@const u = stand.handvat.uitsteek}
      <Getalveld id="ob-uitsteek" heel label={t("box.opbouwb.handvat.uitsteek")} icoon="b-uitsteek" tip={t("box.opbouwb.handvat.uitsteek.tip")} waarde={u.waarde} groter={false} weigering={foutVan("handvat")}
        slot={u.vrij ? "vrij" : "berekend"} onslot={() => zetHandvat(handvatMet(stand.handvat.schot, u.vrij ? null : u.waarde))}
        onwijzig={(w) => w !== undefined && (w !== u.waarde || !u.vrij) && zetHandvat(handvatMet(stand.handvat.schot, w))} />
    {/if}
    {@render bij("handvat")}
    {/if}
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
  .vraag {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 6px;
    border: 1px solid var(--rand);
  }
  .chip.hoofd,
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
  /* het venster is smal: bij een aantal is er geen plaats voor de eenheid ("stuks") naast het woord */
  .romp :global(.veld.aantal.metIcoon) {
    grid-template-columns: 20px 1fr 96px 18px;
  }
  .romp :global(.veld.aantal.metIcoon > .eenheid) {
    display: none;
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
