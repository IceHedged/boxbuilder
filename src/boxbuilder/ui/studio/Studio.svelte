<script lang="ts">
  import Resultaat from "../Resultaat.svelte";
  import Weergave3D from "../Weergave3D.svelte";
  import VlakUitslagen from "../VlakUitslagen.svelte";
  import Papierpaneel from "../Papierpaneel.svelte";
  import { botsingVan, rodeDelen } from "../../kern/botsing";
  import { scharnierHoeken } from "../../kern/ruimte";
  import Templateresultaat from "../Templateresultaat.svelte";
  import Grijsbordpaneel from "../Grijsbordpaneel.svelte";
  import Vrijpaneel from "../Vrijpaneel.svelte";
  import Eigenschappen from "./Eigenschappen.svelte";
  import Materiaalprofielen from "./Materiaalprofielen.svelte";
  import { Geschiedenis, handelingVan } from "../geschiedenis";
  import { standaardVoorNieuw } from "../materiaalprofielen.svelte";
  import { pasProfielToe } from "../../kern/materiaalprofiel";
  import { begripVeld } from "../namen";
  import Vakkenopties from "./Vakkenopties.svelte";
  import VrijPopup from "../VrijPopup.svelte";
  import { blokkenMetLog } from "../../kern/vrij/log";
  import { effectiefOntwerp, pasToe, vertaalOntwerp, zoalsIn3D } from "../../kern/vrij/vertaal";
  import { pasOnderdelenToe } from "../../kern/vrij/vertaal";
  import type { Wijziging } from "../../kern/ontwerp";
  import type { Blok3D } from "../../drie-d/blokken";
  import { sleepSchot } from "../../kern/bouwstenen/vakindeling";
  import { standaardInstellingen, type Vakindeling } from "../../kern/ontwerp";
  import { staat } from "../staat.svelte";
  import { kiesEnLeesMetPad, kiesEnSchrijf, kiesEnSchrijfBinair, toonInVerkenner } from "../bestanden";
  import MapOpenen from "../../../gedeeld/ui/MapOpenen.svelte";
  import { taal, t } from "../../../i18n/taal.svelte";
  import { vul, type Sleutel } from "../../../i18n";
  import { maatlijnen, type Maat } from "../../kern/maatlijnen";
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
  import { sleepLusje, sleepSluiting } from "../../kern/bouwstenen/sluiting";
  import type { SleepAs } from "../../kern/ruimte";
  import { vlakNaam } from "../namen";
  import Papierbibliotheek from "../Papierbibliotheek.svelte";
  import { bib, laadBibliotheek } from "../bibliotheekopslag.svelte";
  import { metBibliotheek, voegBibliotheekPapierToe, type PapierRegel } from "../../kern/papierbibliotheek";
  import { untrack } from "svelte";
  import { normaliseerDraai, vlakMidden } from "../../kern/bekleding/papieruv";
  import { draaiVan, laagVoor, zetDraai } from "../../kern/bekleding/toewijzing";
  import { vlakkenVan } from "../../kern/zicht";
  import { plaats } from "../../../gedeeld/ui/plaats";
  import Menubalk from "../../../gedeeld/ui/raam/Menubalk.svelte";
  import Knop from "../../../gedeeld/ui/raam/Knop.svelte";
  import Icoon from "../../../gedeeld/ui/raam/Icoon.svelte";
  import Zwevend, { herstelIndeling } from "../../../gedeeld/ui/raam/Zwevend.svelte";
  import Optiezone from "../../../gedeeld/ui/raam/Optiezone.svelte";
  import Statusbalk from "../../../gedeeld/ui/raam/Statusbalk.svelte";
  import Dialoog from "../../../gedeeld/ui/raam/Dialoog.svelte";
  import Toast from "../../../gedeeld/ui/raam/Toast.svelte";
  import type { Menu, MenuRegel, Scherm } from "../../../gedeeld/ui/raam/menu";
  import { getal } from "../../../i18n";
  import { standBij, losDeksel } from "../../kern/stand";
  import { kaartNaam } from "../../kern/templates";
  import { grijsbordKeuze, grijsbordPerDikte } from "../../kern/kartonindeling";
  import { penseelVoorToets } from "../../kern/bekleding/palet";
  import { templateInfo } from "../../kern/templates";
  import { nieuwDeel, verwijderDeel } from "./vrij";
  import { voorbeelden } from "../../kern/deellijn";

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
    taalMenu,
    overBound,
    actief = true,
  }: {
    naarStart?: () => void;
    startTekst?: string;
    naarHoofdmenu?: () => void;
    bijBestand?: (o: Ontwerp, pad: string | null, soort: "geopend" | "bewaard") => void;
    kiesScherm?: (s: Scherm) => void;
    gewijzigd?: boolean;
    taalMenu?: MenuRegel;
    overBound?: MenuRegel;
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
  const actieveMaat = $derived(maatMuis ?? maatFocus);
  const alleMaten = $derived(maatlijnen(staat.ontwerp, resultaat));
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
      staat.ontwerp.modus = "vrij";
      staat.ontwerp.wijzigingslog ??= [];
      staat.bovenaanzicht = false;
      openStand = 0;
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
  const onbekleed = $derived(nietBekleed(staat.ontwerp, vlakken));
  // H16.4, punt 5; H16.6, PZ1: in 3D de kleur van het papier op elk zijvlak, uit vlakIndexen (één bron, ook prisma's)
  const indexen = $derived(vlakken.map((v) => ({ id: v.id, ix: vlakIndexen(v, blokken) })));
  const zijden = $derived.by(() => {
    const uit: Zijdekleuren = {};
    const papierVan = toewijzing(staat.ontwerp, vlakken);
    const perId = new Map(blokken.map((b) => [b.id, b]));
    for (const { id, ix } of indexen) {
      // plan 0.3, hoofdstuk 5: het vlak van een aangeklikte uitslag licht op (PR1: vóór de textuur)
      const soort = staat.ontwerp.papiersoorten?.find((p) => p.id === papierVan[id]);
      const kleur = staat.oplichten === id ? "#ff7a00" : soort?.kleur;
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
    }
    return uit;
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
  const sluitDelen = $derived(vrij ? [] : [...sluitingBlokken(resultaat), ...lusjeBlokken(resultaat, staat.ontwerp.lusjes)]);
  let symmetrie = $state(true);
  let sluitStart: number[] | number | null = null;
  // SG3–SG5: slepen langs de rand; de kern bewaakt stap, symmetrie en grenzen
  function opSluiting(x: SleepAs, delta: number, klaar: boolean, opties: { fijn: boolean; alleen: boolean }) {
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
    if (x.soort === "sluiting" && staat.ontwerp.sluiting) delete staat.ontwerp.sluiting.posities;
    if (x.soort === "lusje" && staat.ontwerp.lusjes) {
      delete staat.ontwerp.lusjes[x.sleutel as string];
      if (Object.keys(staat.ontwerp.lusjes).length === 0) delete staat.ontwerp.lusjes;
    }
  }
  const linnenKleur = $derived(staat.ontwerp.papiersoorten?.find((p) => p.soort === "linnen")?.kleur ?? "#9c8f7a");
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
    if (h.soort === "parameter") return `${begripVeld(b.template, h.naam).label} ${getal(taal.huidig, h.waarde)}`;
    if (h.soort === "keuze") return begripVeld(b.template, h.naam).label;
    if (h.soort === "materiaalprofiel") return vul(t("box.handeling.profiel"), { naam: h.naam });
    return t(`box.handeling.${h.soort}` as Sleutel);
  }
  const geschiedenis = new Geschiedenis({
    zet: (tekst) => (staat.ontwerp = JSON.parse(tekst) as Ontwerp),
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

  // Bouwplan M7: handleiding als PDF, in de taal van de app. De PDF-code laadt pas als hij nodig is.
  let pdfBezig = $state(false);
  // P7: keuze in het exportvenster: aftekentekening, print 1:1 of beide
  let exportOpen = $state(false);
  let exportKeuze = $state<"aftekening" | "print" | "beide">("aftekening");
  // Plan 0.8.2, EM3–EM6: na een geslaagde PDF-export de melding "Map openen" naast de knop; het pad uit EM2
  let pdfPad = $state<string | null>(null);
  // H8.7, VB2 (plan 0.6.1): een open log uit vrij boetseren wordt nooit stil genegeerd: eerst een keuze
  let vrijExport = $state(false);
  async function pdf(keuzeLog?: "doorvoeren" | "zoals3d") {
    exportOpen = false;
    if ((staat.ontwerp.wijzigingslog ?? []).length > 0 && !keuzeLog) {
      vrijExport = true;
      return;
    }
    vrijExport = false;
    if (keuzeLog === "doorvoeren") {
      const huidig = $state.snapshot(staat.ontwerp) as Ontwerp;
      staat.ontwerp = pasToe(huidig, vertaalOntwerp(huidig));
    }
    pdfBezig = true;
    pdfPad = null; // EM5: een nieuwe export sluit de melding
    try {
      const [{ maakHandleidingVan }, { maakPdf }] = await Promise.all([import("../../pdf/handleiding"), import("../../pdf/pdf")]);
      const snapshot = $state.snapshot(staat.ontwerp) as Ontwerp;
      const ontwerp = keuzeLog === "zoals3d" ? zoalsIn3D(snapshot) : snapshot;
      const keuze = { aftekening: exportKeuze !== "print", print: exportKeuze !== "aftekening" };
      // AR4 (plan 0.8, N47): ook de kraagdoos krijgt de handleiding uit het beeldmodel (H25)
      const h = maakHandleidingVan(ontwerp, berekenTemplate(ontwerp), taal.huidig, keuze);
      const data = await maakPdf(h.paginas, ontwerp.naam);
      const pad = await kiesEnSchrijfBinair(data, ontwerp.naam, "PDF", "pdf", "application/pdf");
      // EM6: geen melding bij annuleren (null) of zonder pad (browser: "")
      pdfPad = pad ? pad : null;
      if (h.pastNiet.length > 0) {
        staat.fout = { kop: t("handleiding.pastNiet", { soorten: h.pastNiet.join(", ") }), regels: [] };
      }
    } catch (e) {
      staat.fout = { kop: t("handleiding.fout"), regels: [String(e)] };
    } finally {
      pdfBezig = false;
    }
  }

  // H12.3: klik in 3D op een segment opent het paneel "Vakken".
  function kies3d(b: Blok3D, zijde?: number) {
    // SZ3: klik op een strook: de strook licht op en de lijst toont de bekleedstap
    const s = scharnierAan ? scharnierVan(b) : null;
    if (s) {
      gekozenScharnier = gekozenScharnier === s.id ? null : s.id;
      return;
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
  const rood = $derived(rodeDelen(botsing, scharnierHoeken(resultaat.scharnieren ?? [], openStand)));
  let ladeStand = $state<Record<string, number>>({});
  function sleep3d(b: Blok3D, delta: number, klaar: boolean, fijn: boolean) {
    const seg = b.segment ? resultaat.segmenten[b.segment] : undefined;
    if (!seg || !b.greep || !b.segment) return;
    sleepStart ??= $state.snapshot(seg.vakindeling) as Vakindeling;
    const regels = {
      vmin: staat.ontwerp.instellingen.vmin ?? standaardInstellingen.vmin,
      vmax: staat.ontwerp.instellingen.vmax ?? standaardInstellingen.vmax,
    };
    const r = sleepSchot(sleepStart, seg.netto, seg.maten.ts, regels, b.greep, delta, fijn);
    staat.ontwerp.segmenten ??= {};
    staat.ontwerp.segmenten[b.segment] = { ...(staat.ontwerp.segmenten[b.segment] ?? {}), vakindeling: r.vakindeling };
    staat.segment = b.segment;
    if (klaar) sleepStart = null;
  }

  /** Bouwplan 0.8.4: Export (stap I) opent tot dan het oude exportvenster. */
  export function toonExport() {
    exportOpen = true;
  }
  export function nieuw(o: Ontwerp) {
    // MP7: een nieuw ontwerp krijgt het standaardprofiel
    staat.ontwerp = pasProfielToe(o, standaardVoorNieuw());
    // H12.3 punt 1: bij O1 is het segment direct gekozen
    staat.segment = o.template === "o1" ? "bak" : null;
    staat.bovenaanzicht = false;
    openStand = 0;
    ladeStand = {};
    alles = 0;
    staat.dekselOpen = 0;
    staat.weergave = "3d";
    staat.fout = null;
    gekozenDeel = null;
    if (vrij) selectie = null;
    // OM3: Nieuw wist de geschiedenis
    geschiedenis.wis(ontwerpTekst());
  }

  // ---------------------------------------------------------------- 6.3 gereedschap
  type Gereedschap = "kiezen" | "penseel" | "pipet" | "gum" | "draaien" | "sluiting" | "deellijn" | "vakken" | "meten" | "vrij";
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
  const TOETS_GEREEDSCHAP: Record<string, Gereedschap> = Object.fromEntries(GEREEDSCHAP.map(([id, , k]) => [k.toLowerCase(), id]));
  let keuze = $state<Gereedschap>("kiezen");
  /** Penseel en Gum volgen staat.penseel (het palet zet hem ook); Vrij boetseren is een modus (GR5). */
  const gereedschap = $derived<Gereedschap>(
    vrij ? "vrij" : staat.penseel === GUM ? "gum" : staat.penseel ? "penseel" : keuze === "penseel" || keuze === "gum" ? "kiezen" : keuze,
  );
  let laatstePapier: string | null = null;
  $effect(() => {
    if (staat.penseel && staat.penseel !== GUM) laatstePapier = staat.penseel;
  });
  // GR2: Deellijn alleen bij d2, d3 en de bakkentoren; Vakken alleen met een segment; Sluiting alleen met een sluiting
  const DEELLIJN = ["d2", "d3", "bakkentoren"];
  const heeftVakken = $derived(Object.keys(resultaat.segmenten).length > 0);
  const heeftSluiting = $derived(!!resultaat.sluiting || !!templateInfo(staat.ontwerp.template).sluitingKeuze || sluitDelen.length > 0);
  function grijsVan(id: Gereedschap): string | null {
    if (vrij && id !== "kiezen" && id !== "vrij") return t("box.gr.inVrij");
    if (id === "deellijn" && !DEELLIJN.includes(staat.ontwerp.template)) return t("box.gr.nietBijTemplate");
    if (id === "vakken" && !heeftVakken) return t("box.gr.geenVakken");
    if (id === "sluiting" && !heeftSluiting) return t("box.gr.geenSluiting");
    if (id === "meten") return t("box.gr.nogNiet");
    return null;
  }
  /** 6.4: Deellijn in de optiezone: de voorbeelden (zoals het Deellijnpaneel; d3: vooraanzicht, anders bovenaanzicht). */
  function deellijnVoorbeeld(k: "standaard" | "horizontaal" | "hoekTotHoek") {
    const o = staat.ontwerp;
    const h = o.template === "d3" ? (o.parameters.H?.waarde ?? 0) : resultaat.buitenmaat.breedte;
    const v = voorbeelden(h)[k];
    o.parameters.a = { waarde: v.a, bron: "gebruiker", status: "vastgezet" };
    o.parameters.b = { waarde: v.b, bron: "gebruiker", status: "vastgezet" };
  }
  function kiesGereedschap(id: Gereedschap) {
    if (id === "vrij") {
      wisselVrij();
      return;
    }
    if (grijsVan(id)) return;
    keuze = id;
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

  // ---------------------------------------------------------------- 6.2 Open en dicht (DW4: de schuif Alles volgt standBij)
  let alles = $state(0);
  let openDichtOpen = $state(false);
  const heeftBeweging = $derived(!!resultaat.scharnieren?.length || !!resultaat.lades?.length || losDeksel(resultaat).length > 0);
  function zetAlles(v: number) {
    alles = v;
    halfOpen = false;
    const s = standBij(resultaat, v);
    if (resultaat.scharnieren?.length) openStand = s.open;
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
  type Venster = "gereedschap" | "eigenschappen" | "palet" | "stuklijst" | "bekleding" | "meldingen" | "doorzichtig";
  const VENSTERS_SLEUTEL = "bound.boxbuilder.vensters";
  const STANDAARD: Record<Venster, boolean> = { gereedschap: true, eigenschappen: true, palet: true, stuklijst: false, bekleding: false, meldingen: false, doorzichtig: false };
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
  const buiten = $derived(resultaat.buitenmaat);
  const buitenTekst = $derived(buiten ? `${g(Math.round(buiten.lengte * 10) / 10)} × ${g(Math.round(buiten.breedte * 10) / 10)} × ${g(Math.round(buiten.hoogte * 10) / 10)}` : "");
  const alleDelen = $derived([...stuklijst.karton, ...stuklijst.vrij].filter((r) => !r.doorgestreept));
  const aantalDelen = $derived(alleDelen.reduce((s, r) => s + r.aantal, 0));
  const kartonDm2 = $derived(Math.round(alleDelen.reduce((s, r) => s + r.lengte * r.breedte * r.aantal, 0) / 1000) / 10);
  const grijsbord = $derived.by(() => {
    const k = grijsbordKeuze(staat.ontwerp.grijsbord);
    return grijsbordPerDikte(stuklijst, k.formaten, k.instelling);
  });
  const aantalVellen = $derived(grijsbord.reduce((s, x) => s + x.vellen.length, 0));
  const meldingen = $derived([
    ...stuklijst.meldingen.map((m) => vul(t(`melding.${m.code}` as Sleutel), Object.fromEntries(Object.entries(m.waarden ?? {}).map(([k, v]) => [k, typeof v === "number" ? g(v) : v])))),
    ...(onbekleed.length ? [vul(t("box.melding.nietBekleed"), { n: String(onbekleed.length) })] : []),
  ]);
  const gekozenTekst = $derived(vrij ? (selectie ?? "") : zweef ? vlakNaam(zweef) : staat.segment ? staat.segment : "");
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
        { icoon: "vrij", naam: t("box.gr.vrij"), toets: "F", vink: vrij, doe: wisselVrij },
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
        ...(taalMenu ? ["-" as const, taalMenu] : []),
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
        "-",
        { icoon: "meer", naam: t("box.venster.doorzichtig"), vink: vensters.doorzichtig, doe: () => wissel("doorzichtig") },
        { icoon: "meer", naam: t("box.venster.herstel"), doe: herstel },
      ],
    },
    {
      naam: t("box.menu.help"),
      regels: [{ icoon: "help", naam: t("box.menu.sneltoetsen"), toets: "F1", doe: () => (sneltoetsenOpen = true) }, ...(overBound ? [overBound] : [])],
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
    if (typen) return;
    const ctrl = e.ctrlKey || e.metaKey;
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
      <button title={t("papier.draaiLinks")} aria-label={t("papier.draaiLinks")} onclick={() => draaiPopup && draaiVlak(draaiPopup.vlak, -90)}>⟲</button>
      <button title={t("papier.draaiRechts")} aria-label={t("papier.draaiRechts")} onclick={() => draaiPopup && draaiVlak(draaiPopup.vlak, 90)}>⟳</button>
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
    <span class="streep"></span>
    <!-- 6.4: de optiezone volgt het gereedschap en de keuze -->
    <Optiezone>
      {#if vrij}
        <span class="zacht">{gekozenTekst ? gekozenTekst : t("vrij.geen")}</span>
        <button type="button" class="tknop" onclick={wisselVrij}><Icoon naam="goed" maat={16} />{t("box.studio.doorvoeren")}</button>
      {:else if gereedschap === "penseel" || gereedschap === "gum"}
        <!-- I103: de penseelmelding (was een strook op de 3D-weergave) -->
        {#if actiefPapier}<span class="staal" style={`background:${actiefPapier.kleur}`}></span>{/if}
        <span role="status">{staat.penseel === GUM ? t("palet.gumAan") : t("papier.penseelAan").replace("{papier}", actiefPapier?.naam ?? "")}{#if zweef} · <b>{vlakNaam(zweef)}</b>{/if}</span>
      {:else if gereedschap === "deellijn"}
        <span class="zacht">{t("dl.titel")}</span>
        {#each [["standaard", "dl.standaard"], ["horizontaal", "dl.horizontaal"], ["hoekTotHoek", "dl.hoekTotHoek"]] as const as [k, n] (k)}
          <button type="button" class="tknop" data-voorbeeld={k} onclick={() => deellijnVoorbeeld(k)}>{t(n)}</button>
        {/each}
        <!-- 6.4: het scharnier links / rechts (D3) of achter / voor (bakkentoren) -->
        {#each staat.ontwerp.template === "d3" ? [["scharnier", 0, "dl.links"], ["scharnier", 1, "dl.rechts"]] as const : staat.ontwerp.template === "bakkentoren" ? [["scharnierhoek", 0, "bt.achter"], ["scharnierhoek", 1, "bt.voor"]] as const : [] as const as [p, w, n] (`${p}${w}`)}
          <button type="button" class="tknop" data-scharnier={w} aria-pressed={(staat.ontwerp.parameters[p]?.waarde ?? 0) === w}
            onclick={() => (staat.ontwerp.parameters[p] = { waarde: w, bron: "gebruiker", status: "vastgezet" })}>{t(n)}</button>
        {/each}
      {:else if gereedschap === "sluiting"}
        <!-- 6.4: Sluiting: symmetrie, automatisch -->
        <label class="tknop"><input type="checkbox" bind:checked={symmetrie} />{t("sluitingpaneel.symmetrie")}</label>
        {#if resultaat.sluiting?.vastgezet}<button type="button" class="tknop" onclick={() => staat.ontwerp.sluiting && delete staat.ontwerp.sluiting.posities}>{t("sluitingpaneel.automatisch")}</button>{/if}
        <span class="zacht">{t("box.studio.optiesSluiting")}</span>
      {:else if gereedschap === "vakken" && staat.segment && resultaat.segmenten[staat.segment]}
        <!-- 6.4: Vakken: rij erbij / weg, vakken ±, draai, gelijk, methode -->
        <Vakkenopties id={staat.segment} segment={resultaat.segmenten[staat.segment]!} />
      {:else if gekozenTekst}
        <b>{gekozenTekst}</b>
      {/if}
    </Optiezone>
    <span class="pdf-anker">
      <button type="button" class="primair" data-tip={tip(t("box.studio.pdfTip"), "Ctrl+E")} disabled={pdfBezig} onclick={() => kiesScherm("export")}><Icoon naam="check-export" />{pdfBezig ? t("handleiding.bezig") : t("box.studio.pdf")}</button>
      {#if pdfPad}
        <!-- EM3, EM4: Openen → Verkenner met het nieuwe bestand gekozen; EM5: Esc, klik buiten of een nieuwe export sluit -->
        <MapOpenen open={() => void toonInVerkenner(pdfPad ?? "")} sluit={() => (pdfPad = null)} />
      {/if}
    </span>
  </div>

  <div class="werk" data-werk>
    {#if staat.weergave === "3d"}
      <Weergave3D bind:this={drieD} blokken={[...blokken, ...sluitDelen, ...(toonScharnieren ? linnenScharnieren.flatMap((x) => x.stroken) : [])]} {zijden}
        kleuren={{ pen: "#efe6cf", band: linnenKleur }} onsluiting={opSluiting} onsluitingauto={opSluitingAuto} penseel={staat.penseel !== null && !vrij} onzweef={opZweef}
        scharnierWeergave={{ aan: toonScharnieren, gekozen: gekozenScharnier, assen: linnenScharnieren.filter((x) => x.zijde === "buiten").map((x) => ({ punt: x.as.punt, richting: x.as.richting, lengte: x.lengte, ...(x.draai ? { draai: x.draai } : {}) })) }}
        vasteHoek={halfOpen && toonScharnieren ? 45 : null} dekselOpen={staat.dekselOpen} bovenaanzicht={staat.bovenaanzicht}
        beweging={{ ...(resultaat.scharnieren ? { scharnieren: resultaat.scharnieren } : {}), ...(resultaat.lades ? { lades: resultaat.lades } : {}) }}
        open={openStand} {ladeStand} rood={rood} gekozen={vrij ? null : gekozenDeel} rechts={vensters.eigenschappen || vensters.bekleding ? EIGENSCHAPPEN_BREEDTE : 0}
        kader={staat.ontwerp.template + staat.ontwerp.naam} onkies={kies3d}
        {vrij} {selectie} onvlak={opVlak} onverplaats={opVerplaats} onsleep={sleep3d} maten={getoondeMaten} />
    {:else if staat.weergave === "uitslagen"}
      <div class="blad" class:rechtsvrij={vensters.eigenschappen || vensters.bekleding} class:bovenvrij={vensters.palet && !vrij}><VlakUitslagen uitslagen={vlakUitslagen} /></div>
    {:else}
      <!-- 6.10: Vellen = de indeling van papier en grijsbord -->
      <div class="blad vellen" class:rechtsvrij={vensters.eigenschappen || vensters.bekleding} class:bovenvrij={vensters.palet && !vrij}>
        <Papierpaneel resultaten={papier} />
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
          {/if}
        </div>
      </Zwevend>
    {/if}

    {#if vensters.palet && !vrij}
      <!-- 6.8, H16.6, PS3: het palet -->
      <Zwevend sleutel="box.palet" titel={t("box.venster.palet")} woord={t("box.venster.palet")} x={90} y={8} breedte={480} doorzichtig={vensters.doorzichtig} sluit={() => wissel("palet")}>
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
            <Vrijpaneel {blokken} {selectie} onklaar={wisselVrij} />
          {:else}
            <!-- 6.5, 6.6: groepen per deel met begrippen (vervangt het Template- en Parameterpaneel) -->
            <Eigenschappen {resultaat} {maten} {botsing} {openStand} onopen={(v) => (openStand = v)} bind:symmetrie bind:eenvoudig kies={kiesVlak} />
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

    {#if vensters.meldingen}
      <Zwevend sleutel="box.meldingen" titel={t("box.venster.meldingen")} woord={t("box.venster.meldingen")} x={90} y={360} breedte={320} doorzichtig={vensters.doorzichtig} sluit={() => wissel("meldingen")}>
        <div class="vensterlijf" data-meldingen>
          {#if meldingen.length}
            <ul class="meldingen">{#each meldingen as m, i (i)}<li><Icoon naam="waarschuwing" maat={14} accent />{m}</li>{/each}</ul>
          {:else}
            <p class="zacht"><Icoon naam="goed" maat={14} /> {t("box.status.goed")}</p>
          {/if}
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
              <input type="range" min="0" max="1" step="0.01" bind:value={openStand} oninput={() => (halfOpen = false)} aria-label={t("drie-d.openDicht")} /></label>
          {/if}
          {#each resultaat.lades ?? [] as l, i (l.id)}
            <label><span>{l.id === "deksel" ? t("drie-d.deksel") : l.id === "kappen" ? t("drie-d.kappen") : (resultaat.lades?.length ?? 0) > 1 ? `${t("drie-d.lade")} ${i + 1}` : t("drie-d.lade")}</span>
              <input type="range" min="0" max="1" step="0.01" value={ladeStand[l.id] ?? 0}
                oninput={(e) => (ladeStand = { ...ladeStand, [l.id]: Number(e.currentTarget.value) })} aria-label={l.id === "kappen" ? t("drie-d.kappen") : t("drie-d.lade")} /></label>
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

    {#if exportOpen}
      <div class="export" role="dialog" aria-label={t("export.titel")}>
        <strong>{t("export.titel")}</strong>
        {#each ["aftekening", "print", "beide"] as const as k (k)}
          <label><input type="radio" name="export" value={k} bind:group={exportKeuze} /> {t(`export.${k}`)}</label>
        {/each}
        <p>{t("export.uitleg")}</p>
        <button onclick={() => pdf()}>{t("export.maak")}</button>
      </div>
    {/if}

    {#if vrijExport}
      <!-- H8.7, VB2: wijzigingen uit vrij boetseren die nog niet zijn doorgevoerd -->
      <div class="export" role="dialog" aria-label={t("export.vrijTitel")} data-testid="vrij-export">
        <strong>{t("export.vrijTitel")}</strong>
        <p>{t("export.vrijUitleg")}</p>
        <button onclick={() => pdf("doorvoeren")}>{t("export.vrijDoorvoeren")}</button>
        <button onclick={() => pdf("zoals3d")}>{t("export.vrijZoals3d")}</button>
        <button onclick={() => (vrijExport = false)}>{t("export.vrijAnnuleren")}</button>
      </div>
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
    <div class="hulp"><span>{t(`box.hulp.${gereedschap}` as Sleutel)}</span></div>
    <div class="vak" data-gekozen>{gekozenTekst}</div>
    <div class="vak">
      <button type="button" class="chip" data-meldingen-chip data-tip={t("box.venster.meldingen")} onclick={() => wissel("meldingen")}>
        {#if meldingen.length}<Icoon naam="waarschuwing" maat={12} accent />{meldingen.length}{:else}<Icoon naam="goed" maat={14} />{/if}
      </button>
    </div>
    <div class="vak" data-buitenmaat data-tip={t("box.info.buiten")}>{buitenTekst}</div>
    <div class="vak" data-delen>{vul(t("box.status.delen"), { n: String(aantalDelen) })}</div>
    <div class="vak" data-karton data-tip={t("box.info.karton")}>{g(kartonDm2)} dm²</div>
    <div class="vak" data-vellen data-tip={t("box.status.vellenTip")}><Icoon naam="grijsbord" maat={14} />{vul(t("box.status.vellen"), { n: String(aantalVellen) })}</div>
  </Statusbalk>
</div>

{#if sneltoetsenOpen}
  <Dialoog titel={t("box.menu.sneltoetsen")} sluit={() => (sneltoetsenOpen = false)}>
    <table class="toetsen">
      <tbody>
        {#each GEREEDSCHAP as [id, , k] (id)}<tr><td><kbd>{k}</kbd></td><td>{t(`box.gr.${id}`)}</td></tr>{/each}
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
  :global(.tknop).aan {
    background: var(--inkt);
    color: var(--papier);
  }
  .zacht {
    color: var(--inkt-55);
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
  .export button,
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
  .export button:hover,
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
  .hulp {
    flex: 1 1 auto !important;
    min-width: 0;
    overflow: hidden;
  }
  .hulp span {
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .export {
    position: absolute;
    right: 12px;
    top: 8px;
    z-index: 30;
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 10px 12px;
    background: var(--papier);
    border: 1px solid var(--rand);
    box-shadow: 0 4px 14px var(--schaduw);
    max-width: 20rem;
  }
  .export p {
    margin: 0;
    color: var(--inkt-55);
    font-size: 12px;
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
