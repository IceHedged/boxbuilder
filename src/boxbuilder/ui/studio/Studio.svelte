<script lang="ts">
  import Keuzelijst from "../../../gedeeld/ui/raam/Keuzelijst.svelte";
  import Resultaat from "../Resultaat.svelte";
  import Weergave3D from "../Weergave3D.svelte";
  import VlakUitslagen from "../VlakUitslagen.svelte";
  import Papierpaneel from "../Papierpaneel.svelte";
  import { kantInBeeld, kernMeldingenVan, scharnierInBeeld } from "../../kern/modulair/romp-bediening";
  import { matenOpRomp } from "../../kern/modulair/romp-bediening";
  import { heeftDeellijn, HELFT_B } from "../../kern/modulair/toren";
  import { ladetorenKeuze, MIDDEN_LADE } from "../../kern/modulair/ladetoren";
  import { schuiven, type Schuif } from "../../kern/modulair/schuiven";
  import { linnenRanden, maanRanden, metMaanRanden } from "../../kern/modulair/maanrand";
  import { metVullingKleuren } from "../../drie-d/vulling";
  import { botsingVan, rodeDelen } from "../../kern/botsing";
  import { scharnierHoeken } from "../../kern/ruimte";
  import Templateresultaat from "../Templateresultaat.svelte";
  import Materiaalmelding from "../Materiaalmelding.svelte";
  import { MATERIAALMELDINGEN, tegenkasjerenKanten } from "../../kern/materiaal";
  import Grijsbordpaneel from "../Grijsbordpaneel.svelte";
  import Vrijpaneel from "../Vrijpaneel.svelte";
  import Eigenschappen from "./Eigenschappen.svelte";
  import Materiaalprofielen from "./Materiaalprofielen.svelte";
  import { Geschiedenis, handelingVan, vakkenVeranderd } from "../geschiedenis";
  import { standaardVoorNieuw } from "../materiaalprofielen.svelte";
  import { pasProfielToe } from "../../kern/materiaalprofiel";
  import { begripVeld } from "../namen";
  import Vakkenopties from "./Vakkenopties.svelte";
  import VrijPopup from "../VrijPopup.svelte";
  import { blokkenMetLog } from "../../kern/vrij/log";
  import { effectiefOntwerp } from "../../kern/vrij/vertaal";
  import { pasOnderdelenToe } from "../../kern/vrij/vertaal";
  import type { Wijziging } from "../../kern/ontwerp";
  import type { Blok3D } from "../../drie-d/blokken";
  import { sleepSchot } from "../../kern/bouwstenen/vakindeling";
  import { standaardInstellingen, type Vakindeling } from "../../kern/ontwerp";
  import { staat } from "../staat.svelte";
  import { kiesEnLeesMetPad, kiesEnSchrijf } from "../bestanden";
  import { taal, t } from "../../../i18n/taal.svelte";
  import { vul, type Sleutel } from "../../../i18n";
  import { maatlijnen, type Maat } from "../../kern/maatlijnen";
  import Maatinvoer from "../Maatinvoer.svelte";
  import { ACRYL, LINNEN, MESSING, OPLICHTEN, PEN } from "../../drie-d/kleuren";
  import Vouwkartonpaneel from "../Vouwkartonpaneel.svelte";
  import { GROEP_INZET } from "../../kern/modulair/module/inzet";
  import { GROEP_PLATEAU } from "../../kern/modulair/module/plateau";
  import { GROEP_ACRYL } from "../../kern/modulair/module/acrylspiegel";
  import { vouwkartonVan } from "../../kern/vouwkarton";
  import type { VeldOpModel } from "../getalregels";
  import { berekenMaten } from "../../kern/maten";
  import { controleerBoek } from "../../../koppeling/controleer";
  import { leesOntwerp, schrijfOntwerp, type Bestandsfout } from "../../kern/bestand";
  import type { Ontwerp } from "../../kern/ontwerp";
  import { berekenTemplate, TEMPLATE_INFO } from "../../kern/templates";
  import { berekenUitslagen } from "../../kern/uitslag";
  import { effectieveStuklijst } from "../../kern/stuklijst";
  import { berekenPapier, nietBekleed } from "../../kern/bekleding/papier";
  import { alleVlakken, toewijzing } from "../../kern/bekleding/toewijzing";
  import { vlakIndexen } from "../../kern/zicht";
  import { uitslagenPerVlak } from "../../kern/bekleding/uitslagen";
  import type { Zijdekleuren } from "../../drie-d/weergave";
  import Toewijzing from "../Toewijzing.svelte";
  import Palet from "../Palet.svelte";
  import { GUM, penseelOpVlak, zorgVoorPalet } from "../../kern/bekleding/palet";
  import { scharnierTekst } from "../../kern/scharnieren";
  import { lusjeBlokken, sluitingBlokken } from "../../kern/sluiting3d";
  import { PEN as SLUITPEN, sleepLusje, sleepSluiting } from "../../kern/bouwstenen/sluiting";
  import { MAGNEET_LIJST, magneetBlokken } from "../../kern/bouwstenen/magneet";
  import type { SleepAs } from "../../kern/ruimte";
  import { deelMetRomp } from "../../teken/rompnamen";
  import { kartonNaam, segmentNaamIn, torenKeuzeTekst, vlakNaam, vlakNaamKaal, weigerTekst } from "../namen";
  import Papierbibliotheek from "../Papierbibliotheek.svelte";
  import { bib, laadBibliotheek } from "../bibliotheekopslag.svelte";
  import { metBibliotheek, voegBibliotheekPapierToe, type PapierRegel } from "../../kern/papierbibliotheek";
  import { untrack } from "svelte";
  import { normaliseerDraai, vlakMidden } from "../../kern/bekleding/papieruv";
  import { draaiVan, laagVoor, zetDraai } from "../../kern/bekleding/toewijzing";
  import { vlakkenVan } from "../../kern/zicht";
  import { maakControle, type ControleStaat } from "./handleidingcontrole";
  import type { ControleUitkomst, ControleVraag } from "./handleiding.worker";
  import { plaats } from "../../../gedeeld/ui/plaats";
  import Menubalk from "../../../gedeeld/ui/raam/Menubalk.svelte";
  import Knop from "../../../gedeeld/ui/raam/Knop.svelte";
  import Getalveld from "../Getalveld.svelte";
  import Icoon from "../../../gedeeld/ui/raam/Icoon.svelte";
  import Zwevend, { herstelIndeling } from "../../../gedeeld/ui/raam/Zwevend.svelte";
  import LogoSchaduw from "../../../gedeeld/ui/raam/LogoSchaduw.svelte";
  import { beeld as beeldkeuze } from "../../../gedeeld/ui/raam/beeld.svelte";
  import Optiezone from "../../../gedeeld/ui/raam/Optiezone.svelte";
  import Statusbalk from "../../../gedeeld/ui/raam/Statusbalk.svelte";
  import Dialoog from "../../../gedeeld/ui/raam/Dialoog.svelte";
  import Uitsnedeeditor from "./Uitsnedeeditor.svelte";
  import { uitsnedeEditor } from "./uitsnede-editor.svelte";
  import Toast from "../../../gedeeld/ui/raam/Toast.svelte";
  import type { Menu, Scherm } from "../../../gedeeld/ui/raam/menu";
  import { beeldRegels, helpRegels } from "../../../gedeeld/ui/raam/beeldmenu";
  import { getal } from "../../../i18n";
  import { heeftFasen, standBij, standMatrices, losDeksel, zetInFasen } from "../../kern/stand";
  import { matPunt } from "../../kern/ruimte";
  import { afInStand } from "../../kern/botsing-baan";
  import { GROEP_SPLITPEN, splitpenBlokken } from "../../kern/modulair/zwenk";
  import { sleepVenster } from "../../kern/modulair/module/venster";
  import { GROEP_ETIKET, sleepEtiket } from "../../kern/modulair/sier";
  import { kaartNaam } from "../../kern/templates";
  import { grijsbordKeuze, grijsbordPerDikte } from "../../kern/kartonindeling";
  import { penseelVoorToets } from "../../kern/bekleding/palet";
  import { templateInfo } from "../../kern/templates";
  import { nieuwDeel, verwijderDeel } from "./vrij";
  import { voorbeelden } from "../../kern/deellijn";
  import { tick } from "svelte";
  import { isWeigering, pasToe, pasToeMeldingen, type Gereedschap as CelGereedschap, type Weigering } from "../../kern/modulair/gereedschap";
  import { losseBakken } from "../../drie-d/lussen";
  import { zwenkInBeeld } from "../../kern/modulair/zwenk-beeld";
  import { celMaten, geest as geestVan, moduleGeest, ouderCel, sleepNiveau, uitElkaar, uitElkaarBanden, uitElkaarScharnieren, uitElkaarWeg, zetVakindeling } from "../../kern/modulair/plaats";
  import { GROEP_AANSLAG, GROEP_DEK, GROEP_KNOP, GROEP_LADE, GROEP_LIPJE, GROEP_LOSSE_BAK, GROEP_LUS, GROEP_STEUN } from "../../kern/modulair/modules";
  import { STANDAARD_MODULAIR } from "../../kern/modulair/boom";
  import { BASIS } from "../../kern/modulair/basis";
  import { klepstopLinten, magneetNaam, openDeel, type Keuze, bewegingNamen, uitElkaarStand } from "../../kern/modulair/bediening";
  // RP1 (0.9.6, stap D; V574): de keuzes en de cellen in elke romp (een pad met de naam van de romp), gekeurd op het hele ontwerp
  import { acrylspiegelKeuzes, celIn, celMaat, cellenOnderRomp, dekSchakelaar, deurGereedschap, deurKeuzes, deurRand, inRompAssen, greepEigenaar, grepen, klepKant, vensterGreep, etiketGreep, dikteDoel, dikteVanDoel, dragerKeuzes, frontplaatKeuzes, greepCel, greepKeuzes, gumDoel, klepGereedschap, klepKeuzes, klepstopKeuzes, ladeBovenKeuze, ladeKanten, ladeRuimteDoel, opbouwBomen, padZonderRomp, plateauKeuzes, rompKeuzes, rompNaam, celVanBlok, botsRegels, type BotsDeel, rompVanBlok, rompVanPad, segmentVanPad, vakkenDoel, vangerKeuzes, vensterKeuzes, volgendeGreep, etiketKeuzes, greepDoelVanBlok, voetjesKeuzes, vullingKeuzes } from "../../kern/modulair/romp-bediening";
  import { meerRompen } from "../../kern/modulair/rompen";
  import { sleepVanger, vangerAssen, vangerBlokken } from "../../kern/modulair/module/vanger";
  import { proefAan, zichtbareGereedschappen } from "../../kern/modulair/register";
  import { vulBekleding } from "../../kern/bekleding/toewijzing";
  import { sleepMagneet, magneetVan } from "../../kern/bouwstenen/magneet";
  import Opbouw from "./Opbouw.svelte";
  import ModuleBewaren from "./ModuleBewaren.svelte";
  import EigenModules from "./EigenModules.svelte";
  import { eigen, plaatsModuleNu } from "../eigenmodules.svelte";
  import { moduleDoel, plaatsModule } from "../../kern/modulair/eigen-module";
  import Bouwvolgorde from "./Bouwvolgorde.svelte";

  // Plan 0.7, 3.1: Boxbuilder is een module van Bound; de kop heeft een knop terug naar het startvenster,
  // en een dubbelgeklikt bestand komt als startTekst binnen.
  // Bouwplan 0.8.4, stap D: BoxApp toont dit scherm als Studio. "Nieuw" gaat naar het hoofdmenu (HM2); openen en
  // bewaren melden het ontwerp voor de tab Ontwerpen (HM3).
  // Stap E (hoofdstuk 6): rij 1 met de menu's van RM2, de werkbalk, het gereedschap, de zwevende vensters en de
  // statusbalk. Het canvas schuift niet als een venster opent of sluit (6.1, T6).
  let {
    naarStart,
    startTekst,
    naarHoofdmenu = () => {},
    bijBestand,
    kiesScherm = () => {},
    gewijzigd = false,
    actief = true,
  }: {
    naarStart?: () => void;
    startTekst?: string;
    naarHoofdmenu?: () => void;
    bijBestand?: (o: Ontwerp, pad: string | null, soort: "geopend" | "bewaard") => void;
    kiesScherm?: (s: Scherm) => void;
    gewijzigd?: boolean;
    /** de Studio is het scherm dat te zien is (de sneltoetsen gelden alleen dan) */
    actief?: boolean;
  } = $props();

  // H9: berekende gegevens worden altijd opnieuw berekend uit het ontwerp.
  // Plan 0.2: elke template geeft karton, 3D-blokken en buitenmaat; de kraagdoos heeft daarnaast
  // uitslagen, papier en handleiding (de andere templates volgen in T8–T11).
  const resultaat = $derived(berekenTemplate(staat.ontwerp));

  /** De parameter van een veld in Eigenschappen (id van het invoerveld; bt- en dl- zijn panelen). */
  function maatVan(doel: EventTarget | null): string | null {
    const veld = doel instanceof Element ? doel.closest(".veld") : null;
    const id = veld?.querySelector("input")?.id;
    return id ? id.replace(/^(bt|dl)-/, "") : null;
  }
  // H17.6, KB3: botsingshoeken één keer per wijziging; rood volgt de schuif "open – dicht"
  // 8.6, KB (D7): de botsing rekent met de stand van de schuiven die meetellen (kappen); alleen opnieuw als die verandert
  const botsStand = $derived(JSON.stringify(Object.fromEntries((resultaat.lades ?? []).filter((l) => l.botsing).map((l) => [l.id, ladeStand[l.id] ?? 0]))));
  const botsing = $derived(botsingVan(resultaat, JSON.parse(botsStand) as Record<string, number>));
  const kraagdoos = $derived(staat.ontwerp.template === "kraagdoos");
  const maten = $derived(kraagdoos ? berekenMaten(staat.ontwerp) : null);
  // H14, F1: één effectieve stuklijst voor alle uitvoer
  // H8.7, VB1 (plan 0.6.1): één effectief ontwerp: een open log uit vrij boetseren telt mee (zoals in 3D)
  const effectief = $derived(effectiefOntwerp(staat.ontwerp));
  const effectiefRes = $derived(effectief === staat.ontwerp ? resultaat : berekenTemplate(effectief));
  const stuklijst = $derived(effectieveStuklijst(effectief, effectiefRes));
  const dikte = $derived(staat.ontwerp.instellingen.t ?? standaardInstellingen.t);
  // H8: vrij boetseren: de vorm volgt het log (en een handeling die nog bezig is); B5: uitzonderingen en vrije delen
  const vrij = $derived(staat.ontwerp.modus === "vrij");

  // ---- 6.7, MO2, MO3: maat op het model ----
  /** MO3: Maten tonen (werkbalk, Beeld, M). */
  let matenAan = $state(false);
  /** MO2: het veld onder de muis gaat voor het veld met de focus. */
  let maatMuis = $state<string | null>(null);
  let maatFocus = $state<string | null>(null);
  // MO4: typen op het model; het veld komt uit Eigenschappen (zelfde regels als daar, EV6)
  let veldVan = $state<(naam: string) => VeldOpModel | null>(() => null);
  let maatBewerk = $state<{ naam: string; x: number; y: number; veld: VeldOpModel } | null>(null);
  const maatBewerkbaar = (naam: string) => vensters.eigenschappen && !vrij && veldVan(naam) !== null;
  function bewerkMaat(naam: string, x: number, y: number) {
    const veld = maatBewerkbaar(naam) ? veldVan(naam) : null;
    if (veld) maatBewerk = { naam, x, y, veld };
  }
  const actieveMaat = $derived(maatBewerk?.naam ?? maatMuis ?? maatFocus);
  // MO1, RP1 (0.9.6, stap D; V581): bij de ladetoren staan de maten op de romp waarin gewerkt wordt
  const alleMaten = $derived(staat.ontwerp.template === "modulair" && meerRompen(staat.ontwerp) ? matenOpRomp(staat.ontwerp, resultaat, maatlijnen(staat.ontwerp, resultaat), rompNu()) : maatlijnen(staat.ontwerp, resultaat));
  /** MO3: de velden van Eenvoudig (uit Eigenschappen) en de invoer van de template (de panelen, bijv. bakkentoren). */
  let eenvoudig = $state<string[]>([]);
  const eenvoudigeMaten = $derived(new Set([...eenvoudig, ...Object.keys(TEMPLATE_INFO[staat.ontwerp.template]?.invoer ?? {})]));
  function maatTekst(m: Maat): string {
    if (m.naam === "n") return getal(taal.huidig, Math.round(m.waarde));
    const w = getal(taal.huidig, Math.round(m.waarde * 10) / 10);
    return m.naam === "hoek" ? `${w}°` : w;
  }
  const getoondeMaten = $derived(
    vrij
      ? []
      : alleMaten
          .filter((m) => m.naam === actieveMaat || (matenAan && eenvoudigeMaten.has(m.naam)))
          .map((m) => ({ maat: m, actief: m.naam === actieveMaat, tekst: maatTekst(m) })),
  );
  let selectie = $state<string | null>(null);
  let bezig = $state<Wijziging[]>([]);
  let popup = $state(false);
  const blokken = $derived(
    vrij
      ? blokkenMetLog(pasOnderdelenToe(resultaat.blokken, staat.ontwerp.onderdelen), [...(staat.ontwerp.wijzigingslog ?? []), ...bezig])
      : pasOnderdelenToe(resultaat.blokken, staat.ontwerp.onderdelen),
  );
  const op05 = (v: number) => Math.round(v * 2) / 2;
  function handeling(w: Omit<Wijziging, "tijdstip">[], klaar: boolean) {
    const tijdstip = new Date().toISOString();
    const lijst = w.filter((x) => x.verschuiving !== 0).map((x) => ({ ...x, tijdstip }));
    if (klaar) {
      bezig = [];
      if (lijst.length) staat.ontwerp.wijzigingslog = [...(staat.ontwerp.wijzigingslog ?? []), ...lijst];
    } else bezig = lijst;
  }
  function opVlak(id: string, vlak: string, as: "x" | "y" | "z", delta: number, klaar: boolean) {
    handeling([{ onderdeel: id, vlak, as, verschuiving: op05(delta) }], klaar);
  }
  function opVerplaats(id: string, dx: number, dz: number, klaar: boolean) {
    handeling(
      [
        { onderdeel: id, vlak: "", as: "x", verschuiving: op05(dx), soort: "verplaatst" },
        { onderdeel: id, vlak: "", as: "z", verschuiving: op05(dz), soort: "verplaatst" },
      ],
      klaar,
    );
  }
  // H7, H8.4: toggle "vrij boetseren"; bij uitschakelen met wijzigingen verschijnt de pop-up
  function wisselVrij() {
    if (!vrij) {
      // V648, V832 (MU1, besluit B8): een modulaire doos heeft geen vrije modus, langs geen enkele weg (ook niet het menu)
      if (modulair) return;
      staat.ontwerp.modus = "vrij";
      staat.ontwerp.wijzigingslog ??= [];
      staat.bovenaanzicht = false;
      openStand = 0;
      scharnierStand = {};
      return;
    }
    if ((staat.ontwerp.wijzigingslog ?? []).length === 0) {
      staat.ontwerp.modus = "parametrisch";
      delete staat.ontwerp.wijzigingslog;
      selectie = null;
    } else popup = true;
  }
  const uitslagen = $derived(maten ? berekenUitslagen(maten) : null);
  // H15, H16: bekledingsvlakken en papier voor alle templates (H16.5)
  const vlakken = $derived(alleVlakken(staat.ontwerp, resultaat));
  const papier = $derived(berekenPapier(effectief, effectiefRes));
  // H27.23, TG2 (O-092-5): een kale kant met kraftpapier telt als bekleed
  const onbekleed = $derived(nietBekleed(staat.ontwerp, vlakken, tegenkasjerenKanten(staat.ontwerp, resultaat).map((k) => k.vlak)));
  // H16.4, punt 5; H16.6, PZ1: in 3D de kleur van het papier op elk zijvlak, uit vlakIndexen (één bron, ook prisma's)
  const indexen = $derived(vlakken.map((v) => ({ id: v.id, ix: vlakIndexen(v, blokken) })));
  const zijden = $derived.by(() => {
    const uit: Zijdekleuren = {};
    const papierVan = toewijzing(staat.ontwerp, vlakken);
    const perId = new Map(blokken.map((b) => [b.id, b]));
    for (const { id, ix } of indexen) {
      // plan 0.3, hoofdstuk 5: het vlak van een aangeklikte uitslag licht op (PR1: vóór de textuur)
      const soort = staat.ontwerp.papiersoorten?.find((p) => p.id === papierVan[id]);
      const kleur = staat.oplichten === id ? OPLICHTEN : soort?.kleur;
      if (!kleur) continue;
      // H26, PR1–PR4, PO1: een bibliotheekpapier: de scan in ware maat, rond het midden van het bekledingsvlak
      const regel = staat.oplichten !== id && soort?.bibliotheek ? bib.regels.find((r) => r.id === soort.bibliotheek) : undefined;
      let waarde: Zijdekleuren[string][number] = kleur;
      if (regel) {
        const zijvlakken = [...ix].flatMap(([blok, set]) => {
          const b = perId.get(blok);
          if (!b) return [];
          const plat: Blok3D = { ...b };
          delete plat.vorm;
          return vlakkenVan(plat).filter((f) => set.has(f.index));
        });
        waarde = { kleur, papier: { bibliotheek: regel.id, breedte: regel.breedte, hoogte: regel.hoogte, draai: draaiVan(staat.ontwerp, id), midden: vlakMidden(zijvlakken) } };
      }
      for (const [blok, set] of ix) {
        uit[blok] ??= {};
        for (const i of set) uit[blok]![i] = waarde;
      }
      // H27.31, LO1, V625: ook de randen van een ladefront met een halve maan (alleen de ladetoren, G22)
      const vlak = metMaanRanden(staat.ontwerp) ? vlakken.find((v) => v.id === id) : undefined;
      if (vlak) for (const [blok, randen] of maanRanden(vlak, blokken)) for (const i of randen) (uit[blok] ??= {})[i] ??= waarde;
      // V626: de voorrand van de zijwanden van het middendeel: het linnen van het scharnier
      if (vlak) for (const [blok, randen] of linnenRanden(vlak, blokken)) for (const i of randen) (uit[blok] ??= {})[i] = waarde;
    }
    // H27.31, SI1 (stap D, V581): de vulling ligt onder het buitenpapier: geen kale plaat op het deksel
    return metVullingKleuren(blokken, uit);
  });

  // H26 (plan 0.8.2, E): de bibliotheek één keer lezen (miniaturen, texturen)
  $effect(() => {
    if (!bib.geladen) void laadBibliotheek();
  });
  /**
   * PB23, PB24 (B7): de bibliotheek is de bron. Naam, kleur, soort en het eerste vel van een bibliotheekpapier komen uit
   * de bibliotheek; daarna rekent alles (stuklijst, papier, aftekening, 3D, handleiding, PDF) met dat ontwerp. Alleen in
   * het geheugen: Bound schrijft geen bestand om; Bewaren schrijft de huidige waarden als kopie.
   */
  let nogMelden = false;
  function pasBibliotheekToe(melden: boolean) {
    if (!bib.geladen || !staat.ontwerp.papiersoorten?.some((p) => p.bibliotheek)) {
      if (melden && !bib.geladen) nogMelden = true;
      return;
    }
    const nu = $state.snapshot(staat.ontwerp) as Ontwerp;
    const { ontwerp, verschillen } = metBibliotheek(nu, bib.regels);
    if (ontwerp !== nu) staat.ontwerp = ontwerp;
    // PB25: de melding alleen bij het openen
    if (melden) staat.bibVerschillen = verschillen.length ? verschillen : null;
  }
  // PB24: bij elke wijziging in de bibliotheek (bib.versie) opnieuw
  $effect(() => {
    void bib.versie;
    untrack(() => {
      const melden = nogMelden;
      nogMelden = false;
      pasBibliotheekToe(melden);
    });
  });
  /** PB14, PB15, PB17: papieren uit de bibliotheek in het palet; het penseel staat aan met het (laatste) papier. */
  export function kiesUitBibliotheek(regels: PapierRegel[]) {
    let o = zorgVoorPalet($state.snapshot(staat.ontwerp) as Ontwerp);
    let id: string | null = null;
    for (const r of regels) ({ ontwerp: o, id } = voegBibliotheekPapierToe(o, r));
    staat.ontwerp = o;
    if (id) staat.penseel = id;
    bib.venster = null;
  }
  /** PO1: is het papier van dit vlak een bibliotheekpapier? */
  const bibliotheekVlak = (vlak: string | null): boolean => {
    if (!vlak) return false;
    const papier = laagVoor(staat.ontwerp, vlak)?.papier;
    return !!staat.ontwerp.papiersoorten?.find((p) => p.id === papier)?.bibliotheek;
  };
  /** PO2, PO6: draai het papier op één vlak met een stap van 90° (alleen 3D). */
  function draaiVlak(vlak: string, stap: number | "rechtop") {
    const nu = draaiVan(staat.ontwerp, vlak);
    staat.ontwerp = zetDraai($state.snapshot(staat.ontwerp) as Ontwerp, vlak, stap === "rechtop" ? 0 : normaliseerDraai(nu + stap));
  }
  /** PO3: de kleine popup bij de muis (penseel uit, klik op een vlak met een bibliotheekpapier). */
  let draaiPopup = $state<{ vlak: string; x: number; y: number } | null>(null);
  let muis = { x: 0, y: 0, shift: false };
  let draaiEl = $state<HTMLElement | null>(null);
  /** H16.4, punt 4; PZ1: het vlak waar een zijvlak (index uit vlakkenVan) bij hoort. */
  function vlakVan(b: Blok3D, zijde: number | null | undefined): string | null {
    if (zijde === null || zijde === undefined) return null;
    // CH6: bij lagen (binnenpapier óver het binnenlinnen) telt de bovenste, het laatste vlak
    return [...indexen].reverse().find((x) => x.ix.get(b.id)?.has(zijde))?.id ?? null;
  }
  // plan 0.3, hoofdstuk 5: uitslagen voor elk vlak; een opgelicht vlak dooft na een paar seconden
  const vlakUitslagen = $derived(uitslagenPerVlak(staat.ontwerp, vlakken, blokken));
  $effect(() => {
    if (!staat.oplichten) return;
    const klok = setTimeout(() => (staat.oplichten = null), 2500);
    return () => clearTimeout(klok);
  });
  let zweef = $state<string | null>(null);
  // H21, SZ1–SZ5: weergave "Scharnieren", hover en klik op een strook, "Half open"
  let scharnierAan = $state(false);
  let halfOpen = $state(false);
  let zweefScharnier = $state<string | null>(null);
  let gekozenScharnier = $state<string | null>(null);
  const linnenScharnieren = $derived(resultaat.linnenScharnieren ?? []);
  const toonScharnieren = $derived(scharnierAan && !vrij && linnenScharnieren.length > 0);
  // SG1, SG2: pen, lipje, lus en lusjes in 3D (niet in vrij boetseren)
  const sluitDelen = $derived(vrij ? [] : [...sluitingBlokken(resultaat), ...lusjeBlokken(resultaat, staat.ontwerp.lusjes, staat.ontwerp.template === "modulair" && meerRompen(staat.ontwerp))]);
  let symmetrie = $state(true);
  let sluitStart: number[] | number | null = null;
  // SG3–SG5: slepen langs de rand; de kern bewaakt stap, symmetrie en grenzen
  let niveauStart: { ontwerp: Ontwerp; hoogte: number } | null = null;
  let magneetStart: { x: number; y: number }[] | null = null;
  let etiketStart: { ontwerp: Ontwerp; g: NonNullable<ReturnType<typeof etiketGreep>> } | null = null;
  let vensterStart: { ontwerp: Ontwerp; g: NonNullable<ReturnType<typeof vensterGreep>> } | null = null;
  let vangerStart: { ontwerp: Ontwerp; v: NonNullable<typeof resultaat.vangers>[number] } | null = null;
  function opSluiting(x: SleepAs, delta: number, klaar: boolean, opties: { fijn: boolean; alleen: boolean; delta2?: number }) {
    // H27, MU2, ME1: slepen aan een steun = de hoogte van het niveau eronder (één eigenaar); de kern bewaakt de kaders
    if (x.soort === "niveau") {
      const pad = String(x.sleutel);
      niveauStart ??= { ontwerp: $state.snapshot(staat.ontwerp) as Ontwerp, hoogte: niveauHoogte(pad) ?? 0 };
      const na = sleepNiveau(niveauStart.ontwerp, pad, niveauStart.hoogte, delta, opties.fijn);
      if (isWeigering(na)) toonWeigering(na);
      else {
        weigering = null;
        celNaam = t("box.gr.niveau");
        staat.ontwerp = na;
      }
      if (klaar) niveauStart = null;
      return;
    }
    // MU41 (bouwplan 0.8.7): een magneet van de ladevanger slepen over de achterkant van de lade; de kern bewaakt MG6,
    // de symmetrie en 40 tussen de paren; het ontwerp verandert door pasToe (MK4)
    if (x.soort === "vanger") {
      const [i, n] = String(x.sleutel).split(".").map(Number) as [number, number];
      const v = vangerStart?.v ?? resultaat.vangers?.[i];
      if (!v) return;
      vangerStart ??= { ontwerp: $state.snapshot(staat.ontwerp) as Ontwerp, v };
      const s = v.inLade[n]!;
      const plaats = sleepVanger(v, n, { x: s.x + delta, y: s.y + (opties.delta2 ?? 0) }, { symmetrie: symmetrie && !opties.alleen, fijn: opties.fijn });
      const na = pasToe(vangerStart.ontwerp, { soort: "magneet", plaats }, v.pad);
      if (isWeigering(na)) toonWeigering(na);
      else {
        weigering = null;
        celNaam = t("box.vanger.aan");
        staat.ontwerp = na;
      }
      if (klaar) vangerStart = null;
      return;
    }
    // MU42 (bouwplan 0.8.7): het venster slepen of schalen; de kern toetst de maat (VN2, VN5) door pasToe (MK4)
    if (x.soort === "venster" && resultaat.modulair) {
      vensterStart ??= (() => {
        const g = vensterGreep(staat.ontwerp, resultaat, resultaat.blokken.find((b) => b.id === x.sleutel) ?? { id: String(x.sleutel) });
        return g ? { ontwerp: $state.snapshot(staat.ontwerp) as Ontwerp, g } : null;
      })();
      if (!vensterStart) return;
      const { g } = vensterStart;
      // RP1 (0.9.7, stap D; V833): in de assen van de romp (een romp van de ladetoren staat een kwartslag gedraaid)
      const d = inRompAssen(vensterStart.ontwerp, resultaat, g.pad, [delta, 0, opties.delta2 ?? 0]);
      const na = pasToe(vensterStart.ontwerp, { soort: "venster", maat: sleepVenster(g.venster, g.rand, d[0], d[2], opties.fijn) }, g.pad);
      if (isWeigering(na)) toonWeigering(na);
      else {
        weigering = null;
        celNaam = t("box.klep.venster");
        staat.ontwerp = na;
      }
      if (klaar) vensterStart = null;
      return;
    }
    // SI3 (0.9.7, stap D; V836, O-096-20): het etiketvak slepen over zijn wand of zijn frontplaat; de kern toetst de
    // plaats (`etiketPast`) door pasToe (MK4)
    if (x.soort === "etiketvak" && resultaat.modulair) {
      etiketStart ??= (() => {
        const g = etiketGreep(staat.ontwerp, resultaat, String(x.sleutel));
        return g ? { ontwerp: $state.snapshot(staat.ontwerp) as Ontwerp, g } : null;
      })();
      if (!etiketStart) return;
      const { g } = etiketStart;
      const langs = x.as === 2 ? 2 : 0;
      const wereld: [number, number, number] = [langs === 0 ? delta : 0, opties.delta2 ?? 0, langs === 2 ? delta : 0];
      const na = pasToe(etiketStart.ontwerp, { soort: "etiketvak", ...(g.op === "wand" ? { kant: g.kant } : {}), plaats: sleepEtiket(g, inRompAssen(etiketStart.ontwerp, resultaat, g.pad, wereld), opties.fijn) }, g.pad);
      if (isWeigering(na)) toonWeigering(na);
      else {
        weigering = null;
        celNaam = t("box.etiket");
        staat.ontwerp = na;
      }
      if (klaar) etiketStart = null;
      return;
    }
    // H28, MG12 (MM10): een magneet slepen over de voorwand, in x en y; de kern bewaakt MG6 en de symmetrie
    if (x.soort === "magneet" && resultaat.magneet) {
      const m = resultaat.magneet;
      const i = x.sleutel as number;
      magneetStart ??= m.plaatsen.map((p) => ({ x: p.x, y: p.y }));
      const doel = { x: magneetStart[i]!.x + delta, y: magneetStart[i]!.y + (opties.delta2 ?? 0) };
      const plaatsen = sleepMagneet(magneetStart, i, doel, m.grenzen, { symmetrie: m.symmetrisch && symmetrie && !opties.alleen, fijn: opties.fijn });
      staat.ontwerp.sluiting = { ...(staat.ontwerp.sluiting ?? { aantal: "auto", penLengte: PEN_LENGTE }), soort: "magneet", magneet: { ...magneetVan(staat.ontwerp.sluiting), plaatsen } };
      if (klaar) magneetStart = null;
      return;
    }
    if (x.soort === "sluiting" && resultaat.sluiting) {
      const sl = resultaat.sluiting;
      const start = (Array.isArray(sluitStart) ? sluitStart : (sluitStart = [...sl.posities])) as number[];
      const i = x.sleutel as number;
      const nieuw = sleepSluiting(start, i, start[i]! + delta, sl.rand, { symmetrie: symmetrie && !opties.alleen, fijn: opties.fijn });
      staat.ontwerp.sluiting = { ...(staat.ontwerp.sluiting ?? { aantal: "auto", penLengte: sl.pen.lengte }), posities: nieuw };
    } else if (x.soort === "lusje") {
      const id = x.sleutel as string;
      const blok = sluitDelen.find((b) => b.sleep?.soort === "lusje" && b.sleep.sleutel === id);
      const front = blok ? resultaat.blokken.find((b) => b.id === blok.volgt) : undefined;
      if (!blok || !front) return;
      const lengte = front.max[x.as]! - front.min[x.as]!;
      const start = typeof sluitStart === "number" ? sluitStart : (sluitStart = (blok.min[x.as]! + blok.max[x.as]!) / 2 - x.begin);
      staat.ontwerp.lusjes = { ...(staat.ontwerp.lusjes ?? {}), [id]: sleepLusje(lengte, start + delta, opties.fijn) };
    }
    if (klaar) sluitStart = null;
  }
  // SG6: dubbelklik = terug naar automatisch
  function opSluitingAuto(x: SleepAs) {
    // ME2: dubbelklik op een steun = de hoogte weer berekend
    if (x.soort === "niveau") {
      doeCel({ soort: "hoogte", waarde: null }, String(x.sleutel), t("box.gr.niveau"));
      return;
    }
    // MU41: dubbelklik op een magneet van de ladevanger = de plaats van S3 (automatisch)
    if (x.soort === "vanger") {
      const v = resultaat.vangers?.[Number(String(x.sleutel).split(".")[0])];
      if (v) doeCel({ soort: "magneet", plaats: null }, v.pad, t("box.vanger.aan"));
      return;
    }
    // MU42: dubbelklik op het venster = de standaard (VN2)
    if (x.soort === "venster" && resultaat.modulair) {
      const g = vensterGreep(staat.ontwerp, resultaat, resultaat.blokken.find((b) => b.id === x.sleutel) ?? { id: String(x.sleutel) });
      if (g) doeCel({ soort: "venster", standaard: true }, g.pad, t("box.klep.venster"));
      return;
    }
    // SI3 (0.9.7, stap D; V836): dubbelklik op het etiketvak = de berekende plaats
    if (x.soort === "etiketvak" && resultaat.modulair) {
      const g = etiketGreep(staat.ontwerp, resultaat, String(x.sleutel));
      if (g) doeCel({ soort: "etiketvak", ...(g.op === "wand" ? { kant: g.kant } : {}), plaats: null }, g.pad, t("box.etiket"));
      return;
    }
    // MG13: dubbelklik op een magneet = terug naar automatisch
    if (x.soort === "magneet" && staat.ontwerp.sluiting?.magneet) {
      const { plaatsen: _p, ...rest } = staat.ontwerp.sluiting.magneet;
      void _p;
      staat.ontwerp.sluiting = { ...staat.ontwerp.sluiting, magneet: rest };
      return;
    }
    if (x.soort === "sluiting" && staat.ontwerp.sluiting) delete staat.ontwerp.sluiting.posities;
    if (x.soort === "lusje" && staat.ontwerp.lusjes) {
      delete staat.ontwerp.lusjes[x.sleutel as string];
      if (Object.keys(staat.ontwerp.lusjes).length === 0) delete staat.ontwerp.lusjes;
    }
  }
  // H29, MD21 (bouwplan 0.8.7): de inzet in de kleur van zijn vouwkarton
  const inzetKleur = $derived(vouwkartonVan(staat.ontwerp).kleur);
  const linnenKleur = $derived(staat.ontwerp.papiersoorten?.find((p) => p.soort === "linnen")?.kleur ?? LINNEN);
  const scharnierVan = (b: Blok3D | null) => (b && b.groep.startsWith("scharnier-") ? (linnenScharnieren.find((s) => b.id.startsWith(`${s.id}:`)) ?? null) : null);
  function opZweef(b: Blok3D | null, zijde: number | null) {
    const s = scharnierAan ? scharnierVan(b) : null;
    zweefScharnier = s?.id ?? null;
    zweef = b && !s ? vlakVan(b, zijde) : null;
  }
  $effect(() => {
    document.documentElement.lang = taal.huidig;
  });

  function foutregel(f: Bestandsfout): string {
    const tekst = t(`bestand.fout.${f.code}` as Sleutel);
    return f.pad && f.code !== "nieuwere-versie" ? `${f.pad}: ${tekst}` : tekst;
  }

  export async function openen() {
    try {
      const gekozen = await kiesEnLeesMetPad(t("bestand.gefilterd"));
      if (gekozen === null) return;
      if (laadTekst(gekozen.tekst)) bijBestand?.($state.snapshot(staat.ontwerp) as Ontwerp, gekozen.pad || null, "geopend");
    } catch (e) {
      staat.fout = { kop: t("bestand.fout"), regels: [String(e)] };
    }
  }

  // ---------------------------------------------------------------- 6.12 Ongedaan maken en opnieuw (OM1–OM3)
  const ontwerpTekst = () => JSON.stringify($state.snapshot(staat.ontwerp));
  let geschiedenisVersie = $state(0);
  /** OM2: de naam van de handeling ("breedte 170") */
  function handelingTekst(oud: string, nieuw: string): string {
    const a = JSON.parse(oud) as Ontwerp;
    const b = JSON.parse(nieuw) as Ontwerp;
    const h = handelingVan(a, b);
    // H17.2, TO1 (0.9.6, stap D; V580): de keuzes van de toren en de Bakkentoren heten zoals in het paneel Bakken
    // ("Bovenkant: Deksel", "Helft van laag 4: A"), niet naar de naam van de parameter
    if (h.soort === "parameter") {
      const helft = /^helft(\d+)$/.exec(h.naam);
      // TO1, RP5 (V581): in de modulaire toren heet een laag "Bak n": een eigen tekst (die van de Bakkentoren blijft, G22)
      if (helft) return `${vul(t(b.template === "modulair" ? "box.toren.helftVan" : "bt.helftVan"), { i: helft[1]! })}: ${h.waarde === 1 ? "B" : "A"}`;
      if (h.naam === "bovenkant") return `${t("bt.bovenkant")}: ${t(h.waarde === 1 ? "bt.deksel" : "bt.dak")}`;
      if (h.naam === "scharnierhoek") return `${t("bt.scharnierhoek")}: ${t(h.waarde === 1 ? "bt.voor" : "bt.achter")}`;
      return `${begripVeld(b.template, h.naam).label} ${getal(taal.huidig, h.waarde)}`;
    }
    if (h.soort === "keuze") return begripVeld(b.template, h.naam).label;
    if (h.soort === "materiaalprofiel") return vul(t("box.handeling.profiel"), { naam: h.naam });
    // MU13: de handeling heet naar haar gereedschap (Niveau, Bak, Gum …)
    // MU13, MU31 (stap D, V581): de vakindeling van een ruimte veranderde (de groep Vakken, een schot slepen): "Vakken",
    // niet de naam van de vorige handeling
    if (h.soort === "modulair" && vakkenVeranderd(a.modulair, b.modulair)) return t("box.gr.vakken");
    if (h.soort === "modulair" && celNaam) return celNaam;
    return t(`box.handeling.${h.soort}` as Sleutel);
  }
  const geschiedenis = new Geschiedenis({
    zet: (tekst) => {
      staat.ontwerp = JSON.parse(tekst) as Ontwerp;
    },
    naam: handelingTekst,
    bij: () => geschiedenisVersie++,
  });
  // OM1: elke verandering van het ontwerp; OM3: niet tijdens vrij boetseren (eigen log), daarna één stap
  $effect(() => {
    const tekst = JSON.stringify(staat.ontwerp);
    const pauze = vrij;
    untrack(() => {
      geschiedenis.pauze = pauze;
      geschiedenis.verander(tekst);
    });
  });
  const kanTerug = $derived((void geschiedenisVersie, geschiedenis.kanTerug));
  const kanOpnieuw = $derived((void geschiedenisVersie, geschiedenis.kanOpnieuw));
  const naamTerug = $derived((void geschiedenisVersie, void taal.huidig, geschiedenis.naamTerug));
  const naamOpnieuw = $derived((void geschiedenisVersie, void taal.huidig, geschiedenis.naamOpnieuw));
  const ongedaanNaam = $derived(naamTerug ? `${t("box.studio.ongedaan")}: ${naamTerug}` : t("box.studio.ongedaan"));
  const opnieuwNaam = $derived(naamOpnieuw ? `${t("box.studio.opnieuw")}: ${naamOpnieuw}` : t("box.studio.opnieuw"));
  function ongedaanMaken() {
    if (!vrij) geschiedenis.ongedaan();
  }
  function opnieuwDoen() {
    if (!vrij) geschiedenis.opnieuw();
  }
  let profielenOpen = $state(false);

  /** EG1 (V579): telt elk nieuw of geopend ontwerp: de melding van "Bewaar als module…" hoort bij het ontwerp waarin bewaard is. */
  let ontwerpNr = $state(0);
  // 3.1: een dubbelgeklikt .boxbuilder-bestand opent direct
  // svelte-ignore state_referenced_locally
  if (startTekst !== undefined) laadTekst(startTekst);
  // MP7: het eerste ontwerp (Doosje met kraag) krijgt ook het standaardprofiel
  else if (!staat.ontwerp.materiaalprofiel) staat.ontwerp = pasProfielToe($state.snapshot(staat.ontwerp) as Ontwerp, standaardVoorNieuw());
  geschiedenis.wis(ontwerpTekst());

  /** Geeft true als het ontwerp is geopend. */
  export function laadTekst(tekst: string): boolean {
    try {
      const gelezen = leesOntwerp(tekst);
      if (gelezen.ok && !TEMPLATE_INFO[gelezen.ontwerp.template]) {
        staat.fout = { kop: t("bestand.fout"), regels: [t("bestand.fout.template-volgt")] };
      } else if (gelezen.ok) {
        // H16.6, PS1: elk ontwerp heeft het vaste palet (ook een bestand zonder papiersoorten)
        staat.ontwerp = zorgVoorPalet(gelezen.ontwerp);
        // PB24, PB25: waarden uit de bibliotheek; verschillen geven een melding in het papierpaneel
        staat.bibVerschillen = null;
        staat.losgekoppeld = null;
        pasBibliotheekToe(true);
        // N6: een oud bestand van chitsu B of C opent als preset, met een melding
        staat.fout = gelezen.waarschuwingen?.length
          ? { kop: t("bestand.waarschuwing"), regels: gelezen.waarschuwingen.map((w) => vul(t(`bestand.waarschuwing.${w.code}` as Sleutel), w.waarden ?? {})) }
          : null;
        // Plan 0.7, N6 (BD4): een doos voor een boek: is het boek dikker of dunner geworden?
        const bron = gelezen.ontwerp.bron;
        if (bron)
          void controleerBoek(bron).then((v) => {
            if (v) staat.fout = { kop: t("koppeling.dikteKop"), regels: [vul(t("koppeling.dikteVeranderd"), { titel: bron.titel, was: String(v.was), nu: String(v.nu) })] };
          });
        // OM3: Openen wist de geschiedenis
        geschiedenis.wis(ontwerpTekst());
        ontwerpNr++;
        return true;
      } else {
        staat.fout = { kop: t("bestand.fout"), regels: gelezen.fouten.map(foutregel) };
      }
    } catch (e) {
      staat.fout = { kop: t("bestand.fout"), regels: [String(e)] };
    }
    return false;
  }

  export async function opslaan() {
    try {
      const o = $state.snapshot(staat.ontwerp) as Ontwerp;
      const pad = await kiesEnSchrijf(schrijfOntwerp(o), staat.ontwerp.naam, t("bestand.gefilterd"));
      if (pad !== null) bijBestand?.(o, pad || null, "bewaard");
    } catch (e) {
      staat.fout = { kop: t("bestand.foutSchrijven"), regels: [String(e)] };
    }
  }

  // H12.3: klik in 3D op een segment opent het paneel "Vakken".
  function kies3d(b: Blok3D, zijde?: number, extra?: { punt: [number, number, number] | null; alt: boolean; dubbel: boolean }) {
    // SZ3: klik op een strook: de strook licht op en de lijst toont de bekleedstap
    const s = scharnierAan ? scharnierVan(b) : null;
    if (s) {
      gekozenScharnier = gekozenScharnier === s.id ? null : s.id;
      return;
    }
    // H27.23, DI5: Dikte kiest de module of de drager onder de muis; de optiezone toont haar dikte
    if (modulair && !vrij && gereedschap === "dikte") {
      const d = dikteDoel(staat.ontwerp, resultaat, b.id);
      if (!d) {
        toonWeigering({ reden: "weiger.dikteGeen.reden", remedie: "weiger.dikteGeen.remedie" });
        return;
      }
      weigering = null;
      gekozenCel = d.pad;
      dikteKeuze = d;
      return;
    }
    // H27, MU2–MU5: een klik op een modulaire doos gaat over de cel onder de muis
    if (modulair && !vrij && extra?.punt && resultaat.modulair) {
      // EG2 (V579): een eigen module is gekozen: de klik zet haar in de cel onder de muis
      if (plaatsMod) {
        const pad = modulePad(b, extra.punt);
        if (pad !== undefined) doePlaats(pad);
        return;
      }
      const lijst = cellenOnderRomp(staat.ontwerp, resultaat.modulair, extra.punt[0], extra.punt[2], werkRomp, rompVanBlok(staat.ontwerp, b));
      // LO1, GP4 (0.9.6, stap D; V582): Greep op de lade onderin het middendeel van de ladetoren (geen cel): haar greep
      // wisselt (lusje ↔ knop), door `pasToe` (een weigering met reden en remedie)
      if (gereedschap === "greep") {
        const ml = resultaat.lades?.find((l) => l.id === MIDDEN_LADE);
        if (ml && (ml.blokken.includes(b.id) || (b.volgt !== undefined && ml.blokken.includes(b.volgt)))) {
          const nu = ladetorenKeuze(staat.ontwerp).lade;
          doeCel({ soort: "ladetoren", lade: { ...(nu?.hoogte !== undefined ? { hoogte: nu.hoogte } : {}), greep: nu?.greep === "knop" ? "lusje" : "knop" } }, "", t("box.gr.greep"));
          return;
        }
      }
      if (gereedschapOp(b)) {
        const actie = celActie(b, extra.punt, extra.alt);
        // GP5 (stap D, V582): Greep op een deel zonder greep doet niet stil niets (bij meer rompen): reden en remedie
        if (!actie && gereedschap === "greep" && meerRompen(staat.ontwerp)) toonWeigering({ reden: "weiger.greepDoel.reden", remedie: "weiger.greepDoel.remedie" });
        if (!actie) return;
        // MU31: Vakken op een ruimte: de groep Vakken van die ruimte (zoals 0.8.5)
        if ("segment" in actie) {
          staat.segment = actie.segment;
          return;
        }
        const naam = gereedschap === "sluiting" ? t("box.vanger.aan") : t(`box.gr.${gereedschap}` as Sleutel);
        if (!doeCel(actie.gr, actie.pad, naam)) return;
        // de optiezone toont de keuzes van de cel waar Lade, Klep, Greep of Vakken op werkte; Niveau en Bak kiezen
        // geen cel (zoals 0.8.5: de volgende klik gaat naar de cel onder de muis, MT7)
        if (["lade", "klep", "deur", "greep", "vakken", "inzet", "plateau", "sluiting"].includes(gereedschap)) gekozenCel = actie.pad;
        // MU31: de vakken van de cel: de groep Vakken van haar eigen ruimte
        if (gereedschap === "vakken") staat.segment = actie.pad;
        // MB3: zonder vasthouden gaan Niveau en Bak na één keer terug naar Kiezen; Lade, Klep, Greep en Vakken blijven
        if ((gereedschap === "niveau" || gereedschap === "bak") && !vast) kiesGereedschap("kiezen");
        return;
      }
      if (gereedschap === "kiezen") {
        // MU5, LO3, RP1 (0.9.6, stap D; V581): bij meer rompen kiest een klik op een lade de cel van DIE lade (lades
        // boven elkaar liggen op dezelfde plaats in het bovenaanzicht en een open romp staat gedraaid: de gekozen cel
        // en de maatlijnen bleven op de vorige cel). Alt + klik en elk ander deel: zoals het was. Eén romp: zoals 0.9.5
        const lade = meerRompen(staat.ontwerp) && !extra.alt ? resultaat.lades?.find((l) => l.blokken.includes(b.id) || (b.volgt !== undefined && l.blokken.includes(b.volgt))) : undefined;
        // SI3 (0.9.7, stap D; V841): een etiketvak zit op de buitenkant van een wand (geen cel onder de muis, O-096-15),
        // maar hoort bij één cel: een klik erop kiest die
        const opDeel = lade?.id ?? (extra.alt ? undefined : etiketGreep(staat.ontwerp, resultaat, b.id)?.pad);
        if (opDeel !== undefined && celMaat(staat.ontwerp, opDeel)) {
          gekozenCel = opDeel;
          if (meerRompen(staat.ontwerp)) werkRomp = rompVanPad(staat.ontwerp, opDeel);
          laatsteCelKlik = { x: muis.x, y: muis.y };
        } else kiesCelBijKlik(lijst, extra.alt);
        // MU30: Kiezen op een steun, richel of dragend schot: de groep Vakken van de cel die hij draagt
        const eigenaar = greepEigenaar(staat.ontwerp, resultaat, b.id);
        if (eigenaar !== null) {
          gekozenDeel = b.id;
          staat.segment = eigenaar;
          if (!vensters.eigenschappen) wissel("eigenschappen");
          kiesVlak = { vlak: "vakken", n: (kiesVlak?.n ?? 0) + 1 };
          return;
        }
      }
    }
    // Bouwplan 0.8.4, 6.3: Pipet: het papier van het vlak wordt het actieve papier (daarna het penseel)
    if (gereedschap === "pipet") {
      const id = vlakVan(b, zijde);
      const p = id ? toewijzing(staat.ontwerp, vlakken)[id] : undefined;
      if (p) staat.penseel = p;
      return;
    }
    // 6.3: Papier draaien: klik = +90°, Shift+klik = −90° (alleen een bibliotheekpapier, PO2)
    if (gereedschap === "draaien") {
      const id = vlakVan(b, zijde);
      if (id && bibliotheekVlak(id)) draaiVlak(id, muis.shift ? -90 : 90);
      return;
    }
    if (staat.penseel && !vrij) {
      // H16.4, punt 4: penseel: alle blokzijden van dat bekledingsvlak krijgen het papier
      const id = vlakVan(b, zijde);
      // PS4, PS6: gum = niet bekleden; een scharnier blijft linnen
      if (id) staat.ontwerp = penseelOpVlak($state.snapshot(staat.ontwerp) as Ontwerp, id, staat.penseel);
      return;
    }
    if (vrij) {
      selectie = b.id;
      return;
    }
    // DW2: Kiezen: het deel licht op in vermiljoen (nog een klik = niets gekozen)
    gekozenDeel = gekozenDeel === b.id ? null : b.id;
    // EV4: de groep van het deel opent in Eigenschappen
    kiesVlak = { vlak: vlakVan(b, zijde) ?? b.segment ?? b.id, n: (kiesVlak?.n ?? 0) + 1 };
    // PO3: penseel uit, klik op een vlak met een bibliotheekpapier → de popup van de draai bij de muis
    const vlak = vlakVan(b, zijde);
    draaiPopup = vlak && bibliotheekVlak(vlak) ? { vlak, x: muis.x, y: muis.y } : null;
    if (b.segment) staat.segment = b.segment;
  }
  // H12.5, SL9: schot slepen in 3D (alleen in het bovenaanzicht); zelfde rekenregel als in het diagram.
  let sleepStart: Vakindeling | null = null;
  /** DW2: het deel dat met Kiezen is aangeklikt */
  let gekozenDeel = $state<string | null>(null);
  let kiesVlak = $state<{ vlak: string; n: number } | null>(null);
  // Hoofdstuk 9: schuif "open – dicht" en een schuif per lade
  let openStand = $state(0);
  /** AZ4, MR29: de stand per scharnier uit standBij (alleen van de schuif Alles; de schuif Open en dicht wist hem). */
  let scharnierStand = $state<Record<string, number>>({});
  let ladeStand = $state<Record<string, number>>({});
  /** 27.31, RP3 (a): de beweging heeft fasen (toren met inhoud, ladetoren, zwenkniveaus); anders de code van vóór 0.9.6. */
  const fasen = $derived(heeftFasen(resultaat));
  // KB3: de delen die bij de stand van de schuif botsen, zijn rood. RP4, KB5 (0.9.6, stap D; V577): bij een beweging met
  // fasen komen de rode delen uit KB5 (de worker, na de rust): elk deel van een paar dat ergens in de baan botst; de
  // controle van H17.6 kent geen fasen en geen scharnier met een ouder en loopt daar niet
  const rood = $derived.by(() => (fasen ? [...new Set((controle?.botsingen ?? []).flatMap((b) => [b.a, b.b]))] : rodeDelen(botsing, scharnierHoeken(resultaat.scharnieren ?? [], openStand))));
  /**
   * RP3 (a) (0.9.6, stap D; V577): één schuif van Open en dicht in een beweging met fasen: de fasen blijven op orde (een
   * lade schuift pas als haar romp open is, LO2; de klep pas als het deksel af is, TO2 a). De regel staat in de kern.
   */
  function zetFase(wat: { scharnieren?: number; scharnier?: Record<string, number>; lades?: Record<string, number> }) {
    halfOpen = false;
    const per = Object.keys(scharnierStand).length ? { scharnieren: scharnierStand } : {};
    const s = zetInFasen(resultaat, { open: openStand, lades: ladeStand, deksel: 0, ...per }, wat);
    openStand = s.open;
    scharnierStand = s.scharnieren ?? {};
    ladeStand = s.lades;
  }
  // RP3, RP5 (0.9.6, stap D; V581): de schuiven bij meer rompen (de kern, schuiven.ts); een scharnier apart alleen in een
  // beweging met fasen. Eén romp: een lege lijst (de namen van `bewegingNamen`, G22)
  const rompSchuiven = $derived(schuiven(staat.ontwerp, resultaat).filter((x) => x.soort === "lade" || fasen));
  const schuifNaam = (x: Schuif): string => {
    const romp = x.romp ? vul(t(x.romp.sleutel), { n: String(x.romp.nummer ?? "") }) : "";
    if (x.sleutel === "box.schuif.romp") return romp;
    const naam = x.nummer ? `${t(x.sleutel)} ${x.nummer}` : t(x.sleutel);
    return romp ? `${romp} · ${naam}` : naam;
  };
  /** De schuif Open – dicht (ook in Eigenschappen › Deellijn): met fasen door `zetFase`, anders zoals altijd. */
  function zetOpenDicht(v: number) {
    if (fasen) return zetFase({ scharnieren: v });
    openStand = v;
    halfOpen = false;
    scharnierStand = {};
  }
  // V845 (0.9.7, stap D; RP3): de schuif Open in het paneel Deellijn is de hoek van helft B. In een beweging met fasen (deksel,
  // helft B, modules) leest en zet zij alleen dat scharnier; de fasen blijven op orde (het deksel gaat eerst af)
  const deellijnHelft = $derived(fasen && !!resultaat.scharnieren?.some((s) => s.id === HELFT_B));
  // zonder eigen stand (de inhoud kwam erbij terwijl de toren open stond): het deel van de schuif, zoals 3D het toont
  const hoekDeel = (id: string) => (scharnierHoeken(resultaat.scharnieren ?? [], openStand)[id] ?? 0) / (resultaat.scharnieren?.find((s) => s.id === id)?.hoek || 1);
  const deellijnOpen = $derived(deellijnHelft ? (scharnierStand[HELFT_B] ?? hoekDeel(HELFT_B)) : openStand);
  const zetDeellijnOpen = (v: number) => (deellijnHelft ? zetFase({ scharnier: { [HELFT_B]: v } }) : zetOpenDicht(v));
  /** TO2 (a), V565 (V577): het deksel van de toren (een dekseltje, een valse bodem) is na zijn fase af: uit beeld. */
  const af = $derived(fasen ? afInStand(resultaat, { lades: ladeStand, scharnieren: scharnierStand }) : []);
  /** ZN3 (V557, V577): de koppen van de splitpennen op de armen van de zwenkniveaus. */
  const splitpenDelen = $derived(vrij ? [] : splitpenBlokken(resultaat));
  function sleep3d(b: Blok3D, delta: number, klaar: boolean, fijn: boolean) {
    const seg = b.segment ? resultaat.segmenten[b.segment] : undefined;
    if (!seg || !b.greep || !b.segment) return;
    sleepStart ??= $state.snapshot(seg.vakindeling) as Vakindeling;
    const regels = {
      vmin: staat.ontwerp.instellingen.vmin ?? standaardInstellingen.vmin,
      vmax: staat.ontwerp.instellingen.vmax ?? standaardInstellingen.vmax,
    };
    const r = sleepSchot(sleepStart, seg.netto, seg.maten.ts, regels, b.greep, delta, fijn);
    if (modulair) {
      // MA7: de vakindeling van een modulaire ruimte staat in de boom
      const na = zetVakindeling($state.snapshot(staat.ontwerp) as Ontwerp, b.segment, r.vakindeling);
      if (isWeigering(na)) toonWeigering(na);
      else staat.ontwerp = na;
    } else {
      staat.ontwerp.segmenten ??= {};
      staat.ontwerp.segmenten[b.segment] = { ...(staat.ontwerp.segmenten[b.segment] ?? {}), vakindeling: r.vakindeling };
    }
    staat.segment = b.segment;
    if (klaar) sleepStart = null;
  }

  /** `segment`: het segment dat direct gekozen is (V652: de Vakkenbak uit het menu begint, ook omgezet, met zijn bak). */
  export function nieuw(o: Ontwerp, segment: string | null = o.template === "o1" ? "bak" : null) {
    // MP7: een nieuw ontwerp krijgt het standaardprofiel
    staat.ontwerp = pasProfielToe(o, standaardVoorNieuw());
    // H12.3 punt 1: bij O1 is het segment direct gekozen
    staat.segment = segment;
    staat.bovenaanzicht = false;
    openStand = 0;
    scharnierStand = {};
    ladeStand = {};
    alles = 0;
    staat.dekselOpen = 0;
    staat.weergave = "3d";
    staat.fout = null;
    gekozenDeel = null;
    // stap D (V580): niets van het vorige ontwerp blijft staan (het vlak onder de muis, de romp, de weigering)
    zweef = null;
    werkRomp = null;
    alleenRomp = false;
    weigering = null;
    ontwerpNr++;
    if (vrij) selectie = null;
    // OM3: Nieuw wist de geschiedenis
    geschiedenis.wis(ontwerpTekst());
  }

  // ---------------------------------------------------------------- 6.3 gereedschap
  type Gereedschap = "kiezen" | "penseel" | "pipet" | "gum" | "draaien" | "sluiting" | "deellijn" | "vakken" | "meten" | "vrij" | "niveau" | "bak" | "lade" | "klep" | "deur" | "greep" | "inzet" | "plateau" | "dikte";
  const GEREEDSCHAP: [Gereedschap, string, string][] = [
    ["kiezen", "selection", "V"],
    ["penseel", "penseel", "B"],
    ["pipet", "pipet", "I"],
    ["gum", "eraser", "E"],
    ["draaien", "papier-draaien", "R"],
    ["sluiting", "sluiting", "P"],
    ["deellijn", "deellijn", "D"],
    ["vakken", "vakken", "W"],
    ["meten", "meten", "Q"],
    ["vrij", "vrij", "F"],
  ];
  // H27, MU1: onder een scheidingslijn: Niveau (N) en Bak (K), alleen bij een modulaire doos; bouwplan 0.8.6, MU15,
  // MU16, MU18, MU19: Lade (L), Klep (C), Deurtje (U) en Greep (G)
  const GEREEDSCHAP_MODULAIR: [Gereedschap, string, string][] = [
    ["niveau", "niveau", "N"],
    ["bak", "bak", "K"],
    ["lade", "lade", "L"],
    ["klep", "klep", "C"],
    ["deur", "deur", "U"],
    ["greep", "greep", "G"],
    // bouwplan 0.8.7, MU34: Inzet (X)
    ["inzet", "inzet", "X"],
    // H27.27, BE1 (0.9.4): Plateau (Z)
    ["plateau", "plateau", "Z"],
    // H27.23, DI5, V302 (bouwplan 0.9, 0.9.2): Dikte (A)
    ["dikte", "b-dikte", "A"],
  ];
  const IS_MODULAIR_GEREEDSCHAP = (id: Gereedschap) => GEREEDSCHAP_MODULAIR.some(([g]) => g === id);
  /** MU14: ?proef=1 (ook de grepen van stap K, GREPEN_PROEF) */
  const PROEF = typeof location === "undefined" ? false : proefAan(location.search);
  // bouwplan 0.8.6, MU14 (AR4): het venster leest het register; een module met de status proef alleen met ?proef=1
  const ZICHTBAAR_MODULAIR: readonly string[] = zichtbareGereedschappen(PROEF);
  const MODULAIR_ZICHTBAAR = GEREEDSCHAP_MODULAIR.filter(([id]) => ZICHTBAAR_MODULAIR.includes(id));
  const TOETS_GEREEDSCHAP: Record<string, Gereedschap> = Object.fromEntries([...GEREEDSCHAP, ...GEREEDSCHAP_MODULAIR].map(([id, , k]) => [k.toLowerCase(), id]));
  let keuze = $state<Gereedschap>("kiezen");
  /** H27.23, DI5: het doel van het gereedschap Dikte (de cel en wat erin). */
  let dikteKeuze = $state<ReturnType<typeof dikteDoel>>(undefined);
  /** Penseel en Gum volgen staat.penseel (het palet zet hem ook); Vrij boetseren is een modus (GR5). */
  const gereedschap = $derived<Gereedschap>(
    vrij ? "vrij" : staat.penseel === GUM ? "gum" : staat.penseel ? "penseel" : keuze === "penseel" || keuze === "gum" ? "kiezen" : keuze,
  );
  // GP5 (0.9.6, stap D; V581): met het gereedschap Greep is een klik op het lusje zelf een klik met Greep (de greep van
  // die lade wisselt): het lusje is dan niet te verslepen (SG3), anders slikt het slepen de klik in
  const sluitBeeld = $derived(
    staat.ontwerp.template === "modulair" && gereedschap === "greep"
      ? sluitDelen.map((b): Blok3D => {
          if (b.sleep?.soort !== "lusje") return b;
          const { sleep: _sleep, ...rest } = b;
          return rest;
        })
      : sluitDelen,
  );
  let laatstePapier: string | null = null;
  $effect(() => {
    if (staat.penseel && staat.penseel !== GUM) laatstePapier = staat.penseel;
  });
  // GR2: Deellijn alleen bij d2, d3, de bakkentoren en (V652, V830) de modulaire toren: `heeftDeellijn`; Vakken alleen met een segment; Sluiting alleen met een sluiting
  // H28, MG5a, MG8 (MM7): de magneten zijn verstopt; 3D toont ze alleen met het gereedschap Sluiting of "Scharnieren tonen"
  // MG12 (MM10): met het gereedschap Sluiting is een magneet in de voorwand te slepen, in x en y
  const magneetDelen = $derived(
    !vrij && (gereedschap === "sluiting" || scharnierAan)
      ? magneetBlokken(resultaat).map((b): Blok3D => {
          const n = /^magneet(\d+)$/.exec(b.id);
          return n && gereedschap === "sluiting" ? { ...b, sleep: { soort: "magneet", sleutel: Number(n[1]) - 1, as: 0, as2: 1, begin: 0 } } : b;
        })
      : [],
  );
  // MU41 (bouwplan 0.8.7): de magneten van de ladevangers, zoals die van de basis: alleen met Sluiting of "Scharnieren
  // tonen"; met Sluiting te slepen over de achterkant van de lade (x langs de wand, y omhoog)
  const vangerDelen = $derived(
    !vrij && (gereedschap === "sluiting" || scharnierAan)
      ? vangerBlokken(resultaat).map((b): Blok3D => {
          const n = /^vanger(\d+)\.(\d+)l?$/.exec(b.id);
          // de ids tellen vanaf 1 (vanger1.1); de sleutel vanaf 0: "vanger.paar"
          const v = n ? resultaat.vangers?.[Number(n[1]) - 1] : undefined;
          // MU41 (stap I): langs de assen van het paar (een klep ligt plat: x en z; een deurtje staat: langs de wand en y)
          return n && v && gereedschap === "sluiting" ? { ...b, sleep: { soort: "vanger", sleutel: `${Number(n[1]) - 1}.${Number(n[2]) - 1}`, as: vangerAssen(v).a, as2: vangerAssen(v).h, begin: 0 } } : b;
        })
      : [],
  );
  /** H17.1, V652: de deellijn van een toren (de Bakkentoren of de modulaire toren): de diagonaal; de keuze is de scharnierhoek. */
  const torenDeellijn = $derived(staat.ontwerp.template === "bakkentoren" || (staat.ontwerp.template === "modulair" && heeftDeellijn(staat.ontwerp)));
  const heeftVakken = $derived(Object.keys(resultaat.segmenten).length > 0);
  // MU41: ook een modulaire doos met een lade (de ladevanger)
  // Bouwplan 0.9, ronde 0.9.0 (besluit 4 bij STOP 2): ook een modulaire doos met de basis Magneetdoos, zoals de
  // template Magneetdoos (magneten, folie of pen en lus zijn daar met dit gereedschap te slepen)
  const heeftSluiting = $derived(!!resultaat.sluiting || !!templateInfo(staat.ontwerp.template).sluitingKeuze || sluitDelen.length > 0 || staat.ontwerp.template === "magneetdoos" || (!!staat.ontwerp.modulair && BASIS[staat.ontwerp.modulair.basis].template === "magneetdoos") || (!!staat.ontwerp.modulair && !!(resultaat.modulair?.lades?.length || resultaat.modulair?.kleppen?.length || resultaat.modulair?.deuren?.length)));
  function grijsVan(id: Gereedschap): string | null {
    if (vrij && id !== "kiezen" && id !== "vrij") return t("box.gr.inVrij");
    // MU1 (besluit B8): Vrij boetseren is grijs bij een modulaire doos; Niveau en Bak bestaan alleen daar
    // V648, V832: uitzetten mag altijd (een bestand in de vrije modus blijft er anders in)
    if (id === "vrij" && modulair && !vrij) return t("box.gr.vrijModulair");
    if (IS_MODULAIR_GEREEDSCHAP(id) && !modulair) return t("box.gr.alleenModulair");
    if (id === "deellijn" && !heeftDeellijn(staat.ontwerp)) return t(modulair ? "box.gr.alleenToren" : "box.gr.nietBijTemplate");
    if (id === "vakken" && !heeftVakken) return t("box.gr.geenVakken");
    if (id === "sluiting" && !heeftSluiting) return t("box.gr.geenSluiting");
    if (id === "meten") return t("box.gr.nogNiet");
    return null;
  }
  /**
   * 6.4, V652, V830 (0.9.7, stap D): Deellijn in de optiezone: het scharnier. In de modulaire toren is een scharnierhoek
   * die breekt wat er in een bak staat (TO2), geweigerd met de reden bij de muis, zoals elk gereedschap (MB2, V583).
   */
  function deellijnScharnier(naam: string, waarde: number) {
    const fout = modulair ? torenKeuzeTekst($state.snapshot(staat.ontwerp) as Ontwerp, naam, waarde) : null;
    if (fout) return toonTekst(fout);
    staat.ontwerp.parameters[naam] = { waarde, bron: "gebruiker", status: "vastgezet" };
  }
  /** 6.4: Deellijn in de optiezone: de voorbeelden (zoals het Deellijnpaneel: alleen bij d3, het vooraanzicht). */
  function deellijnVoorbeeld(k: "standaard" | "horizontaal" | "hoekTotHoek") {
    const o = staat.ontwerp;
    const v = voorbeelden(o.parameters.H?.waarde ?? 0)[k];
    o.parameters.a = { waarde: v.a, bron: "gebruiker", status: "vastgezet" };
    o.parameters.b = { waarde: v.b, bron: "gebruiker", status: "vastgezet" };
  }
  function kiesGereedschap(id: Gereedschap, vasthouden = false) {
    if (grijsVan(id)) return;
    // MU14: een gereedschap van een verborgen proefmodule is ook met de sneltoets niet te kiezen
    if (IS_MODULAIR_GEREEDSCHAP(id) && !ZICHTBAAR_MODULAIR.includes(id)) return;
    if (id === "vrij") {
      wisselVrij();
      return;
    }
    keuze = id;
    // EG2 (V579): een gereedschap kiezen stopt het plaatsen van een eigen module
    stopPlaatsen();
    // MU4 (MB3): dubbelklik op het gereedschap houdt het vast
    vast = vasthouden && (id === "niveau" || id === "bak");
    // MU15, MU16, GP5: Lade, Klep en Greep blijven staan (nog een klik: de volgende wand, rand of greep)
    celGeest = null;
    weigering = null;
    draaiPopup = null;
    if (id === "penseel") {
      const bestaat = (x: string | null) => !!x && !!staat.ontwerp.papiersoorten?.some((p) => p.id === x);
      if (!staat.penseel || staat.penseel === GUM) staat.penseel = bestaat(laatstePapier) ? laatstePapier : (penseelVoorToets(staat.ontwerp, "1") ?? null);
    } else if (id === "gum") staat.penseel = GUM;
    else staat.penseel = null;
    if (id === "vakken") {
      staat.bovenaanzicht = true;
      if (!staat.segment || !resultaat.segmenten[staat.segment]) staat.segment = Object.keys(resultaat.segmenten)[0] ?? null;
    }
    // 6.4 (keuze, SP6): de opties van Sluiting, Deellijn en Vakken staan in hun groep in Eigenschappen; die gaat open
    if (id === "sluiting" || id === "deellijn" || id === "vakken") {
      if (!vensters.eigenschappen) wissel("eigenschappen");
      kiesVlak = { vlak: id, n: (kiesVlak?.n ?? 0) + 1 };
    }
  }

  // ---------------------------------------------------------------- H27 (bouwplan 0.8.5, MU1–MU10): de modulaire doos
  const PEN_LENGTE = SLUITPEN.lengte;
  const modulair = $derived(staat.ontwerp.template === "modulair");
  /** MU5: de gekozen cel (pad, MA6) */
  let gekozenCel = $state<string | null>(null);
  /** RP1 (0.9.6, stap D; V574): de romp waarin gewerkt wordt (null = de eerste); alleen bij een doos met meer rompen. */
  let werkRomp = $state<string | null>(null);
  /** De romp waarin gewerkt wordt, voor code die boven deze regel staat (Maten tonen). */
  function rompNu(): string | null {
    return werkRomp;
  }
  /** RP1 (stap D): alleen de romp waarin gewerkt wordt in beeld (de rompen van de toren en de zwenkniveaus liggen op elkaar). */
  let alleenRomp = $state(false);
  /** MB3: het gereedschap blijft staan na een klik */
  let vast = $state(false);
  /** MB1: de geest vóór de klik */
  let celGeest = $state<{ nieuw: Blok3D[]; weg: Blok3D[]; rood?: Blok3D } | null>(null);
  /** MB2: de weigering bij de muis, met reden en remedie */
  let weigering = $state<{ tekst: string; x: number; y: number } | null>(null);
  /** MU9: de schuif Uit elkaar (0 … 1) */
  let uit = $state(0);
  /** K7, MU27 (bouwplan 0.8.6, stap L): de schuif Doorsnede (0 = geen, 1 = tot de achterwand); alleen de weergave */
  let doorsnede = $state(0);
  /** MU13: de naam van de laatste handeling op de opbouw */
  let celNaam = "";
  // H27, MU10: de netto maat van de gekozen cel staat op het model (lengte, breedte, hoogte)
  const celMaatlijnen = $derived.by(() => {
    if (vrij || !gekozenCel || !resultaat.modulair || uit !== 0) return [];
    let lijnen = celMaten(resultaat, gekozenCel);
    // RP3 (0.9.6, stap D; V580, O-096-13): de romp van de cel staat open (een zwenkbak naast de doos, een romp van de
    // ladetoren 90° gedraaid, een bak van helft B): de maatlijnen gaan mee met de romp (dezelfde matrix als haar bodem)
    if (meerRompen(staat.ontwerp)) {
      const romp = rompVanPad(staat.ontwerp, gekozenCel);
      const anker = resultaat.blokken.find((b) => rompVanBlok(staat.ontwerp, b) === romp && celVanBlok(staat.ontwerp, resultaat, b.id, b.volgt) === undefined);
      const per = Object.keys(scharnierStand).length ? { scharnieren: scharnierStand } : {};
      const m = anker ? standMatrices(resultaat, { open: openStand, lades: {}, deksel: 0, ...per }).get(anker.id) : undefined;
      if (m) lijnen = lijnen.map((l) => ({ ...l, van: matPunt(m, l.van), naar: matPunt(m, l.naar) }));
    }
    return lijnen.map((m) => ({ maat: m as Maat, actief: true, tekst: maatTekst(m as Maat) }));
  });
  let weigerKlok: ReturnType<typeof setTimeout> | undefined;

  // ---------------------------------------------------------------- H27, MU11 (AR9): controle tijdens het ontwerpen
  /** De ontwerpen van 0.8.5: hun handleiding staat in de matrix op 0 fouten (MT2). De oudere kaarten volgen hun nullijn (D4). */
  const controleAan = $derived(modulair || staat.ontwerp.template === "magneetdoos");
  let controle = $state<ControleStaat | null>(null);
  let controleur: ReturnType<typeof maakControle<ControleVraag>> | null = null;
  /** De fout die de volgende klik kiest. */
  let foutNr = 0;
  $effect(() => {
    if (!controleAan) {
      controle = null;
      return;
    }
    // de kern heeft geen DOM: `maakBeeldmodel` en de beeldcontrole draaien in een web worker, naast het tekenen
    const nieuweWerker = (): Worker => {
      const w = new Worker(new URL("./handleiding.worker.ts", import.meta.url), { type: "module" });
      w.onmessage = (e: MessageEvent<ControleUitkomst>) => (e.data.mislukt ? c.mislukt(e.data.nr) : c.antwoord(e.data.nr, e.data));
      w.onerror = () => (controle = { soort: "onbekend", fouten: [], bekend: 0, ms: 0 });
      return w;
    };
    // SD19 (bouwplan 0.8.8): een wijziging tijdens het rekenen stopt de worker; de nieuwe start tijdens de rust
    const c = maakControle<ControleVraag>({
      stuur: (nr, vraag) => werker.postMessage({ ...vraag, nr }),
      meld: (s) => ((controle = s), (foutNr = 0)),
      breekAf: () => {
        werker.terminate();
        werker = nieuweWerker();
      },
    });
    let werker = nieuweWerker();
    controleur = c;
    return () => {
      c.stop();
      werker.terminate();
      controleur = null;
    };
  });
  $effect(() => {
    // na elke wijziging van het ontwerp (of van de taal: BC22 telt regels tekst): 400 ms rust, dan de vraag
    const vraag: ControleVraag = { nr: 0, ontwerp: $state.snapshot(staat.ontwerp) as Ontwerp, taal: taal.huidig };
    if (controleAan) untrack(() => controleur?.wijzig(vraag));
  });
  const controleTekst = $derived(
    !controle
      ? ""
      : controle.soort === "fout"
        ? controle.fouten.length === 1
          ? t("box.status.handleidingFout")
          : vul(t("box.status.handleidingFouten"), { n: String(controle.fouten.length) })
        : t(({ goed: "box.status.handleidingGoed", bezig: "box.status.handleidingBezig", onbekend: "box.status.handleidingOnbekend" } as const)[controle.soort]),
  );
  const controleTip = $derived.by(() => {
    if (!controle) return "";
    // SD5 (bouwplan 0.8.8): de rekentijd van het oordeel staat in de tooltip (niet alleen in `data-ms`)
    const tijd = controle.soort === "goed" || controle.soort === "fout" ? [vul(t("box.status.rekentijd"), { ms: String(Math.round(controle.ms)) })] : [];
    if (controle.soort !== "fout") return [t(({ goed: "box.status.handleidingGoedTip", bezig: "box.status.handleidingBezigTip", onbekend: "box.status.handleidingOnbekendTip" } as const)[controle.soort]), ...tijd].join(" · ");
    const regels = controle.fouten.slice(0, 5).map((f) => (f.stap ? vul(t("box.status.handleidingRegel"), { stap: String(f.stap), beeld: f.beeld ?? "", code: f.code }) : vul(t("box.status.handleidingRegelKaal"), { code: f.code })));
    return [...regels, ...(controle.fouten.length > 5 ? ["…"] : []), t("box.status.handleidingFoutTip"), ...tijd].join(" · ");
  });
  /** MU11: een klik kiest de cel van de volgende fout (geen cel = de basisdoos); zonder fout opent de Bouwvolgorde. */
  function kiesFout(): void {
    if (controle?.soort !== "fout") return wissel("bouwvolgorde");
    const f = controle.fouten[foutNr % controle.fouten.length]!;
    foutNr++;
    gekozenCel = f.cel && cellen.some((c) => c.pad === f.cel) ? f.cel : null;
  }
  const cellen = $derived(resultaat.modulair?.cellen ?? []);
  $effect(() => {
    // een cel die niet meer bestaat (gum, ongedaan maken, een andere template) is niet meer gekozen
    if (gekozenCel && !cellen.some((c) => c.pad === gekozenCel)) gekozenCel = null;
    // RP1: een romp die er niet meer is (minder lagen, een andere basis, of niet gebouwd: ZN2) is niet meer gekozen
    if (werkRomp && (!rompChips.some((r) => r.romp === werkRomp) || !rompGebouwd(werkRomp))) werkRomp = null;
    // ZN2 (V580): de statusbalk noemt geen romp die niet gebouwd is (het gekozen segment gaat terug naar de eerste romp)
    if (staat.segment && rompChips.some((r) => r.romp === staat.segment) && !rompGebouwd(staat.segment) && rompChips[0] && resultaat.segmenten[rompChips[0].romp]) staat.segment = rompChips[0].romp;
    if (alleenRomp && !rompChips.length) alleenRomp = false;
    if (!modulair && IS_MODULAIR_GEREEDSCHAP(keuze)) keuze = "kiezen";
    // V830: een ontwerp zonder deellijn (een andere basis) heeft het gereedschap Deellijn niet meer
    if (keuze === "deellijn" && !heeftDeellijn(staat.ontwerp)) keuze = "kiezen";
    if (uit > 0 && uitElkaarWeg(resultaat) === 0 && openDeel(resultaat) === 0.25 && !uitRompen) uit = 0;
  });
  // MU20 (bouwplan 0.8.6): ook de lade, het dek, het dekseltje, de klep, het lipje en de knop; stap J: het deurtje en zijn aanslag
  // bouwplan 0.8.7, MU34: ook de inzet (de gum haalt haar weg)
  const MODULE_GROEPEN: readonly (string | undefined)[] = [GROEP_LOSSE_BAK, GROEP_LUS, GROEP_STEUN, GROEP_DEK, GROEP_LADE, GROEP_LIPJE, GROEP_KNOP, GROEP_AANSLAG, GROEP_INZET, GROEP_PLATEAU];
  const isModuleBlok = (b: Blok3D) => MODULE_GROEPEN.includes(b.groep) || celVanBlok(staat.ontwerp, resultaat, b.id, b.volgt) !== undefined;
  /** MU1–MU3, MU15, MU16, MU19, MU31: het gereedschap dat een klik op dit blok op een cel toepast (null = een ander gereedschap). */
  function gereedschapOp(b: Blok3D | null): CelGereedschap | null {
    if (!modulair || vrij) return null;
    if (gereedschap === "niveau") return { soort: "niveau" };
    if (gereedschap === "bak") return { soort: "bak" };
    // MU15, MR26: zonder kant de volgende buitenwand
    if (gereedschap === "lade") return { soort: "lade" };
    // MU16, MU19, MU31: de keuze hangt af van de plaats van de klik (celActie)
    if (gereedschap === "klep") return { soort: "dek", dek: { soort: "klep" } };
    // MU18: zonder kant de volgende buitenwand; op een verticale rand van het deurtje de scharnierzijde (celActie)
    if (gereedschap === "deur") return { soort: "deur" };
    if (gereedschap === "greep") return { soort: "greep" };
    // MU34: een inzet zonder uitsnede in de cel (IZ11, IZ12)
    if (gereedschap === "inzet") return { soort: "inzet" };
    // H27.27, BE1: een plateau (bed, 3 lagen) in de cel; type, lagen en voorwerp in Eigenschappen › Plateau
    if (gereedschap === "plateau") return { soort: "plateau" };
    // MU41: Sluiting op een lade: de ladevanger aan of uit (op een ander deel: het gereedschap van de basis)
    if (gereedschap === "sluiting") {
      const pad = b ? celVanBlok(staat.ontwerp, resultaat, b.id, b.volgt) : undefined;
      return pad && vangerKeuzes(staat.ontwerp, pad) ? { soort: "magneet" } : null;
    }
    if (gereedschap === "vakken") return { soort: "vakken", bewerking: { soort: "vak-erbij", rij: 0 } };
    // MU1: Gum op een bak of een steun haalt de module weg; Shift + klik (en elk ander vlak) = niet bekleden (PS4)
    if (gereedschap === "gum" && b && isModuleBlok(b) && !muis.shift) return { soort: "gum" };
    return null;
  }
  /** De cel waarop het gereedschap werkt: de gekozen cel als die onder de muis ligt, anders de binnenste (MU5). */
  function celVoor(gr: CelGereedschap, b: Blok3D, lijst: string[]): string | undefined {
    // MU20: de cel van de module onder de muis (een lade, een dek, een klep …)
    const eigen = celVanBlok(staat.ontwerp, resultaat, b.id, b.volgt);
    if ((gr.soort === "gum" || gr.soort === "greep" || gr.soort === "deur" || gr.soort === "magneet") && eigen) return eigen;
    if (gr.soort === "gum" && b.groep !== GROEP_STEUN && b.segment && cellen.some((c) => c.pad === b.segment)) return b.segment;
    // MU19: van de cellen onder de muis de eerste met een greep
    if (gr.soort === "greep") return greepCel(staat.ontwerp, gekozenCel && lijst.includes(gekozenCel) ? [gekozenCel, ...lijst] : lijst);
    return gekozenCel && lijst.includes(gekozenCel) ? gekozenCel : lijst[0];
  }
  /**
   * Wat een klik met het gereedschap doet: het gereedschap en de cel (door `pasToe`), of (Vakken op een ruimte, MU31)
   * alleen het segment van de groep Vakken. MU16: de rand onder de muis is de scharnierzijde; GP5: de volgende greep.
   */
  function celActie(b: Blok3D, punt: [number, number, number], alt: boolean): { gr: CelGereedschap; pad: string } | { segment: string } | null {
    const plan = resultaat.modulair;
    const gr = gereedschapOp(b);
    if (!gr || !plan) return null;
    const o = staat.ontwerp;
    const lijst = cellenOnderRomp(o, plan, punt[0], punt[2], werkRomp, rompVanBlok(o, b));
    if (gr.soort === "vakken") {
      // MU31: op een steun of richel: de cel die hij draagt (het niveau eronder); anders de cel onder de muis
      const pad = greepEigenaar(staat.ontwerp, resultaat, b.id) ?? celVoor(gr, b, lijst);
      if (pad === undefined) return null;
      const doel = vakkenDoel(o, pad, alt);
      // de ruimte (zoals 0.8.5) of een cel die al vakken heeft: alleen kiezen
      // RP1: de ruimte van een romp heet naar de romp ("bak", "laag2", "zwenkLinks")
      if (padZonderRomp(doel) === "" || resultaat.segmenten[doel]) return { segment: segmentVanPad(o, doel) };
      return { gr, pad: doel };
    }
    // LR1, V459 (0.9.5): Bak op een cel met een lade (de lade onder de muis of de gekozen cel; vroeger geweigerd,
    // celLade), of Niveau op de bodem in de lade, maakt de ruimte van de lade: de cel in de lade onder de muis. Heeft
    // de lade al een ruimte, dan liggen haar cellen in `lijst`. Niveau op een andere plek van de cel: zoals vroeger.
    const lade = gr.soort === "bak" || (gr.soort === "niveau" && b.code.startsWith("LB")) ? celVanBlok(staat.ontwerp, resultaat, b.id, b.volgt) : undefined;
    const ladeDoel = lade ? ladeRuimteDoel(o, resultaat, lade, punt[0], punt[2]) : undefined;
    if (ladeDoel) return { gr, pad: ladeDoel };
    const pad = celVoor(gr, b, lijst);
    if (pad === undefined) return null;
    if (gr.soort === "bak") {
      const doel = ladeRuimteDoel(o, resultaat, pad, punt[0], punt[2]);
      if (doel) return { gr, pad: doel };
    }
    if (gr.soort === "greep") {
      // GP5 (0.9.6, stap D; V578, O-096-8): een klik op een deel van deze cel (de lade of de losse bak, het deurtje, het
      // dek) wisselt de greep van dat deel; een klik ernaast: het eerste deel van de cel, zoals altijd
      const doel = celVanBlok(o, resultaat, b.id, b.volgt) === pad ? greepDoelVanBlok(o, resultaat, b.id, b.volgt) : undefined;
      const volgende = volgendeGreep(o, pad, PROEF, doel);
      return volgende ? { gr: volgende, pad } : null;
    }
    if (gr.soort === "dek") return { gr: klepGereedschap(o, pad, "klep", klepKant(o, resultaat, pad, punt[0], punt[2]) ?? "achter"), pad };
    // MU18: een klik op het deurtje zelf, bij een verticale rand: die rand is de scharnierzijde
    if (gr.soort === "deur") return { gr: deurGereedschap(o, pad, celVanBlok(staat.ontwerp, resultaat, b.id, b.volgt) === pad ? deurRand(o, resultaat, pad, punt, b.id) : undefined), pad };
    return { gr, pad };
  }
  /** 27.31, SI1, SI3 (0.9.6, stap D; V559, V578): wat een gereedschap mee weghaalde (het etiketvak, de vulling): niets verandert stil. */
  let sierMelding = $state<{ tekst: string; x: number; y: number } | null>(null);
  let sierKlok: ReturnType<typeof setTimeout> | undefined;
  function toonWeigering(w: Weigering) {
    toonTekst(weigerTekst(w));
  }
  function toonTekst(tekst: string) {
    sierMelding = null;
    weigering = { tekst, x: muis.x, y: muis.y };
    clearTimeout(weigerKlok);
    weigerKlok = setTimeout(() => (weigering = null), 6000);
  }
  /** MK4: één weg naar het ontwerp: `pasToe`. Een weigering verandert niets (MB2). MU13: één stap Ongedaan maken. */
  function doeCel(gr: CelGereedschap, pad: string, naam: string): boolean {
    const voor = $state.snapshot(staat.ontwerp) as Ontwerp;
    const na = pasToe(voor, gr, pad);
    celGeest = null;
    wijsSleutel = "";
    if (isWeigering(na)) {
      toonWeigering(na);
      return false;
    }
    weigering = null;
    // SI1, SI3 (V559, V578): het etiketvak of de vulling ging mee weg: de melding bij de muis (de basis: in Eigenschappen, RP6)
    const weg = gr.soort === "basis" ? [] : pasToeMeldingen(voor, gr, pad);
    clearTimeout(sierKlok);
    sierMelding = weg.length ? { tekst: weg.map((m) => t(`melding.${m.code}` as Sleutel)).join(" "), x: muis.x, y: muis.y } : null;
    if (sierMelding) sierKlok = setTimeout(() => (sierMelding = null), 12000);
    // de wijziging die nog wacht, eerst vastleggen: elke handeling is haar eigen stap
    geschiedenis.vastleggen();
    celNaam = naam;
    // H16.2: een nieuw vlak (een losse bak) krijgt het standaardpapier
    staat.ontwerp = vulBekleding(na);
    // RP1 (stap D): wie in een romp werkt, blijft in die romp
    // (een maat of keuze van de hele doos, pad "": de romp blijft gekozen)
    if (meerRompen(na) && gr.soort !== "basis" && pad !== "") werkRomp = rompVanPad(na, pad);
    void tick().then(() => geschiedenis.vastleggen());
    return true;
  }
  let wijsSleutel = "";
  /** MU4 (MB1): de geest: het gereedschap op een kopie van het ontwerp; de blokken die anders zijn. */
  function opWijs(raak: { blok: Blok3D; punt: [number, number, number] } | null) {
    if (plaatsMod) return wijsModule(raak);
    const actie = raak ? celActie(raak.blok, raak.punt, false) : null;
    const gr = actie && "gr" in actie ? actie.gr : null;
    const pad = actie && "gr" in actie ? actie.pad : undefined;
    // bouwplan 0.8.6, B6 (MU20, O9): de statusbalk noemt wat de gum weghaalt
    const gumNu = gr?.soort === "gum" && pad ? gumDoel(staat.ontwerp, pad) : null;
    const gc = gumNu ? cellen.find((x) => x.pad === pad) : undefined;
    gumZweef = gumNu ? vul(t(`box.gum.${gumNu}`), { cel: vul(t("box.cel.kruimel"), { vak: String(gc?.vak ?? 1), niveau: String((gc?.niveau ?? 0) + 1) }) }) : "";
    if (!gr || !pad || uit > 0) {
      wijsSleutel = "";
      celGeest = null;
      return;
    }
    const sleutel = `${JSON.stringify(gr)}:${pad}`;
    if (sleutel === wijsSleutel) return;
    wijsSleutel = sleutel;
    const uitkomst = geestVan($state.snapshot(staat.ontwerp) as Ontwerp, gr, pad);
    if (isWeigering(uitkomst)) {
      celGeest = null;
      return;
    }
    const weg = new Set(uitkomst.weg);
    celGeest = { nieuw: gr.soort === "gum" ? [] : uitkomst.nieuw, weg: resultaat.blokken.filter((x) => weg.has(x.id)) };
  }
  let gumZweef = $state("");

  // ---------------------------------------------------------------- 27.31, EG2 (V534, V562, V579): een eigen module plaatsen
  /** EG2: de module die met de volgende klik op een cel geplaatst wordt (gekozen in het venster Eigen modules). */
  const plaatsMod = $derived(modulair && !vrij ? plaatsModuleNu() : null);
  function stopPlaatsen() {
    if (eigen.plaats === null) return;
    eigen.plaats = null;
    eigen.zweef = "";
    wijsSleutel = "";
    celGeest = null;
  }
  $effect(() => {
    // EG2: plaatsen gaat met de muis van Kiezen (geen penseel, geen ander gereedschap)
    if (!eigen.plaats) return;
    untrack(() => {
      const id = eigen.plaats;
      if (keuze !== "kiezen" || staat.penseel !== null) kiesGereedschap("kiezen");
      eigen.plaats = id;
      weigering = null;
    });
  });
  $effect(() => {
    // het venster dicht (menu Venster, de knop in Opbouw, het kruisje): het plaatsen stopt (de reden van een weigering staat in het venster)
    if (!eigen.venster && eigen.plaats) untrack(stopPlaatsen);
  });
  /** EG2: de cel onder de muis waar de module komt: de gekozen cel, anders de eerste lege (`moduleDoel`). */
  function modulePad(b: Blok3D, punt: [number, number, number]): string | undefined {
    const plan = resultaat.modulair;
    if (!plan) return undefined;
    return moduleDoel(staat.ontwerp, cellenOnderRomp(staat.ontwerp, plan, punt[0], punt[2], werkRomp, rompVanBlok(staat.ontwerp, b)), gekozenCel);
  }
  /** V835: de cel als een rood vlak in de geest (0,5 binnen haar wanden, zodat het vlak niet in het karton ligt). */
  function rodeCel(pad: string): typeof celGeest {
    const c = cellen.find((x) => x.pad === pad);
    if (!c) return null;
    const min = c.min.map((w) => w + 0.5) as [number, number, number];
    const max = c.max.map((w) => w - 0.5) as [number, number, number];
    return { nieuw: [], weg: [], rood: { id: `cel:${pad}`, code: "", groep: "cel", materiaal: "karton", min, max } };
  }
  /** EG2, MU4 (MB1): de geest van de module vóór de klik; kan het niet, dan staat de reden en de remedie in het venster. */
  function wijsModule(raak: { blok: Blok3D; punt: [number, number, number] } | null) {
    const m = plaatsMod;
    const pad = raak && m ? modulePad(raak.blok, raak.punt) : undefined;
    if (!m || pad === undefined || uit > 0) {
      wijsSleutel = "";
      celGeest = null;
      eigen.zweef = "";
      return;
    }
    const sleutel = `module:${m.id}:${pad}`;
    if (sleutel === wijsSleutel) return;
    wijsSleutel = sleutel;
    const uitkomst = moduleGeest($state.snapshot(staat.ontwerp) as Ontwerp, $state.snapshot(m) as typeof m, pad);
    if (isWeigering(uitkomst)) {
      // EG2, MB2 (0.9.7, stap D; V835, O-096-21): de cel die weigert, wordt rood; de reden staat in het venster
      celGeest = rodeCel(pad);
      eigen.zweef = weigerTekst(uitkomst);
      return;
    }
    eigen.zweef = "";
    const weg = new Set(uitkomst.weg);
    celGeest = { nieuw: uitkomst.nieuw, weg: resultaat.blokken.filter((x) => weg.has(x.id)) };
  }
  /**
   * EG2 (MR22, ME1): de klik zet de module in de cel: `plaatsModule` speelt de gereedschappen na op een kopie. Eén
   * weigering weigert de hele module (reden en remedie bij de muis; er verandert niets). Eén stap in Ongedaan maken.
   */
  function doePlaats(pad: string): boolean {
    const m = plaatsMod;
    if (!m) return false;
    const voor = $state.snapshot(staat.ontwerp) as Ontwerp;
    const na = plaatsModule(voor, $state.snapshot(m) as typeof m, pad);
    celGeest = null;
    wijsSleutel = "";
    if (isWeigering(na)) {
      toonWeigering(na);
      eigen.zweef = weigerTekst(na);
      return false;
    }
    weigering = null;
    geschiedenis.vastleggen();
    celNaam = t("box.module.plaatsen");
    // H16.2: een nieuw vlak (een losse bak) krijgt het standaardpapier
    staat.ontwerp = vulBekleding(na);
    if (meerRompen(na)) werkRomp = rompVanPad(na, pad);
    gekozenCel = pad;
    void tick().then(() => geschiedenis.vastleggen());
    // MB3: na één keer plaatsen terug naar Kiezen
    stopPlaatsen();
    return true;
  }
  let laatsteCelKlik: { x: number; y: number } | null = null;
  /** MU5: klik = de binnenste cel; Alt + klik = de cel eromheen; nog een klik op dezelfde plaats = de volgende cel eronder. */
  function kiesCelBijKlik(lijst: string[], alt: boolean) {
    if (!lijst.length) {
      gekozenCel = null;
      return;
    }
    if (alt) {
      gekozenCel = ouderCel(gekozenCel && lijst.includes(gekozenCel) ? gekozenCel : lijst[0]!) ?? lijst[0]!;
    } else {
      const zelfde = laatsteCelKlik && Math.hypot(muis.x - laatsteCelKlik.x, muis.y - laatsteCelKlik.y) < 4;
      const i = zelfde && gekozenCel ? lijst.indexOf(gekozenCel) : -1;
      gekozenCel = lijst[(i + 1) % lijst.length]!;
    }
    if (gekozenCel && meerRompen(staat.ontwerp)) werkRomp = rompVanPad(staat.ontwerp, gekozenCel);
    laatsteCelKlik = { x: muis.x, y: muis.y };
  }
  /** MR18: de hoogte van het niveau van een cel (het bovenste niveau heeft er geen). */
  const niveauHoogte = (pad: string): number | undefined => celMaat(staat.ontwerp, pad)?.hoogte;
  /** MU5: het pad van de gekozen cel als kruimels (elke kruimel kiest die cel). */
  const kruimels = $derived.by(() => {
    if (!gekozenCel) return [];
    const delen = gekozenCel.split("/");
    return delen.map((_, i) => {
      const pad = delen.slice(0, i + 1).join("/");
      const c = cellen.find((x) => x.pad === pad);
      return { pad, tekst: vul(t("box.cel.kruimel"), { vak: String(c?.vak ?? 1), niveau: String((c?.niveau ?? 0) + 1) }) };
    });
  });
  const boom = $derived(modulair ? opbouwBomen(staat.ontwerp) : null);
  /** RP1 (stap D, V574): de rompen waarin gewerkt kan worden (leeg bij een doos met één romp). */
  const rompChips = $derived(modulair ? rompKeuzes(staat.ontwerp, werkRomp) : []);
  /** ZN2 (V580): een romp die niet gebouwd is (een kader van de basis is gebroken) heeft geen cel in het plan: niet te kiezen. */
  const rompGebouwd = (romp: string): boolean => cellen.some((c) => rompVanPad(staat.ontwerp, c.pad) === romp);
  /** RP1: een romp kiezen: de volgende klik, de optiezone, Eigenschappen en de groep Vakken gaan over die romp. */
  function kiesRomp(romp: string) {
    werkRomp = romp;
    if (gekozenCel && rompVanPad(staat.ontwerp, gekozenCel) !== romp) gekozenCel = null;
    if (resultaat.segmenten[romp]) staat.segment = romp;
  }
  /** MU8, RP1: het venster Opbouw kiest een cel, of (een pad dat op de tilde eindigt, of leeg) de ruimte van een romp. */
  function kiesInOpbouw(pad: string | null) {
    if (pad !== null && meerRompen(staat.ontwerp)) {
      kiesRomp(rompVanPad(staat.ontwerp, pad));
      gekozenCel = padZonderRomp(pad) === "" ? null : pad;
      return;
    }
    gekozenCel = pad;
  }
  const basis = $derived((staat.ontwerp.modulair ?? STANDAARD_MODULAIR).basis);
  const heeftDeksel = $derived(!!(staat.ontwerp.modulair ?? STANDAARD_MODULAIR).deksel);
  /** H27.25, KT1, KT3: de linten van de klepstoppen in 3D (uit de kern). */
  const linten = $derived(klepstopLinten(resultaat));
  /** MU2: de drager van het gekozen niveau (niveau 1 ligt op de bodem: geen drager) */
  const gekozenNiveau = $derived(gekozenCel && staat.ontwerp.modulair ? celIn(staat.ontwerp, gekozenCel) : undefined);
  const gekozenNr = $derived(cellen.find((c) => c.pad === gekozenCel)?.niveau ?? 0);
  const uitWeg = $derived(modulair ? uitElkaarWeg(resultaat) : 0);
  // MU2: met het gereedschap Niveau is een steun te slepen (langs y): de hoogte van het niveau eronder
  const steunSleep = $derived(
    // DR8 (bouwplan 0.8.6): ook een richel en een dragend schot; de eigenaar komt uit de kern
    modulair && gereedschap === "niveau" ? grepen(staat.ontwerp, resultaat) : null,
  );
  /** De blokken in beeld: MU9 uit elkaar, en de sleepas van een steun. */
  const blokkenInBeeld = $derived.by(() => {
    let lijst = blokken;
    if (steunSleep) lijst = lijst.map((b): Blok3D => (steunSleep.has(b.id) ? { ...b, sleep: { soort: "niveau", sleutel: steunSleep.get(b.id)!, as: 1, begin: 0 } } : b));
    // MU42 (bouwplan 0.8.7): met het gereedschap Klep is het venster te slepen (een hoek) en te schalen (een rand), in x en z
    if (gereedschap === "klep" && resultaat.modulair) {
      lijst = lijst.map((b): Blok3D => (b.stuk && vensterGreep(staat.ontwerp, resultaat, b) ? { ...b, sleep: { soort: "venster", sleutel: b.id, as: 0, as2: 2, begin: 0 } } : b));
    }
    // SI3 (0.9.7, stap D; V836): met Kiezen is het bord van een etiketvak te slepen: langs zijn wand en in de hoogte
    if (gereedschap === "kiezen" && !plaatsMod && resultaat.modulair) {
      lijst = lijst.map((b): Blok3D => (b.groep === GROEP_ETIKET ? { ...b, sleep: { soort: "etiketvak", sleutel: b.id, as: b.max[0] - b.min[0] > b.max[2] - b.min[2] ? 0 : 2, as2: 1, begin: 0 } } : b));
    }
    // RP1 (stap D, V574): "Alleen deze": de delen van de andere rompen en van de basis (wanden, dak, armen) uit beeld
    if (alleenRomp && rompChips.length) {
      const nu = rompChips.find((r) => r.aan)?.romp;
      // stap D (V580): ook de inhoud van de romp (een inzet, een losse bak, een lade: de cel van het blok ligt in de romp)
      const rompVan = (b: Blok3D): string | undefined => {
        const romp = rompVanBlok(staat.ontwerp, b);
        if (romp !== undefined || b.groep === "arm") return romp;
        const cel = celVanBlok(staat.ontwerp, resultaat, b.id, b.volgt);
        return cel !== undefined ? rompVanPad(staat.ontwerp, cel) : undefined;
      };
      lijst = lijst.filter((b) => rompVan(b) === nu);
    }
    return modulair && uitDeel > 0 ? uitElkaar(resultaat, lijst, uitDeel) : lijst;
  });
  // H27.31, RP1 (0.9.6, stap D; V581): het beeld past zich aan bij "Alleen deze" en bij een andere romp terwijl "Alleen
  // deze" aan staat: het kader van de camera op de delen van die romp; uit: weer op het hele model
  let kaderRomp: string | null = null;
  $effect(() => {
    const nu = alleenRomp && rompChips.length ? (rompChips.find((r) => r.aan)?.romp ?? null) : null;
    if (nu === kaderRomp) return;
    kaderRomp = nu;
    const lijst = nu === null ? null : untrack(() => blokkenInBeeld);
    drieD?.kaderOp(lijst);
  });
  // MU9: zelfde bron als Open en dicht (`standBij`): het eerste kwart van de schuif opent de doos (klep of deksel),
  // de rest tilt de bakken. Een doos zonder klep of deksel: de hele schuif tilt. MU23 (bouwplan 0.8.6): met kleppen,
  // dekseltjes of lades het eerste kwart de doos, het tweede de modules (standBij: t 0–0,5 en 0,5–1); zonder bakken
  // de hele schuif.
  /** V577: Uit elkaar bij een doos met meer rompen die beweegt. */
  const uitRompen = $derived.by(() => modulair && meerRompen(staat.ontwerp) && heeftBeweging);
  // 27.31 (0.9.6, stap D; V577): een doos met meer rompen (toren, zwenkniveaus, ladetoren) die beweegt: de schuif opent
  // eerst alle fasen na elkaar (`standBij`), de tweede helft tilt de losse bakken; zonder losse bakken de hele schuif
  const uitKan = $derived(uitWeg > 0 || openDeel(resultaat) > 0.25 || uitRompen);
  const OPEN_DEEL = $derived(uitWeg > 0 ? (uitRompen ? 0.5 : openDeel(resultaat)) : 1);
  const uitDeel = $derived.by(() => (heeftBeweging ? (OPEN_DEEL >= 1 ? 0 : Math.max(0, (uit - OPEN_DEEL) / (1 - OPEN_DEEL))) : uit));
  /** MR20, HZ4 (V839): de blokken per losse bak: 3D legt van een bedekte bak beide lussen plat. */
  const bakkenInBeeld = $derived(modulair ? losseBakken(resultaat) : []);
  /** MU9 (V838): de assen van een klep of een deurtje in een losse bak gaan onder Uit elkaar met die bak mee. */
  const scharnierenInBeeld = $derived(modulair && uitDeel > 0 ? uitElkaarScharnieren(resultaat, uitDeel) : resultaat.scharnieren);
  /** MU9, KT1, H21 (V846): de linten van een klepstop en de linnen stroken gaan met dat scharnier mee. */
  const bandenInBeeld = $derived(modulair && uitDeel > 0 ? uitElkaarBanden(resultaat, linten, linnenScharnieren, uitDeel) : { linten, linnen: linnenScharnieren });
  function zetUit(v: number) {
    uit = v;
    // LN2, B6, V469 (0.9.5): onder Uit elkaar staan de beweging van een bak met een lade en die lade op 0; Uit elkaar
    // tilt de bak met zijn lade (één bron, MU9: geen dubbele lift)
    if (heeftBeweging) zetAlles(Math.min(1, v / OPEN_DEEL), true);
  }

  // ---------------------------------------------------------------- 6.2 Open en dicht (DW4: de schuif Alles volgt standBij)
  let alles = $state(0);
  let openDichtOpen = $state(false);
  const heeftBeweging = $derived(!!resultaat.scharnieren?.length || !!resultaat.lades?.length || losDeksel(resultaat).length > 0);

  function zetAlles(v: number, uitElkaar = false) {
    alles = v;
    halfOpen = false;
    // ZN2, V630 (0.9.7, stap D; V837): onder een open zwenkbak stopt wat omhoog gaat; een lade aan de naad stopt ervoor
    const bij = zwenkInBeeld(resultaat, standBij(resultaat, v), uitElkaar);
    const s = uitElkaar ? uitElkaarStand(resultaat, bij) : bij;
    if (resultaat.scharnieren?.length) (openStand = s.open), (scharnierStand = s.scharnieren ?? {});
    if (resultaat.lades?.length) ladeStand = s.lades;
    if (losDeksel(resultaat).length) staat.dekselOpen = s.deksel;
  }
  let speelKlok: number | null = null;
  /** "dicht → open → dicht": 2 × 1,5 s, één keer (geen lus). */
  function speel() {
    if (speelKlok !== null) cancelAnimationFrame(speelKlok);
    const begin = performance.now();
    const DUUR = 3000;
    const stap = (nu: number) => {
      const f = Math.min(1, (nu - begin) / DUUR);
      zetAlles(f < 0.5 ? f * 2 : 2 - f * 2);
      speelKlok = f < 1 ? requestAnimationFrame(stap) : null;
    };
    speelKlok = requestAnimationFrame(stap);
  }
  $effect(() => () => {
    if (speelKlok !== null) cancelAnimationFrame(speelKlok);
  });

  // ---------------------------------------------------------------- 6.5, 6.8 vensters (Bound onthoudt welke open zijn)
  type Venster = "gereedschap" | "eigenschappen" | "palet" | "stuklijst" | "bekleding" | "meldingen" | "doorzichtig" | "opbouw" | "bouwvolgorde";
  const VENSTERS_SLEUTEL = "bound.boxbuilder.vensters";
  const STANDAARD: Record<Venster, boolean> = { gereedschap: true, eigenschappen: true, palet: true, stuklijst: false, bekleding: false, meldingen: false, doorzichtig: false, opbouw: false, bouwvolgorde: false };
  function leesVensters(): Record<Venster, boolean> {
    try {
      return { ...STANDAARD, ...JSON.parse(globalThis.localStorage?.getItem(VENSTERS_SLEUTEL) ?? "{}") };
    } catch {
      return { ...STANDAARD };
    }
  }
  let vensters = $state<Record<Venster, boolean>>(leesVensters());
  function wissel(v: Venster) {
    vensters[v] = !vensters[v];
    try {
      globalThis.localStorage?.setItem(VENSTERS_SLEUTEL, JSON.stringify(vensters));
    } catch {
      /* geen opslag */
    }
  }
  /** 6.1: Eigenschappen staat vast rechts (304 px); de camera zet het model in het midden van de rest. */
  const EIGENSCHAPPEN_BREEDTE = 304;
  let sneltoetsenOpen = $state(false);

  // ---------------------------------------------------------------- 6.9 statusbalk en het infoblok van Ontwerp
  const g = (w: number) => getal(taal.huidig, w);
  /** MU41, MG4: de naam van een magneet uit de lijst, zoals in Eigenschappen › Sluiting. */
  const magneetTekst = (w: string) => {
    const m = MAGNEET_LIJST.find((x) => magneetNaam(x) === w);
    return m ? `${t(`magneet.vorm.${m.vorm}` as Sleutel)} ${m.vorm === "schijf" ? `Ø ${g(m.l)} × ${g(m.d)}` : `${g(m.l)} × ${g(m.b)} × ${g(m.d)}`}` : w;
  };
  const buiten = $derived(resultaat.buitenmaat);
  const buitenTekst = $derived(buiten ? `${g(Math.round(buiten.lengte * 10) / 10)} × ${g(Math.round(buiten.breedte * 10) / 10)} × ${g(Math.round(buiten.hoogte * 10) / 10)}` : "");
  const alleDelen = $derived([...stuklijst.karton, ...stuklijst.vrij].filter((r) => !r.doorgestreept));
  const aantalDelen = $derived(alleDelen.reduce((s, r) => s + r.aantal, 0));
  const kartonDm2 = $derived(Math.round(alleDelen.reduce((s, r) => s + r.lengte * r.breedte * r.aantal, 0) / 1000) / 10);
  const grijsbord = $derived.by(() => {
    const k = grijsbordKeuze(staat.ontwerp.grijsbord, staat.ontwerp.template, staat.ontwerp.looprichting);
    return grijsbordPerDikte(stuklijst, k.formaten, k.instelling);
  });
  const aantalVellen = $derived(grijsbord.reduce((s, x) => s + x.vellen.length, 0));
  const meldingen = $derived([
    ...stuklijst.meldingen.map((m) => vul(t(`melding.${m.code}` as Sleutel), Object.fromEntries(Object.entries(m.waarden ?? {}).map(([k, v]) => [k, typeof v === "number" ? g(v) : v])))),
    ...(onbekleed.length ? [onbekleed.length === 1 ? t("box.melding.nietBekleedEen") : vul(t("box.melding.nietBekleed"), { n: String(onbekleed.length) })] : []),
  ]);
  const materiaalMeldingen = $derived(resultaat.meldingen.filter((m) => MATERIAALMELDINGEN.includes(m.code)));
  // 27.31 (0.9.6, stap D; V576): bij een doos met meer rompen (toren, zwenkniveaus, ladetoren) staat elke melding van de
  // kern in het venster Meldingen (een regel uit een bestand die TO2, ZN1–ZN4 of LO1–LO3 breekt, een romp zonder plaats,
  // een kader), met reden en remedie. Een doos met één romp: alleen "niet bereikbaar" (DK7; V621, O-096-26); de andere
  // zoals altijd (het venster Stuklijst toont ze, G22)
  const kernMeldingen = $derived(
    modulair
      ? kernMeldingenVan(staat.ontwerp, resultaat.meldingen).map((m) => {
          const tekst = vul(t(`melding.${m.code}` as Sleutel), Object.fromEntries(Object.entries(m.waarden ?? {}).map(([k, v]) => [k, typeof v === "number" ? g(v) : v])));
          // RP5, MR22 (stap D, V581): een melding van een romp noemt haar romp; een kader dat brak (na een kleinere
          // maat) krijgt de remedie erbij
          if (!m.rompen?.length) return tekst;
          const romp = m.rompen.map((r) => rompTekstVan(r)).join(", ");
          const metRomp = vul(t("box.melding.metRomp"), { romp, tekst });
          return m.code.startsWith("kader-") ? `${metRomp} ${vul(t("box.melding.kaderRemedie"), { romp })}` : metRomp;
        })
      : [],
  );
  /** RP5: de naam van een romp ("Romp links", "Bak 2"), voor code boven `rompTekst`. */
  function rompTekstVan(romp: string): string {
    const n = rompNaam(staat.ontwerp, romp);
    return vul(t(n.sleutel), { n: String(n.nummer ?? "") });
  }
  /** KB5, RP4 (stap D, V576): de paren die botsen, uit de worker (na de rust; het typen wacht er niet op). */
  const botsRijen = $derived(controle?.botsingen?.length ? botsRegels(staat.ontwerp, resultaat, controle.botsingen) : []);
  /** De naam van een deel zoals in de stuklijst, met zijn code ("Bodem zwenkbak (AZ)"); zonder naam alleen de code. */
  function deelTekst(code: string): string {
    // RP5 (V580): ook een deel met de letters van een romp (KL1T3, LZ1T1) heeft een naam
    // V883 (0.9.7, stap F): de eigen naam van de plaat gaat voor ("Korte wand" bij de kortste van B en C)
    const eigen = resultaat.karton.find((p) => p.code === code)?.naam;
    const naam = eigen !== undefined && t(eigen as Sleutel) !== eigen ? t(eigen as Sleutel) : kartonNaam("modulair", code);
    if (naam !== undefined) return `${naam} (${code})`;
    const greep = t(`box.greep.${code}` as Sleutel);
    return greep === `box.greep.${code}` ? code : greep;
  }
  // V576 (2): elk deel met zijn romp, zijn naam en zijn code ("Zwenkbak links · Bodem zwenkbak (AZ)")
  const botsDeel = (d: BotsDeel) => (d.romp ? deelMetRomp(vul(t(d.romp.sleutel), { n: String(d.romp.nummer ?? "") }), deelTekst(d.code)) : deelTekst(d.code));
  // V630, V631 (stap G): een botsing die de app toelaat, heeft haar eigen reden en remedie (de lade in de wand aan de
  // naad van de zwenkbakken; een klep onder de rand die naar een wand scharniert)
  const BOTS_REDEN = { naadLade: "box.melding.botsingNaadLade", klepWand: "box.melding.botsingKlepWand" } as const;
  const botsTekst = (r: (typeof botsRijen)[number]) => vul(t(r.reden ? BOTS_REDEN[r.reden] : "box.melding.botsing"), { a: botsDeel(r.a), b: botsDeel(r.b), diep: g(Math.round(r.diep * 100) / 100), bij: g(Math.round(r.bij * 100)) });
  // KB5 (V580): twee paren met dezelfde regel (twee blokken van één deel tegen hetzelfde deel) staan er één keer
  const botsToon = $derived(botsRijen.map((r) => ({ r, tekst: botsTekst(r) })).filter((x, i, alle) => alle.findIndex((y) => y.tekst === x.tekst) === i));
  const aantalMeldingen = $derived(meldingen.length + materiaalMeldingen.length + kernMeldingen.length + botsToon.length);
  /** RP5 (0.9.6, stap D; V580): de naam van een romp voor de gebruiker ("Bak 2", "Zwenkbak links"). */
  const rompTekst = (romp: string): string => {
    const n = rompNaam(staat.ontwerp, romp);
    return vul(t(n.sleutel), { n: String(n.nummer ?? "") });
  };
  /**
   * RP5 (stap D, V580): een vlak, een cel of een romp van een doos met meer rompen met een naam voor de gebruiker
   * ("Zwenkbak rechts · Bak buiten", "Romp rechts · vak 1 · niveau 4"), niet met het id ("zwenkRechts~bak.buiten").
   * Een doos met één romp: zoals altijd (G22).
   */
  function naamIn(id: string, vlak: boolean): string {
    const o = staat.ontwerp;
    if (!modulair || !meerRompen(o)) return vlak ? vlakNaam(id) : id;
    const namen = rompKeuzes(o, null).map((r) => r.romp);
    if (namen.includes(id)) return rompTekst(id);
    const romp = rompVanPad(o, id);
    const rest = padZonderRomp(id);
    // segmentNaamIn noemt de romp zelf al ("Lade · Romp rechts · vak 1 · niveau 4"): niet nog eens ervoor
    if (cellen.some((c) => c.pad === id)) return segmentNaamIn(id, cellen, (resultaat.lades ?? []).map((l) => l.id));
    const naam = vlakNaamKaal(rest);
    // een vlak zonder eigen naam: alleen de romp (nooit het id)
    return naam === rest || rest === "" ? rompTekst(romp) : `${rompTekst(romp)} · ${naam}`;
  }
  const gekozenTekst = $derived(vrij ? (selectie ?? "") : zweef ? naamIn(zweef, true) : staat.segment ? naamIn(staat.segment, false) : "");
  const actiefPapier = $derived(staat.penseel && staat.penseel !== GUM ? staat.ontwerp.papiersoorten?.find((x) => x.id === staat.penseel) : undefined);

  // ---------------------------------------------------------------- 6.10 weergaven, Passend
  let drieD = $state<ReturnType<typeof Weergave3D> | null>(null);
  const WEERGAVEN: ["3d" | "uitslagen" | "papier", string, string, string][] = [
    ["3d", "drie-d", "box.studio.drieD", "F5"],
    ["uitslagen", "uitslag", "box.studio.uitslag", "F6"],
    ["papier", "vellen", "box.studio.vellen", "F7"],
  ];

  // ---------------------------------------------------------------- RM2: de menu's van de Studio
  const tip = (naam: string, toets?: string) => (toets ? `${naam} (${toets})` : naam);
  const nietsOngedaan = $derived(t("box.studio.nietsOngedaan"));
  const menus = $derived<Menu[]>([
    {
      naam: t("box.menu.bestand"),
      regels: [
        { icoon: "new-document", naam: t("box.menu.nieuw"), toets: "Ctrl+N", doe: naarHoofdmenu },
        { icoon: "map", naam: t("box.menu.openen"), toets: "Ctrl+O", doe: () => void openen() },
        { icoon: "save", naam: t("box.menu.opslaan"), toets: "Ctrl+S", doe: () => void opslaan() },
        "-",
        { icoon: "check-export", naam: t("box.menu.pdf"), toets: "Ctrl+E", doe: () => kiesScherm("export") },
        "-",
        { icoon: "library", naam: t("box.menu.naarHoofdmenu"), toets: "Ctrl+H", doe: () => kiesScherm("bibliotheek") },
        ...(naarStart ? [{ icoon: "terug", naam: t("box.menu.terug"), doe: naarStart }] : []),
      ],
    },
    {
      naam: t("box.menu.bewerken"),
      regels: [
        { icoon: "undo", naam: ongedaanNaam, toets: "Ctrl+Z", grijs: kanTerug && !vrij ? null : nietsOngedaan, doe: ongedaanMaken },
        { icoon: "redo", naam: opnieuwNaam, toets: "Ctrl+Y", grijs: kanOpnieuw && !vrij ? null : t("box.studio.nietsOpnieuw"), doe: opnieuwDoen },
        "-",
        { icoon: "vrij", naam: t("box.gr.vrij"), toets: "F", vink: vrij, grijs: grijsVan("vrij"), doe: wisselVrij },
        { icoon: "goed", naam: t("box.studio.doorvoeren"), grijs: vrij ? null : t("box.gr.alleenVrij"), doe: wisselVrij },
        { icoon: "delete", naam: t("box.gr.verwijder"), toets: "Del", grijs: vrij && selectie ? null : t("box.gr.alleenVrij"), doe: verwijderGekozen },
      ],
    },
    {
      naam: t("box.menu.beeld"),
      regels: [
        ...WEERGAVEN.map(([w, i, n, k]) => ({ icoon: i, naam: t(n as Sleutel), toets: k, vink: staat.weergave === w, doe: () => (staat.weergave = w) })),
        "-",
        { icoon: "fit_to_frame", naam: t("box.studio.passend"), toets: "Ctrl+0", doe: () => drieD?.passend() },
        { icoon: "bovenaanzicht", naam: t("box.studio.boven"), toets: "T", vink: staat.bovenaanzicht, grijs: heeftVakken && !vrij ? null : t("box.gr.geenVakken"), doe: () => (staat.bovenaanzicht = !staat.bovenaanzicht) },
        "-",
        { icoon: "maten-tonen", naam: t("box.studio.maten"), toets: "M", vink: matenAan, grijs: staat.weergave === "3d" && !vrij ? null : t("box.studio.alleen3d"), doe: () => (matenAan = !matenAan) },
        { icoon: "scharnier", naam: t("box.studio.scharnieren"), toets: "S", vink: scharnierAan, grijs: linnenScharnieren.length ? null : t("box.studio.geenScharnieren"), doe: () => (scharnierAan = !scharnierAan) },
        { icoon: "open-dicht", naam: t("box.studio.openDicht"), vink: openDichtOpen, grijs: heeftBeweging ? null : t("box.studio.geenBeweging"), doe: () => (openDichtOpen = !openDichtOpen) },
        "-",
        // plan 0.9.8, DM6 en LG3: Thema, Taal en "Logo in de achtergrond" (het werkvlak van de Studio)
        ...beeldRegels({ logo: true }),
      ],
    },
    {
      naam: t("box.menu.ontwerp"),
      regels: [
        { inhoud: ontwerpInfo },
        "-",
        { icoon: "templates", naam: t("box.menu.templateWisselen"), doe: naarHoofdmenu },
        "-",
        { icoon: "materiaal", naam: t("box.venster.eigenschappen"), toets: "F4", vink: vensters.eigenschappen, doe: () => wissel("eigenschappen") },
        { icoon: "stuklijst", naam: t("box.venster.stuklijst"), vink: vensters.stuklijst, doe: () => wissel("stuklijst") },
      ],
    },
    {
      naam: t("box.menu.bekleden"),
      regels: [
        ...(["penseel", "pipet", "gum", "draaien"] as const).map((id) => {
          const [, i, k] = GEREEDSCHAP.find((x) => x[0] === id)!;
          return { icoon: i, naam: t(`box.gr.${id}`), toets: k, vink: gereedschap === id, grijs: grijsVan(id), doe: () => kiesGereedschap(id) };
        }),
        "-",
        { icoon: "papier", naam: t("box.venster.palet"), vink: vensters.palet, doe: () => wissel("palet") },
        { icoon: "bekleding", naam: t("box.venster.bekleding"), vink: vensters.bekleding, doe: () => wissel("bekleding") },
        "-",
        { icoon: "library", naam: t("bib.openen"), doe: () => (bib.venster = "beheer") },
        { icoon: "papier", naam: t("palet.toevoegen"), doe: () => (bib.venster = "kies") },
        "-",
        { icoon: "profiel", naam: t("bb.profiel.beheerMenu"), doe: () => (profielenOpen = true) },
      ],
    },
    {
      naam: t("box.menu.venster"),
      regels: [
        { icoon: "gereedschap", naam: t("box.venster.gereedschap"), vink: vensters.gereedschap, doe: () => wissel("gereedschap") },
        { icoon: "materiaal", naam: t("box.venster.eigenschappen"), toets: "F4", vink: vensters.eigenschappen, doe: () => wissel("eigenschappen") },
        { icoon: "papier", naam: t("box.venster.palet"), vink: vensters.palet, doe: () => wissel("palet") },
        { icoon: "stuklijst", naam: t("box.venster.stuklijst"), vink: vensters.stuklijst, doe: () => wissel("stuklijst") },
        { icoon: "bekleding", naam: t("box.venster.bekleding"), vink: vensters.bekleding, doe: () => wissel("bekleding") },
        { icoon: "controles", naam: t("box.venster.meldingen"), vink: vensters.meldingen, doe: () => wissel("meldingen") },
        // MU8: Opbouw (alleen bij een modulaire doos) en Bouwvolgorde
        { icoon: "opbouw", naam: t("box.venster.opbouw"), vink: vensters.opbouw, grijs: modulair ? null : t("box.gr.alleenModulair"), doe: () => wissel("opbouw") },
        { icoon: "volgorde", naam: t("box.venster.bouwvolgorde"), vink: vensters.bouwvolgorde, doe: () => wissel("bouwvolgorde") },
        // 27.31, EG3 (0.9.6, stap D; V579): de bibliotheek "Eigen modules"
        { icoon: "modules", naam: t("box.venster.modules"), vink: eigen.venster, doe: () => (eigen.venster = !eigen.venster) },
        "-",
        { icoon: "meer", naam: t("box.venster.doorzichtig"), vink: vensters.doorzichtig, doe: () => wissel("doorzichtig") },
        { icoon: "meer", naam: t("box.venster.herstel"), doe: herstel },
      ],
    },
    {
      naam: t("box.menu.help"),
      regels: helpRegels([{ icoon: "help", naam: t("box.menu.sneltoetsen"), toets: "F1", doe: () => (sneltoetsenOpen = true) }]), // LG6: en Over Bound
    },
  ]);
  /** ZV2: Indeling herstellen: de standaardvensters op hun standaardplaats. */
  function herstel() {
    herstelIndeling();
    vensters = { ...STANDAARD };
    try {
      globalThis.localStorage?.removeItem(VENSTERS_SLEUTEL);
    } catch {
      /* geen opslag */
    }
  }
  function verwijderGekozen() {
    if (!vrij || !selectie) return;
    verwijderDeel(staat.ontwerp, selectie);
    selectie = null;
  }

  // ---------------------------------------------------------------- sneltoetsen (alleen in de Studio, niet tijdens typen)
  function toets(e: KeyboardEvent) {
    if (!actief) return;
    // H16.4, punt 4: Esc = penseel uit (het palet zet het penseel uit, PS4)
    if (e.key === "Escape") zweef = null;
    // EG2 (V579): Esc stopt het plaatsen van een eigen module
    if (e.key === "Escape" && eigen.plaats) {
      stopPlaatsen();
      return;
    }
    // MU4 (MB3): Esc = Kiezen
    // stap D (V580): ook Lade, Klep, Deurtje, Greep, Inzet en Plateau (hun hulpregel zegt "Esc: Kiezen")
    // G22 (stap D, V581): bij één romp zoals in 0.9.5: Esc legt alleen Niveau en Bak weg; bij meer rompen elk gereedschap
    if (e.key === "Escape" && (meerRompen(staat.ontwerp) ? IS_MODULAIR_GEREEDSCHAP(keuze) : keuze === "niveau" || keuze === "bak")) {
      kiesGereedschap("kiezen");
      return;
    }
    // PO3: Esc sluit de popup van de draai
    if (e.key === "Escape" && draaiPopup) {
      draaiPopup = null;
      return;
    }
    if (bib.venster) return;
    const f = { F1: () => (sneltoetsenOpen = true), F4: () => wissel("eigenschappen"), F5: () => (staat.weergave = "3d"), F6: () => (staat.weergave = "uitslagen"), F7: () => (staat.weergave = "papier") }[e.key];
    if (f) {
      e.preventDefault();
      f();
      return;
    }
    // SZ1: de letters niet tijdens typen of op een schuif (de F-toetsen hierboven wel)
    const doel = e.target as HTMLElement | null;
    const typen = doel && (doel.tagName === "INPUT" || doel.tagName === "TEXTAREA" || doel.tagName === "SELECT" || doel.isContentEditable);
    const ctrl = e.ctrlKey || e.metaKey;
    // stap D (V580): op een schuif, een vinkje of een keuzerondje typt niemand: Ctrl+Z, Ctrl+Y en Ctrl+0 werken daar
    const tekstveld = typen && !(doel.tagName === "INPUT" && ["range", "checkbox", "radio"].includes((doel as HTMLInputElement).type));
    if (typen && (tekstveld || !ctrl)) return;
    // PB25b: Ctrl+Z na "Loskoppelen van bibliotheek" koppelt het papier weer
    if (ctrl && !e.shiftKey && (e.key === "z" || e.key === "Z") && staat.losgekoppeld) {
      e.preventDefault();
      const { papier, bibliotheek } = staat.losgekoppeld;
      staat.losgekoppeld = null;
      const p = staat.ontwerp.papiersoorten?.find((x) => x.id === papier);
      if (p) {
        p.bibliotheek = bibliotheek;
        pasBibliotheekToe(false);
      }
      return;
    }
    // OM2: Ctrl+Z, Ctrl+Y en Ctrl+Shift+Z
    if (ctrl && !e.altKey && (e.key === "z" || e.key === "Z" || e.key === "y" || e.key === "Y")) {
      e.preventDefault();
      if (e.key.toLowerCase() === "y" || e.shiftKey) opnieuwDoen();
      else ongedaanMaken();
      return;
    }
    if (ctrl && e.key === "0") {
      e.preventDefault();
      drieD?.passend();
      return;
    }
    if (ctrl || e.altKey) return;
    const k = e.key.toLowerCase();
    // PO4: penseel aan, muis op een vlak met een bibliotheekpapier: R = +90°, Shift+R = −90°
    if (k === "r" && staat.penseel && zweef && bibliotheekVlak(zweef)) {
      e.preventDefault();
      draaiVlak(zweef, e.shiftKey ? -90 : 90);
      return;
    }
    // SZ1, GR4: S blijft Scharnieren tonen
    if (k === "s") scharnierAan = !scharnierAan;
    else if (k === "m" && staat.weergave === "3d" && !vrij) matenAan = !matenAan;
    else if (k === "t" && heeftVakken && !vrij) staat.bovenaanzicht = !staat.bovenaanzicht;
    else if (e.key === "Delete" && vrij) verwijderGekozen();
    else if (TOETS_GEREEDSCHAP[k]) kiesGereedschap(TOETS_GEREEDSCHAP[k]!);
  }
</script>

<svelte:window onkeydown={toets}
  onpointerdown={(e) => {
    muis = { x: e.clientX, y: e.clientY, shift: e.shiftKey };
    // PO3: een klik buiten de popup sluit hem
    if (draaiPopup && draaiEl && !draaiEl.contains(e.target as Node)) draaiPopup = null;
  }} />

{#snippet keuzeChip(k: Keuze, tekst: string, data: string)}
  <!-- MB2 (bouwplan 0.8.6, MU15–MU17, MU29): een chip van de optiezone; grijs met de reden en de remedie; elke klik door pasToe -->
  <button type="button" class="tknop" class:grijs={!!k.weigering} aria-pressed={k.aan} aria-disabled={k.weigering ? "true" : undefined} {...{ [data]: k.waarde }}
    data-tip={k.weigering ? weigerTekst(k.weigering) : undefined}
    onclick={() => {
      if (!gekozenCel) return;
      if (k.weigering) toonWeigering(k.weigering);
      else doeCel(k.gereedschap, gekozenCel, tekst);
    }}>{tekst}</button>
{/snippet}

{#snippet ontwerpInfo()}
  <!-- RM2: Ontwerp begint met een infoblok -->
  <dl class="info" data-ontwerp-info>
    <dt>{t("box.info.template")}</dt><dd>{t(kaartNaam(staat.ontwerp) as Sleutel)}</dd>
    {#if buitenTekst}<dt>{t("box.info.buiten")}</dt><dd>{buitenTekst}</dd>{/if}
    <dt>{t("box.info.delen")}</dt><dd>{aantalDelen}</dd>
    <dt>{t("box.info.karton")}</dt><dd>{g(kartonDm2)} dm²</dd>
    {#if resultaat.lades?.length}<dt>{t("box.info.lades")}</dt><dd>{resultaat.lades.length}</dd>{/if}
  </dl>
{/snippet}

{#snippet titel()}
  <span data-titel>{staat.ontwerp.naam}{gewijzigd ? " •" : ""}</span>
  {#if vrij}<span class="label" data-modus>{t("box.gr.vrij")}</span>{/if}
{/snippet}

{#snippet schakelaars()}
  {#each [["gereedschap", "gereedschap"], ["eigenschappen", "materiaal"], ["palet", "papier"], ["stuklijst", "stuklijst"]] as const as [v, i] (v)}
    <Knop icoon={i} tip={tip(t(`box.venster.${v}`), v === "eigenschappen" ? "F4" : undefined)} aan={vensters[v]} maat={24} icoonMaat={16} onclick={() => wissel(v)} />
  {/each}
  <!-- MU8: Opbouw en Bouwvolgorde -->
  <Knop icoon="opbouw" tip={t("box.venster.opbouw")} aan={vensters.opbouw} grijs={modulair ? null : t("box.gr.alleenModulair")} maat={24} icoonMaat={16} data-venster="opbouw" onclick={() => wissel("opbouw")} />
  <Knop icoon="volgorde" tip={t("box.venster.bouwvolgorde")} aan={vensters.bouwvolgorde} maat={24} icoonMaat={16} data-venster="bouwvolgorde" onclick={() => wissel("bouwvolgorde")} />
{/snippet}

{#if bib.venster}
  <!-- H26, PB6, PB14: de papierbibliotheek (beheer of kiezen) -->
  <Papierbibliotheek stand={bib.venster} onkies={kiesUitBibliotheek} onsluit={() => (bib.venster = null)} />
{/if}

{#if draaiPopup}
  {@const hoek = draaiVan(staat.ontwerp, draaiPopup.vlak)}
  <span class="draaianker">
    <span class="draaipopup" role="toolbar" aria-label={t("papier.draai")} data-testid="draai-popup" data-hoek={hoek} bind:this={draaiEl}
      use:plaats={{ punt: { x: draaiPopup.x + 8, y: draaiPopup.y + 8 } }}>
      <button data-tip={t("papier.draaiLinks")} aria-label={t("papier.draaiLinks")} onclick={() => draaiPopup && draaiVlak(draaiPopup.vlak, -90)}>⟲</button>
      <button data-tip={t("papier.draaiRechts")} aria-label={t("papier.draaiRechts")} onclick={() => draaiPopup && draaiVlak(draaiPopup.vlak, 90)}>⟳</button>
      <button onclick={() => draaiPopup && draaiVlak(draaiPopup.vlak, "rechtop")}>{t("papier.rechtop")}</button>
      <span class="hoek">{hoek}°</span>
    </span>
  </span>
{/if}

{#if profielenOpen}
  <!-- MP6: Bekleden › Materiaalprofielen… -->
  <Materiaalprofielen sluit={() => (profielenOpen = false)} />
{/if}

{#if popup}
  <VrijPopup
    ontwerp={$state.snapshot(staat.ontwerp) as Ontwerp}
    onklaar={(o) => {
      staat.ontwerp = o;
      popup = false;
      selectie = null;
    }}
    onblijf={() => (popup = false)}
  />
{/if}

<div class="studio">
  <Menubalk {menus} {titel} scherm="studio" {kiesScherm} {naarStart} rechts={schakelaars} schermNaam={(s) => t(`box.scherm.${s}`)} />

  <!-- 6.2: de werkbalk; vaste zone links, optiezone, rechts de primaire knop PDF. Nooit een tweede regel (WB1). -->
  <div class="werkbalk" role="toolbar" aria-label={t("box.studio.werkbalk")}>
    <Knop icoon="new-document" tip={tip(t("knop.nieuw"), "Ctrl+N")} onclick={naarHoofdmenu} />
    <Knop icoon="map" tip={tip(t("box.studio.openen"), "Ctrl+O")} onclick={() => void openen()} />
    <Knop icoon="save" tip={tip(t("box.studio.opslaan"), "Ctrl+S")} onclick={() => void opslaan()} />
    <span class="streep"></span>
    <!-- 6.12, OM2: de tooltip noemt de handeling -->
    <Knop icoon="undo" tip={tip(ongedaanNaam, "Ctrl+Z")} grijs={kanTerug && !vrij ? null : nietsOngedaan} onclick={ongedaanMaken} />
    <Knop icoon="redo" tip={tip(opnieuwNaam, "Ctrl+Y")} grijs={kanOpnieuw && !vrij ? null : t("box.studio.nietsOpnieuw")} onclick={opnieuwDoen} />
    <span class="streep"></span>
    {#each WEERGAVEN as [w, i, n, k] (w)}
      <Knop icoon={i} tip={tip(t(n as Sleutel), k)} aan={staat.weergave === w} onclick={() => (staat.weergave = w)} />
    {/each}
    <span class="streep"></span>
    <Knop icoon="fit_to_frame" tip={tip(t("box.studio.passend"), "Ctrl+0")} grijs={staat.weergave === "3d" ? null : t("box.studio.alleen3d")} onclick={() => drieD?.passend()} />
    <Knop icoon="bovenaanzicht" tip={tip(t("box.studio.boven"), "T")} aan={staat.bovenaanzicht} grijs={heeftVakken && !vrij ? null : t("box.gr.geenVakken")} onclick={() => (staat.bovenaanzicht = !staat.bovenaanzicht)} />
    <!-- 6.7 (stap H): Maten tonen -->
    <Knop icoon="maten-tonen" tip={tip(t("box.studio.maten"), "M")} aan={matenAan} grijs={staat.weergave === "3d" && !vrij ? null : t("box.studio.alleen3d")} onclick={() => (matenAan = !matenAan)} />
    <Knop icoon="scharnier" tip={tip(t("box.studio.scharnieren"), "S")} aan={scharnierAan} grijs={linnenScharnieren.length && !vrij ? null : t("box.studio.geenScharnieren")} onclick={() => (scharnierAan = !scharnierAan)} />
    <Knop icoon="open-dicht" tip={t("box.studio.openDicht")} aan={openDichtOpen} grijs={heeftBeweging && !vrij ? null : t("box.studio.geenBeweging")} onclick={() => (openDichtOpen = !openDichtOpen)} />
    {#if modulair}
      <!-- MU9: Uit elkaar: elke losse bak stijgt langs zijn eigen baan -->
      <label class="uit" data-tip={uitKan ? t("box.studio.uitElkaar") : `${t("box.studio.uitElkaar")} – ${t("box.studio.geenBakken")}`}>
        <Icoon naam="uit-elkaar" maat={20} />
        <input type="range" min="0" max="1" step="0.01" data-uit-elkaar aria-label={t("box.studio.uitElkaar")} disabled={!uitKan || vrij || staat.weergave !== "3d"} value={uit} oninput={(e) => zetUit(e.currentTarget.valueAsNumber)} />
      </label>
      <!-- K7, MU27 (stap L): Doorsnede: een snijvlak evenwijdig aan de voorwand, van voor naar achter -->
      <label class="uit" data-tip={t("box.studio.doorsnede")}>
        <Icoon naam="doorsnede" maat={20} />
        <input type="range" min="0" max="0.95" step="0.01" data-doorsnede aria-label={t("box.studio.doorsnede")} disabled={staat.weergave !== "3d"} value={doorsnede} oninput={(e) => (doorsnede = e.currentTarget.valueAsNumber)} />
      </label>
    {/if}
    <span class="streep"></span>
    <!-- 6.4: de optiezone volgt het gereedschap en de keuze -->
    <!-- O-096-18 (0.9.7, stap D; V843): bij elke modulaire doos pijlen zodra er iets buiten beeld valt -->
    <Optiezone pijlen={modulair}>
      {#if vrij}
        <span class="zacht">{gekozenTekst ? gekozenTekst : t("vrij.geen")}</span>
        <button type="button" class="tknop" onclick={wisselVrij}><Icoon naam="goed" maat={16} />{t("box.studio.doorvoeren")}</button>
      {:else if gereedschap === "penseel" || gereedschap === "gum"}
        <!-- I103: de penseelmelding (was een strook op de 3D-weergave) -->
        {#if actiefPapier}<span class="staal" style={`background:${actiefPapier.kleur}`}></span>{/if}
        {#if modulair && staat.penseel === GUM}
          <!-- bouwplan 0.8.6, B6 (MU20): de gum op een modulaire doos haalt een bak of een niveau weg -->
          <span role="status" data-gum-status>{#if gumZweef}<b>{gumZweef}</b>{:else}{t(modulair && meerRompen(staat.ontwerp) ? "box.gum.uitlegModulair" : "box.gum.uitleg")}{#if zweef} · <b>{naamIn(zweef, true)}</b>{/if}{/if}</span>
        {:else}
          <span role="status">{staat.penseel === GUM ? t("palet.gumAan") : t("papier.penseelAan").replace("{papier}", actiefPapier?.naam ?? "")}{#if zweef} · <b>{naamIn(zweef, true)}</b>{/if}</span>
        {/if}
      {:else if gereedschap === "deellijn"}
        <span class="zacht">{t("dl.titel")}</span>
        <!-- V830: de voorbeelden zetten a en b (H18.2): alleen bij D3, zoals in het paneel; bij D2 en de toren deden zij niets -->
        {#each staat.ontwerp.template !== "d3" ? [] : [["standaard", "dl.standaard"], ["horizontaal", "dl.horizontaal"], ["hoekTotHoek", "dl.hoekTotHoek"]] as const as [k, n] (k)}
          <button type="button" class="tknop" data-voorbeeld={k} onclick={() => deellijnVoorbeeld(k)}>{t(n)}</button>
        {/each}
        <!-- 6.4: het scharnier links / rechts (D3) of achter / voor (bakkentoren; V652: ook de modulaire toren) -->
        {#if torenDeellijn}<span class="zacht">{t("bt.scharnierhoek")}</span>{/if}
        {#each staat.ontwerp.template === "d3" ? [["scharnier", 0, "dl.links"], ["scharnier", 1, "dl.rechts"]] as const : torenDeellijn ? [["scharnierhoek", 0, "bt.achter"], ["scharnierhoek", 1, "bt.voor"]] as const : [] as const as [p, w, n] (`${p}${w}`)}
          <button type="button" class="tknop" data-scharnier={w} aria-pressed={(staat.ontwerp.parameters[p]?.waarde ?? 0) === w}
            onclick={() => deellijnScharnier(p, w)}>{t(n)}</button>
        {/each}
      {:else if gereedschap === "sluiting"}
        <!-- 6.4: Sluiting: symmetrie, automatisch -->
        <label class="tknop"><input type="checkbox" bind:checked={symmetrie} />{t("sluitingpaneel.symmetrie")}</label>
        {#if resultaat.sluiting?.vastgezet}<button type="button" class="tknop" onclick={() => staat.ontwerp.sluiting && delete staat.ontwerp.sluiting.posities}>{t("sluitingpaneel.automatisch")}</button>{/if}
        {@const vk = modulair && gekozenCel ? vangerKeuzes(staat.ontwerp, gekozenCel) : null}
        {#if vk}
          <!-- MU41 (bouwplan 0.8.7): de ladevanger van de gekozen lade: aan/uit, magneet, paar, Automatisch (elke chip door pasToe) -->
          <span class="vanger" data-vanger={gekozenCel}>
            <!-- MU41 (stap I): op een klep, dekseltje of deurtje heet de chip "Magneet" -->
            {@render keuzeChip(vk.aan, t(vk.module === "lade" ? "box.vanger.aan" : "box.vanger.magneet"), "data-vanger-aan")}
            {#if vk.magneten.length}
              <!-- MG4: de magneet als keuzelijst (vier chips passen niet op één regel); elke keuze door pasToe -->
              <Keuzelijst testid="vanger-magneet" label={t("sluitingpaneel.magneet")} waarde={vk.magneten.find((k) => k.aan)?.waarde ?? ""}
                opties={vk.magneten.map((k) => ({ waarde: k.waarde, tekst: magneetTekst(k.waarde) }))}
                kies={(w) => {
                  const k = vk.magneten.find((x) => x.waarde === w);
                  if (!k || !gekozenCel) return;
                  if (k.weigering) toonWeigering(k.weigering);
                  else doeCel(k.gereedschap, gekozenCel, t("box.vanger.aan"));
                }} />
            {/if}
            {#each vk.paren as k (k.waarde)}{@render keuzeChip(k, t(k.waarde === "staal" ? "box.vanger.paarStaal" : "box.vanger.paarMagneet"), "data-vanger-paar")}{/each}
            {#if vk.aan.aan}{@render keuzeChip(vk.automatisch, t("sluitingpaneel.automatisch"), "data-vanger-auto")}{/if}
          </span>
        {:else if modulair && (resultaat.modulair?.lades?.length || resultaat.modulair?.kleppen?.length || resultaat.modulair?.deuren?.length) && !resultaat.magneet}
          <span class="zacht">{t("box.hulp.vanger")}</span>
        {/if}
        {#if !vk}<span class="zacht">{t(resultaat.magneet?.paar === "folie" ? "box.studio.optiesFolie" : resultaat.magneet ? "box.studio.optiesMagneet" : "box.studio.optiesSluiting")}</span>{/if}
      {:else if gereedschap === "vakken" && staat.segment && resultaat.segmenten[staat.segment]}
        <!-- 6.4: Vakken: rij erbij / weg, vakken ±, draai, gelijk, methode -->
        <Vakkenopties id={staat.segment} segment={resultaat.segmenten[staat.segment]!} />
      {:else if modulair}
        <!-- MU5: het pad van de gekozen cel; MU7: de knop Deksel bij basis bak; MU2: de drager van het niveau -->
        <nav class="kruimels" data-celpad={gekozenCel ?? ""} aria-label={t("box.venster.opbouw")}>
          <!-- V580 (stap D): bij meer rompen heet de wortel naar de basis ("Zwenkniveaus › Doos …", niet "Doos › Doos") -->
          <button type="button" class="tknop" data-kruimel-wortel aria-pressed={!gekozenCel} onclick={() => (gekozenCel = null)}>{rompChips.length ? t(`box.cel.basis.${basis}`) : t("box.opbouw.doos")}</button>
          {#if rompChips.length}
            <!-- RP1 (0.9.6, stap D; V574): de romp waarin gewerkt wordt (per laag, per zwenkbak, per romp van de ladetoren) -->
            <span class="rompen" role="group" aria-label={t("box.romp.werk")} data-werkromp={rompChips.find((r) => r.aan)?.romp ?? ""}>
              <span class="zacht">›</span>
              {#each rompChips as r (r.romp)}
                {@const weg = !rompGebouwd(r.romp)}
                <button type="button" class="tknop" class:grijs={weg} data-werk-romp={r.romp} aria-pressed={r.aan && !weg} aria-disabled={weg ? "true" : undefined} data-tip={weg ? (kernMeldingen[0] ?? t("box.romp.nietGebouwd")) : undefined} onclick={() => !weg && kiesRomp(r.romp)}>{vul(t(r.naam.sleutel), { n: String(r.naam.nummer ?? "") })}</button>
              {/each}
              <button type="button" class="tknop" data-alleen-romp aria-pressed={alleenRomp} data-tip={t("box.romp.alleen.tip")} onclick={() => (alleenRomp = !alleenRomp)}>{t("box.romp.alleen")}</button>
            </span>
          {/if}
          {#each kruimels as k (k.pad)}<span class="zacht">›</span><button type="button" class="tknop" aria-pressed={k.pad === gekozenCel} onclick={() => (gekozenCel = k.pad)}>{k.tekst}</button>{/each}
        </nav>
        {#if gereedschap === "dikte"}
          <!-- H27.23, DI5: de dikte (1 tot en met 4, stap 0,5; V301) en "Zoals het ontwerp" (het veld weg) -->
          {#if dikteKeuze && gekozenCel === dikteKeuze.pad}
            {@const dk = dikteKeuze}
            {@const d = dikteVanDoel(staat.ontwerp, dk.pad, dk.doel)}
            <span class="zacht" data-dikte-doel={dk.doel}>{t(`box.dikte.doel.${dk.doel}`)}</span>
            <span class="dikteveld"><Getalveld id="dikte-waarde" label={t("box.gr.dikte")} icoon="b-dikte" begrip="dikte" waarde={d.waarde} min={1} groter={false} max={4}
              slot={d.eigen ? "vrij" : "berekend"} onwijzig={(w) => w !== undefined && doeCel({ soort: "dikte", doel: dk.doel, waarde: Math.round(w * 2) / 2 }, dk.pad, t("box.gr.dikte"))} /></span>
            <button type="button" class="tknop" data-dikte-ontwerp disabled={!d.eigen} onclick={() => doeCel({ soort: "dikte", doel: dk.doel, waarde: null }, dk.pad, t("box.gr.dikte"))}>{t("box.dikte.zoalsOntwerp")}</button>
          {:else}<span class="zacht">{t("box.hulp.dikte")}</span>{/if}
        {:else if gereedschap === "lade" || gereedschap === "klep" || gereedschap === "deur" || gereedschap === "greep"}
          {#if !gekozenCel}<span class="zacht">{t(`box.hulp.${gereedschap}`)}</span>{/if}
          {#if gekozenCel && gereedschap === "lade" && ladeKanten(staat.ontwerp, gekozenCel).some((k) => k.aan)}
            <!-- MU15: de kant van de lade (4 chips; grijs met de reden) -->
            <span class="zacht">{t("box.lade.kant")}</span>
            {#each ladeKanten(staat.ontwerp, gekozenCel) as k (k.waarde)}{@render keuzeChip(k, t(`box.lade.kant.${kantInBeeld(staat.ontwerp, k.waarde)}`), "data-lade-kant")}{/each}
            <!-- LO3, V546 (0.9.6): Lade "boven elkaar": het niveau en de lade in één stap; grijs met de reden -->
            {@const lb = ladeBovenKeuze(staat.ontwerp, gekozenCel)}
            {#if lb}{@render keuzeChip(lb, t("box.lade.bovenElkaar"), "data-lade-boven")}{/if}
            <!-- FP1, V465 (0.9.5): de frontplaat (de dikte in Eigenschappen › Lade); grijs met de reden -->
            {@const fk = frontplaatKeuzes(staat.ontwerp, gekozenCel)}
            {#if fk}{@render keuzeChip(fk.aan, t("box.frontplaat"), "data-frontplaat")}{/if}
          {/if}
          {#if gekozenCel && gereedschap === "klep"}
            <!-- MU16: Klep · Dekseltje · Schuifdeksel · Dicht, lager Tussenbodem · Valse bodem (H27.25, SF1, VZ1); de
                 deksteunen (MU29); KT1: de klepstop (de hoek en de linten in Eigenschappen › Dek) -->
            {@const boven = celIn(staat.ontwerp, gekozenCel)}
            {@const tussen = !!boven && boven.stap.niveau < boven.niveaus.length - 1}
            {#each klepKeuzes(staat.ontwerp, gekozenCel) as k (k.waarde)}{@render keuzeChip(k, t(tussen && k.waarde === "vast" ? "box.cel.tussenbodem" : `box.klep.${k.waarde}`), "data-klep")}{/each}
            {@const kst = klepstopKeuzes(staat.ontwerp, gekozenCel)}
            {#if kst}{@render keuzeChip(kst.aan, t("box.klep.klepstop"), "data-klepstop")}{/if}
            {@const dk = dragerKeuzes(staat.ontwerp, gekozenCel, "dek")}
            {#if dk}
              <span class="zacht">{t("box.cel.deksteunen")}</span>
              {#each dk.soorten as k (k.waarde)}{@render keuzeChip(k, t(`box.cel.dragerSoort.${k.waarde}`), "data-dek-dragersoort")}{/each}
              {#each dk.zijden as k (k.waarde)}{@render keuzeChip(k, t(`box.cel.drager.${k.waarde}`), "data-dek-drager")}{/each}
            {/if}
            <!-- MU42 (bouwplan 0.8.7): Venster en Folie in de optiezone van Klep (door pasToe) -->
            {@const vk = vensterKeuzes(staat.ontwerp, gekozenCel)}
            {#if vk}
              {@render keuzeChip(vk.venster, t("box.klep.venster"), "data-venster")}
              {#if vk.folie}{@render keuzeChip(vk.folie, t("box.klep.folie"), "data-folie")}{/if}
            {/if}
            <!-- H27.27, SPI1 (0.9.4): de acrylspiegel van de klep of het dekseltje (de dikte in Eigenschappen › Dek) -->
            {@const ak = acrylspiegelKeuzes(staat.ontwerp, gekozenCel)}
            {#if ak}{@render keuzeChip(ak.aan, t("box.acrylspiegel"), "data-acrylspiegel")}{/if}
          {/if}
          {#if gekozenCel && gereedschap === "deur"}
            <!-- MU18: de wand en de scharnierzijde van het deurtje (grijs met de reden) -->
            {@const dk = deurKeuzes(staat.ontwerp, gekozenCel)}
            <span class="zacht">{t("box.lade.kant")}</span>
            {#each dk.kanten as k (k.waarde)}{@render keuzeChip(k, t(`box.lade.kant.${kantInBeeld(staat.ontwerp, k.waarde)}`), "data-deur-kant")}{/each}
            {#if dk.scharnieren.length}
              <span class="zacht">{t("box.deur.scharnier")}</span>
              {#each dk.scharnieren as k (k.waarde)}{@render keuzeChip(k, t(`box.deur.scharnier.${scharnierInBeeld(staat.ontwerp, k.waarde)}`), "data-deur-scharnier")}{/each}
            {/if}
            <!-- H27.25, DH1: het deurtje in een schot -->
            {#if dk.schot}{@render keuzeChip(dk.schot, t("box.deur.schot"), "data-deur-schot")}{/if}
          {/if}
          {#if gekozenCel && greepKeuzes(staat.ontwerp, gekozenCel, PROEF).length}
            <!-- MU15, MU16, GP5: de greep -->
            <span class="zacht">{t("box.greep")}</span>
            {#each greepKeuzes(staat.ontwerp, gekozenCel, PROEF) as k (k.waarde)}{@render keuzeChip(k, t(`box.greep.${k.waarde}` as Sleutel), "data-greep")}{/each}
          {/if}
        {:else if gereedschap === "plateau"}
          <!-- H27.27, BE1–BE3 (0.9.4): bed · door en 1 · 2 · 3 lagen (grijs met de reden); het voorwerp in Eigenschappen › Plateau -->
          {@const pk = gekozenCel ? plateauKeuzes(staat.ontwerp, gekozenCel) : null}
          {#if pk}
            {#each pk.typen as k (k.waarde)}{@render keuzeChip(k, t(`box.plateau.${k.waarde}`), "data-plateau-type")}{/each}
            <span class="zacht">{t("box.plateau.lagen")}</span>
            {#each pk.lagen as k (k.waarde)}{@render keuzeChip(k, k.waarde, "data-plateau-lagen")}{/each}
          {:else}<span class="zacht">{t("box.hulp.plateau")}</span>{/if}
        {:else if gekozenCel}
          {@const dk = dragerKeuzes(staat.ontwerp, gekozenCel, "niveau")}
          {@const sch = dekSchakelaar(staat.ontwerp, gekozenCel)}
          {#if dk}
            <!-- MU29 (K2), besluit V88: de soort van de drager, grijs met de reden; de zijden alleen in Eigenschappen › Cel
                 (op 1280 breed past de rij niet meer, WB1) -->
            <span class="zacht">{t("box.cel.drager")}</span>
            {#each dk.soorten as k (k.waarde)}{@render keuzeChip(k, t(`box.cel.dragerSoort.${k.waarde}`), "data-dragersoort")}{/each}
          {/if}
          {#if sch}
            <!-- MU17: Bovenkant dicht of Tussenbodem, een schakelaar zoals Deksel -->
            {@render keuzeChip(sch, t(sch.waarde === "dicht" ? "box.cel.dicht" : "box.cel.tussenbodem"), "data-dek-schakel")}
          {/if}
        {/if}
        {#if BASIS[basis].deksel === "keuze"}
          <button type="button" class="tknop" data-deksel aria-pressed={heeftDeksel} onclick={() => doeCel({ soort: "deksel", aan: !heeftDeksel }, "", t("box.cel.deksel"))}>{t("box.cel.deksel")}</button>
        {/if}
        {#if vast}<span class="label" data-vast>{t("box.gr.vast")}</span>{/if}
        <!-- 27.31, SI1–SI3 (0.9.6, stap D; V578): de sierkeuzes staan achteraan, na de knop Deksel en het woord "vast": geen bestaande chip
             verschuift (G22, WB1). Bij Klep de vulling, bij Lade het etiketvak op de frontplaat, bij een gekozen cel zonder
             zo'n gereedschap het etiketvak op een wand -->
        {#if gekozenCel && gereedschap === "klep"}
          <!-- 27.31, SI1 (0.9.6, stap D; V536): de vulling van de klep of het dekseltje (de dikte in Eigenschappen › Dek) -->
          {@const vuk = vullingKeuzes(staat.ontwerp, gekozenCel)}
          {#if vuk}{@render keuzeChip(vuk.aan, t("box.vulling"), "data-vulling")}{/if}
        {:else if gekozenCel && gereedschap === "lade"}
          <!-- 27.31, SI3 (0.9.6, stap D; V538): het etiketvak op de frontplaat (de maten in Eigenschappen › Lade); grijs met de reden -->
          {@const ek = etiketKeuzes(staat.ontwerp, gekozenCel)}
          {#if ek?.front}{@render keuzeChip(ek.front, t("box.etiket"), "data-etiket-front")}{/if}
        {:else if gekozenCel && !["dikte", "deur", "greep", "plateau"].includes(gereedschap)}
          <!-- 27.31, SI3 (0.9.6, stap D; V538, V578): het etiketvak op een wand van het vak, als keuzelijst (vier chips passen
               niet op één regel, WB1); een wand die niet kan: de reden en de remedie bij de muis. De maten in Eigenschappen › Cel -->
          {@const ek = etiketKeuzes(staat.ontwerp, gekozenCel)}
          {#if ek}
            <span class="sierlijst"><Keuzelijst testid="etiket-wand" label={t("box.etiket.wand")} waarde={ek.wand?.kant ?? ""}
              opties={[{ waarde: "", tekst: `${t("box.etiket")}: ${t("box.etiket.geen").toLowerCase()}` }, ...ek.kanten.map((k) => ({ waarde: k.waarde, tekst: `${t("box.etiket")}: ${t(`box.lade.kant.${kantInBeeld(staat.ontwerp, k.waarde)}`).toLowerCase()}` }))]}
              kies={(w) => {
                const k = ek.kanten.find((x) => x.waarde === (w || ek.wand?.kant));
                if (!k || !gekozenCel || w === (ek.wand?.kant ?? "")) return;
                if (k.weigering) toonWeigering(k.weigering);
                else doeCel(k.gereedschap, gekozenCel, t("box.etiket.wand"));
              }} /></span>
          {/if}
        {/if}
        {#if !gekozenCel}
          <!-- 27.31, SI1, SI2 (0.9.6, stap D; V536, V537, V578): de sierkeuzes van de hele doos: de vulling van het losse deksel
               en de voetjes (een keuzelijst; een keuze die niet kan: de reden en de remedie bij de muis). Maten: Eigenschappen › Basisdoos -->
          {@const vud = vullingKeuzes(staat.ontwerp, "")}
          {#if vud && heeftDeksel}
            <button type="button" class="tknop" class:grijs={!!vud.aan.weigering} aria-pressed={vud.aan.aan} aria-disabled={vud.aan.weigering ? "true" : undefined} data-vulling-deksel
              data-tip={vud.aan.weigering ? weigerTekst(vud.aan.weigering) : undefined}
              onclick={() => (vud.aan.weigering ? toonWeigering(vud.aan.weigering) : doeCel(vud.aan.gereedschap, "", t("box.vulling.deksel")))}>{t("box.vulling")}</button>
          {/if}
          {@const vo = voetjesKeuzes(staat.ontwerp)}
          <!-- een basis zonder voetjes (toren, ladetoren: voetjesBasis): geen lijst hier; de grijze chips met de reden staan
               in Eigenschappen › Basisdoos. Voetjes die er nog staan (uit een bestand): de lijst blijft, om ze weg te halen -->
          {#if BASIS[basis].voetjes || !vo.soorten[0]?.aan}
          <span class="sierlijst"><Keuzelijst testid="voetjes" label={t("box.voetjes")} waarde={vo.soorten.find((k) => k.aan)?.waarde ?? "geen"}
            opties={vo.soorten.map((k) => ({ waarde: k.waarde, tekst: `${t("box.voetjes")}: ${t(`box.voetjes.${k.waarde}`).toLowerCase()}` }))}
            kies={(w) => {
              const k = vo.soorten.find((x) => x.waarde === w);
              if (!k || k.aan) return;
              if (k.weigering) toonWeigering(k.weigering);
              else doeCel(k.gereedschap, "", `${t("box.voetjes")}: ${t(`box.voetjes.${k.waarde}`).toLowerCase()}`);
            }} /></span>
          {/if}
        {/if}
      {:else if gekozenTekst}
        <b>{gekozenTekst}</b>
      {/if}
    </Optiezone>
    <span class="pdf-anker">
      <!-- 6.2: de primaire knop PDF gaat naar Export (hoofdstuk 7); de melding Map openen staat daar (EX6) -->
      <button type="button" class="primair" data-tip={tip(t("box.studio.pdfTip"), "Ctrl+E")} onclick={() => kiesScherm("export")}><Icoon naam="check-export" />{t("box.studio.pdf")}</button>
    </span>
  </div>

  <!-- LG3: met het logo aan is het 3D-doek doorzichtig; het werkvlak eronder heeft dan de kleur van de 3D-ruimte -->
  <div class="werk" class:ruimte={staat.weergave === "3d" && beeldkeuze.logoAchter} data-werk>
    <!-- LG3: het logo als schaduw, achter het model en achter de bladen; het schuift en zoomt niet mee -->
    <LogoSchaduw />
    {#if staat.weergave === "3d"}
      <Weergave3D bind:this={drieD} wijzen={modulair && !vrij && (IS_MODULAIR_GEREEDSCHAP(gereedschap) || gereedschap === "gum" || gereedschap === "vakken" || !!plaatsMod)} onwijs={opWijs} geest={celGeest}
        blokken={[...blokkenInBeeld, ...(alleenRomp ? [] : [...sluitBeeld, ...magneetDelen, ...vangerDelen, ...splitpenDelen]), ...(toonScharnieren && !alleenRomp ? bandenInBeeld.linnen.flatMap((x) => x.stroken) : [])]} {zijden}
        kleuren={{ pen: PEN, band: linnenKleur, [GROEP_INZET]: inzetKleur, [GROEP_ACRYL]: ACRYL, [GROEP_SPLITPEN]: MESSING }} onsluiting={opSluiting} onsluitingauto={opSluitingAuto} penseel={staat.penseel !== null && !vrij} onzweef={opZweef}
        scharnierWeergave={{ aan: toonScharnieren, gekozen: gekozenScharnier, assen: bandenInBeeld.linnen.filter((x) => x.zijde === "buiten").map((x) => ({ punt: x.as.punt, richting: x.as.richting, lengte: x.lengte, ...(x.draai ? { draai: x.draai } : {}) })) }}
        vasteHoek={halfOpen && toonScharnieren ? 45 : null} dekselOpen={staat.dekselOpen} bovenaanzicht={staat.bovenaanzicht} doorsnede={modulair && staat.weergave === "3d" ? doorsnede : 0}
        beweging={{ ...(scharnierenInBeeld ? { scharnieren: scharnierenInBeeld } : {}), ...(resultaat.lades ? { lades: resultaat.lades } : {}), ...(linten.length ? { linten: bandenInBeeld.linten } : {}), ...(bakkenInBeeld.length ? { bakken: bakkenInBeeld } : {}) }}
        open={openStand} {scharnierStand} {ladeStand} {af} rood={rood} gekozen={vrij ? null : gekozenDeel} rechts={vensters.eigenschappen || vensters.bekleding ? EIGENSCHAPPEN_BREEDTE : 0}
        kader={staat.ontwerp.template + staat.ontwerp.naam} onkies={kies3d}
        {vrij} {selectie} onvlak={opVlak} onverplaats={opVerplaats} onsleep={sleep3d} maten={[...getoondeMaten, ...celMaatlijnen]}
        {maatBewerkbaar} onmaat={bewerkMaat}>
        {#snippet bovenop()}
          {#if maatBewerk}
            {@const b = maatBewerk}
            <!-- MO4: het veld op het model; de waarde komt via Eigenschappen in het ontwerp (één stap Ongedaan maken) -->
            {#key b}<Maatinvoer veld={b.veld} x={b.x} y={b.y} sluit={() => (maatBewerk = null)} />{/key}
          {/if}
        {/snippet}
      </Weergave3D>
    {:else if staat.weergave === "uitslagen"}
      <div class="blad" class:rechtsvrij={vensters.eigenschappen || vensters.bekleding} class:bovenvrij={vensters.palet && !vrij}><VlakUitslagen uitslagen={vlakUitslagen} vouwkarton={resultaat.vouwkarton ?? []} /></div>
    {:else}
      <!-- 6.10: Vellen = de indeling van papier en grijsbord -->
      <div class="blad vellen" class:rechtsvrij={vensters.eigenschappen || vensters.bekleding} class:bovenvrij={vensters.palet && !vrij}>
        <Papierpaneel resultaten={papier} />
        <Vouwkartonpaneel {resultaat} />
        <Grijsbordpaneel {stuklijst} />
      </div>
    {/if}

    <!-- het gereedschap werkt op het 3D-model: alleen in de weergave 3D -->
    {#if vensters.gereedschap && staat.weergave === "3d"}
      <Zwevend sleutel="box.gereedschap" titel={t("box.venster.gereedschap")} rol="toolbar" x={8} y={8} sluit={() => wissel("gereedschap")}>
        <div class="gereedschap">
          {#if vrij}
            <!-- GR5: in de modus Vrij boetseren: kiezen, nieuw deel, verwijderen; F = terug -->
            <Knop icoon="selection" tip={tip(t("box.gr.kiezen"), "V")} aan={true} maat={32} icoonMaat={22} data-gereedschap="kiezen" />
            <Knop icoon="box" tip={t("box.gr.nieuwDeel")} maat={32} icoonMaat={22} data-gereedschap="nieuwDeel" onclick={() => nieuwDeel(staat.ontwerp)} />
            <Knop icoon="delete" tip={tip(t("box.gr.verwijder"), "Del")} maat={32} icoonMaat={22} data-gereedschap="verwijderen" grijs={selectie ? null : t("box.gr.geenDeel")} onclick={verwijderGekozen} />
            <Knop icoon="vrij" tip={tip(t("box.gr.vrij"), "F")} aan={true} maat={32} icoonMaat={22} data-gereedschap="vrij" onclick={wisselVrij} />
          {:else}
            {#each GEREEDSCHAP as [id, i, k] (id)}
              <Knop icoon={i} tip={tip(t(`box.gr.${id}`), k)} aan={gereedschap === id} grijs={grijsVan(id)} maat={32} icoonMaat={22} data-gereedschap={id} onclick={() => kiesGereedschap(id)} />
            {/each}
            {#if modulair}
              <!-- MU1: onder een scheidingslijn; MB3: dubbelklik houdt het gereedschap vast -->
              <span class="scheiding" role="separator"></span>
              {#each MODULAIR_ZICHTBAAR as [id, i, k] (id)}
                <Knop icoon={i} tip={tip(t(`box.gr.${id}`), k)} aan={gereedschap === id} grijs={grijsVan(id)} maat={32} icoonMaat={22} data-gereedschap={id} data-vast={gereedschap === id && vast ? "" : undefined}
                  onclick={() => kiesGereedschap(id)} ondblclick={() => kiesGereedschap(id, true)} />
              {/each}
            {/if}
          {/if}
        </div>
      </Zwevend>
    {/if}

    {#if vensters.palet && !vrij}
      <!-- 6.8, H16.6, PS3: het palet -->
      <Zwevend sleutel="box.palet" titel={t("box.venster.palet")} woord={t("box.venster.palet")} x={90} y={8} breedte={170} doorzichtig={vensters.doorzichtig} sluit={() => wissel("palet")}>
        <div class="vensterlijf"><Palet /></div>
      </Zwevend>
    {/if}

    {#if vensters.eigenschappen}
      <!-- EV1: vast aan de rechterrand, 304 px -->
      <Zwevend sleutel="box.eigenschappen" titel={t("box.venster.eigenschappen")} woord={t("box.venster.eigenschappen")} rechts breedte={EIGENSCHAPPEN_BREEDTE} y={0} hoogte={undefined} doorzichtig={vensters.doorzichtig} sluit={() => wissel("eigenschappen")}>
        <div class="vensterlijf panelen" data-eigenschappen role="presentation"
          onpointerover={(e) => (maatMuis = maatVan(e.target))} onpointerleave={() => (maatMuis = null)}
          onfocusin={(e) => (maatFocus = maatVan(e.target))} onfocusout={() => (maatFocus = null)}>
          {#if vrij}
            <Vrijpaneel karton={resultaat.karton} {blokken} {selectie} onklaar={wisselVrij} />
          {:else}
            <!-- 6.5, 6.6: groepen per deel met begrippen (vervangt het Template- en Parameterpaneel) -->
            <Eigenschappen {resultaat} {maten} {botsing} {openStand} onopen={zetOpenDicht} {deellijnOpen} opDeellijnOpen={zetDeellijnOpen} bind:symmetrie bind:eenvoudig bind:veldVan kies={kiesVlak} cel={gekozenCel} opcel={doeCel} romp={werkRomp} {kiesRomp} />
          {/if}
        </div>
      </Zwevend>
    {/if}

    {#if vensters.stuklijst}
      <Zwevend sleutel="box.stuklijst" titel={t("box.venster.stuklijst")} woord={t("box.venster.stuklijst")} x={90} y={120} breedte={360} doorzichtig={vensters.doorzichtig} sluit={() => wissel("stuklijst")}>
        <div class="vensterlijf panelen">
          {#if maten && uitslagen}
            <Resultaat {maten} {stuklijst} {papier} uitslagMeldingen={uitslagen.meldingen} />
          {:else}
            <Templateresultaat {resultaat} {stuklijst} {dikte} {papier} />
          {/if}
        </div>
      </Zwevend>
    {/if}

    {#if vensters.bekleding && !vrij}
      <Zwevend sleutel="box.bekleding" titel={t("box.venster.bekleding")} woord={t("box.venster.bekleding")} rechts y={0} breedte={EIGENSCHAPPEN_BREEDTE} doorzichtig={vensters.doorzichtig} sluit={() => wissel("bekleding")}>
        <div class="vensterlijf panelen"><Toewijzing {vlakken} resultaten={papier} nietBekleed={onbekleed} /></div>
      </Zwevend>
    {/if}

    {#if vensters.opbouw && boom && !vrij}
      <!-- MU8: Opbouw: de boom; een klik kiest de cel -->
      <Zwevend sleutel="box.opbouw" titel={t("box.venster.opbouw")} woord={t("box.venster.opbouw")} x={90} y={200} breedte={240} doorzichtig={vensters.doorzichtig} sluit={() => wissel("opbouw")}>
        <div class="vensterlijf" data-opbouw-venster><Opbouw {boom} gekozen={gekozenCel} romp={rompChips.find((r) => r.aan)?.pad ?? null} kies={kiesInOpbouw} />
          <!-- 27.31, EG1 (0.9.6, stap D; V579): "Bewaar als module…" en de bibliotheek "Eigen modules" -->
          <ModuleBewaren ontwerp={staat.ontwerp} pad={gekozenCel} reeks={ontwerpNr} /></div>
      </Zwevend>
    {/if}

    {#if eigen.venster}
      <!-- 27.31, EG2, EG3 (0.9.6, stap D; V579; de plaats: 0.9.7, stap D; V835, O-096-21: boven de doos, niet op haar rand): de bibliotheek "Eigen modules": kiezen om te plaatsen, hernoemen, weghalen, export en import -->
      <Zwevend sleutel="box.modules" titel={t("box.venster.modules")} woord={t("box.venster.modules")} x={380} y={8} breedte={340} doorzichtig={vensters.doorzichtig} sluit={() => (eigen.venster = false)}>
        <div class="vensterlijf" data-modules-venster><EigenModules kan={!modulair ? t("box.gr.alleenModulair") : vrij ? t("box.module.nietVrij") : null} /></div>
      </Zwevend>
    {/if}

    {#if vensters.bouwvolgorde && !vrij}
      <!-- MU8: Bouwvolgorde: de stappen van de handleiding, alleen lezen -->
      <Zwevend sleutel="box.bouwvolgorde" titel={t("box.venster.bouwvolgorde")} woord={t("box.venster.bouwvolgorde")} x={340} y={200} breedte={340} doorzichtig={vensters.doorzichtig} sluit={() => wissel("bouwvolgorde")}>
        <div class="vensterlijf" data-bouwvolgorde-venster><Bouwvolgorde ontwerp={$state.snapshot(staat.ontwerp) as Ontwerp} {resultaat} /></div>
      </Zwevend>
    {/if}

    {#if weigering}
      <!-- MU4 (MB2): de weigering bij de muis: reden en remedie; er verandert niets -->
      <span class="draaianker"><span class="weigering" role="alert" data-weigering use:plaats={{ punt: { x: weigering.x + 12, y: weigering.y + 12 } }}><Icoon naam="waarschuwing" maat={14} accent />{weigering.tekst}</span></span>
    {/if}
    {#if sierMelding}
      <!-- 27.31, SI1, SI3 (0.9.6, stap D; V559, V578): de stap is gedaan; wat mee wegging en hoe het terugkomt -->
      <span class="draaianker"><span class="weigering" role="status" data-sier-melding use:plaats={{ punt: { x: sierMelding.x + 12, y: sierMelding.y + 12 } }}><Icoon naam="waarschuwing" maat={14} accent />{sierMelding.tekst}</span></span>
    {/if}

    {#if vensters.meldingen}
      <Zwevend sleutel="box.meldingen" titel={t("box.venster.meldingen")} woord={t("box.venster.meldingen")} x={90} y={360} breedte={320} doorzichtig={vensters.doorzichtig} sluit={() => wissel("meldingen")}>
        <div class="vensterlijf" data-meldingen>
          {#if aantalMeldingen}
            <ul class="meldingen">{#each meldingen as m, i (i)}<li><Icoon naam="waarschuwing" maat={14} accent />{m}</li>{/each}
              <!-- 27.31 (stap D, V576): de meldingen van de kern bij een doos met meer rompen (TO2, ZN1–ZN4, LO1–LO3, RP6); V621: DK7 ook bij één romp -->
              {#each kernMeldingen as m, i (i)}<li data-kernmelding><Icoon naam="waarschuwing" maat={14} accent />{m}</li>{/each}
              <!-- KB5, RP4 (stap D, V576): de twee delen die botsen; een klik kiest de cel van het deel -->
              {#each botsToon as { r, tekst }, i (i)}
                <li data-botsing data-botsing-a={r.a.id} data-botsing-b={r.b.id} data-botsing-reden={r.reden}><Icoon naam="waarschuwing" maat={14} accent />
                  <button type="button" class="botsregel" disabled={r.cel === undefined} onclick={() => r.cel !== undefined && kiesInOpbouw(r.cel)}>{tekst}</button></li>
              {/each}
              <!-- H27.23, LP3, TG1: de meldingen over het materiaal met hun remedie (TG2: de knop "Tegenkasjeren") -->
              {#each materiaalMeldingen as m, i (i)}<li><Icoon naam="waarschuwing" maat={14} accent /><Materiaalmelding melding={m} /></li>{/each}</ul>
          {:else}
            <p class="zacht"><Icoon naam="goed" maat={14} /> {t("box.status.goed")}</p>
          {/if}
          {#if controle?.kbMs !== undefined}<p class="zacht" data-botsing-ms={controle.kbMs}>{vul(t("box.melding.botsingTijd"), { ms: String(controle.kbMs) })}</p>{/if}
        </div>
      </Zwevend>
    {/if}

    {#if openDichtOpen && heeftBeweging && !vrij && staat.weergave === "3d"}
      <!-- 6.2: Open en dicht: een schuif per deur, klep, lade en deksel, en "dicht → open → dicht" -->
      <Zwevend sleutel="box.openDicht" titel={t("box.studio.openDicht")} woord={t("box.studio.openDicht")} x={90} y={160} breedte={280} doorzichtig={vensters.doorzichtig} sluit={() => (openDichtOpen = false)}>
        <div class="vensterlijf schuiven" data-open-dicht>
          <label><span>{t("box.studio.alles")}</span>
            <input type="range" min="0" max="1" step="0.01" value={alles} oninput={(e) => zetAlles(Number(e.currentTarget.value))} aria-label={t("box.studio.alles")} /></label>
          {#if resultaat.scharnieren?.length}
            <label><span>{t("drie-d.openDicht")}</span>
              <input type="range" min="0" max="1" step="0.01" value={openStand} data-open-dicht-schuif oninput={(e) => zetOpenDicht(Number(e.currentTarget.value))} aria-label={t("drie-d.openDicht")} /></label>
          {/if}
          <!-- LN2, V469 (0.9.5): de namen uit de kern; de losse bak met een lade heeft een eigen schuif (drie-d.bak) -->
          <!-- RP3, RP5 (0.9.6, stap D; V581): bij meer rompen heet elke schuif naar haar romp ("Romp links · Lade 3"), en
               een romp, een zwenkbak, een klep of een deurtje heeft een eigen schuif -->
          {#each rompSchuiven as l (l.id)}
            {@const naam = schuifNaam(l)}
            <label data-tip={naam}><span>{naam}</span>
              <input type="range" min="0" max="1" step="0.01" value={l.soort === "lade" ? (ladeStand[l.id] ?? 0) : (scharnierStand[l.id] ?? 0)} data-beweging={l.id} data-schuif-soort={l.soort}
                oninput={(e) => (fasen ? zetFase(l.soort === "lade" ? { lades: { [l.id]: Number(e.currentTarget.value) } } : { scharnier: { [l.id]: Number(e.currentTarget.value) } }) : (ladeStand = { ...ladeStand, [l.id]: Number(e.currentTarget.value) }))} aria-label={naam} /></label>
          {/each}
          {#each rompSchuiven.length ? [] : bewegingNamen(resultaat) as l (l.id)}
            {@const naam = l.nummer ? `${t(l.sleutel)} ${l.nummer}` : t(l.sleutel)}
            <label><span>{naam}</span>
              <input type="range" min="0" max="1" step="0.01" value={ladeStand[l.id] ?? 0} data-beweging={l.id}
                oninput={(e) => (fasen ? zetFase({ lades: { [l.id]: Number(e.currentTarget.value) } }) : (ladeStand = { ...ladeStand, [l.id]: Number(e.currentTarget.value) }))} aria-label={l.sleutel === "drie-d.lade" ? t("drie-d.lade") : t(l.sleutel)} /></label>
          {/each}
          {#if losDeksel(resultaat).length}
            <label><span>{t("drie-d.deksel")}</span>
              <input type="range" min="0" max="1" step="0.01" value={staat.dekselOpen} oninput={(e) => (staat.dekselOpen = Number(e.currentTarget.value))} aria-label={t("drie-d.deksel")} /></label>
          {/if}
          <button type="button" class="tknop" onclick={speel}><Icoon naam="afspelen" maat={16} />{t("box.studio.speel")}</button>
        </div>
      </Zwevend>
    {/if}

    {#if toonScharnieren && staat.weergave === "3d"}
      {@const info = linnenScharnieren.find((x) => x.id === (zweefScharnier ?? gekozenScharnier))}
      <!-- 6.8, SZ4, SZ5: legenda scharnieren, Half open en de uitleg van een strook -->
      <Zwevend sleutel="box.legenda" titel={t("box.venster.legenda")} woord={t("box.venster.legenda")} x={90} y={240} breedte={240} doorzichtig={vensters.doorzichtig} sluit={() => (scharnierAan = false)}>
        <div class="vensterlijf legenda" data-testid="scharnier-legenda">
          <span><i class="vol"></i>{t("scharnier.legenda.buiten")}</span>
          <span><i class="arcering"></i>{t("scharnier.legenda.binnen")}</span>
          <span><i class="as"></i>{t("scharnier.legenda.as")}</span>
          <button type="button" class="tknop" class:aan={halfOpen} aria-pressed={halfOpen} onclick={() => (halfOpen = !halfOpen)}>{t("scharnier.halfOpen")}</button>
          {#if info}
            <p class="scharnierinfo" role="status" data-testid="scharnier-info">
              {scharnierTekst(info, taal.huidig)}
              {#if gekozenScharnier === info.id}<br />{t("scharnier.stap").replace("{stap}", t(`tstap.${info.stap}.kop` as Sleutel))}{/if}
            </p>
          {/if}
        </div>
      </Zwevend>
    {/if}

    {#if staat.fout}
      <!-- I8–I10 (U9): fout of waarschuwing als toast; blijft tot je hem sluit -->
      {@const f = staat.fout}
      <Toast soort={f.kop === t("bestand.waarschuwing") || f.kop === t("koppeling.dikteKop") ? "waarschuwing" : "fout"}
        tekst={f.regels.length ? `${f.kop}: ${f.regels.join(" · ")}` : f.kop} sluit={() => (staat.fout = null)} />
    {/if}
  </div>

  <!-- 6.9: de statusbalk (vervangt de rechterkolom) -->
  <Statusbalk data-studio-status>
    <div class="hulp"><span data-hulp>{plaatsMod ? vul(t("box.module.hulp"), { naam: plaatsMod.naam }) : t((gereedschap === "sluiting" && resultaat.magneet?.paar === "folie" ? "box.hulp.folie" : gereedschap === "sluiting" && resultaat.magneet ? "box.hulp.magneet" : gereedschap === "sluiting" && modulair && (resultaat.modulair?.lades?.length || resultaat.modulair?.kleppen?.length || resultaat.modulair?.deuren?.length) ? "box.hulp.vanger" : gereedschap === "gum" && modulair && meerRompen(staat.ontwerp) ? "box.hulp.gumModulair" : `box.hulp.${gereedschap}`) as Sleutel)}</span></div>
    <div class="vak" data-gekozen>{gekozenTekst}</div>
    <div class="vak">
      <button type="button" class="chip" data-meldingen-chip data-botsingen={controle?.botsingen ? botsRijen.length : undefined} data-botsing-ms={controle?.kbMs} data-tip={t("box.venster.meldingen")} onclick={() => wissel("meldingen")}>
        {#if aantalMeldingen}<Icoon naam="waarschuwing" maat={12} accent />{aantalMeldingen}{:else}<Icoon naam="goed" maat={14} />{/if}
      </button>
    </div>
    {#if controle}
      <div class="vak">
        <button type="button" class="chip handleiding" data-handleiding={controle.soort} data-fouten={controle.fouten.length} data-bekend={controle.bekend} data-ms={controle.ms} data-tip={controleTip} onclick={kiesFout}>
          <Icoon naam={controle.soort === "goed" ? "goed" : controle.soort === "bezig" ? "volgorde" : "waarschuwing"} maat={14} accent={controle.soort === "fout"} />{controleTekst}
        </button>
      </div>
    {/if}
    <div class="vak" data-buitenmaat data-tip={t("box.info.buiten")}>{buitenTekst}</div>
    <div class="vak" data-delen>{vul(t("box.status.delen"), { n: String(aantalDelen) })}</div>
    <div class="vak" data-karton data-tip={t("box.info.karton")}>{g(kartonDm2)} dm²</div>
    <div class="vak" data-vellen data-tip={t("box.status.vellenTip")}><Icoon naam="grijsbord" maat={14} />{vul(t("box.status.vellen"), { n: String(aantalVellen) })}</div>
  </Statusbalk>
</div>

{#if uitsnedeEditor.pad}
  {@const ec = cellen.find((c) => c.pad === uitsnedeEditor.pad)}
  <!-- MU36: de uitsnede-editor; Sluiten bewaart door pasToe (MK4, één stap); een weigering blijft in de editor staan -->
  <Uitsnedeeditor pad={uitsnedeEditor.pad} vak={ec?.vak ?? 1} niveau={(ec?.niveau ?? 0) + 1}
    bewaar={(u) => {
      const na = pasToe($state.snapshot(staat.ontwerp) as Ontwerp, { soort: "uitsnedes", uitsnedes: u }, uitsnedeEditor.pad!);
      if (isWeigering(na)) return weigerTekst(na);
      doeCel({ soort: "uitsnedes", uitsnedes: u }, uitsnedeEditor.pad!, t("box.inzet.bewerken"));
      return null;
    }}
    sluit={() => (uitsnedeEditor.pad = null)} />
{/if}
{#if sneltoetsenOpen}
  <Dialoog titel={t("box.menu.sneltoetsen")} sluit={() => (sneltoetsenOpen = false)}>
    <table class="toetsen">
      <tbody>
        {#each [...GEREEDSCHAP, ...MODULAIR_ZICHTBAAR] as [id, , k] (id)}<tr><td><kbd>{k}</kbd></td><td>{t(`box.gr.${id}`)}</td></tr>{/each}
        <tr><td><kbd>S</kbd></td><td>{t("box.studio.scharnieren")}</td></tr>
        <tr><td><kbd>T</kbd></td><td>{t("box.studio.boven")}</td></tr>
        <tr><td><kbd>F4</kbd></td><td>{t("box.venster.eigenschappen")}</td></tr>
        {#each WEERGAVEN as [w, , n, k] (w)}<tr><td><kbd>{k}</kbd></td><td>{t(n as Sleutel)}</td></tr>{/each}
        <tr><td><kbd>Ctrl+0</kbd></td><td>{t("box.studio.passend")}</td></tr>
        <tr><td><kbd>Ctrl+S</kbd></td><td>{t("box.studio.opslaan")}</td></tr>
        <tr><td><kbd>Ctrl+E</kbd></td><td>{t("box.studio.pdf")}</td></tr>
        <tr><td><kbd>Ctrl+H</kbd></td><td>{t("box.menu.naarHoofdmenu")}</td></tr>
      </tbody>
    </table>
  </Dialoog>
{/if}

<style>
  .studio {
    display: flex;
    flex-direction: column;
    flex: 1;
    min-height: 0;
    background: var(--papier);
    color: var(--inkt);
    font: 13px/1.3 var(--letter);
  }
  .werkbalk {
    display: flex;
    align-items: center;
    gap: 2px;
    height: 36px;
    flex: none;
    padding: 0 6px;
    background: var(--balk);
    border-bottom: 1px solid var(--rand);
    white-space: nowrap;
    min-width: 0;
    overflow: hidden;
  }
  .streep {
    width: 1px;
    height: 18px;
    background: var(--rand);
    flex: none;
    margin: 0 5px;
  }
  .primair {
    display: flex;
    align-items: center;
    gap: 7px;
    height: 28px;
    padding: 0 12px 0 9px;
    border: 0;
    border-radius: 3px;
    background: var(--inkt);
    color: var(--papier);
    font: inherit;
    font-weight: 700;
    flex: none;
    margin-left: 6px;
  }
  .primair:disabled {
    background: var(--inkt-30);
  }
  .pdf-anker {
    position: relative;
    display: flex;
    flex: none;
  }
  :global(.tknop) {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    height: 26px;
    padding: 0 9px;
    border: 1px solid var(--rand);
    border-radius: 3px;
    background: var(--papier);
    color: var(--inkt);
    font: inherit;
  }
  :global(.tknop):hover {
    background: var(--hover);
  }
  :global(.tknop).aan,
  :global(.tknop)[aria-pressed="true"] {
    background: var(--inkt);
    color: var(--papier);
  }
  /* MB2: een keuze die niet kan; de tooltip noemt de reden en de remedie */
  :global(.tknop).grijs {
    opacity: 0.45;
    cursor: default;
  }
  .zacht {
    color: var(--inkt-55);
  }
  /* SI2, SI3 (0.9.6, stap D): een keuzelijst van een sierkeuze houdt haar breedte (de tekst is de keuze zelf) */
  .sierlijst {
    display: inline-flex;
    flex: none;
  }
  .staal {
    width: 14px;
    height: 14px;
    border: 1px solid var(--rand);
    flex: none;
  }
  .label {
    font-size: 11px;
    padding: 1px 6px;
    border-radius: 2px;
    background: var(--vermiljoen);
    color: var(--papier);
    font-weight: 700;
  }
  .werk {
    position: relative;
    /* de vensters (z-index 20) blijven binnen het werkvlak, onder dialogen en menu's */
    isolation: isolate;
    flex: 1;
    min-height: 0;
    overflow: hidden;
    background: var(--werkvlak);
  }
  /* LG3, IN3: de 3D-ruimte ligt als kleur ONDER het logo; het doek erboven is dan doorzichtig (Weergave3D).
     Zonder logo is het doek dekkend in dezelfde kleur en geldt deze regel niet: het beeld is gelijk aan vóór 0.9.8. */
  .werk.ruimte {
    background: var(--ruimte);
  }
  /* TH9: zonder WebGL is er geen doek (Weergave3D toont .geen3d): dan blijft het werkvlak --werkvlak, zoals vóór 0.9.8 */
  .werk.ruimte:has(:global(.geen3d)) {
    background: var(--werkvlak);
  }
  .blad {
    position: absolute;
    inset: 0;
    overflow: auto;
    padding: 12px 16px;
    box-sizing: border-box;
  }
  /* Uitslag en Vellen: de inhoud loopt niet onder een vast venster rechts door */
  .blad.rechtsvrij {
    padding-right: 320px;
  }
  /* PS3: het palet blijft altijd zichtbaar; de inhoud begint eronder */
  .blad.bovenvrij {
    padding-top: 96px;
  }
  .gereedschap {
    display: grid;
    grid-template-columns: 32px 32px;
    gap: 2px;
    padding: 3px;
  }
  /* GV3: actief gereedschap: inktvlak, papieren icoon, een streep van 2 px in vermiljoen links */
  .gereedschap :global(.knop.aan)::before {
    content: "";
    position: absolute;
    left: -3px;
    top: 4px;
    bottom: 4px;
    width: 2px;
    background: var(--vermiljoen);
  }
  .vensterlijf {
    padding: 6px 8px;
  }
  /* de panelen van de oude Studio, in de stijl van de vensters (stap F maakt er groepen van) */
  .panelen :global(button),
  .vellen :global(button),
  .draaipopup button {
    font: inherit;
    font-size: 12px;
    padding: 3px 8px;
    border: 1px solid var(--rand);
    border-radius: 3px;
    background: var(--papier);
    color: var(--inkt);
  }
  .panelen :global(button:hover),
  .vellen :global(button:hover),
  .draaipopup button:hover {
    background: var(--hover);
  }
  .panelen :global(h2) {
    font-size: 13px;
    margin: 8px 0 4px;
  }
  .schuiven {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .schuiven label {
    display: grid;
    grid-template-columns: 90px 1fr;
    align-items: center;
    gap: 6px;
  }
  .schuiven .tknop {
    align-self: flex-start;
  }
  .meldingen {
    margin: 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .meldingen li {
    display: flex;
    gap: 6px;
    align-items: flex-start;
  }
  .info {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 2px 12px;
    margin: 4px 10px 6px;
    font-size: 12px;
  }
  .info dt {
    color: var(--inkt-55);
  }
  .info dd {
    margin: 0;
    font-variant-numeric: tabular-nums;
  }
  .chip {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    padding: 0 2px;
  }
  .chip:hover {
    background: var(--hover);
  }
  /* MU11, MT8: vaste breedte, zodat de statusbalk niet verspringt als het oordeel wisselt */
  .chip.handleiding {
    min-width: 172px;
    white-space: nowrap;
  }
  .hulp {
    flex: 1 1 auto !important;
    min-width: 0;
    overflow: hidden;
  }
  .hulp span {
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .legenda {
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-size: 12px;
  }
  .legenda i {
    display: inline-block;
    width: 1.4rem;
    height: 0.6rem;
    margin-right: 0.35rem;
    vertical-align: middle;
  }
  .legenda .vol {
    background: var(--vermiljoen);
  }
  .legenda .arcering {
    background: repeating-linear-gradient(45deg, var(--vermiljoen) 0 3px, var(--papier) 3px 6px);
  }
  .legenda .as {
    height: 0;
    border-top: 2px dashed var(--inkt);
  }
  .legenda .tknop {
    align-self: flex-start;
  }
  .scharnierinfo {
    margin: 2px 0 0;
    border-left: 2px solid var(--vermiljoen);
    padding-left: 6px;
  }
  .scheiding {
    display: block;
    height: 1px;
    margin: 4px 2px;
    background: var(--rand);
  }
  .uit {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }
  .uit input {
    width: 84px;
    accent-color: var(--inkt);
  }
  .kruimels,
  .rompen {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }
  .botsregel {
    border: 0;
    padding: 0;
    background: none;
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .botsregel:disabled {
    cursor: default;
  }
  .weigering {
    position: fixed;
    z-index: 1000;
    display: flex;
    gap: 6px;
    align-items: flex-start;
    max-width: 320px;
    padding: 6px 8px;
    background: var(--papier);
    border: 1px solid var(--vermiljoen);
    box-shadow: 0 2px 8px var(--schaduw);
    pointer-events: none;
  }
  .draaipopup {
    position: fixed;
    z-index: 1000;
    display: flex;
    gap: 4px;
    align-items: center;
    padding: 4px 6px;
    background: var(--papier);
    color: var(--inkt);
    border: 1px solid var(--rand);
    box-shadow: 0 6px 18px var(--schaduw);
    font-size: 13px;
  }
  .draaipopup button {
    min-width: 28px;
    height: 26px;
    padding: 0 6px;
  }
  .draaipopup .hoek {
    min-width: 2.6rem;
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
  .toetsen td {
    padding: 2px 10px 2px 0;
  }
  kbd {
    font: inherit;
    font-size: 12px;
    padding: 0 5px;
    border: 1px solid var(--rand);
    border-radius: 3px;
    background: var(--balk);
  }
</style>
