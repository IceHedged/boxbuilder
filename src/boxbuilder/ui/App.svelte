<script lang="ts">
  import Taalkeuze from "../../gedeeld/Taalkeuze.svelte";
  import Parameterpaneel from "./Parameterpaneel.svelte";
  import Resultaat from "./Resultaat.svelte";
  import Weergave3D from "./Weergave3D.svelte";
  import VlakUitslagen from "./VlakUitslagen.svelte";
  import Papierpaneel from "./Papierpaneel.svelte";
  import Templatekeuze from "./Templatekeuze.svelte";
  import Templatepaneel from "./Templatepaneel.svelte";
  import Bakkentorenpaneel from "./Bakkentorenpaneel.svelte";
  import Deellijnpaneel from "./Deellijnpaneel.svelte";
  import { botsingVan, rodeDelen } from "../kern/botsing";
  import { scharnierHoeken } from "../kern/ruimte";
  import Templateresultaat from "./Templateresultaat.svelte";
  import Grijsbordpaneel from "./Grijsbordpaneel.svelte";
  import Vakkenpaneel from "./Vakkenpaneel.svelte";
  import Onderdelenlijst from "./Onderdelenlijst.svelte";
  import Vrijpaneel from "./Vrijpaneel.svelte";
  import VrijPopup from "./VrijPopup.svelte";
  import { blokkenMetLog } from "../kern/vrij/log";
  import { effectiefOntwerp, pasToe, vertaalOntwerp, zoalsIn3D } from "../kern/vrij/vertaal";
  import { pasOnderdelenToe } from "../kern/vrij/vertaal";
  import type { Wijziging } from "../kern/ontwerp";
  import type { Blok3D } from "../drie-d/blokken";
  import { sleepSchot } from "../kern/bouwstenen/vakindeling";
  import { standaardInstellingen, type Vakindeling } from "../kern/ontwerp";
  import { staat } from "./staat.svelte";
  import { kiesEnLeesMetPad, kiesEnSchrijf, kiesEnSchrijfBinair, toonInVerkenner } from "./bestanden";
  import MapOpenen from "../../gedeeld/ui/MapOpenen.svelte";
  import { taal, t } from "../../i18n/taal.svelte";
  import { vul, type Sleutel } from "../../i18n";
  import { berekenMaten } from "../kern/maten";
  import { controleerBoek } from "../../koppeling/controleer";
  import { leesOntwerp, schrijfOntwerp, type Bestandsfout } from "../kern/bestand";
  import type { Ontwerp } from "../kern/ontwerp";
  import { berekenTemplate, TEMPLATE_INFO } from "../kern/templates";
  import { berekenUitslagen } from "../kern/uitslag";
  import { effectieveStuklijst } from "../kern/stuklijst";
  import { berekenPapier, nietBekleed } from "../kern/bekleding/papier";
  import { alleVlakken, toewijzing } from "../kern/bekleding/toewijzing";
  import { vlakIndexen } from "../kern/zicht";
  import { uitslagenPerVlak } from "../kern/bekleding/uitslagen";
  import type { Zijdekleuren } from "../drie-d/weergave";
  import Toewijzing from "./Toewijzing.svelte";
  import Palet from "./Palet.svelte";
  import { GUM, penseelOpVlak, zorgVoorPalet } from "../kern/bekleding/palet";
  import { scharnierTekst } from "../kern/scharnieren";
  import { lusjeBlokken, sluitingBlokken } from "../kern/sluiting3d";
  import { sleepLusje, sleepSluiting } from "../kern/bouwstenen/sluiting";
  import type { SleepAs } from "../kern/ruimte";
  import Sluitingpaneel from "./Sluitingpaneel.svelte";
  import Ladepaneel from "./Ladepaneel.svelte";
  import { vlakNaam } from "./namen";
  import Papierbibliotheek from "./Papierbibliotheek.svelte";
  import { bib, laadBibliotheek } from "./bibliotheekopslag.svelte";
  import { metBibliotheek, voegBibliotheekPapierToe, type PapierRegel } from "../kern/papierbibliotheek";
  import { untrack } from "svelte";
  import { normaliseerDraai, vlakMidden } from "../kern/bekleding/papieruv";
  import { draaiVan, laagVoor, zetDraai } from "../kern/bekleding/toewijzing";
  import { vlakkenVan } from "../kern/zicht";
  import { plaats } from "../../gedeeld/ui/plaats";

  // Plan 0.7, 3.1: Boxbuilder is een module van Bound; de kop heeft een knop terug naar het startvenster,
  // en een dubbelgeklikt bestand komt als startTekst binnen.
  // Bouwplan 0.8.4, stap D: BoxApp toont dit scherm als Studio. "Nieuw" gaat naar het hoofdmenu (HM2); openen en
  // bewaren melden het ontwerp voor de tab Ontwerpen (HM3).
  let {
    naarStart,
    startTekst,
    naarHoofdmenu,
    bijBestand,
  }: {
    naarStart?: () => void;
    startTekst?: string;
    naarHoofdmenu?: () => void;
    bijBestand?: (o: Ontwerp, pad: string | null, soort: "geopend" | "bewaard") => void;
  } = $props();

  // H9: berekende gegevens worden altijd opnieuw berekend uit het ontwerp.
  // Plan 0.2: elke template geeft karton, 3D-blokken en buitenmaat; de kraagdoos heeft daarnaast
  // uitslagen, papier en handleiding (de andere templates volgen in T8–T11).
  const resultaat = $derived(berekenTemplate(staat.ontwerp));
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
  let muis = { x: 0, y: 0 };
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
  function toets(e: KeyboardEvent) {
    // H16.4, punt 4: Esc = penseel uit (het palet zet het penseel uit, PS4)
    if (e.key === "Escape") zweef = null;
    // PO3: Esc sluit de popup van de draai
    if (e.key === "Escape" && draaiPopup) {
      draaiPopup = null;
      return;
    }
    // SZ1: sneltoets S = scharnieren tonen (niet tijdens typen)
    const doel = e.target as HTMLElement | null;
    const typen = doel && (doel.tagName === "INPUT" || doel.tagName === "TEXTAREA" || doel.tagName === "SELECT" || doel.isContentEditable);
    if (!typen && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key === "s" || e.key === "S")) scharnierAan = !scharnierAan;
    // PB25b: Ctrl+Z na "Loskoppelen van bibliotheek" koppelt het papier weer
    if (!typen && (e.ctrlKey || e.metaKey) && !e.shiftKey && (e.key === "z" || e.key === "Z") && staat.losgekoppeld) {
      e.preventDefault();
      const { papier, bibliotheek } = staat.losgekoppeld;
      staat.losgekoppeld = null;
      const p = staat.ontwerp.papiersoorten?.find((x) => x.id === papier);
      if (p) {
        p.bibliotheek = bibliotheek;
        pasBibliotheekToe(false);
      }
    }
    // PO4: penseel aan, muis op een vlak met een bibliotheekpapier: R = +90°, Shift+R = −90° (niet tijdens typen)
    if (!typen && !e.ctrlKey && !e.metaKey && !e.altKey && (e.key === "r" || e.key === "R") && staat.penseel && zweef && bibliotheekVlak(zweef)) {
      e.preventDefault();
      draaiVlak(zweef, e.shiftKey ? -90 : 90);
    }
  }

  $effect(() => {
    document.documentElement.lang = taal.huidig;
    document.title = `${staat.ontwerp.naam} – ${t("app.titel")}`;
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

  // 3.1: een dubbelgeklikt .boxbuilder-bestand opent direct
  // svelte-ignore state_referenced_locally
  if (startTekst !== undefined) laadTekst(startTekst);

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
      const [{ maakHandleidingVan }, { maakPdf }] = await Promise.all([import("../pdf/handleiding"), import("../pdf/pdf")]);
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
    // PO3: penseel uit, klik op een vlak met een bibliotheekpapier → de popup van de draai bij de muis
    const vlak = vlakVan(b, zijde);
    draaiPopup = vlak && bibliotheekVlak(vlak) ? { vlak, x: muis.x, y: muis.y } : null;
    if (b.segment) staat.segment = b.segment;
  }
  // H12.5, SL9: schot slepen in 3D (alleen in het bovenaanzicht); zelfde rekenregel als in het diagram.
  let sleepStart: Vakindeling | null = null;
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

  // Plan 0.2, 2.4: "Nieuw" opent de templatekeuze.
  let keuzeOpen = $state(false);
  /** Bouwplan 0.8.4: het oude exportvenster (Export volgt in stap I). */
  export function toonExport() {
    exportOpen = true;
  }
  export function nieuw(o: Ontwerp) {
    staat.ontwerp = o;
    // H12.3 punt 1: bij O1 is het segment direct gekozen
    staat.segment = o.template === "o1" ? "bak" : null;
    staat.bovenaanzicht = false;
    openStand = 0;
    ladeStand = {};
    staat.weergave = "3d";
    staat.fout = null;
    keuzeOpen = false;
  }
</script>

<svelte:window onkeydown={toets}
  onpointerdown={(e) => {
    muis = { x: e.clientX, y: e.clientY };
    // PO3: een klik buiten de popup sluit hem
    if (draaiPopup && draaiEl && !draaiEl.contains(e.target as Node)) draaiPopup = null;
  }} />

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

<header>
  {#if naarStart}<button class="naar-start" onclick={naarStart} title={t("start.terug")} aria-label={t("start.terug")}>{t("start.terugKort")}</button>{/if}
  <div class="titel">
    <strong>{t("app.titel")}</strong>
    <span class="ondertitel">{t("app.ondertitel")}</span>
  </div>
  <nav>
    <button onclick={() => (naarHoofdmenu ? naarHoofdmenu() : (keuzeOpen = true))}>{t("knop.nieuw")}</button>
    <button onclick={openen}>{t("knop.openen")}</button>
    <button onclick={opslaan}>{t("knop.opslaan")}</button>
    <span class="pdf-anker">
      <button onclick={() => (exportOpen = !exportOpen)} disabled={pdfBezig}>{pdfBezig ? t("handleiding.bezig") : t("handleiding.knop")}</button>
      {#if pdfPad}
        <!-- EM3, EM4: Openen → Verkenner met het nieuwe bestand gekozen; EM5: Esc, klik buiten of een nieuwe export sluit -->
        <MapOpenen open={() => void toonInVerkenner(pdfPad ?? "")} sluit={() => (pdfPad = null)} />
      {/if}
    </span>
  </nav>
  <Taalkeuze />
</header>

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

{#if keuzeOpen}
  <Templatekeuze onkies={nieuw} onannuleer={() => (keuzeOpen = false)} />
{/if}

{#if staat.fout}
  <div class="fout" role="alert">
    <div>
      <strong>{staat.fout.kop}</strong>
      <ul>
        {#each staat.fout.regels as regel, i (i)}<li>{regel}</li>{/each}
      </ul>
    </div>
    <button onclick={() => (staat.fout = null)}>{t("knop.sluiten")}</button>
  </div>
{/if}

<div class="werkvlak">
  <aside class:breed={!kraagdoos}>
    {#if vrij}
      <Vrijpaneel {blokken} {selectie} onklaar={wisselVrij} />
    {:else if maten}
      <Parameterpaneel {maten} />
    {:else}
      {#if staat.ontwerp.template === "bakkentoren"}
        <Bakkentorenpaneel {resultaat} {botsing} />
      {:else}
        <Templatepaneel {resultaat} />
      {/if}
      {#if ["d3", "d2", "bakkentoren"].includes(staat.ontwerp.template)}
        <Deellijnpaneel {resultaat} {botsing} open={openStand} onopen={(v) => (openStand = v)} />
      {/if}
      <Sluitingpaneel {resultaat} bind:symmetrie />
      <Onderdelenlijst {resultaat} />
      {#if staat.segment && /^lade\d+$/.test(staat.segment) && resultaat.segmenten[staat.segment]}
        <Ladepaneel {resultaat} segment={staat.segment} />
      {/if}
      {#if staat.segment && resultaat.segmenten[staat.segment]}
        <Vakkenpaneel id={staat.segment} segment={resultaat.segmenten[staat.segment]!} />
      {/if}
    {/if}
    {#if !vrij}
      <Toewijzing {vlakken} resultaten={papier} nietBekleed={onbekleed} />
    {/if}
  </aside>
  <main>
    <!-- H16.6, PS3: het palet staat boven de weergave, altijd zichtbaar -->
    {#if !vrij}<Palet />{/if}
    <div class="tabs" role="tablist">
      <button role="tab" aria-selected={staat.weergave === "3d"} class:actief={staat.weergave === "3d"}
        onclick={() => (staat.weergave = "3d")}>{t("knop.weergave3d")}</button>
      <button role="tab" aria-selected={staat.weergave === "uitslagen"} class:actief={staat.weergave === "uitslagen"}
        onclick={() => (staat.weergave = "uitslagen")}>{t("knop.uitslagen")}</button>
      <button role="tab" aria-selected={staat.weergave === "papier"} class:actief={staat.weergave === "papier"}
        onclick={() => (staat.weergave = "papier")}>{t("knop.papier")}</button>
    </div>
    <div class="vlak">
      {#if staat.weergave === "3d"}
        <Weergave3D blokken={[...blokken, ...sluitDelen, ...(toonScharnieren ? linnenScharnieren.flatMap((x) => x.stroken) : [])]} {zijden}
          kleuren={{ pen: "#efe6cf", band: linnenKleur }} onsluiting={opSluiting} onsluitingauto={opSluitingAuto} penseel={staat.penseel !== null && !vrij} onzweef={opZweef}
          scharnierWeergave={{ aan: toonScharnieren, gekozen: gekozenScharnier, assen: linnenScharnieren.filter((x) => x.zijde === "buiten").map((x) => ({ punt: x.as.punt, richting: x.as.richting, lengte: x.lengte, ...(x.draai ? { draai: x.draai } : {}) })) }}
          vasteHoek={halfOpen && toonScharnieren ? 45 : null} dekselOpen={staat.dekselOpen} bovenaanzicht={staat.bovenaanzicht}
          beweging={{ ...(resultaat.scharnieren ? { scharnieren: resultaat.scharnieren } : {}), ...(resultaat.lades ? { lades: resultaat.lades } : {}) }}
          open={openStand} {ladeStand} rood={rood}
          kader={staat.ontwerp.template + staat.ontwerp.naam} onkies={kies3d}
          {vrij} {selectie} onvlak={opVlak} onverplaats={opVerplaats} onsleep={sleep3d} />
        {#if staat.penseel && !vrij}
          {@const p = staat.ontwerp.papiersoorten?.find((x) => x.id === staat.penseel)}
          <div class="penseelmelding" role="status">
            {staat.penseel === GUM ? t("palet.gumAan") : t("papier.penseelAan").replace("{papier}", p?.naam ?? "")}{#if zweef} · <strong>{vlakNaam(zweef)}</strong>{/if}
          </div>
        {/if}
        <button class="vrijknop" class:aan={vrij} aria-pressed={vrij} onclick={wisselVrij}>{t("knop.vrij")}</button>
        {#if linnenScharnieren.length > 0 && !vrij}
          <!-- H21, SZ1: schakelaar "Scharnieren" (sneltoets S) en SZ5 "Half open" -->
          <div class="scharnierbalk">
            <button class:aan={scharnierAan} aria-pressed={scharnierAan} title={t("scharnier.knopUitleg")} onclick={() => (scharnierAan = !scharnierAan)}>
              <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><rect x="1" y="3" width="6" height="10" fill="none" stroke="currentColor" /><rect x="9" y="3" width="6" height="10" fill="none" stroke="currentColor" /><rect x="6" y="3" width="4" height="10" fill="#d6336c" /></svg>
              {t("scharnier.knop")}</button>
            {#if scharnierAan}
              <button class:aan={halfOpen} aria-pressed={halfOpen} onclick={() => (halfOpen = !halfOpen)}>{t("scharnier.halfOpen")}</button>
            {/if}
          </div>
          {#if toonScharnieren}
            <!-- SZ4: legenda rechtsonder -->
            <div class="legenda" data-testid="scharnier-legenda">
              <span><i class="vol"></i>{t("scharnier.legenda.buiten")}</span>
              <span><i class="arcering"></i>{t("scharnier.legenda.binnen")}</span>
              <span><i class="as"></i>{t("scharnier.legenda.as")}</span>
            </div>
            {@const info = linnenScharnieren.find((x) => x.id === (zweefScharnier ?? gekozenScharnier))}
            {#if info}
              <div class="scharnierinfo" role="status" data-testid="scharnier-info">
                {scharnierTekst(info, taal.huidig)}
                {#if gekozenScharnier === info.id}<br />{t("scharnier.stap").replace("{stap}", t(`tstap.${info.stap}.kop` as Sleutel))}{/if}
              </div>
            {/if}
          {/if}
        {/if}
        {#if Object.keys(resultaat.segmenten).length > 0 && !vrij}
          <button class="boven" onclick={() => (staat.bovenaanzicht = !staat.bovenaanzicht)}>
            {staat.bovenaanzicht ? t("knop.vrijAanzicht") : t("knop.bovenaanzicht")}
          </button>
        {/if}
        {#if resultaat.scharnieren?.length || resultaat.lades?.length}
          <div class="schuiven">
            {#if resultaat.scharnieren?.length}
              <label>{t("drie-d.dicht")}
                <input type="range" min="0" max="1" step="0.01" bind:value={openStand} oninput={() => (halfOpen = false)} aria-label={t("drie-d.openDicht")} />
                {t("drie-d.open")}</label>
            {/if}
            {#each resultaat.lades ?? [] as l, i (l.id)}
              <label>{l.id === "deksel" ? t("drie-d.deksel") : l.id === "kappen" ? t("drie-d.kappen") : (resultaat.lades?.length ?? 0) > 1 ? `${t("drie-d.lade")} ${i + 1}` : t("drie-d.lade")}
                <input type="range" min="0" max="1" step="0.01" value={ladeStand[l.id] ?? 0}
                  oninput={(e) => (ladeStand = { ...ladeStand, [l.id]: Number(e.currentTarget.value) })} aria-label={l.id === "kappen" ? t("drie-d.kappen") : t("drie-d.lade")} /></label>
            {/each}
          </div>
        {:else if blokken.some((b) => b.groep === "deksel")}
        <button class="deksel" onclick={() => (staat.dekselOpen = !staat.dekselOpen)}>
          {staat.dekselOpen ? t("knop.dekselDicht") : t("knop.dekselOpen")}
        </button>
        {/if}
      {:else if staat.weergave === "uitslagen"}
        <VlakUitslagen uitslagen={vlakUitslagen} />
      {:else}
        <Papierpaneel resultaten={papier} />
      {/if}
    </div>
  </main>
  <aside class="rechts">
    {#if maten && uitslagen}
      <Resultaat {maten} {stuklijst} {papier} uitslagMeldingen={uitslagen.meldingen} />
    {:else}
      <Templateresultaat {resultaat} {stuklijst} {dikte} {papier} />
    {/if}
    <!-- H24, GB2: paneel Grijsbord bij de stuklijst -->
    <Grijsbordpaneel {stuklijst} />
  </aside>
</div>

<style>
  :global(html, body) {
    margin: 0;
    height: 100%;
    font-family: var(--letter);
    background: #faf8f4;
    color: #222;
  }
  :global(body) {
    display: flex;
    flex-direction: column;
  }
  :global(#app) {
    display: flex;
    flex-direction: column;
    height: 100vh;
  }
  :global(button) {
    font: inherit;
    font-size: 0.85rem;
    padding: 0.3rem 0.7rem;
    border: 1px solid #cfc8ba;
    border-radius: 3px;
    background: white;
    cursor: pointer;
  }
  :global(button:hover) {
    background: #f3efe7;
  }
  header {
    display: flex;
    align-items: center;
    gap: 1.5rem;
    padding: 0.6rem 1rem;
    border-bottom: 1px solid #e2ddd3;
  }
  .titel {
    flex: 1;
  }
  .ondertitel {
    margin-left: 0.75rem;
    color: #777;
    font-size: 0.9rem;
  }
  nav {
    display: flex;
    gap: 0.4rem;
  }
  .fout {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 1rem;
    background: #fdf0ee;
    border-bottom: 1px solid #e6b8b0;
    color: #7a2218;
    padding: 0.6rem 1rem;
    font-size: 0.85rem;
  }
  .fout ul {
    margin: 0.3rem 0 0;
    padding-left: 1.2rem;
  }
  .werkvlak {
    flex: 1;
    min-height: 0;
    display: grid;
    grid-template-columns: 19rem 1fr 20rem;
  }
  aside {
    overflow-y: auto;
    padding: 1rem;
    border-right: 1px solid #e2ddd3;
  }
  aside.rechts {
    border-right: none;
    border-left: 1px solid #e2ddd3;
  }
  main {
    min-width: 0;
    min-height: 0;
    display: flex;
    flex-direction: column;
  }
  .tabs {
    display: flex;
    gap: 0.25rem;
    padding: 0.5rem 0.75rem 0;
    border-bottom: 1px solid #e2ddd3;
  }
  .tabs button {
    border-bottom: none;
    border-radius: 3px 3px 0 0;
    background: #f3efe7;
  }
  .tabs button.actief {
    background: white;
    font-weight: 600;
  }
  .vlak {
    position: relative;
    flex: 1;
    min-height: 0;
  }
  .deksel {
    position: absolute;
    right: 1rem;
    bottom: 1rem;
  }
  .export {
    position: absolute;
    right: 9rem;
    top: 3rem;
    z-index: 5;
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    padding: 0.8rem 1rem;
    background: white;
    border: 1px solid #cfc8ba;
    border-radius: 4px;
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
    font-size: 0.85rem;
    max-width: 20rem;
  }
  .export p {
    margin: 0;
    color: #777;
    font-size: 0.75rem;
  }
  .schuiven {
    position: absolute;
    right: 1rem;
    bottom: 1rem;
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
    background: rgba(255, 255, 255, 0.85);
    padding: 0.4rem 0.6rem;
    border-radius: 4px;
    font-size: 0.8rem;
  }
  .schuiven label {
    display: flex;
    align-items: center;
    gap: 0.4rem;
  }
  .penseelmelding {
    position: absolute;
    left: 1rem;
    bottom: 3.2rem;
    background: rgba(255, 255, 255, 0.92);
    border: 1px solid #d9822b;
    border-radius: 3px;
    padding: 0.25rem 0.5rem;
    font-size: 0.8rem;
  }
  .vrijknop {
    position: absolute;
    left: 1rem;
    top: 0.8rem;
  }
  .vrijknop.aan {
    background: #d9822b;
    color: white;
    border-color: #a0581a;
  }
  .scharnierbalk {
    position: absolute;
    left: 1rem;
    top: 3.2rem;
    display: flex;
    gap: 0.3rem;
  }
  .scharnierbalk button {
    font: inherit;
    font-size: 0.8rem;
    display: inline-flex;
    gap: 0.3rem;
    align-items: center;
  }
  .scharnierbalk button.aan {
    background: #2b2b2b;
    color: white;
  }
  .legenda {
    position: absolute;
    right: 1rem;
    bottom: 5.2rem;
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
    font-size: 0.75rem;
    background: rgba(255, 255, 255, 0.9);
    border: 1px solid #ddd5c6;
    border-radius: 3px;
    padding: 0.3rem 0.5rem;
  }
  .legenda i {
    display: inline-block;
    width: 1.4rem;
    height: 0.6rem;
    margin-right: 0.35rem;
    vertical-align: middle;
  }
  .legenda .vol {
    background: #d6336c;
  }
  .legenda .arcering {
    background: repeating-linear-gradient(45deg, #d6336c 0 3px, #fff 3px 6px);
  }
  .legenda .as {
    height: 0;
    border-top: 2px dashed #222;
  }
  .scharnierinfo {
    position: absolute;
    left: 1rem;
    top: 5.6rem;
    background: rgba(255, 255, 255, 0.95);
    border: 1px solid #d6336c;
    border-radius: 3px;
    padding: 0.25rem 0.5rem;
    font-size: 0.8rem;
  }
  .boven {
    position: absolute;
    left: 1rem;
    bottom: 1rem;
  }
  .werkvlak:has(aside.breed) {
    grid-template-columns: 22rem 1fr 20rem;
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
</style>
