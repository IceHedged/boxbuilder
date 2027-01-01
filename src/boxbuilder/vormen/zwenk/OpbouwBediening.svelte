<script lang="ts">
  // H27, 27.35 BD1–BD6, OB3, OB6, OB8, ZO6, AT1, FA9, FA10, FA37, BO4, BO5 (0.9.12, fase D en E): de bediening van de opbouw in het venster Opbouw
  // (ui/studio/vormpanelen.ts): de snelle keuzes, de knop naar het scherm Sjablonen (FA37), de werkwijze voor de gaten en het been van de
  // splitpen, de boom van de rompen met hun titel (kiezen, slepen naar een andere zone of een andere romp, weghalen: de app vraagt eerst en
  // noemt wat vervalt), de eigenschappen van de gekozen romp (RompBediening) en "+ Romp" op de gekozen romp (zone, koppeling; de vrije plaatsen lichten op in 3D).
  // Elke wijziging gaat door het gereedschap van de vorm (één stap Ongedaan maken); een weigering staat bij de muis (FA9).
  import { untrack } from "svelte";
  import { vul, type Sleutel } from "../../../i18n";
  import { t, taal } from "../../../i18n/taal.svelte";
  import { isWeigering, pasToe, type Gereedschap } from "../../kern/modulair/gereedschap";
  import { eigen } from "../../ui/eigenmodules.svelte";
  import Getalveld from "../../ui/Getalveld.svelte";
  import { weigerTekst } from "../../ui/namen";
  import type { Ontwerp } from "../../kern/ontwerp";
  import type { OpbouwpaneelProps } from "../../ui/studio/vormpanelen";
  import { rompNaamVan } from "./namen";
  import { heeftOpbouw, MAX_LAAG, opbouwVan, trapVan, type Opbouw, type Zone } from "./opbouw";
  import { haalWeg, KOPPELINGEN, koppelingKan, metTitel, opbouwStand, TITEL_MAX, vervalt, vervaltArmstel, voegRomp, voorbeeldIn, type KoppelSoort, type OpbouwWijziging, type RompRij, type ZoneKeuze } from "./opbouw-bediening";
  import type { EronderSoort } from "./eronder";
  import { onderEigen, onderStand, ouderInfo, ouderKeuze, plaatsVlakken, type OuderReden } from "./opbouw-lagen";
  import { kapEigen, kapSchalen } from "./opbouw-kap";
  import { beenBij, inEenVlak, metPlaats, sleepDoelen, snel, snelleKeuzes, type SleepDoel, type SnelReden, type SnelStand } from "./opbouw-romp";
  import KantelBediening from "./KantelBediening.svelte";
  import KapBediening from "./KapBediening.svelte";
  import RompBediening from "./RompBediening.svelte";
  import RompModule from "./RompModule.svelte";
  import SjablonenScherm from "./SjablonenScherm.svelte";
  import { SJABLONEN_OPBOUW } from "./voorbeeld-opbouw";
  import { bakkenPassen } from "./regels";
  import { DOOS } from "./zones";

  let { ontwerp, kies, doe, romp = null, wijs, geklikt = null }: OpbouwpaneelProps = $props();

  const werkromp = $derived(romp?.endsWith("~") ? romp.slice(0, -1) : null);
  // BD1: de ouder van een nieuwe romp is de gekozen romp, anders de doos; OB3: op laag 4 kan niets meer staan
  const ouder = $derived(ouderKeuze(ontwerp, werkromp));
  const stand = $derived(opbouwStand(ontwerp, ouder.ouder));
  const naamVan = (romp: string): string => {
    if (romp === DOOS) return t("box.romp.doos");
    const n = rompNaamVan(ontwerp, romp);
    return n ? vul(t(n.sleutel as Sleutel), { n: String(n.nummer ?? "") }) : romp;
  };
  /** Eén weg naar het ontwerp: het gereedschap van de vorm; FA9: een weigering toont de Studio bij de muis. */
  const pas = (w: OpbouwWijziging, naam: string): boolean => doe({ soort: "zwenk", ...w }, "", naam);

  // BD2, BD4: de gekozen romp is de romp waarin gewerkt wordt (een klik in de boom, in 3D of hier); alleen een romp op de rand
  const isRomp = (naam: string | null) => stand.rompen.some((r) => r.naam === naam && r.soort !== "doos");
  // AT7, FA9: past een romp aan een armstel even niet (een te korte doos, ook tijdens het typen), dan laat de Studio haar los (ZN2). De bediening
  // houdt haar vast: haar eigenschappen zijn juist dan nodig om haar kleiner te maken. Past zij weer, dan is zij weer de gekozen romp
  let vast = $state<string | null>(null);
  const past = $derived(bakkenPassen(ontwerp));
  // SA6: de kap heeft geen ruimte om in te werken: het venster onthoudt zelf dat zij gekozen is, tot een andere romp gekozen wordt
  const kap = $derived(kapSchalen(ontwerp)[0]);
  let kapGekozen = $state(false);
  let vorige: string | null | undefined;
  $effect(() => {
    // (MO6: de kap kiezen laat de andere romp los: dan werkt de Studio weer in de doos, en dat is geen andere keuze)
    if ((vorige !== undefined && vorige !== romp && isRomp(werkromp)) || kap === undefined) kapGekozen = false;
    vorige = romp;
  });
  // BD2: een klik op de kap in 3D kiest haar regel; een klik op iets anders laat haar los. Een klik van vóór het openen van het venster telt niet
  let klik = untrack(() => geklikt?.n);
  $effect(() => {
    if (geklikt === null || geklikt.n === klik) return;
    klik = geklikt.n;
    const blok = geklikt.blok;
    untrack(() => {
      if (kap !== undefined && kapSchalen(ontwerp).some((n) => blok?.startsWith(`${n}~`))) kiesRij(kap);
      else kapGekozen = false;
    });
  });
  // MO6: "Bewaar als module" gaat over de gekozen romp: een kap is er geen, en de knop zegt dat
  $effect(() => {
    eigen.romp = kapGekozen && kap !== undefined ? kap : null;
    return () => (eigen.romp = null);
  });
  const gekozen = $derived(kapGekozen ? null : isRomp(werkromp) ? werkromp : !past && isRomp(vast) ? vast : null);
  let paste = true;
  $effect(() => {
    if (werkromp !== null) vast = werkromp;
    else if (past && vast !== null) {
      if (!paste && isRomp(vast)) kies(`${vast}~`);
      else vast = null;
    }
    paste = past;
  });
  function kiesRij(naam: string) {
    kapGekozen = naam === kap;
    // MO6, BD2: met de kap gekozen is geen andere romp gekozen: de Studio werkt dan in de doos
    const werk = naam === "" || kapGekozen ? null : naam;
    vast = werk;
    kies(werk === null ? "" : `${werk}~`);
  }
  /** AT1: een trap is één geheel: haar eigenschappen en de vraag "weghalen?" gaan over alle bakjes. */
  const heelNaam = (romp: string) => (romp === kap ? t("box.romp.kap") : trapVan(opbouwVan(ontwerp), romp) !== undefined ? t("box.opbouwb.trap") : naamVan(romp));
  const rijNaam = (r: RompRij) => (r.soort === "kap" ? heelNaam(r.naam) : naamVan(r.naam));
  const laagReden = () => `${vul(t("weiger.opbouwLaag.reden"), { max: String(MAX_LAAG) })} ${t("weiger.opbouwLaag.remedie")}`;
  // BO5, FA9: een been buiten de grens: de weigering met de grens onder het veld, tot het ontwerp wijzigt
  let beenFout = $state<string | undefined>(undefined);
  $effect(() => {
    void JSON.stringify(ontwerp.modulair?.zwenk);
    beenFout = undefined;
  });
  function zetBeen(been: number | null) {
    const uit = pasToe($state.snapshot(ontwerp) as Ontwerp, { soort: "zwenk", been } as Gereedschap, "");
    beenFout = !pas({ been }, t("box.opbouwb.been")) && isWeigering(uit) ? weigerTekst(uit) : undefined;
  }
  // BD6: de snelle keuzes doen hetzelfde als de stappen van "+ Romp"
  const snelle = $derived(snelleKeuzes(ontwerp, pastNiet));
  const SNELREDEN: Record<Exclude<SnelReden, "laag" | "past">, Sleutel> = { midden: "box.opbouwb.snel.bezet", heleRand: "box.opbouwb.snel.heleRand", geenZwenk: "box.opbouwb.snel.geenZwenk", ketting: "box.opbouwb.kap.ketting", bak: "box.opbouwb.kap.bakStaat", kap: "box.opbouwb.kap.bak" };
  // (OB3, BD8: een romp onder de doos of een laag erbij: de remedie is een laag weghalen, niet een lagere romp kiezen)
  const snelReden = (x: SnelReden, tekst = "") => (x === "past" ? tekst : x === "laag" ? vul(t("box.opbouwb.snel.laag"), { max: String(MAX_LAAG) }) : t(SNELREDEN[x]));
  function zetOnder(soort: EronderSoort) {
    wissel = null;
    if (pas({ onder: soort }, t(`box.opbouwb.snel.${soort}` as Sleutel))) kies(`${opbouwVan(ontwerp).onder}~`);
  }
  /** OB6, OB8: de andere soort vervangt de lades: paste de gebruiker die aan, dan vraagt de app eerst. */
  function kiesOnder(soort: EronderSoort) {
    if (!onderEigen(ontwerp)) return zetOnder(soort);
    nieuw = weg = null;
    wissel = soort;
  }
  function kiesSnel({ id, aan }: SnelStand) {
    if (id === "ladevak" || id === "ladekast") {
      // OB8: staat zij er al, dan vraagt de app eerst (OB6) en haalt haar weg
      if (aan) { nieuw = wissel = null; weg = opbouwVan(ontwerp).onder ?? null; }
      else kiesOnder(id);
      return;
    }
    if (id === "kap" && aan) {
      // BD6, OB6: nog een keer: de kap gaat weg; koos de gebruiker er iets aan, dan vraagt de app eerst
      nieuw = wissel = null;
      weg = kap ?? null;
      if (!kapEigen(ontwerp)) haalNu();
      return;
    }
    const nu = $state.snapshot(ontwerp) as Ontwerp;
    const { opbouw, naam } = snel(nu, id);
    // BO5, FA25: een trap onder een kap vraagt een langer been: de keuze zet het, als de gebruiker het niet zelf koos
    const been = id === "kap" || id === "trap" ? beenBij(nu, opbouw) : undefined;
    if (pas({ opbouw, ...(been !== undefined ? { been } : {}) }, t(`box.opbouwb.snel.${id}` as Sleutel))) kiesRij(naam);
  }
  // BD3: slepen: de romp die gesleept wordt; de vrije plaatsen op haar ouder en op de andere rompen lichten op (BD1) en nemen haar aan
  let sleep = $state<string | null>(null);
  const sleepPlaatsen = $derived(sleep === null ? [] : sleepDoelen(ontwerp, sleep, pastNiet));
  /** BD3, PA1: de weigering van het gereedschap, vooraf: een plaats waar de romp niet past, is grijs. */
  function pastNiet(opbouw: Opbouw): string | undefined {
    const uit = pasToe($state.snapshot(ontwerp) as Ontwerp, { soort: "zwenk", opbouw } as Gereedschap, "");
    // (BD8: de remedie van `klepOnderRomp` gaat over een deel dat erin komt; hier komt er een romp op)
    return !isWeigering(uit) ? undefined : uit.reden === "weiger.klepOnderRomp.reden" ? t("box.opbouwb.snel.klep") : weigerTekst(uit);
  }
  const doelReden = (d: SleepDoel) => (d.reden === "laag" ? laagReden() : d.reden === "past" ? d.tekst : d.reden ? t("box.opbouwb.zone.bezet") : undefined);
  const sleepOuders = $derived([...new Set(sleepPlaatsen.map((d) => d.ouder))]);
  function laatLos({ zone, ouder: naar }: SleepDoel) {
    const wie = sleep;
    sleep = null;
    if (wie !== null) pas({ opbouw: metPlaats($state.snapshot(ontwerp), wie, zone, naar) }, `${t("box.opbouwb.plaats")}: ${naamVan(wie)}`);
  }

  // BD1: "+ Romp": eerst de zone, dan de koppeling
  let nieuw = $state<{ ouder: string; zone: Zone | null; koppeling: KoppelSoort } | null>(null);
  const info = $derived(ouderInfo(opbouwVan(ontwerp), ouder.ouder));
  const OUDERREDEN: Record<OuderReden, () => string> = { laag: laagReden, bakje: () => t("box.opbouwb.ouder.bakje") };
  const nieuwReden = $derived(ouder.reden && OUDERREDEN[ouder.reden]());
  /** ZO6, FA27, FA32: waarom een koppeling op deze zone niet kan. */
  const koppelReden = (zone: Zone, k: KoppelSoort): Sleutel => (info.kap ? (k === "zwenk" ? "box.opbouwb.kap.ketting" : "box.opbouwb.kap.bak") : zone === "heleRand" ? "box.opbouwb.koppeling.kanNietHeel" : "box.opbouwb.koppeling.kanNiet");
  const zoneReden = (z: ZoneKeuze) => (z.vrij ? undefined : t(z.niet ? "box.opbouwb.zone.zwenk" : "box.opbouwb.zone.bezet"));
  $effect(() => {
    // BD1: een andere romp gekozen terwijl het formulier open staat: zij is de nieuwe ouder
    if (nieuw === null || nieuw.ouder === ouder.ouder) return;
    if (ouder.reden) nieuw = null;
    else begin();
  });
  // BD1: de vrije plaatsen lichten op in 3D, bij "+ Romp" en bij het slepen (in de dichte stand)
  const vlakken = $derived.by(() => {
    if (sleep !== null) return sleepOuders.flatMap((n) => plaatsVlakken(ontwerp, n, sleepPlaatsen.filter((d) => d.ouder === n && !d.reden).map((d) => d.zone)));
    return nieuw !== null && !info.kap ? plaatsVlakken(ontwerp, ouder.ouder, stand.zones.filter((z) => z.vrij).map((z) => z.zone)) : [];
  });
  $effect(() => {
    if (!vlakken.length) return;
    wijs?.({ nieuw: vlakken, weg: [] });
    return () => wijs?.(null);
  });
  // OB6: de romp waarvoor de vraag "weghalen?" open staat
  let weg = $state<string | null>(null);
  // OB6, OB8: de andere soort onder de doos waarvoor de vraag "vervangen?" open staat
  let wissel = $state<EronderSoort | null>(null);
  $effect(() => {
    // de romp van de vraag is er niet meer (Ongedaan maken, een sjabloon): de vraag gaat dicht
    if (weg !== null && !stand.rompen.some((r) => r.naam === weg)) weg = null;
    const onder = onderStand(ontwerp)?.soort;
    if (wissel !== null && (onder === undefined || onder === wissel)) wissel = null;
  });

  function begin() {
    weg = wissel = null;
    const vrij = stand.zones.find((z) => z.vrij)?.zone ?? null;
    nieuw = { ouder: ouder.ouder, zone: vrij, koppeling: vrij && koppelingKan(vrij, "zwenk", info) ? "zwenk" : "vast" };
  }
  function kiesZone(zone: Zone) {
    if (!nieuw) return;
    nieuw = { ...nieuw, zone, koppeling: koppelingKan(zone, nieuw.koppeling, info) ? nieuw.koppeling : "vast" };
  }
  function voegToe() {
    if (!nieuw?.zone) return;
    const { opbouw, naam } = voegRomp($state.snapshot(ontwerp), { zone: nieuw.zone, koppeling: nieuw.koppeling, ouder: nieuw.ouder });
    if (!pas({ opbouw: inEenVlak(ontwerp, opbouw, naam) }, t("box.opbouwb.nieuw"))) return;
    nieuw = null;
    // BD2: de nieuwe romp is de romp waarin gewerkt wordt
    kies(`${naam}~`);
  }
  function haalNu() {
    if (weg === null) return;
    // OB8: de romp onder de doos heeft haar eigen weg: de doos is dan weer de eerste romp
    const w: OpbouwWijziging = weg === opbouwVan(ontwerp).onder ? { onder: null } : { opbouw: haalWeg($state.snapshot(ontwerp), weg) };
    const daarna = vervalt(ontwerp, weg).includes(werkromp ?? "");
    if (!pas(w, vul(t("box.opbouwb.weg"), { naam: heelNaam(weg) }))) return;
    weg = null;
    // de romp waarin gewerkt werd, is er niet meer: verder in de doos
    if (daarna) kies("");
  }
  function zetTitel(romp: string, veld: HTMLInputElement) {
    const titel = veld.value.trim();
    if (titel === (stand.rompen.find((r) => r.naam === romp)?.titel ?? "")) return;
    const naam = naamVan(romp);
    if (!pas({ opbouw: metTitel($state.snapshot(ontwerp), romp, titel) }, vul(t("box.opbouwb.titel"), { naam }))) veld.value = stand.rompen.find((r) => r.naam === romp)?.titel ?? "";
  }
  /** BD1, OB6: het venster schuift: een vraag die opengaat, komt in beeld. */
  const inBeeld = (el: HTMLElement) => el.scrollIntoView({ block: "nearest" });
  // FA37: het scherm Sjablonen; dicht gaat de focus terug naar de knop
  let sjablonen = $state(false);
  let sjabloonKnop = $state<HTMLButtonElement | null>(null);
  function sluitSjablonen() {
    sjablonen = false;
    sjabloonKnop?.focus();
  }
  /** Wie Enter vasthoudt in het scherm, drukt daarna niet ook deze knop in (anders gaat het scherm meteen weer open). */
  const geenHerhaling = (e: KeyboardEvent) => e.repeat && e.key === "Enter" && e.preventDefault();
  // FA10: het ontwerp heet naar het sjabloon, in de taal van de app (ook de titel van de PDF en de naam van het bestand)
  function openSjabloon(id: string) {
    const v = SJABLONEN_OPBOUW.find((x) => x.id === id);
    if (!v || !pas({ voorbeeld: voorbeeldIn(v.ontwerp(), t(v.naam), taal.huidig) }, `${t("box.opbouwb.sjabloon")}: ${t(v.naam)}`)) return;
    nieuw = null;
    sluitSjablonen();
  }
  const zoneTekst = (z: Zone) => t(`box.opbouwb.zone.${z}` as Sleutel);
  const koppelTekst = (k: string) => (KOPPELINGEN as readonly string[]).includes(k) ? t(`box.opbouwb.koppeling.${k}` as Sleutel) : k;
  /** BD1: wat er onder de titel staat: waar de romp staat en hoe zij vastzit. */
  // (een lange naam past niet altijd in het veld: een bak op een bak noemt haar laag ook hier)
  const plaatsTekst = (r: RompRij) => {
    const n = rompNaamVan(ontwerp, r.naam);
    return n?.sleutel.endsWith("Laag") ? vul(t("box.opbouwb.laag"), { n: String(n.nummer) }) : r.zone ? zoneTekst(r.zone) : "";
  };
  const soortTekst = (r: RompRij) => (r.soort === "onder" ? t("box.opbouwb.onderDoos") : r.soort === "kap" ? t("box.opbouwb.kap.plaats") : `${plaatsTekst(r)} · ${(r.soort === "bakje" ? t("box.opbouwb.trap") : koppelTekst(r.koppeling)).toLowerCase()}`);
</script>

<div class="bediening" data-ob-bediening role="group" aria-label={t("box.opbouwb.groep")}>
  <!-- BD6: de snelle keuzes; een keuze die niet kan, is grijs en toont haar reden -->
  <div class="regel">
    <span class="kop">{t("box.opbouwb.snel")}</span>
    <span class="rij">
      {#each snelle as s (s.id)}
        <button type="button" class="chip" class:grijs={!s.kan} data-ob-snel={s.id} aria-disabled={s.kan ? undefined : "true"} aria-pressed={s.aan} data-tip={s.reden ? snelReden(s.reden, s.tekst) : t(`box.opbouwb.snel.${s.id}.tip` as Sleutel)}
          onclick={() => s.kan && kiesSnel(s)}>{t(`box.opbouwb.snel.${s.id}` as Sleutel)}</button>
      {/each}
    </span>
  </div>

  <!-- MO6: een romp uit "Eigen modules" op een vrije plaats zetten -->
  <RompModule {ontwerp} {kies} {doe} {wijs} {naamVan} {zoneTekst} />

  <!-- BD1, BD6: "+ Romp" staat bij de snelle keuzes: hoe veel rompen er ook zijn, zij blijft boven in het venster -->
  {#if nieuw}
    <!-- BD1: een plaats (zone) en een koppeling; een keuze die niet kan, is grijs en toont haar reden -->
    <div class="vraag" data-ob-nieuw-vorm use:inBeeld>
      <span data-ob-ouder={ouder.ouder} data-tip={t("box.opbouwb.op.tip")}>{vul(t("box.opbouwb.op"), { naam: naamVan(ouder.ouder) })}</span>
      <span class="kop">{t("box.opbouwb.zone")}</span>
      <span class="rij">
        {#each stand.zones as z (z.zone)}
          <button type="button" class="chip" class:grijs={!z.vrij} data-ob-zone-keuze={z.zone} aria-pressed={nieuw.zone === z.zone} aria-disabled={z.vrij ? undefined : "true"} data-tip={zoneReden(z)}
            onclick={() => z.vrij && kiesZone(z.zone)}>{zoneTekst(z.zone)}</button>
        {/each}
      </span>
      <span class="kop">{t("box.opbouwb.koppeling")}</span>
      <span class="rij">
        {#each KOPPELINGEN as k (k)}
          {@const kan = nieuw.zone !== null && koppelingKan(nieuw.zone, k, info)}
          <button type="button" class="chip" class:grijs={!kan} data-ob-koppeling-keuze={k} aria-pressed={kan && nieuw.koppeling === k} aria-disabled={kan ? undefined : "true"} data-tip={kan || nieuw.zone === null ? undefined : t(koppelReden(nieuw.zone, k))}
            onclick={() => kan && nieuw && (nieuw = { ...nieuw, koppeling: k })}>{t(`box.opbouwb.koppeling.${k}` as Sleutel)}</button>
        {/each}
      </span>
      <span class="rij">
        <button type="button" class="chip hoofd" data-ob-voeg-toe disabled={nieuw.zone === null || !koppelingKan(nieuw.zone, nieuw.koppeling, info)} onclick={voegToe}>{t("box.opbouwb.voegToe")}</button>
        <button type="button" class="chip" data-ob-nieuw-nee onclick={() => (nieuw = null)}>{t("box.opbouwb.annuleren")}</button>
      </span>
    </div>
  {:else}
    <div class="rij"><button type="button" class="chip" class:grijs={ouder.reden} data-ob-nieuw aria-disabled={ouder.reden ? "true" : undefined} data-tip={nieuwReden} onclick={() => !ouder.reden && begin()}>{t("box.opbouwb.nieuw")}</button></div>
  {/if}

  <!-- FA10, FA37: een sjabloon vervangt het ontwerp (met Ongedaan maken terug) -->
  <div class="regel">
    <span class="kop">{t("box.opbouwb.sjablonen")}</span>
    <span class="rij"><button type="button" class="chip" bind:this={sjabloonKnop} data-ob-sjablonen aria-haspopup="dialog" data-tip={t("box.opbouwb.sjablonen.tip")} onkeydown={geenHerhaling} onclick={() => (sjablonen = true)}>{t("box.opbouwb.sjablonen.kies")}</button></span>
  </div>
  {#if sjablonen}<SjablonenScherm sluit={sluitSjablonen} open={openSjabloon} />{/if}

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
    <Getalveld id="ob-been" heel label={t("box.opbouwb.been")} icoon="b-straal" tip={t("box.opbouwb.been.tip")} waarde={stand.been.waarde} groter={false} weigering={beenFout}
      slot={stand.been.vrij ? "vrij" : "berekend"} onslot={() => zetBeen(stand.been.vrij ? null : stand.been.waarde)}
      onwijzig={(w) => w !== undefined && zetBeen(w)} />
    {#if beenFout}<p class="fout" role="alert" data-ob-fout="been">{beenFout}</p>{/if}
  {/if}

  <!-- BD1, BD4, OB6: de boom van de rompen, met inspringing per laag: de titel, kiezen en weghalen; OB8: de romp onder de
       doos staat vooraan, met de doos eronder in de lijst -->
  <div class="regel">
    <span class="kop">{t("box.opbouwb.rompen")}</span>
    {#if !stand.rompen.length}<span class="zacht" data-ob-geen>{t("box.opbouwb.geen")}</span>{/if}
    <ul class="rompen">
      {#each stand.rompen as r (r.naam)}
        {#if r.soort === "doos"}
          <li data-ob-doos style:--in={r.inspring}>
            <span></span><span>{naamVan(r.naam)}</span>
            <button type="button" class="chip" data-ob-kies aria-pressed={gekozen === null && !kapGekozen} aria-label={vul(t("box.opbouwb.kies"), { naam: naamVan(r.naam) })} data-tip={vul(t("box.opbouwb.kies"), { naam: naamVan(r.naam) })} onclick={() => kiesRij("")}>⋯</button>
          </li>
        {:else}
        <li data-ob-romp={r.naam} data-ob-zone={r.zone ?? ""} data-ob-koppeling={r.koppeling} data-ob-in={r.inspring} style:--in={r.inspring}>
          {#if r.soort}
            <span></span>
          {:else}
          <span class="greep" role="img" draggable="true" data-ob-sleep aria-label={vul(t("box.opbouwb.sleep"), { naam: naamVan(r.naam) })} data-tip={vul(t("box.opbouwb.sleep"), { naam: naamVan(r.naam) })}
            ondragstart={(e) => { e.dataTransfer?.setData("text/plain", r.naam); sleep = r.naam; }} ondragend={() => (sleep = null)}>⠿</span>
          {/if}
          {#if r.soort === "kap"}
            <span>{heelNaam(r.naam)}</span>
          {:else}
          <input type="text" value={r.titel} placeholder={naamVan(r.naam)} maxlength={TITEL_MAX} aria-label={vul(t("box.opbouwb.titel"), { naam: naamVan(r.naam) })} data-ob-titel
            onchange={(e) => zetTitel(r.naam, e.currentTarget)} onkeydown={(e) => { e.stopPropagation(); if (e.key === "Enter") e.currentTarget.blur(); }} />
          {/if}
          <span class="zacht soort">{soortTekst(r)}</span>
          <button type="button" class="chip" data-ob-kies aria-pressed={r.soort === "kap" ? kapGekozen : gekozen === r.naam} aria-label={vul(t("box.opbouwb.kies"), { naam: rijNaam(r) })} data-tip={vul(t("box.opbouwb.kies"), { naam: rijNaam(r) })} onclick={() => kiesRij(r.naam)}>⋯</button>
          <button type="button" class="chip" data-ob-weg aria-label={vul(t("box.opbouwb.weg"), { naam: heelNaam(r.naam) })} data-tip={vul(t("box.opbouwb.weg"), { naam: heelNaam(r.naam) })} onclick={() => { nieuw = wissel = null; weg = r.naam; }}>×</button>
        </li>
        {/if}
      {/each}
    </ul>
    {#if sleep !== null}
      <!-- BD3, BD1: de plaatsen waar de gesleepte romp heen kan, per ouder; een plaats die niet kan, is grijs -->
      <div class="doelen" data-ob-sleep-zones>
        <span class="kop">{t("box.opbouwb.sleepNaar")}</span>
        {#each sleepOuders as n (n)}
          <span class="rij">
            {#if sleepOuders.length > 1}<span class="zacht">{naamVan(n)}:</span>{/if}
            {#each sleepPlaatsen.filter((d) => d.ouder === n) as d (d.zone)}
              <span class="chip doel" class:grijs={d.reden} class:vrij={!d.reden} role="button" tabindex="-1" data-ob-sleep-zone={d.zone} data-ob-sleep-ouder={n} aria-disabled={d.reden ? "true" : undefined} data-tip={doelReden(d)}
                ondragover={(e) => !d.reden && e.preventDefault()} ondrop={(e) => { e.preventDefault(); if (!d.reden) laatLos(d); }}>{zoneTekst(d.zone)}</span>
            {/each}
          </span>
        {/each}
      </div>
    {/if}
  </div>

  {#if gekozen !== null}
    <!-- BD4, BD5, MO3: de eigenschappen van de gekozen romp -->
    <RompBediening {ontwerp} romp={gekozen} naam={heelNaam(gekozen)} {doe} {kiesOnder} />
  {/if}

  {#if kapGekozen}
    <!-- BD4, SA2–SA5: de eigenschappen van de kap -->
    <KapBediening {ontwerp} {doe} />
  {/if}

  {#if heeftOpbouw(ontwerp)}
    <!-- KA4: de instellingen van het kantelen, ingeklapt -->
    <KantelBediening {ontwerp} {doe} />
  {/if}

  {#if weg !== null}
    <!-- OB6: de app vraagt eerst, en noemt wat vervalt -->
    <div class="vraag" role="alertdialog" aria-label={vul(t("box.opbouwb.wegVraag"), { naam: heelNaam(weg) })} data-ob-bevestig use:inBeeld>
      <span>{vul(t("box.opbouwb.wegVraag"), { naam: heelNaam(weg) })}</span>
      <span class="zacht">{weg === kap ? t(kapEigen(ontwerp) ? "box.opbouwb.kap.wegEigen" : "box.opbouwb.kap.wegGevolg") : vul(t(vervaltArmstel(ontwerp, weg) ? "box.opbouwb.wegGevolg" : "box.opbouwb.wegGevolgKaal"), { delen: vervalt(ontwerp, weg).map(naamVan).join(", ") })}</span>
      <span class="rij">
        <button type="button" class="chip hoofd" data-ob-weg-ja onclick={haalNu}>{t("box.opbouwb.wegJa")}</button>
        <button type="button" class="chip" data-ob-weg-nee onclick={() => (weg = null)}>{t("box.opbouwb.annuleren")}</button>
      </span>
    </div>
  {/if}

  {#if wissel !== null}
    <!-- OB6, OB8: van ladevak naar ladekast of andersom: de app vraagt eerst, en noemt wat vervalt -->
    <div class="vraag" role="alertdialog" aria-label={t(`box.opbouwb.onder.wissel.${wissel}` as Sleutel)} data-ob-wissel use:inBeeld>
      <span>{t(`box.opbouwb.onder.wissel.${wissel}` as Sleutel)}</span>
      <span class="zacht">{t("box.opbouwb.onder.wisselGevolg")}</span>
      <span class="rij">
        <button type="button" class="chip hoofd" data-ob-wissel-ja onclick={() => wissel && zetOnder(wissel)}>{t("box.opbouwb.onder.wisselJa")}</button>
        <button type="button" class="chip" data-ob-wissel-nee onclick={() => (wissel = null)}>{t("box.opbouwb.annuleren")}</button>
      </span>
    </div>
  {/if}
</div>

<style>
  .bediening {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin-bottom: 8px;
    padding-bottom: 8px;
    border-bottom: 1px solid var(--rand);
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
    grid-template-columns: auto 1fr auto auto;
    gap: 2px 4px;
    align-items: center;
    /* BD1: de inspringing per laag */
    margin-left: calc(var(--in, 0) * 12px);
  }
  /* BD3: de doelen blijven in beeld, hoe ver het venster ook geschoven is */
  .doelen {
    position: sticky;
    bottom: 0;
    padding: 6px 0;
    background: var(--papier);
    border-top: 1px solid var(--rand);
    display: flex;
    flex-direction: column;
    gap: 3px;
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
  .greep {
    cursor: grab;
    color: var(--inkt-55);
    user-select: none;
  }
  .chip.doel.vrij {
    border-style: dashed;
    border-color: var(--inkt);
    font-weight: 600;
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
  .fout {
    margin: 0;
    color: var(--vermiljoen);
    font-size: 0.85em;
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
