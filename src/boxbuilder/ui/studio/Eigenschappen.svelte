<script lang="ts" module>
  // EV5: de oude naam (met de letter) voor de tooltip, voor de velden die geen param.*-sleutel hebben
  import { t as tt } from "../../../i18n/taal.svelte";
  import type { Sleutel as S } from "../../../i18n";
  const OUD: Record<string, string> = { t: "inst.t", l: "inst.l", sk: "inst.sk", o: "inst.o", f: "inst.f", Lb: "nagemeten.Lb", Wb: "nagemeten.Wb", kraagL: "nagemeten.kraagL", kraagB: "nagemeten.kraagB" };
  function oudeNaam(naam: string): string | undefined {
    return OUD[naam] ? tt(OUD[naam] as S) : undefined;
  }
</script>

<script lang="ts">
  // Bouwplan 0.8.4, 6.5 (EV1–EV8) en 6.6 (BG1–BG9): het venster Eigenschappen.
  // Bovenaan Eenvoudig / Alles met het aantal velden; daaronder groepen per deel (BG2) met de plaats in de kop (BG3).
  // Vervangt het Templatepaneel en het Parameterpaneel (de rekenregels zijn dezelfde); de bijzondere panelen
  // (bakkentoren, deellijn, sluiting, onderdelen, lade, vakken) staan als groep in hetzelfde venster.
  import { untrack } from "svelte";
  import Getalveld from "../Getalveld.svelte";
  import Icoon from "../../../gedeeld/ui/raam/Icoon.svelte";
  import Keuzelijst from "../../../gedeeld/ui/raam/Keuzelijst.svelte";
  import Bakkentorenpaneel from "../Bakkentorenpaneel.svelte";
  import Deellijnpaneel from "../Deellijnpaneel.svelte";
  import Sluitingpaneel from "../Sluitingpaneel.svelte";
  import Onderdelenlijst from "../Onderdelenlijst.svelte";
  import Ladepaneel from "../Ladepaneel.svelte";
  import Vakkenpaneel from "../Vakkenpaneel.svelte";
  import Modulairpaneel from "./Modulairpaneel.svelte";
  import { isStandaardPas, PASVELDEN, pasregels } from "../../kern/modulair/pasregels";
  import { bakIn, inzetIn, ladeIn, plateauIn, SEGMENT_DOOS, STANDAARD_MODULAIR } from "../../kern/modulair/boom";
  // RP1 (0.9.6, stap D; V574): de cel in elke romp (een pad met de naam van de romp)
  import { celIn, ladePlank, rompVanPad, vakkenSegment } from "../../kern/modulair/romp-bediening";
  import { meerRompen } from "../../kern/modulair/rompen";
  import { BASIS, hsVrij } from "../../kern/modulair/basis";
  import { heeftDeellijn } from "../../kern/modulair/toren";
  import { vormVanOntwerp } from "../../kern/contract/vormen";
  import type { Gereedschap as CelGereedschap } from "../../kern/modulair/gereedschap";
  import { staat } from "../staat.svelte";
  import { profielen, voegToe, werkBij, uniekeNaam } from "../materiaalprofielen.svelte";
  import { pasProfielToe, profielStatus, profielUit } from "../../kern/materiaalprofiel";
  import type { Ontwerp } from "../../kern/ontwerp";
  import { begripVeld, segmentNaamIn } from "../namen";
  import { GROEPEN, PLAATS_ICOON, begripVan, groepVanVlak, type GroepId, type Regel } from "../begrippen";
  import { getal, vul, type Sleutel } from "../../../i18n";
  import { taal, t } from "../../../i18n/taal.svelte";
  import type { Maten } from "../../kern/maten";
  import type { Instellingen, ParameterNaam, TemplateId } from "../../kern/ontwerp";
  import { standaardInstellingen, standaardParameters } from "../../kern/ontwerp";
  import { templateInfo, type TemplateResultaat } from "../../kern/templates";
  import { veldSoort } from "../../kern/velden";
  import type { VeldOpModel } from "../getalregels";
  import { vulBekleding } from "../../kern/bekleding/toewijzing";
  import type { Botsresultaat } from "../../kern/botsing";

  interface Props {
    resultaat: TemplateResultaat | null;
    maten: Maten | null;
    botsing: Botsresultaat | null;
    openStand: number;
    onopen: (v: number) => void;
    /** V845 (0.9.7, stap D): de stand van helft B en de weg erheen voor het paneel Deellijn, als de beweging fasen heeft. */
    deellijnOpen?: number;
    opDeellijnOpen?: (v: number) => void;
    symmetrie?: boolean;
    /** EV4: het vlak dat in 3D is aangeklikt (n telt elke klik, ook op hetzelfde vlak). */
    kies?: { vlak: string; n: number } | null;
    /** H27, MU6: de gekozen cel van een modulaire doos, en de ene weg naar het ontwerp (`pasToe`, via de Studio). */
    cel?: string | null;
    opcel?: (g: CelGereedschap, pad: string, naam: string) => boolean;
    /** RP1 (stap D, V574): de romp waarin gewerkt wordt (een doos met meer rompen) en de weg om een andere te kiezen. */
    romp?: string | null;
    kiesRomp?: (romp: string) => void;
    /** MO3: de velden van Eenvoudig (namen), voor Maten tonen. */
    eenvoudig?: string[];
    /** MO4: het veld bij een maat (naam), voor typen op het model; null = geen veld dat je kunt invullen. */
    veldVan?: (naam: string) => VeldOpModel | null;
  }
  let { resultaat, maten, botsing, openStand, onopen, deellijnOpen, opDeellijnOpen, symmetrie = $bindable(true), kies = null, cel = null, opcel = () => false, romp = null, kiesRomp = () => {}, eenvoudig = $bindable([]), veldVan = $bindable(() => null) }: Props = $props();

  const o = $derived(staat.ontwerp);
  const tpl = $derived(o.template as TemplateId);
  const info = $derived(templateInfo(o.template));
  /** TO1 (0.9.6): een modulaire doos met de basis toren heeft de invoer van de Bakkentoren (H17.2). */
  const torenInvoer = $derived(o.template === "modulair" && BASIS[(o.modulair ?? STANDAARD_MODULAIR).basis].invoer === "toren");

  // EV2: Eenvoudig of Alles, onthouden
  const NIVEAU = "bound.boxbuilder.niveau";
  let alles = $state(typeof localStorage !== "undefined" && localStorage.getItem(NIVEAU) === "alles");
  function zetNiveau(a: boolean) {
    alles = a;
    localStorage.setItem(NIVEAU, a ? "alles" : "eenvoudig");
  }

  // EV3: welke groepen dicht zijn, onthouden
  const DICHT = "bound.boxbuilder.groepen";
  let dicht = $state<Record<string, boolean>>(lees());
  function lees(): Record<string, boolean> {
    try {
      return JSON.parse(localStorage.getItem(DICHT) ?? "{}") as Record<string, boolean>;
    } catch {
      return {};
    }
  }
  function wissel(sleutel: string) {
    dicht = { ...dicht, [sleutel]: !dicht[sleutel] };
    localStorage.setItem(DICHT, JSON.stringify(dicht));
  }

  // ---- de rekenkant van de velden (zoals in het Template- en Parameterpaneel) ----
  function zet(naam: string, waarde: number | undefined) {
    if (waarde === undefined) return;
    const huidig = o.parameters[naam];
    o.parameters[naam] = { waarde, bron: huidig?.bron === "nagemeten" ? "nagemeten" : "gebruiker", status: "vastgezet" };
  }
  // H16.2: een keuze of schakelaar kan nieuwe vlakken geven (deksel, kraag); die krijgen de standaardtoewijzing
  function zetVorm(naam: string, waarde: number) {
    zet(naam, waarde);
    o.bekleding = vulBekleding(o).bekleding ?? [];
  }
  // H11.7: extra invoer (aantal × dikte) mag leeg; leeg = de parameter weg
  function zetExtra(naam: string, waarde: number | undefined) {
    if (waarde === undefined) delete o.parameters[naam];
    else zet(naam, waarde);
  }
  // B2: hs hoort bij het segment; de andere afgeleide parameters bij het ontwerp
  function isVast(naam: string): boolean {
    if (naam === "hs" && o.template === "modulair") return o.segmenten?.[SEGMENT_DOOS]?.schotHoogte?.status === "vastgezet";
    if (naam === "hs") return Object.values(o.segmenten ?? {}).some((s) => s.schotHoogte?.status === "vastgezet");
    return o.parameters[naam]?.status === "vastgezet";
  }
  function zetAfgeleid(naam: string, waarde: number | undefined, vast = true) {
    const w = waarde ?? (maten && naam === "hd" ? maten.hd : resultaat?.afgeleid[naam]) ?? 0;
    const par = vast
      ? { waarde: w, bron: "gebruiker" as const, status: "vastgezet" as const }
      : { waarde: w, bron: "template" as const, status: "afgeleid" as const };
    if (naam === "hs") {
      o.segmenten ??= {};
      // V828 (0.9.7, stap C3; 27.33, de bediening): een modulaire doos heeft geen segmenten in haar template (MA7); de
      // schotten van de doos lezen hs uit het segment "bak", zoals bij de Vakkenbak en de Scharnierdoos
      for (const id of o.template === "modulair" ? [SEGMENT_DOOS] : Object.keys(info.segmenten)) o.segmenten[id] = { ...(o.segmenten[id] ?? {}), schotHoogte: par };
    } else {
      o.parameters[naam] = par;
    }
  }
  function zetInstelling(naam: "t" | "l" | "sk" | "o" | "f", waarde: number | undefined) {
    if (waarde !== undefined) o.instellingen[naam] = waarde;
  }
  const inst = (naam: keyof Instellingen) => (o.instellingen[naam] ?? standaardInstellingen[naam]) as number;
  // H9.1: een nagemeten uitsteek is parameter u met bron "nagemeten"
  function zetU(w: number | undefined) {
    o.parameters.u = { waarde: w ?? o.parameters.u?.waarde ?? standaardParameters.u, bron: w === undefined ? "gebruiker" : "nagemeten", status: "vastgezet" };
  }
  function zetNagemeten(deel: "binnenmaatBak" | "kraagBuiten", as: "lengte" | "breedte", waarde: number | undefined) {
    o.nagemeten ??= {};
    const huidig = { ...(o.nagemeten[deel] ?? {}) };
    if (waarde === undefined) delete huidig[as];
    else huidig[as] = waarde;
    if (Object.keys(huidig).length === 0) delete o.nagemeten[deel];
    else o.nagemeten[deel] = huidig;
    if (Object.keys(o.nagemeten).length === 0) delete o.nagemeten;
  }

  // ---- de rijen ----
  interface VeldRij {
    soort: "veld";
    naam: string;
    id: string;
    regel: Regel;
    alles: boolean;
    waarde: number | undefined;
    onwijzig: (w: number | undefined) => void;
    uit?: boolean;
    leegMag?: boolean;
    groter?: boolean;
    slot?: "berekend" | "vrij" | "alleen";
    onslot?: () => void;
    meet?: { waarde: number | undefined; onwijzig: (w: number | undefined) => void };
  }
  interface KeuzeRij {
    soort: "keuze";
    naam: string;
    regel: Regel;
    alles: boolean;
    /** schakelaar: aan/uit; anders de opties met hun tekst */
    opties?: { waarde: number | string; tekst: string }[];
    waarde: number | string;
    tekst: string;
    zet: (w: number | string) => void;
  }
  type Rij = VeldRij | KeuzeRij;

  function regelVan(naam: string): Regel | null {
    const b = begripVan(tpl, naam);
    return b && b !== "intern" ? b : null;
  }

  function afgeleidRij(naam: string, waarde: number | undefined): VeldRij | null {
    const regel = regelVan(naam);
    if (!regel) return null;
    const vast = isVast(naam);
    // V844: bij een basis waar hs niet vast te zetten is, is de waarde alleen te lezen (staat zij al vast: wel vrij te geven)
    if (naam === "hs" && o.template === "modulair" && !vast && !hsVrij((o.modulair ?? STANDAARD_MODULAIR).basis)) return { soort: "veld", naam, id: naam, regel, alles: true, waarde, uit: true, slot: "alleen", onwijzig: () => {} };
    return { soort: "veld", naam, id: naam, regel, alles: true, waarde, uit: !vast, slot: vast ? "vrij" : "berekend", onslot: () => zetAfgeleid(naam, undefined, !vast), onwijzig: (w) => zetAfgeleid(naam, w) };
  }

  function materiaal(zonderT = false): Rij[] {
    const rij = (n: "t" | "l" | "sk" | "o" | "f"): Rij | null => {
      const regel = regelVan(n);
      return regel ? { soort: "veld", naam: n, id: n, regel, alles: true, waarde: inst(n), groter: n !== "l" && n !== "sk", onwijzig: (w) => zetInstelling(n, w) } : null;
    };
    // H27, MS1–MS4 (MK9): de pasregels van het materiaalprofiel, bij een modulaire doos
    const pas = o.template === "modulair" ? pasregels(o) : null;
    const pasRijen: Rij[] = pas
      ? PASVELDEN.flatMap((k): Rij[] => {
          const regel = regelVan(`pas.${k}`);
          return regel ? [{ soort: "veld", naam: `pas.${k}`, id: `pas-${k}`, regel, alles: true, waarde: pas[k], groter: false, onwijzig: (w) => zetPas(k, w) }] : [];
        })
      : [];
    return [...(["t", "l", "sk", "o", "f"] as const).filter((n) => !(zonderT && n === "t")).map(rij).filter((r): r is Rij => r !== null), ...pasRijen];
  }
  /** MS4: een pasregel van dit ontwerp; gelijk aan de standaard: er staat niets in het bestand. */
  function zetPas(k: (typeof PASVELDEN)[number], w: number | undefined) {
    if (w === undefined) return;
    const nieuw = { ...pasregels(o), [k]: w };
    const { pas: _oud, ...rest } = o.instellingen;
    void _oud;
    staat.ontwerp.instellingen = isStandaardPas(nieuw) ? rest : { ...rest, pas: nieuw };
  }

  const rijen = $derived.by((): Rij[] => {
    const uit: Rij[] = [];
    if (maten) {
      // de kraagdoos (H2): bak, kraag, deksel, nagemeten maten (EV7), materiaal
      for (const n of ["Li", "Wi", "Hi"] as ParameterNaam[]) {
        uit.push({ soort: "veld", naam: n, id: n, regel: regelVan(n)!, alles: false, waarde: o.parameters[n]?.waarde, onwijzig: (w) => zet(n, w) });
      }
      uit.push({ soort: "veld", naam: "u", id: "u", regel: regelVan("u")!, alles: false, waarde: maten.u, onwijzig: (w) => zet("u", w),
        meet: { waarde: o.parameters.u?.bron === "nagemeten" ? maten.u : undefined, onwijzig: zetU } });
      uit.push({ soort: "veld", naam: "s", id: "s", regel: regelVan("s")!, alles: false, waarde: maten.s, groter: false, onwijzig: (w) => zet("s", w) });
      const hdVast = o.parameters.hd?.status === "vastgezet";
      uit.push({ soort: "veld", naam: "hd", id: "hd", regel: regelVan("hd")!, alles: true, waarde: maten.hd, uit: !hdVast, slot: hdVast ? "vrij" : "berekend",
        onslot: () => zetAfgeleid("hd", undefined, !hdVast), onwijzig: (w) => zet("hd", w) });
      const nm = o.nagemeten;
      const gemeten = (id: string, waarde: number, deel: "binnenmaatBak" | "kraagBuiten", as: "lengte" | "breedte", w: number | undefined): VeldRij => ({
        soort: "veld", naam: id, id, regel: regelVan(id)!, alles: true, waarde, uit: true, onwijzig: () => {}, meet: { waarde: w, onwijzig: (x) => zetNagemeten(deel, as, x) },
      });
      uit.push(gemeten("Lb", maten.Lb, "binnenmaatBak", "lengte", nm?.binnenmaatBak?.lengte));
      uit.push(gemeten("Wb", maten.Wb, "binnenmaatBak", "breedte", nm?.binnenmaatBak?.breedte));
      uit.push(gemeten("kraagL", maten.kraagBuiten.lengte, "kraagBuiten", "lengte", nm?.kraagBuiten?.lengte));
      uit.push(gemeten("kraagB", maten.kraagBuiten.breedte, "kraagBuiten", "breedte", nm?.kraagBuiten?.breedte));
      uit.push({ soort: "keuze", naam: "binnenbodem", regel: regelVan("binnenbodem")!, alles: true, waarde: inst("binnenbodem") as unknown as string, tekst: t("inst.binnenbodem"),
        opties: [{ waarde: "karton", tekst: t("inst.binnenbodem.karton") }, { waarde: "papier", tekst: t("inst.binnenbodem.papier") }],
        zet: (w) => (o.instellingen.binnenbodem = w === "papier" ? "papier" : "karton") });
      uit.push(...materiaal());
      return uit;
    }
    if (!resultaat) return uit;
    if (o.template !== "bakkentoren") {
      // invoer en extra (H11.6, H11.7)
      const extraVol = (info.extra ?? []).length > 0 && (info.extra ?? []).every((n) => o.parameters[n] !== undefined);
      for (const n of Object.keys(info.invoer)) {
        const regel = regelVan(n);
        // TO1 (0.9.6, stap D): bij de basis toren is de invoer die van H17.2 (het paneel Bakken), niet Li, Wi en Hi
        if (!regel || torenInvoer) continue;
        const uitgezet = (n === "T" && extraVol) || (o.template === "d7" && (n === "e" || n === "ov") && o.parameters.heleKlep?.waarde === 1);
        uit.push({ soort: "veld", naam: n, id: n, regel, alles: false, waarde: o.parameters[n]?.waarde, uit: uitgezet, onwijzig: (w) => zet(n, w) });
      }
      for (const n of info.extra ?? []) {
        const regel = regelVan(n);
        if (regel) uit.push({ soort: "veld", naam: n, id: n, regel, alles: false, waarde: o.parameters[n]?.waarde, leegMag: true, onwijzig: (w) => zetExtra(n, w) });
      }
      // 8.7 (N8): keuzes; 8.3: schakelaars
      for (const [n, opties] of Object.entries(info.keuzes ?? {})) {
        const regel = regelVan(n);
        if (regel) uit.push({ soort: "keuze", naam: n, regel, alles: false, waarde: o.parameters[n]?.waarde ?? 0, tekst: t(`keuze.${n}` as Sleutel),
          opties: opties.map((x, i) => ({ waarde: i, tekst: t(`keuze.${n}.${x}` as Sleutel) })), zet: (w) => zetVorm(n, Number(w)) });
      }
      for (const n of info.schakelaars ?? []) {
        const regel = regelVan(n);
        if (regel) uit.push({ soort: "keuze", naam: n, regel, alles: false, waarde: o.parameters[n]?.waarde ?? info.schakelaarStandaard?.[n] ?? 0, tekst: t(`schakelaar.${n}` as Sleutel), zet: (w) => zetVorm(n, Number(w)) });
      }
      // (V844: bij de basis toren staat de dekselhoogte hd in het paneel Bakken, niet ook in een eigen groep Deksel)
      // afgeleid, vast te zetten (B2), en berekend (alleen lezen); alleen wat de template nu heeft (O1: hd alleen met deksel)
      for (const n of info.afgeleid.filter((x) => resultaat.afgeleid[x] !== undefined && !(torenInvoer && x === "hd"))) {
        const r = afgeleidRij(n, resultaat.afgeleid[n]);
        if (r) uit.push(r);
      }
      for (const [n, w] of Object.entries(resultaat.afgeleid)) {
        const regel = regelVan(n);
        if (regel?.berekend && !info.afgeleid.includes(n)) uit.push({ soort: "veld", naam: n, id: n, regel, alles: true, waarde: w, uit: true, slot: "alleen", onwijzig: () => {} });
      }
    }
    uit.push(...materiaal(o.template === "bakkentoren"));
    return uit;
  });

  // MO3: de velden van Eenvoudig (ook als Alles aan staat)
  $effect(() => {
    const namen = rijen.filter((r) => r.soort === "veld" && !r.alles).map((r) => r.naam);
    if (namen.join() !== untrack(() => eenvoudig).join()) eenvoudig = namen;
  });

  // MO4: het veld bij een maat, met dezelfde regels als het Getalveld hieronder (EV6); niet bij een veld dat uit staat
  veldVan = (naam: string): VeldOpModel | null => {
    const r = rijen.find((x): x is VeldRij => x.soort === "veld" && x.naam === naam);
    if (!r || r.uit) return null;
    const s = veldSoort(tpl, r.naam);
    return { waarde: r.waarde, soort: s.soort, min: s.soort === "aantal" ? 1 : 0, groter: r.groter ?? s.soort !== "aantal", leegMag: r.leegMag, onwijzig: r.onwijzig };
  };

  // ---- MP3–MP5: het materiaalprofiel (bovenaan de groep Materiaal, EV8) ----
  const status = $derived(profielStatus(o, profielen.lijst));
  function kiesProfiel(naam: string) {
    const p = profielen.lijst.find((x) => x.naam === naam);
    // MP4: alle zes waarden in één keer (één stap in Ongedaan maken)
    if (p) staat.ontwerp = pasProfielToe($state.snapshot(staat.ontwerp) as Ontwerp, p);
  }
  function profielBijwerken() {
    if (status.soort === "profiel") werkBij(profielUit(o, status.profiel.naam));
  }
  function alsNieuwProfiel() {
    const basis = status.soort === "profiel" ? status.profiel.naam : (status.naam ?? t("bb.profiel.eigenNaam"));
    const p = voegToe(profielUit(o, uniekeNaam(basis)));
    o.materiaalprofiel = p.naam;
  }

  // ---- de groepen ----
  interface Groep {
    sleutel: string;
    id: GroepId | "sluiting" | "onderdelen" | "vakken";
    icoon: string;
    plaats?: string;
    rijen: Rij[];
  }
  const BIJZONDER: Record<string, string> = { sluiting: "sluiting", onderdelen: "stuklijst", vakken: "vakken", bakken: "box", deellijn: "deellijn", lade: "lade", basisdoos: "box", cel: "niveau", lossebak: "bak", dek: "klep", deurtje: "deur", greep: "greep", inzet: "inzet", plateau: "plateau" };
  // H27, MU6: de groepen van een modulaire doos
  const modulair = $derived(o.template === "modulair");
  // ZN2 (0.9.6, stap D; V580): een maat die een kader van de basis breekt (de doos te kort of te laag voor de armen): de
  // bakken en de armen worden niet gebouwd. De reden en de remedie staan in Basisdoos, bij de maten (niet alleen in het
  // venster Meldingen), en een romp die er niet staat, is niet te kiezen
  const basisKern = $derived(
    resultaat && modulair && meerRompen(o)
      ? resultaat.meldingen.filter((x) => vormVanOntwerp(o).kaderMelding?.test(x.code)).map((x) => vul(t(`melding.${x.code}` as Sleutel), Object.fromEntries(Object.entries(x.waarden ?? {}).map(([k, v]) => [k, typeof v === "number" ? getal(taal.huidig, Math.round(v * 10) / 10) : v]))))
      : [],
  );
  const rompenGebouwd = $derived(resultaat?.modulair && modulair && meerRompen(o) ? [...new Set(resultaat.modulair.cellen.map((c) => rompVanPad(o, c.pad)))] : null);
  const celBestaat = $derived(modulair && !!cel && !!o.modulair && !!celIn(o, cel));
  const celMetBak = $derived(celBestaat && !!bakIn(celIn(o, cel!)?.niveau));
  const ladeSegment = $derived(!!resultaat && !!staat.segment && /^lade\d+$/.test(staat.segment) && !!resultaat.segmenten[staat.segment]);
  // MU30 (bouwplan 0.8.6, K10): bij een modulaire doos ook de cel zonder eigen ruimte (één vak; de eerste wijziging maakt haar)
  const segmentNu = $derived(resultaat && staat.segment ? (resultaat.segmenten[staat.segment] ?? (modulair ? vakkenSegment(o, resultaat, staat.segment) : undefined)) : undefined);
  const vakSegment = $derived(!!segmentNu);
  // MU21: de groepen Lade, Dek, Deurtje en Greep van de gekozen cel
  const celNiveau = $derived(celBestaat ? celIn(o, cel!)?.niveau : undefined);
  const celLade = $derived(!!ladeIn(celNiveau));
  const celDek = $derived(!!celNiveau?.dek);
  const celDeur = $derived(!!celNiveau?.deur);
  // bouwplan 0.8.7, MU35: de groep Inzet
  const celInzet = $derived(!!inzetIn(celNiveau));
  // H27.27, BE1 (0.9.4): de groep Plateau
  const celPlateau = $derived(!!plateauIn(celNiveau));
  // GP1 (stap K): ook de losse bak heeft een greep (lussen · duimuitsparing · geen)
  const celGreep = $derived(celLade || celDeur || (!!celNiveau?.dek && celNiveau.dek.soort !== "vast") || celMetBak);

  const groepen = $derived.by((): Groep[] => {
    // BG3: de plaats staat één keer in de kop; een veld met een andere plaats krijgt een eigen groep (Kast · buiten)
    const hoofdplaats = new Map<string, string>();
    for (const r of rijen) if (r.regel.plaats && !hoofdplaats.has(r.regel.groep)) hoofdplaats.set(r.regel.groep, r.regel.plaats);
    const per = new Map<string, Groep>();
    for (const r of rijen) {
      const hp = hoofdplaats.get(r.regel.groep);
      const sleutel = r.regel.plaats && r.regel.plaats !== hp ? `${r.regel.groep}·${r.regel.plaats}` : r.regel.groep;
      if (!per.has(sleutel)) {
        const def = GROEPEN.find((g) => g.id === r.regel.groep)!;
        per.set(sleutel, { sleutel, id: r.regel.groep, icoon: def.icoon, plaats: r.regel.plaats && r.regel.plaats !== hp ? r.regel.plaats : hp, rijen: [] });
      }
      per.get(sleutel)!.rijen.push(r);
    }
    // de bijzondere panelen: bij hun groep, of een eigen groep
    const extra: Groep["id"][] = [];
    if (!maten && resultaat) {
      if (o.template === "bakkentoren") extra.push("bakken");
      // TO1 (0.9.6, stap D; V574): de invoer van de toren (Ab, Db, n, H of hb, dak of deksel, de helft per laag …)
      if (torenInvoer) extra.push("basisdoos", "bakken");
      // H19.2; V652, V830 (0.9.7, stap D): ook de modulaire toren
      if (heeftDeellijn(o)) extra.push("deellijn");
      if (modulair) {
        extra.push("basisdoos");
        if (celBestaat) extra.push("cel");
        if (celMetBak) extra.push("lossebak");
        if (celLade) extra.push("lade");
        // LK1, V452 (0.9.5): een lade van een groep boven elkaar heeft geen dek (de ladeplank of de bovenplaat, in Cel)
        if (celDek && !ladePlank(o, cel!)) extra.push("dek");
        if (celDeur) extra.push("deurtje");
        if (celGreep) extra.push("greep");
        if (celInzet) extra.push("inzet");
        if (celPlateau) extra.push("plateau");
      }
      extra.push("sluiting", "onderdelen");
      if (ladeSegment) extra.push("lade");
      if (vakSegment) extra.push("vakken");
    }
    for (const id of extra) if (!per.has(id)) per.set(id, { sleutel: id, id, icoon: BIJZONDER[id]!, rijen: [] });
    const volgorde = (g: Groep) => {
      const i = GROEPEN.findIndex((x) => x.id === g.id);
      // materiaal onderaan; sluiting, onderdelen en vakken net erboven
      // TO1 (0.9.6, stap D): bij een modulaire doos met de basis toren staat Bakken (de invoer van H17.2) na Basisdoos
      if (g.id === "bakken" && modulair) return 899.5;
      // V830: en Deellijn daarna
      if (g.id === "deellijn" && modulair) return 899.6;
      return g.id === "materiaal" ? 1000 : i >= 0 ? i : 900 + ["sluiting", "onderdelen", "vakken"].indexOf(g.id);
    };
    return [...per.values()].sort((a, b) => volgorde(a) - volgorde(b) || a.sleutel.localeCompare(b.sleutel));
  });

  const zichtbaar = (r: Rij) => alles || !r.alles;

  /** EV3: de samenvatting rechts in de kop: de maten van de groep (160 × 125), anders de eerste waarde. */
  function samenvatting(g: Groep): string {
    if (g.id === "materiaal") return status.soort === "profiel" ? `${status.profiel.naam}${status.gewijzigd ? " •" : ""}` : (status.naam ?? t("bb.profiel.eigen"));
    const alle = g.rijen.filter((r): r is VeldRij => r.soort === "veld" && r.waarde !== undefined && zichtbaar(r));
    // de invoer gaat voor; berekende maten (lengte na bekleden) alleen als de groep geen invoer heeft
    const velden = alle.some((r) => !r.uit) ? alle.filter((r) => !r.uit) : alle;
    const g1 = (w: number) => getal(taal.huidig, Math.round(w * 10) / 10);
    const richting = ["x", "z", "y"].flatMap((b) => velden.filter((r) => r.regel.begrip === b));
    if (richting.length > 0) return richting.map((r) => g1(r.waarde!)).join(" × ");
    const eerste = velden[0];
    if (!eerste) return "";
    const s = veldSoort(tpl, eerste.naam);
    return s.soort === "aantal" ? g1(eerste.waarde!) : `${g1(eerste.waarde!)} mm`;
  }

  // EV2: het aantal velden op dit niveau (ook in de bijzondere panelen en in dichte groepen)
  let lijf = $state<HTMLElement | undefined>();
  let aantal = $state(0);
  $effect(() => {
    if (!lijf) return;
    const tel = () => (aantal = lijf!.querySelectorAll(".veld").length);
    tel();
    const w = new MutationObserver(tel);
    w.observe(lijf, { childList: true, subtree: true });
    return () => w.disconnect();
  });

  // EV4: een klik op een deel in 3D opent de groep van dat deel en licht de kop kort op
  let licht = $state<string | null>(null);
  $effect(() => {
    const k = kies;
    if (!k) return;
    untrack(() => {
      const sleutel = groepVanVlak(k.vlak, groepen.map((g) => g.sleutel));
      if (!sleutel) return;
      if (dicht[sleutel]) wissel(sleutel);
      licht = sleutel;
      setTimeout(() => {
        if (licht === sleutel) licht = null;
      }, 1200);
      queueMicrotask(() => lijf?.querySelector(`section[data-eg="${sleutel}"]`)?.scrollIntoView({ block: "nearest" }));
    });
  });

  const plaatsTekst = (p: string) => t(`bb.plaats.${p}` as Sleutel);
  // RP5 (0.9.6, stap D; V581): de groep met de binnenmaten heet naar wat die maten zijn: bij de ladetoren één romp
  // ("Romp binnen"), bij de zwenkniveaus de doos ("Doos binnen"); elke andere doos: "Bak", zoals altijd (G22)
  const groepNaam = (id: string): string => {
    if (id === "bak" && modulair && meerRompen(o)) {
      const binnen = vormVanOntwerp(o).binnenGroep;
      if (binnen) return t(binnen);
      if (BASIS[(o.modulair ?? STANDAARD_MODULAIR).basis].rompen === "twee") return t("bb.groep.romp");
    }
    return t(`bb.groep.${id}` as Sleutel);
  };
</script>

<div class="eigenschappen" bind:this={lijf}>
  <!-- EV2: Eenvoudig / Alles en het aantal velden -->
  <div class="niveau">
    <div class="schakel" role="group" aria-label={t("bb.niveau")}>
      <button type="button" aria-pressed={!alles} onclick={() => zetNiveau(false)}>{t("bb.eenvoudig")}</button>
      <button type="button" aria-pressed={alles} onclick={() => zetNiveau(true)}>{t("bb.alles")}</button>
    </div>
    <span class="aantal" data-aantal-velden>{vul(t("bb.velden"), { n: String(aantal) })}</span>
  </div>

  {#each groepen as g (g.sleutel)}
    {@const open = !dicht[g.sleutel]}
    {@const rij = g.rijen.filter(zichtbaar)}
    <section class="eg" class:bijzonder={g.rijen.length === 0} data-eg={g.sleutel} data-licht={licht === g.sleutel ? "" : undefined}
      hidden={g.rijen.length > 0 && rij.length === 0 && !["bakken", "deellijn", "lade", "materiaal"].includes(g.id) ? true : undefined}>
      <button type="button" class="kop" aria-expanded={open} onclick={() => wissel(g.sleutel)}>
        <svg class="pijltje" class:open viewBox="0 0 12 12" aria-hidden="true"><path d="M4 2.5L7.5 6L4 9.5" fill="none" stroke="currentColor" stroke-width="1.8" /></svg>
        <Icoon naam={g.icoon} maat={16} />
        <span class="naam" data-groepnaam>{groepNaam(g.id)}</span>
        {#if g.plaats}<span class="plaats"><Icoon naam={PLAATS_ICOON[g.plaats as keyof typeof PLAATS_ICOON]} maat={13} /><span data-plaats>{plaatsTekst(g.plaats)}</span></span>{/if}
        <span class="sam" data-samenvatting>{samenvatting(g)}</span>
      </button>
      <div class="lijf" hidden={!open}>
        {#if g.id === "materiaal"}
          <!-- EV8, MP3–MP5: het profiel bovenaan; • = een waarde wijkt af -->
          <label class="keuze profiel">
            <Icoon naam="profiel" maat={20} />
            <span>{t("bb.profiel")}</span>
            <Keuzelijst label={t("bb.profiel")} waarde={status.soort === "profiel" ? status.profiel.naam : ""} kies={kiesProfiel}
              opties={[
                ...(status.soort === "eigen" ? [{ waarde: "", tekst: status.naam ? `${status.naam} (${t("bb.profiel.eigen")})` : t("bb.profiel.eigen") }] : []),
                ...profielen.lijst.map((p) => ({
                  waarde: p.naam,
                  tekst: `${p.naam}${status.soort === "profiel" && status.profiel.naam === p.naam && status.gewijzigd ? " •" : ""}`,
                })),
              ]} />
          </label>
          {#if status.soort === "eigen" || status.gewijzigd}
            <div class="profielknoppen">
              {#if status.soort === "profiel"}<button type="button" onclick={profielBijwerken}>{t("bb.profiel.bijwerken")}</button>{/if}
              <button type="button" onclick={alsNieuwProfiel}>{t("bb.profiel.alsNieuw")}</button>
            </div>
          {/if}
        {/if}
        {#each rij as r (r.naam)}
          {#if r.soort === "veld"}
            {@const s = veldSoort(tpl, r.naam)}
            {@const b = begripVeld(tpl, r.naam, oudeNaam(r.naam))}
            <Getalveld id={r.id} label={b.label} icoon={b.icoon} tip={b.tip} begrip={b.begrip} waarde={r.waarde} soort={s.soort} eenheid={s.eenheid}
              min={s.soort === "aantal" ? 1 : 0} groter={r.groter ?? s.soort !== "aantal"} uit={r.uit} leegMag={r.leegMag}
              slot={r.slot} onslot={r.onslot} meet={r.meet} onwijzig={r.onwijzig} />
          {:else}
            {@const b = begripVeld(tpl, r.naam, r.tekst)}
            <label class="keuze" data-tip={b.tip} data-keuze={r.naam}>
              <Icoon naam={g.icoon} maat={20} />
              {#if r.opties}
                <span>{r.tekst}</span>
                <Keuzelijst label={r.tekst} waarde={String(r.waarde)} kies={(w) => r.zet(r.naam === "binnenbodem" ? w : Number(w))}
                  opties={r.opties.map((op) => ({ waarde: String(op.waarde), tekst: op.tekst }))} />
              {:else}
                <span>{r.tekst}</span>
                <input type="checkbox" checked={r.waarde === 1} onchange={(e) => r.zet(e.currentTarget.checked ? 1 : 0)} />
              {/if}
            </label>
          {/if}
        {/each}
        {#if (g.id === "basisdoos" || g.id === "cel" || g.id === "lossebak" || g.id === "lade" || g.id === "dek" || g.id === "deurtje" || g.id === "greep" || g.id === "inzet" || g.id === "plateau") && modulair}<Modulairpaneel deel={g.id} {cel} doe={opcel} {romp} {kiesRomp} kern={g.id === "basisdoos" ? basisKern : []} gebouwd={g.id === "basisdoos" ? rompenGebouwd : null} />{/if}
        {#if g.id === "bakken" && resultaat}<Bakkentorenpaneel {resultaat} {botsing} inModulair={modulair} kiesLaag={modulair ? (i) => kiesRomp(`laag${i}`) : undefined} />{/if}
        {#if g.id === "deellijn" && resultaat && heeftDeellijn(o)}<Deellijnpaneel {resultaat} {botsing} open={deellijnOpen ?? openStand} onopen={opDeellijnOpen ?? onopen} />{/if}
        {#if g.id === "sluiting" && resultaat}<Sluitingpaneel {resultaat} bind:symmetrie />{/if}
        {#if g.id === "onderdelen" && resultaat}<Onderdelenlijst {resultaat} />{/if}
        {#if g.id === "lade" && resultaat && ladeSegment}<Ladepaneel {resultaat} segment={staat.segment!} />{/if}
        {#if g.id === "vakken" && resultaat && segmentNu}<Vakkenpaneel id={staat.segment!} segment={segmentNu} naam={segmentNaamIn(staat.segment!, resultaat.modulair?.cellen ?? [], (resultaat.lades ?? []).map((l) => l.id))} />{/if}
      </div>
    </section>
  {/each}
</div>


<style>
  .eigenschappen {
    display: flex;
    flex-direction: column;
    font-size: 12px;
  }
  .niveau {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 8px;
    border-bottom: 1px solid var(--rand);
  }
  .schakel {
    display: inline-flex;
    border: 1px solid var(--rand);
    border-radius: 3px;
    padding: 1px;
  }
  .schakel button {
    height: 22px;
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    padding: 0 10px;
    border-radius: 2px;
    cursor: pointer;
  }
  .schakel button[aria-pressed="true"] {
    background: var(--inkt);
    color: var(--papier);
  }
  .aantal {
    margin-left: auto;
    color: var(--inkt-70);
  }
  .eg {
    border-bottom: 1px solid var(--rand);
  }
  .eg.bijzonder:not(:has(.lijf > *)) {
    display: none;
  }
  .kop {
    display: flex;
    align-items: center;
    gap: 6px;
    width: 100%;
    height: 30px;
    padding: 0 8px;
    border: 0;
    background: transparent;
    color: inherit;
    font: inherit;
    font-weight: 600;
    text-align: left;
    cursor: pointer;
    transition: background-color 0.3s;
  }
  .kop:hover {
    background: var(--hover);
  }
  [data-licht] > .kop {
    background: var(--verm-zacht);
  }
  .pijltje {
    width: 12px;
    height: 12px;
    flex: none;
    transition: transform 0.15s;
  }
  .pijltje.open {
    transform: rotate(90deg);
  }
  .naam {
    white-space: nowrap;
  }
  .plaats {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 11px;
    font-weight: 400;
    border: 1px solid var(--rand);
    border-radius: 9px;
    padding: 0 6px 0 3px;
    height: 18px;
    color: var(--inkt-70);
  }
  .sam {
    margin-left: auto;
    font-weight: 400;
    color: var(--inkt-70);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    min-width: 0;
  }
  .lijf {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 2px 8px 8px 26px;
  }
  .lijf[hidden] {
    display: none;
  }
  .keuze {
    display: grid;
    grid-template-columns: 20px 1fr auto;
    align-items: center;
    gap: 6px;
    min-height: 26px;
    color: var(--inkt);
  }
  .keuze :global(.icoon) {
    color: var(--inkt-70);
  }
  .profielknoppen {
    display: flex;
    gap: 6px;
    justify-content: flex-end;
  }
  .profielknoppen button {
    font: inherit;
    height: 24px;
    padding: 0 8px;
    border: 1px solid var(--rand);
    border-radius: 3px;
    background: var(--papier);
    color: inherit;
    cursor: pointer;
  }
  .keuze :global(.keuzelijst) {
    max-width: 140px;
  }
</style>
