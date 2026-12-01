<script lang="ts">
  // Plan 0.7, S4: de Studio (lijst A–I). Plan UI-vernieuwing: opbouw van het venster (2): rij 1 menubalk, rij 2 werkbalk met
  // optiezone, het canvas over de hele breedte met zwevende vensters (U1, U2), de statusbalk (2.5). Alle hoogtes vast (VF2).
  import { regel } from "./regeltaal";
  import { onMount } from "svelte";
  import { t, taal, zetTaal } from "../../../i18n/taal.svelte";
  import { getal, talen, vul, type Sleutel } from "../../../i18n";
  import { lijndiagramSvg, diagramNaam } from "../../teken/schets";
  import { expand, type Patroon } from "../../kern/patroon";
  import Canvas from "./Canvas.svelte";
  import RijVenster from "./RijVenster.svelte";
  import { simulatie, stapZin } from "../../kern/simulatie";
  import MotiefPaneel from "./MotiefPaneel.svelte";
  import MotiefKiezer from "./MotiefKiezer.svelte";
  import FormaatVenster from "./FormaatVenster.svelte";
  import VersiePaneel from "./VersiePaneel.svelte";
  import FotoPaneel from "./FotoPaneel.svelte";
  import Optiezone from "./Optiezone.svelte";
  import ReeksVenster from "./ReeksVenster.svelte";
  import ControlesVenster from "./ControlesVenster.svelte";
  import ModulesVenster from "./ModulesVenster.svelte";
  import StapVenster from "./StapVenster.svelte";
  import NotitiesVenster from "./NotitiesVenster.svelte";
  import SneltoetsenVenster from "./SneltoetsenVenster.svelte";
  import VraagVenster from "./VraagVenster.svelte";
  import Menubalk from "../raam/Menubalk.svelte";
  import Knop from "../raam/Knop.svelte";
  import Icoon from "../raam/Icoon.svelte";
  import Toast from "../raam/Toast.svelte";
  import Dialoog from "../raam/Dialoog.svelte";
  import Zwevend, { herstelIndeling } from "../raam/Zwevend.svelte";
  import type { Menu, MenuRegel, Scherm } from "../raam/menu";
  import { AUTOSAVE_MS, type Studio } from "./toestand.svelte";

  let {
    studio,
    naarExport,
    kiesScherm,
    naarStart,
    doos,
    actief = true,
  }: { studio: Studio; naarExport?: (it: import("../../bibliotheek/bibliotheek").Item) => void; kiesScherm: (s: Scherm) => void; naarStart?: () => void; doos?: () => void; actief?: boolean } = $props();

  let canvas = $state<ReturnType<typeof Canvas> | null>(null);
  const analyse = $derived((void studio.rev, studio.analyse()));
  const ontwikkel = import.meta.env.DEV; // I1: foutzoeken alleen in de ontwikkelversie (Q3)
  const g = (v: number) => getal(taal.huidig, v);
  const d = $derived((void studio.rev, studio.ontwerp));

  // ------------------------------------------------------------------ vensters (2.3, 2.4), onthouden
  const VENSTERS = "bound.stab.vensters";
  type VensterNaam = "gereedschap" | "reeks" | "controles" | "modules" | "stap";
  function leesVensters(): Record<VensterNaam, boolean> & { doorzichtig: boolean } {
    const standaard = { gereedschap: true, reeks: false, controles: false, modules: false, stap: false, doorzichtig: true };
    try {
      return { ...standaard, ...JSON.parse(globalThis.localStorage?.getItem(VENSTERS) ?? "{}") };
    } catch {
      return standaard;
    }
  }
  let vensters = $state(leesVensters());
  $effect(() => {
    try {
      globalThis.localStorage?.setItem(VENSTERS, JSON.stringify(vensters));
    } catch {
      /* geen opslag */
    }
  });
  const wissel = (v: VensterNaam) => (vensters[v] = !vensters[v]);
  function indelingHerstellen() {
    herstelIndeling();
    vensters = { gereedschap: true, reeks: false, controles: false, modules: false, stap: false, doorzichtig: true };
  }

  // ------------------------------------------------------------------ dialogen
  let nieuwOpen = $state(false);
  let nTitel = $state("");
  let nRug = $state("210");
  let nRugEigen = $state(210);
  let nDiepte = $state(40);
  let nRaster = $state("2.5");
  let nRasterEigen = $state(2.5);
  let nBlok = $state(5);
  const nieuwKan = $derived.by(() => {
    const spine = nRug === "eigen" ? nRugEigen : Number(nRug);
    const grid = nRaster === "eigen" ? nRasterEigen : Number(nRaster);
    return spine >= 50 && spine <= 1000 && nDiepte >= 5 && nDiepte <= 200 && grid >= 0.25 && grid <= 25 && nBlok >= 0.5 && nBlok <= 100;
  });
  async function maakNieuw() {
    const spine = nRug === "eigen" ? nRugEigen : Number(nRug);
    const grid = nRaster === "eigen" ? nRasterEigen : Number(nRaster);
    if (!nieuwKan) return;
    if (studio.gewijzigd && !vraagVerwerpen()) return;
    await studio.nieuw(nTitel.trim() || t("stab.studio.naamloos"), spine, nDiepte, grid, nBlok);
    nieuwOpen = false;
    nTitel = "";
  }
  /** A2: Opslaan / Niet opslaan / Annuleren. */
  function vraagVerwerpen(): boolean {
    const r = globalThis.confirm?.(t("stab.studio.vraagOpslaan"));
    return r ?? true;
  }
  $effect(() => {
    if (studio.vraagNieuw) {
      nieuwOpen = true;
      studio.vraagNieuw = false;
    }
  });

  const KAL = "bound.stab.pxPerMm";
  let kalOpen = $state(false);
  let kalWaarde = $state(Number(globalThis.localStorage?.getItem(KAL)) || 96 / 25.4);
  function bewaarKal() {
    globalThis.localStorage?.setItem(KAL, String(kalWaarde));
    kalOpen = false;
  }
  const pxPerMm = () => Number(globalThis.localStorage?.getItem(KAL)) || null;

  let versiesOpen = $state(false);
  let fotoOpen = $state(false);
  let notitiesOpen = $state(false);
  let motiefOpen = $state(false);
  let toetsenOpen = $state(false);
  let overOpen = $state(false);
  // Foto: kiezen van punten of verschuiven gebeurt op het canvas; na twee punten komt de dialoog terug (afstand, toepassen)
  $effect(() => {
    if (fotoOpen && studio.fotoModus && !(studio.fotoModus === "punten" && studio.fotoPunten.length === 2)) fotoOpen = false;
    else if (!fotoOpen && studio.fotoModus === "punten" && studio.fotoPunten.length === 2) fotoOpen = true;
  });

  /** Een vraag met één tekstveld (in plaats van prompt()). */
  let vraag = $state<{ tekst: string; waarde: string; klaar: (w: string | null) => void } | null>(null);
  const vraagTekst = (tekst: string, waarde: string) => new Promise<string | null>((klaar) => (vraag = { tekst, waarde, klaar }));

  // ------------------------------------------------------------------ acties
  async function bewaar() {
    if (await studio.bewaar()) studio.melding = { soort: "info", code: "bewaard" };
  }
  /** A10 */
  async function controleerEnExporteer() {
    const a = studio.analyse();
    if (!a.naaibaar || a.problemen.length) {
      studio.melding = { soort: "waarschuwing", code: "nietKlaar", waarden: { reden: regel(a.problemen[0] ?? "") } };
      return;
    }
    if (await studio.bewaar()) naarExport?.(studio.item!);
  }
  /** A9: lijntekening (PNG, 2400 px) in de exportmap. */
  async function exporteerDiagram() {
    const o = studio.ontwerp;
    if (!o || !studio.bib || !studio.item) return;
    const inst = studio.analyse().inst ?? expand(o.naarPatroon() as Patroon); // dezelfde nummers als het bestand
    const { svg, breedte, hoogte } = lijndiagramSvg(inst, 2400);
    const png = await svgNaarPng(svg, breedte, hoogte);
    const pad = `${studio.item.exports}/${diagramNaam(o.name, inst.spine)}`;
    await studio.bib.fs.schrijfBinair(pad, png);
    studio.melding = { soort: "info", code: "diagramGeschreven", waarden: { pad } };
  }
  async function svgNaarPng(svg: string, b: number, h: number): Promise<Uint8Array> {
    const img = new Image();
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    await img.decode();
    const c = document.createElement("canvas");
    c.width = b;
    c.height = h;
    c.getContext("2d")!.drawImage(img, 0, 0);
    const blob = await new Promise<Blob>((ok) => c.toBlob((x) => ok(x!), "image/png"));
    return new Uint8Array(await blob.arrayBuffer());
  }
  function sluitOntwerp() {
    if (studio.gewijzigd && !vraagVerwerpen()) return;
    studio.stopSim();
    studio.ontwerp = null;
    studio.item = null;
    studio.motiefPad = null;
    studio.gewijzigd = false;
    studio.ververs();
  }
  function hernummer() {
    let m: string[] = [];
    if (studio.doe("renumber", (o) => (m = (o as import("../../kern/motiefontwerp").MotiefOntwerp).hernummer())))
      studio.melding = m.length ? { soort: "info", code: "hernummerd", waarden: { tekst: m.join("; ") } } : null;
  }

  // ------------------------------------------------------------------ toetsen (B, C, F, I)
  const GEEN_TEKST = new Set(["checkbox", "radio", "button", "submit", "reset", "range", "color", "file"]);
  /** Alleen echte tekstvelden houden de toetsen voor zich; een vinkje of knop niet. */
  function isTypen(e: KeyboardEvent) {
    const el = e.target as HTMLElement | null;
    if (!el) return false;
    if (el instanceof HTMLInputElement) return !GEEN_TEKST.has(el.type);
    return el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable;
  }
  const dialoogOpen = $derived(nieuwOpen || kalOpen || studio.kiesMotief || studio.formaatOpen || versiesOpen || fotoOpen || notitiesOpen || motiefOpen || toetsenOpen || overOpen || !!vraag);
  function toets(e: KeyboardEvent) {
    if (!actief || dialoogOpen) return;
    // NS5: de bediening van de simulatie gaat voor
    if (studio.sim && !e.ctrlKey && !e.metaKey && !isTypen(e)) {
      const n = simStappen.length;
      const k = studio.sim.k;
      const zet: Record<string, () => void> = {
        ArrowLeft: () => studio.naarStap(k - 1, n),
        ArrowRight: () => studio.naarStap(k + 1, n),
        Home: () => studio.naarStap(1, n),
        End: () => studio.naarStap(n, n),
        " ": () => speel(!studio.sim!.speelt),
        Escape: () => studio.stopSim(),
        s: () => studio.stopSim(),
        S: () => studio.stopSim(),
      };
      if (zet[e.key]) {
        e.preventDefault();
        zet[e.key]!();
        return;
      }
    }
    // A3: Ctrl+S werkt overal in het venster, ook in een tekstveld (zoals de snelkoppeling van StabApp)
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === "s") {
      e.preventDefault();
      void bewaar();
      return;
    }
    if (e.key === "F1") {
      e.preventDefault();
      toetsenOpen = true;
      return;
    }
    if (isTypen(e)) return;
    const ctrl = e.ctrlKey || e.metaKey;
    const k = e.key;
    const kl = k.toLowerCase();
    let gedaan = true;
    if (ctrl && e.shiftKey && kl === "d" && ontwikkel) studio.foutzoeken = !studio.foutzoeken;
    else if (ctrl && e.shiftKey && kl === "z") studio.redo();
    else if (ctrl && kl === "z") studio.undo();
    else if (ctrl && kl === "y") studio.redo();
    else if (ctrl && kl === "c") studio.kopieer();
    else if (ctrl && kl === "v") studio.plak();
    else if (ctrl && kl === "d") studio.dupliceer();
    else if (ctrl && kl === "a") studio.selecteerAlles();
    else if (ctrl && !e.shiftKey && kl === "r") studio.openRij(); // RK1 (de browser zou anders herladen)
    else if (ctrl && kl === "n") nieuwOpen = true;
    else if (ctrl && kl === "o") kiesScherm("bibliotheek");
    else if (ctrl && kl === "e") void controleerEnExporteer();
    else if (ctrl && k === "0") canvas?.passend();
    else if (ctrl && k === "1") canvas?.wareGrootte(pxPerMm());
    else if (ctrl && (k === "+" || k === "=")) canvas?.zoomNaar(studio.pxPerMm * 1.25);
    else if (ctrl && k === "-") canvas?.zoomNaar(studio.pxPerMm / 1.25);
    else if (ctrl) gedaan = false;
    else if (studio.spook && k.startsWith("Arrow")) {
      const [sx, sy] = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[k as "ArrowLeft"]!;
      canvas?.verschuifSpook(sx!, sy!, e.shiftKey);
    } else if (studio.spook && k === "Enter") studio.zetSpookNeer();
    else if (k === "Escape") studio.esc();
    else if (k === "Delete" || k === "Backspace") studio.verwijderSelectie();
    else if (k === " ") canvas?.zetSpatie(true);
    else if (kl === "m") studio.startGroep("move");
    else if (kl === "c") studio.startGroep("copy");
    else if (kl === "i") studio.openMotiefKiezer(); // MI1
    else if (kl === "n") studio.nummers = !studio.nummers;
    else if (kl === "u") studio.zetMm(!studio.mm); // MM1
    else if (kl === "b") studio.achterkant = !studio.achterkant;
    else if (kl === "r") zetRechtop(!studio.rechtop);
    else if (kl === "s" && !studio.sim) startSim(); // NS1
    else if (kl === "p" && studio.foto) studio.wijzigFoto({ ...studio.foto.o, zichtbaar: !studio.foto.o.zichtbaar }); // FO4
    else {
      const gk = GEREEDSCHAP_TOETS[kl];
      if (gk) kiesGereedschap(gk);
      else gedaan = false;
    }
    if (gedaan) e.preventDefault();
  }
  function los(e: KeyboardEvent) {
    if (e.key === " ") canvas?.zetSpatie(false);
  }
  type G = "select" | "line" | "hole" | "knot" | "tie" | "erase";
  const GEREEDSCHAP_TOETS: Record<string, G> = { v: "select", l: "line", h: "hole", k: "knot", t: "tie", e: "erase" };
  function kiesGereedschap(gk: G) {
    studio.gereedschap = gk;
    studio.lijnStart = null;
    studio.randStart = null;
    studio.spook = null;
  }
  /** F7: rechtop wordt met het ontwerp bewaard. */
  function zetRechtop(aan: boolean) {
    studio.rechtop = aan;
    const o = studio.ontwerp;
    if (o && o.editable) {
      if (aan) o.studio.upright = true;
      else delete o.studio.upright;
      studio.gewijzigd = true;
    }
  }

  onMount(() => {
    const id = setInterval(() => void studio.autosave(), AUTOSAVE_MS);
    const blur = () => canvas?.schoon();
    window.addEventListener("blur", blur);
    return () => {
      clearInterval(id);
      window.removeEventListener("blur", blur);
    };
  });

  // ------------------------------------------------------------------ naaisimulatie (N2, 2.6)
  /** NS2: alleen als het ontwerp naaibaar is; anders grijs met de reden. */
  const simKan = $derived(analyse.naaibaar && analyse.inst !== null && analyse.steps.length > 0 && !analyse.motiefRegels);
  const simReden = $derived(simKan ? "" : analyse.problemen[0] ? regel(analyse.problemen[0]) : t("stab.sim.nietNaaibaar"));
  const simStappen = $derived(studio.sim && analyse.inst ? simulatie(analyse.inst, analyse.steps).stappen : []);
  function startSim() {
    if (!simKan) {
      studio.melding = { soort: "info", code: "simKanNiet", waarden: { reden: simReden } };
      return;
    }
    studio.startSim();
  }
  let klok: ReturnType<typeof setInterval> | null = null;
  function speel(aan: boolean) {
    if (!studio.sim) return;
    studio.sim = { ...studio.sim, speelt: aan };
  }
  // NS5: afspelen met 1, 2 of 4 stappen per seconde; stopt aan het eind
  $effect(() => {
    const s = studio.sim;
    if (klok) clearInterval(klok);
    klok = null;
    if (!s?.speelt) return;
    klok = setInterval(() => {
      const nu = studio.sim;
      if (!nu) return;
      if (nu.k >= simStappen.length) studio.sim = { ...nu, speelt: false };
      else studio.naarStap(nu.k + 1, simStappen.length);
    }, 1000 / s.snelheid);
    return () => {
      if (klok) clearInterval(klok);
    };
  });

  // ------------------------------------------------------------------ teksten
  const meldingTekst = $derived.by(() => {
    const m = studio.melding;
    if (!m) return "";
    const w = Object.fromEntries(Object.entries(m.waarden ?? {}).map(([a, b]) => [a, String(b)]));
    return vul(t(`stab.melding.${m.code}` as Sleutel), w);
  });
  /** SB1: de hulptekst van het gereedschap; kort in de statusbalk, de hele tekst in de tooltip (U8). */
  const hintSleutel = $derived(
    studio.sim
      ? "sim"
      : studio.spook
        ? studio.spook.modus === "motief"
          ? "motief"
          : "spook"
        : studio.gereedschap === "line"
          ? studio.randStart
            ? "randOmslag"
            : studio.lijnStart !== null
              ? "lijnVerder"
              : "line"
          : studio.gereedschap,
  );
  const hintVol = $derived(hintSleutel === "sim" ? t("stab.ui.kort.simVol") : t(`stab.studio.hint.${hintSleutel}` as Sleutel));
  const hintKort = $derived(t(`stab.ui.kort.${hintSleutel}` as Sleutel));

  /** SB3: de selectie in het kort; niets gekozen: de totale lijnlengte. */
  const selectieTekst = $derived.by(() => {
    void studio.rev;
    if (!d) return "";
    const s = studio.selectie;
    if (s.gaten.length) return vul(t(s.gaten.length === 1 ? "stab.ui.sel.gat" : "stab.ui.sel.gaten"), { n: String(s.gaten.length) });
    if (s.lijnen.length === 1) {
      const [a, b] = s.lijnen[0]!;
      const pa = d.holes.get(a);
      const pb = d.holes.get(b);
      return pa && pb ? `${t("stab.p.lijn")} ${a}–${b} · ${g(Math.round(Math.hypot(pa[0] - pb[0], pa[1] - pb[1]) * 10) / 10)} mm` : "";
    }
    if (s.lijnen.length) return vul(t("stab.ui.sel.lijnen"), { n: String(s.lijnen.length) });
    if (s.omslagen.length) return vul(t("stab.ui.sel.omslagen"), { n: String(s.omslagen.length) });
    if (s.kruising) return t("stab.p.kruising");
    if (s.punten.length) return t("stab.p.punt");
    return "";
  });
  const totaal = $derived((void studio.rev, d ? d.lines.reduce((s, [a, b]) => {
    const pa = d.holes.get(a);
    const pb = d.holes.get(b);
    return s + (pa && pb ? Math.hypot(pa[0] - pb[0], pa[1] - pb[1]) : 0);
  }, 0) : 0));
  const fouten = $derived(analyse.motiefRegels ? analyse.motiefRegels.length : analyse.problemen.length);
  const waarschuwingen = $derived(analyse.motiefRegels ? 0 : analyse.waarschuwingen.length);
  const zoomProcent = $derived(Math.round((studio.pxPerMm / (pxPerMm() ?? 96 / 25.4)) * 100));

  // ------------------------------------------------------------------ menu's (4.2)
  const geenSel = $derived(studio.heeftSelectie ? null : t("stab.ui.kiesEerst"));
  const geenOntwerp = $derived(d ? null : t("stab.melding.motiefInvoegenReden.geenOntwerp"));
  const vinkV = (v: VensterNaam): MenuRegel => ({ naam: t(`stab.ui.v.${v}` as Sleutel), vink: vensters[v], doe: () => wissel(v) });
  const infoblok: MenuRegel = { inhoud: info };
  const menus = $derived.by((): Menu[] => {
    void studio.rev;
    const ondo = studio.undoLabel ? `${t("stab.studio.ongedaan")}: ${t(`stab.handeling.${studio.undoLabel}` as Sleutel)}` : t("stab.studio.ongedaan");
    const motief = !!studio.motiefPad;
    return [
      { naam: t("stab.ui.m.bestand"), regels: [
        { icoon: "new-document", naam: t("stab.studio.nieuw"), toets: "Ctrl+N", doe: () => (nieuwOpen = true) },
        { icoon: "library", naam: t("stab.ui.openenBib"), toets: "Ctrl+O", doe: () => kiesScherm("bibliotheek") },
        { icoon: "save", naam: t("stab.studio.opslaan"), toets: "Ctrl+S", grijs: geenOntwerp, doe: () => void bewaar() },
        { icoon: "versies", naam: t("stab.ui.versies"), grijs: studio.item && !motief ? null : geenOntwerp ?? t("stab.ui.alleenBib"), doe: () => (versiesOpen = true) },
        "-" as const,
        { icoon: "export", naam: t("stab.e.exporteer"), sub: [
          { icoon: "check-export", naam: t("stab.studio.controleerExporteer"), toets: "Ctrl+E", grijs: geenOntwerp ?? (motief ? t("stab.ui.nietInMotief") : null), doe: () => void controleerEnExporteer() },
          { icoon: "diagram", naam: t("stab.ui.lijndiagram"), grijs: studio.item ? null : geenOntwerp ?? t("stab.ui.alleenBib"), doe: () => void exporteerDiagram() },
        ] },
        "-" as const,
        ...(naarStart ? [{ icoon: "terug", naam: t("start.terug"), doe: naarStart } as MenuRegel] : []),
        { icoon: "sluiten", naam: t("stab.ui.sluitOntwerp"), grijs: geenOntwerp, doe: sluitOntwerp },
      ] },
      { naam: t("stab.ui.m.bewerken"), regels: [
        { icoon: "undo", naam: ondo, toets: "Ctrl+Z", grijs: studio.undoLabel ? null : t("stab.ui.nietsOngedaan"), doe: () => studio.undo() },
        { icoon: "redo", naam: t("stab.studio.opnieuw"), toets: "Ctrl+Y", grijs: studio.redoLabel ? null : t("stab.ui.nietsOpnieuw"), doe: () => studio.redo() },
        "-" as const,
        { icoon: "copy", naam: t("stab.ui.kopieren"), toets: "Ctrl+C", grijs: geenSel, doe: () => studio.kopieer() },
        { icoon: "paste", naam: t("stab.ui.plakken"), toets: "Ctrl+V", grijs: studio.klembord ? geenOntwerp : t("stab.ui.klembordLeeg"), doe: () => studio.plak() },
        { icoon: "copy", naam: t("stab.ui.dupliceren"), toets: "Ctrl+D", grijs: geenSel, doe: () => studio.dupliceer() },
        { icoon: "delete", naam: t("stab.studio.verwijderen"), toets: "Del", grijs: geenSel, doe: () => studio.verwijderSelectie() },
        "-" as const,
        { icoon: "selection", naam: t("stab.ui.allesSelecteren"), toets: "Ctrl+A", grijs: geenOntwerp, doe: () => studio.selecteerAlles() },
        { icoon: "filter", naam: t("stab.studio.filter"), sub: (["all", "holes", "lines"] as const).map((f) => ({ naam: t(`stab.studio.filter.${f}`), vink: studio.filter === f, doe: () => (studio.filter = f) })) },
        "-" as const,
        { icoon: "move", naam: t("stab.studio.verplaatsen"), toets: "M", grijs: geenSel, doe: () => studio.startGroep("move") },
        { icoon: "copy", naam: t("stab.ui.kopiePlaatsen"), toets: "C", grijs: geenSel, doe: () => studio.startGroep("copy") },
        { icoon: "flip", naam: t("stab.studio.spiegelen"), grijs: geenSel, doe: () => studio.spiegel() },
        { icoon: "row_of_copies", naam: t("stab.rij.knop"), toets: "Ctrl+R", grijs: geenSel, doe: () => studio.openRij() },
      ] },
      { naam: t("stab.ui.m.beeld"), regels: [
        { icoon: "fit_to_frame", naam: t("stab.studio.passend"), toets: "Ctrl+0", doe: () => canvas?.passend() },
        { icoon: "ware-grootte", naam: t("stab.studio.wareGrootte"), toets: "Ctrl+1", doe: () => canvas?.wareGrootte(pxPerMm()) },
        { icoon: "zoom", naam: t("stab.ui.inzoomen"), toets: "Ctrl++", doe: () => canvas?.zoomNaar(studio.pxPerMm * 1.25) },
        { naam: t("stab.ui.uitzoomen"), toets: "Ctrl+−", doe: () => canvas?.zoomNaar(studio.pxPerMm / 1.25) },
        "-" as const,
        { naam: t("stab.studio.raster"), vink: studio.raster, doe: () => (studio.raster = !studio.raster) },
        { naam: t("stab.studio.nummers"), toets: "N", vink: studio.nummers, doe: () => (studio.nummers = !studio.nummers) },
        { naam: t("stab.studio.mm.label"), toets: "U", vink: studio.mm, doe: () => studio.zetMm(!studio.mm) },
        { naam: t("stab.studio.achterkant"), toets: "B", vink: studio.achterkant, doe: () => (studio.achterkant = !studio.achterkant) },
        { naam: t("stab.studio.rechtop"), toets: "R", vink: studio.rechtop, doe: () => zetRechtop(!studio.rechtop) },
        "-" as const,
        { icoon: "foto", naam: t("stab.f.kies"), grijs: studio.item && !motief ? null : geenOntwerp ?? t("stab.ui.alleenBib"), doe: () => (fotoOpen = true) },
        { naam: t("stab.ui.fotoTonen"), toets: "P", vink: !!studio.foto?.o.zichtbaar, grijs: studio.foto ? null : t("stab.ui.geenFoto"), doe: () => studio.foto && studio.wijzigFoto({ ...studio.foto.o, zichtbaar: !studio.foto.o.zichtbaar }) },
        "-" as const,
        { icoon: "calibrate", naam: t("stab.studio.kalibreren"), doe: () => (kalOpen = true) },
        { icoon: "taal", naam: t("taal.kies"), sub: talen.map((c) => ({ naam: t(`taal.${c}`), vink: taal.huidig === c, doe: () => zetTaal(c) })) },
      ] },
      { naam: t("stab.ui.m.ontwerp"), regels: [
        infoblok,
        "-" as const,
        { icoon: "resize", naam: t("stab.studio.formaat.knop"), grijs: studio.formaatReden ? t(`stab.melding.motiefInvoegenReden.${studio.formaatReden}` as Sleutel) : null, doe: () => studio.openFormaat() },
        { icoon: "insert_motif", naam: t("stab.studio.motiefInvoegen.knop"), toets: "I", grijs: studio.motiefInvoegenReden ? t(`stab.melding.motiefInvoegenReden.${studio.motiefInvoegenReden}` as Sleutel) : null, doe: () => studio.openMotiefKiezer() },
        "-" as const,
        ...(motief
          ? [
              { icoon: "notities", naam: t("stab.ui.motiefgegevens"), doe: () => (motiefOpen = true) } as MenuRegel,
              { icoon: "nummers", naam: t("stab.ui.hernummeren"), tip: t("stab.m.hernummerUitleg"), doe: hernummer } as MenuRegel,
            ]
          : [
              { icoon: "modules", naam: t("stab.p.modules"), vink: vensters.modules, grijs: geenOntwerp, doe: () => wissel("modules") } as MenuRegel,
              { icoon: "notities", naam: t("stab.ui.notities"), grijs: geenOntwerp, doe: () => (notitiesOpen = true) } as MenuRegel,
            ]),
        ...(doos && !motief ? ["-" as const, { icoon: "box", naam: t("stab.ui.doos"), grijs: geenOntwerp, doe: doos } as MenuRegel] : []),
      ] },
      { naam: t("stab.ui.m.naaien"), regels: [
        { icoon: "controles", naam: t("stab.p.controles"), vink: vensters.controles, doe: () => wissel("controles") },
        { icoon: "reeks", naam: t("stab.p.reeks"), vink: vensters.reeks, doe: () => wissel("reeks") },
        { icoon: "stap", naam: t("stab.ui.stap"), vink: vensters.stap, doe: () => wissel("stap") },
        "-" as const,
        { icoon: "needle", naam: t("stab.sim.knop"), toets: "S", vink: !!studio.sim, grijs: simKan || studio.sim ? null : simReden, doe: () => (studio.sim ? studio.stopSim() : startSim()) },
        "-" as const,
        { icoon: "rope", naam: analyse.draadCm !== null ? vul(t("stab.ui.draadlengte"), { cm: String(analyse.draadCm) }) : t("stab.p.nogNietNaaibaar"), lezen: true, tip: analyse.inst ? t("stab.ui.draadTip") : undefined },
        "-" as const,
        { icoon: "check-export", naam: t("stab.ui.naarExport"), toets: "Ctrl+E", grijs: geenOntwerp ?? (motief ? t("stab.ui.nietInMotief") : null), doe: () => void controleerEnExporteer() },
      ] },
      { naam: t("stab.ui.m.venster"), regels: [
        vinkV("gereedschap"), vinkV("reeks"), vinkV("controles"), vinkV("modules"), vinkV("stap"),
        "-" as const,
        { naam: t("stab.ui.doorzichtig"), vink: vensters.doorzichtig, doe: () => (vensters.doorzichtig = !vensters.doorzichtig) },
        { naam: t("stab.ui.indeling"), doe: indelingHerstellen },
      ] },
      { naam: t("stab.ui.m.help"), regels: [
        { icoon: "help", naam: t("stab.ui.sneltoetsen"), toets: "F1", doe: () => (toetsenOpen = true) },
        { naam: t("stab.ui.over"), doe: () => (overOpen = true) },
        ...(ontwikkel ? ["-" as const, { naam: t("stab.ui.foutzoeken"), toets: "Ctrl+Shift+D", vink: studio.foutzoeken, doe: () => (studio.foutzoeken = !studio.foutzoeken) } as MenuRegel] : []),
      ] },
    ];
  });
  // GV2: Selecteren, Verplaatsen, Kopiëren, Lijn, Gat, Knoop, Afhechtlijn, Gum (Hand vervalt; slepen blijft de spatie)
  const GEREEDSCHAP: [string, string, () => void, boolean, string | null][] = $derived([
    ["selection", `${t("stab.studio.gereedschap.select")} (V)`, () => kiesGereedschap("select"), studio.gereedschap === "select" && !studio.spook, null],
    ["move", `${t("stab.studio.verplaatsen")} (M)`, () => studio.startGroep("move"), studio.spook?.modus === "move", geenSel],
    ["copy", `${t("stab.ui.kopiePlaatsen")} (C)`, () => studio.startGroep("copy"), studio.spook?.modus === "copy", geenSel],
    ["line", `${t("stab.studio.gereedschap.line")} (L)`, () => kiesGereedschap("line"), studio.gereedschap === "line" && !studio.spook, null],
    ["hole", `${t("stab.studio.gereedschap.hole")} (H)`, () => kiesGereedschap("hole"), studio.gereedschap === "hole" && !studio.spook, null],
    ["knot", `${t("stab.studio.gereedschap.knot")} (K)`, () => kiesGereedschap("knot"), studio.gereedschap === "knot" && !studio.spook, null],
    ["tie-off", `${t("stab.studio.gereedschap.tie")} (T)`, () => kiesGereedschap("tie"), studio.gereedschap === "tie" && !studio.spook, null],
    ["eraser", `${t("stab.studio.gereedschap.erase")} (E)`, () => kiesGereedschap("erase"), studio.gereedschap === "erase" && !studio.spook, null],
  ]);
</script>

<svelte:window onkeydown={toets} onkeyup={los} />

{#snippet info()}
  <!-- 3.2: het infoblok van het menu Ontwerp (alleen lezen), met de vergrendelde kenmerken -->
  <div class="info" role="region" aria-label={t("stab.p.ontwerp")}>
    {#if d}
      <dl>
        <dt>{t("stab.p.rug")}</dt><dd>{g(d.spine)} mm</dd>
        <dt>{t("stab.p.gaten")}</dt><dd>{d.holes.size}</dd>
        <dt>{t("stab.p.diepte")}</dt><dd>{g(d.depth)} mm</dd>
        <dt>{t("stab.p.lijnen")}</dt><dd>{d.lines.length}</dd>
        <dt>{t("stab.p.raster")}</dt><dd>{g(d.grid)} mm</dd>
        <dt>{t("stab.p.omslagen")}</dt><dd>{d.wraps.length}</dd>
        <dt>{t("stab.p.blok")}</dt><dd>{g(d.block)} mm</dd>
        <dt>{t("stab.p.draad")}</dt><dd>{analyse.draadCm !== null ? `${analyse.draadCm} cm` : "–"}</dd>
      </dl>
      <p class="slot" aria-label={t("stab.p.vergrendeldeKenmerken")}>
        <Icoon naam="slot" maat={14} />
        {#if Object.keys(d.vergrendeld()).length}
          {Object.entries(d.vergrendeld()).map(([k, n]) => `${t(`stab.p.slot.${k.replace(" ", "_")}` as Sleutel)}: ${n}`).join(" · ")}
        {:else}{t("stab.ui.geenSlot")}{/if}
      </p>
    {:else}
      <p class="slot">{t("stab.studio.geenOntwerp")}</p>
    {/if}
  </div>
{/snippet}

{#snippet titel()}
  {#if d}
    <b class="titel" data-tip={d.title}>{d.title}</b>
    {#if studio.motiefPad}<span class="label">{t("stab.studio.motiefmodus")}</span>{/if}
    {#if studio.gewijzigd}<span class="nietbewaard" role="img" aria-label={t("stab.ui.nietBewaard")} data-tip={t("stab.ui.nietBewaard")}></span>{/if}
  {:else}
    <span class="zacht">{t("stab.studio.geenOntwerp")}</span>
  {/if}
{/snippet}

{#snippet schakelaars()}
  {#each ["gereedschap", "reeks", "controles", "modules"] as const as v (v)}
    <Knop icoon={v} tip={t(`stab.ui.v.${v}`)} aan={vensters[v]} maat={24} icoonMaat={16} onclick={() => wissel(v)} />
  {/each}
{/snippet}

<div class="studio">
  <Menubalk {menus} {titel} scherm="studio" {kiesScherm} {naarStart} rechts={schakelaars} />

  <!-- 2.2: de werkbalk; vaste zone links, optiezone, rechts de primaire knop. Nooit een tweede regel (WB1). -->
  <div class="werkbalk" role="toolbar" aria-label={t("stab.ui.werkbalk")}>
    <Knop icoon="new-document" tip={`${t("stab.studio.nieuw")} (Ctrl+N)`} onclick={() => (nieuwOpen = true)} />
    <Knop icoon="save" tip={`${t("stab.studio.opslaan")} (Ctrl+S)`} grijs={geenOntwerp} onclick={() => void bewaar()} />
    <span class="streep"></span>
    <Knop icoon="undo" tip={studio.undoLabel ? `${t("stab.studio.ongedaan")}: ${t(`stab.handeling.${studio.undoLabel}` as Sleutel)} (Ctrl+Z)` : `${t("stab.studio.ongedaan")} (Ctrl+Z)`} grijs={studio.undoLabel ? null : t("stab.ui.nietsOngedaan")} onclick={() => studio.undo()} />
    <Knop icoon="redo" tip={`${t("stab.studio.opnieuw")} (Ctrl+Y)`} grijs={studio.redoLabel ? null : t("stab.ui.nietsOpnieuw")} onclick={() => studio.redo()} />
    <span class="streep"></span>
    <Knop icoon="delete" tip={`${t("stab.studio.verwijderen")} (Del)`} grijs={geenSel} onclick={() => studio.verwijderSelectie()} />
    <Knop icoon="flip" tip={t("stab.studio.spiegelen")} grijs={geenSel} onclick={() => studio.spiegel()} />
    <Knop icoon="row_of_copies" tip={`${t("stab.rij.knop")} (Ctrl+R)`} grijs={geenSel} onclick={() => studio.openRij()} />
    <span class="streep"></span>
    <!-- MI1, MI9: grijs met de reden in de motiefmodus; FW1: Formaat wijzigen -->
    <Knop icoon="insert_motif" tip={`${t("stab.studio.motiefInvoegen.knop")} (I)`} grijs={studio.motiefInvoegenReden ? t(`stab.melding.motiefInvoegenReden.${studio.motiefInvoegenReden}` as Sleutel) : null} onclick={() => studio.openMotiefKiezer()} />
    <Knop icoon="resize" tip={t("stab.studio.formaat.knop")} data-formaat-knop grijs={studio.formaatReden ? t(`stab.melding.motiefInvoegenReden.${studio.formaatReden}` as Sleutel) : null} onclick={() => studio.openFormaat()} />
    <span class="streep"></span>
    <Knop icoon="nummers" tip={`${t("stab.studio.nummers")} (N)`} aan={studio.nummers} onclick={() => (studio.nummers = !studio.nummers)} />
    <Knop icoon="raster" tip={t("stab.studio.raster")} aan={studio.raster} onclick={() => (studio.raster = !studio.raster)} />
    <Knop icoon="ruler" tip={t("stab.studio.mm.uitleg")} aan={studio.mm} onclick={() => studio.zetMm(!studio.mm)} />
    <Knop icoon="achterkant" tip={t("stab.studio.achterkantUitleg")} aan={studio.achterkant} onclick={() => (studio.achterkant = !studio.achterkant)} />
    <Knop icoon="turn_upright" tip={t("stab.studio.rechtopUitleg")} aan={studio.rechtop} onclick={() => zetRechtop(!studio.rechtop)} />
    <span class="streep"></span>
    <Knop icoon="fit_to_frame" tip={`${t("stab.studio.passend")} (Ctrl+0)`} onclick={() => canvas?.passend()} />
    <span class="streep"></span>
    <Knop icoon="needle" tip={`${t("stab.sim.knop")} (S)`} aan={!!studio.sim} grijs={simKan || studio.sim ? null : simReden} onclick={() => (studio.sim ? studio.stopSim() : startSim())} />
    <span class="streep"></span>
    <Optiezone {studio} {analyse} />
    <button type="button" class="primair" data-tip={`${t("stab.studio.controleerExporteer")} (Ctrl+E)`} disabled={!d || !!studio.motiefPad} onclick={controleerEnExporteer}><Icoon naam="check-export" />{t("stab.e.exporteer")}</button>
  </div>

  <div class="werk" data-werk>
    {#if d}
      {#if studio.sim && simStappen[studio.sim.k - 1]}<div class="simzin" role="status" aria-label={t("stab.sim.stap")}>{stapZin(simStappen[studio.sim.k - 1]!, taal.huidig)}</div>{/if}
      <Canvas bind:this={canvas} {studio} {analyse} />
      <RijVenster {studio} />
      {#if studio.sim}
        {@const n = simStappen.length}
        <!-- NSU1: een smalle bedieningsstrook onder in het canvas -->
        <div class="simstrook" role="group" aria-label={t("stab.sim.knop")}>
          <Knop icoon="begin" tip={`${t("stab.ui.begin")} (Home)`} maat={26} onclick={() => studio.naarStap(1, n)} />
          <Knop icoon="vorige" tip={`${t("stab.sim.vorige")} (←)`} maat={26} onclick={() => studio.naarStap(studio.sim!.k - 1, n)} />
          <Knop icoon={studio.sim.speelt ? "pauze" : "afspelen"} tip={`${studio.sim.speelt ? t("stab.sim.pauze") : t("stab.sim.speel")} (spatie)`} maat={26} onclick={() => speel(!studio.sim!.speelt)} />
          <Knop icoon="volgende" tip={`${t("stab.sim.volgende")} (→)`} maat={26} onclick={() => studio.naarStap(studio.sim!.k + 1, n)} />
          <Knop icoon="eind" tip={`${t("stab.ui.eind")} (End)`} maat={26} onclick={() => studio.naarStap(n, n)} />
          <input type="range" min="1" max={n} step="1" value={studio.sim.k} oninput={(e) => studio.naarStap(Number(e.currentTarget.value), n)} aria-label={t("stab.sim.schuif")} />
          <span class="getal">{studio.sim.k} / {n}</span>
          <select value={String(studio.sim.snelheid)} aria-label={t("stab.sim.snelheid")} data-tip={t("stab.sim.snelheid")} onchange={(e) => (studio.sim = { ...studio.sim!, snelheid: Number(e.currentTarget.value) as 1 | 2 | 4 })}>
            <option value="1">1×</option><option value="2">2×</option><option value="4">4×</option></select>
          <Knop icoon="sluiten" tip={t("stab.sim.sluit")} maat={26} onclick={() => studio.stopSim()} />
        </div>
      {/if}
    {:else}
      <!-- M10: geen ontwerp -->
      <div class="leeg">
        <Icoon naam="new-document" maat={72} />
        <div class="rij">
          <button type="button" class="tknop" onclick={() => (nieuwOpen = true)}><Icoon naam="new-document" maat={16} />{t("stab.studio.nieuw")}</button>
          <button type="button" class="tknop" onclick={() => kiesScherm("bibliotheek")}><Icoon naam="library" maat={16} />{t("stab.ui.openen")}</button>
        </div>
      </div>
    {/if}

    {#if vensters.gereedschap}
      <Zwevend sleutel="gereedschap" titel={t("stab.ui.v.gereedschap")} rol="toolbar" sluit={() => (vensters.gereedschap = false)}>
        <div class="gereedschap" class:grijs={!!studio.sim}>
          {#each GEREEDSCHAP as [i, tip, doe, aan, grijs] (i)}
            <Knop icoon={i} {tip} aan={aan || undefined} maat={32} icoonMaat={22} grijs={studio.sim ? t("stab.melding.simAlleenKijken") : !d ? geenOntwerp : grijs} onclick={doe} />
          {/each}
        </div>
      </Zwevend>
    {/if}
    {#if vensters.reeks}<ReeksVenster {studio} {analyse} doorzichtig={vensters.doorzichtig} sluit={() => (vensters.reeks = false)} />{/if}
    {#if vensters.controles}<ControlesVenster {studio} {analyse} doorzichtig={vensters.doorzichtig} sluit={() => (vensters.controles = false)} />{/if}
    {#if vensters.modules && d && !studio.motiefPad}<ModulesVenster {studio} doorzichtig={vensters.doorzichtig} vraag={vraagTekst} sluit={() => (vensters.modules = false)} />{/if}
    {#if vensters.stap}<StapVenster {studio} {analyse} doorzichtig={vensters.doorzichtig} sluit={() => (vensters.stap = false)} />{/if}

    {#if studio.melding}
      {@const m = studio.melding}
      <Toast soort={m.soort} tekst={meldingTekst} actie={m.actie ? { naam: t(`stab.melding.actie.${m.actie.code}` as Sleutel), doe: m.actie.doe } : undefined} sluit={() => (studio.melding = null)} />
    {/if}
    {#if studio.foutzoeken}<pre class="logboek" aria-label="debug">{studio.logboek.slice(-40).join("\n")}</pre>{/if}
  </div>

  <!-- 2.5: de statusbalk (SB1–SB7), vaste hoogte, getallen met vaste breedte -->
  <div class="statusbalk" data-studio-status>
    <div class="hulp" data-tip={hintVol}><span>{hintKort}</span></div>
    <div class="vak cursor" data-tip={t("stab.ui.cursorTip")}>{#if studio.cursor && d}x {g(Math.round(studio.cursor[0] * 10) / 10)}&nbsp;&nbsp;d {g(Math.round(studio.cursor[1] * 10) / 10)} mm{/if}</div>
    <div class="vak sel" data-tip={selectieTekst ? undefined : t("stab.p.totaleLengte")}>
      {#if selectieTekst}{selectieTekst}{:else if d}<Icoon naam="line" maat={14} />{g(Math.round(totaal))} mm{/if}
    </div>
    <div class="vak">
      {#if d}
        <button type="button" class="chip" data-controles-chip data-tip={t("stab.ui.controlesTip")} onclick={() => (vensters.controles = true)}>
          {#if fouten || waarschuwingen}
            {#if fouten}<Icoon naam="fout" maat={12} accent />{fouten}{/if}
            {#if waarschuwingen}<Icoon naam="waarschuwing" maat={12} accent />{waarschuwingen}{/if}
          {:else if analyse.naaibaar}<Icoon naam="goed" maat={14} />{t("stab.ui.naaibaar")}
          {:else}{t("stab.ui.nietNaaibaar")}{/if}
        </button>
      {/if}
    </div>
    <div class="vak" data-tip={analyse.draadCm !== null ? t("stab.ui.draadTip") : undefined}>{#if analyse.draadCm !== null}<Icoon naam="rope" maat={14} />{analyse.draadCm} cm{/if}</div>
    <div class="vak" data-tip={d ? t("stab.p.rug") : undefined}>{#if d}{g(d.spine)} mm{/if}</div>
    <div class="vak zoom">
      <button type="button" aria-label={t("stab.ui.uitzoomen")} data-tip={`${t("stab.ui.uitzoomen")} (Ctrl+−)`} onclick={() => canvas?.zoomNaar(studio.pxPerMm / 1.25)}>−</button>
      <input type="range" min="-1.2" max="3" step="0.01" value={Math.log10(Math.max(zoomProcent, 6))} aria-label={t("stab.ui.zoom")} oninput={(e) => canvas?.zoomNaar(((10 ** Number(e.currentTarget.value)) / 100) * (pxPerMm() ?? 96 / 25.4))} />
      <button type="button" aria-label={t("stab.ui.inzoomen")} data-tip={`${t("stab.ui.inzoomen")} (Ctrl++)`} onclick={() => canvas?.zoomNaar(studio.pxPerMm * 1.25)}>+</button>
      <span class="procent">{d ? `${zoomProcent} %` : ""}</span>
      <button type="button" aria-label={t("stab.studio.wareGrootte")} data-tip={`${t("stab.studio.wareGrootte")} (Ctrl+1)`} onclick={() => canvas?.wareGrootte(pxPerMm())}><Icoon naam="ware-grootte" maat={14} /></button>
      <button type="button" aria-label={t("stab.studio.passend")} data-tip={`${t("stab.studio.passend")} (Ctrl+0)`} onclick={() => canvas?.passend()}><Icoon naam="fit_to_frame" maat={14} /></button>
    </div>
  </div>
</div>

<MotiefKiezer {studio} />
{#if studio.formaatOpen && studio.formaatBron()}
  <FormaatVenster patroon={studio.formaatBron()!} voorbeeld={(r) => (studio.formaatVoorbeeld = r)} toepassen={(r, kopie) => studio.formaatToepassen(r, kopie)} sluit={() => studio.sluitFormaat()} />
{/if}
{#if nieuwOpen}
  <Dialoog titel={t("stab.nieuw.titel")} sluit={() => (nieuwOpen = false)} primair={t("stab.nieuw.maak")} doe={() => void maakNieuw()} kan={nieuwKan}>
    <div class="velden">
      <label for="n-titel">{t("stab.nieuw.naam")}</label><input id="n-titel" bind:value={nTitel} />
      <label for="n-rug">{t("stab.nieuw.rug")}</label>
      <span class="rij">
        <select id="n-rug" bind:value={nRug}><option value="210">210 mm</option><option value="297">297 mm</option><option value="eigen">{t("stab.nieuw.eigen")}</option></select>
        {#if nRug === "eigen"}<input type="number" min="50" max="1000" step="0.1" bind:value={nRugEigen} aria-label={t("stab.nieuw.eigenRug")} /><span class="eenheid">mm</span>{/if}
      </span>
      <label for="n-diepte">{t("stab.nieuw.diepte")}</label>
      <span class="rij"><input id="n-diepte" type="number" min="5" max="200" step="0.1" bind:value={nDiepte} /><span class="eenheid">mm</span><span class="vraag" role="img" aria-label={t("stab.nieuw.diepteUitleg")} data-tip={t("stab.nieuw.diepteUitleg")}>?</span></span>
      <label for="n-raster">{t("stab.nieuw.raster")}</label>
      <span class="rij">
        <select id="n-raster" bind:value={nRaster}><option value="1">1 mm</option><option value="1.25">1,25 mm</option><option value="2.5">2,5 mm</option><option value="5">5 mm</option><option value="eigen">{t("stab.nieuw.eigen")}</option></select>
        {#if nRaster === "eigen"}<input type="number" min="0.25" max="25" step="0.01" bind:value={nRasterEigen} aria-label={t("stab.nieuw.eigenRaster")} /><span class="eenheid">mm</span>{/if}
      </span>
      <label for="n-blok">{t("stab.nieuw.blok")}</label>
      <span class="rij"><input id="n-blok" type="number" min="0.5" max="100" step="0.1" bind:value={nBlok} /><span class="eenheid">mm</span></span>
    </div>
  </Dialoog>
{/if}
{#if kalOpen}
  <Dialoog titel={t("stab.kal.titel")} sluit={() => (kalOpen = false)} primair={t("stab.kal.bewaar")} doe={bewaarKal} breedte={Math.max(440, kalWaarde * 100 + 60)}>
    <div class="meetlat" style={`width:${kalWaarde * 100}px`} data-meetlat></div>
    <div class="rij">
      <input type="range" min="1.5" max="12" step="0.01" bind:value={kalWaarde} aria-label={t("stab.kal.schuif")} />
      <span>{g(Math.round(kalWaarde * 100) / 100)} px/mm</span>
      <span class="vraag" role="img" aria-label={t("stab.kal.uitleg")} data-tip={t("stab.kal.uitleg")}>?</span>
    </div>
  </Dialoog>
{/if}
{#if versiesOpen}
  <Dialoog titel={t("stab.v.titel")} sluit={() => (versiesOpen = false)} breedte={560}><VersiePaneel {studio} klaar={() => (versiesOpen = false)} /></Dialoog>
{/if}
{#if fotoOpen}
  <Dialoog titel={t("stab.f.titel")} sluit={() => (fotoOpen = false)} breedte={480}><FotoPaneel {studio} /></Dialoog>
{/if}
{#if notitiesOpen}<NotitiesVenster {studio} vraag={vraagTekst} sluit={() => (notitiesOpen = false)} />{/if}
{#if motiefOpen}
  <Dialoog titel={t("stab.ui.motiefgegevens")} sluit={() => (motiefOpen = false)} breedte={520}><MotiefPaneel {studio} /></Dialoog>
{/if}
{#if toetsenOpen}<SneltoetsenVenster sluit={() => (toetsenOpen = false)} />{/if}
{#if overOpen}
  <Dialoog titel={t("stab.ui.over")} sluit={() => (overOpen = false)}>
    <p><b>Bound</b> · {t("start.stab")}</p>
    <p class="zacht">{t("start.stabUitleg")}</p>
  </Dialoog>
{/if}
{#if vraag}
  {@const v = vraag}
  <VraagVenster vraag={v} antwoord={(w) => { vraag = null; v.klaar(w); }} />
{/if}

<style>
  .studio {
    display: flex;
    flex-direction: column;
    height: 100%;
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
  .werk {
    position: relative;
    flex: 1;
    min-height: 0;
    overflow: hidden;
    background: var(--werkvlak);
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
  .gereedschap.grijs {
    opacity: 0.5;
  }
  .leeg {
    position: absolute;
    inset: 0;
    display: grid;
    place-content: center;
    justify-items: center;
    gap: 18px;
    color: var(--inkt-30);
  }
  .rij {
    display: flex;
    gap: 8px;
    align-items: center;
    color: var(--inkt);
  }
  .tknop {
    height: 32px;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 0 14px;
    border: 1px solid var(--rand);
    background: var(--papier);
    color: var(--inkt);
    font: inherit;
    border-radius: 3px;
  }
  .simzin {
    position: absolute;
    top: 10px;
    left: 50%;
    transform: translateX(-50%);
    background: var(--papier);
    border: 1px solid var(--rand);
    box-shadow: inset 2px 0 var(--vermiljoen);
    padding: 4px 12px 4px 14px;
    z-index: 15;
    font-variant-numeric: tabular-nums;
  }
  .simstrook {
    position: absolute;
    bottom: 14px;
    left: 50%;
    transform: translateX(-50%);
    background: var(--papier);
    border: 1px solid var(--rand);
    box-shadow: 0 4px 14px var(--schaduw);
    display: flex;
    align-items: center;
    gap: 2px;
    padding: 3px 6px;
    z-index: 15;
    font-size: 12px;
    font-variant-numeric: tabular-nums;
  }
  .simstrook input[type="range"] {
    width: 240px;
    accent-color: var(--inkt);
    margin: 0 8px;
  }
  .simstrook select {
    height: 24px;
    border: 1px solid var(--rand);
    background: var(--papier);
    color: var(--inkt);
    font: inherit;
  }
  .getal {
    min-width: 64px;
    text-align: center;
  }
  .logboek {
    position: absolute;
    left: 8px;
    bottom: 8px;
    max-height: 40%;
    overflow: auto;
    background: var(--papier);
    border: 1px solid var(--rand);
    font-size: 11px;
    z-index: 25;
    margin: 0;
    padding: 6px;
  }
  .statusbalk {
    display: flex;
    align-items: stretch;
    height: 24px;
    flex: none;
    background: var(--balk);
    border-top: 1px solid var(--rand);
    font-size: 12px;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    min-width: 0;
  }
  .statusbalk > div {
    display: flex;
    align-items: center;
    gap: 5px;
    padding: 0 9px;
    border-right: 1px solid var(--rand);
    flex: none;
  }
  .statusbalk > :last-child {
    border-right: 0;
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
  .cursor {
    min-width: 136px;
  }
  .sel {
    min-width: 96px;
  }
  .statusbalk button {
    border: 0;
    background: transparent;
    height: 22px;
    padding: 0 5px;
    border-radius: 2px;
    display: flex;
    gap: 4px;
    align-items: center;
    font: inherit;
    color: inherit;
  }
  .statusbalk button:hover {
    background: var(--hover);
  }
  .chip {
    border: 1px solid var(--rand) !important;
    height: 18px !important;
  }
  .zoom input {
    width: 90px;
    accent-color: var(--inkt);
  }
  .procent {
    width: 44px;
    text-align: right;
  }
  .titel {
    font-weight: 700;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .label {
    font-size: 11px;
    border: 1px solid var(--inkt-55);
    padding: 0 5px;
    border-radius: 2px;
  }
  .nietbewaard {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--vermiljoen);
    flex: none;
  }
  .zacht {
    color: var(--inkt-70);
  }
  .info {
    padding: 6px 12px 4px 36px;
    font-size: 12px;
  }
  .info dl {
    display: grid;
    grid-template-columns: auto auto auto auto;
    gap: 2px 10px;
    margin: 0;
  }
  .info dt {
    color: var(--inkt-70);
  }
  .info dd {
    margin: 0;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }
  .slot {
    display: flex;
    gap: 6px;
    align-items: center;
    margin: 6px 0 2px -24px;
    color: var(--inkt-70);
  }
  .eenheid {
    color: var(--inkt-55);
    font-size: 12px;
  }
  .vraag {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    border: 1px solid var(--inkt-55);
    color: var(--inkt-70);
    display: grid;
    place-items: center;
    font-size: 11px;
    flex: none;
  }
  .meetlat {
    height: 22px;
    max-width: 100%;
    background: repeating-linear-gradient(90deg, var(--inkt) 0 1px, transparent 1px 10%);
    border-bottom: 2px solid var(--inkt);
    margin: 4px 0 10px;
  }
</style>
