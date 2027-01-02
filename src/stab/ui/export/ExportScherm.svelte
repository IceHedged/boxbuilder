<script lang="ts">
  import { regel } from "../studio/regeltaal";
  // Plan 0.7, S6 (lijst J4, J5, H6): Export. Patroon laden (Bibliotheek, slepen of Ctrl+O, ook uit een template-PDF),
  // feiten, controles (F5), draad met opbouw; maten, taal, genaaide dikte, verborgen knoop; bestanden; draadmarges;
  // map kiezen; voorbeeld; voortgang en Annuleren; Export (Ctrl+E), map openen (Ctrl+Shift+O).
  import { t } from "../../../i18n/taal.svelte";
  import { vertaal, vul, type Sleutel } from "../../../i18n";
  import { leesPatroon, sizesOf, type Patroon } from "../../kern/patroon";
  import { breakdown, PARAMS, type Marges } from "../../kern/draad";
  import { leesBijlage } from "../../pdf/bijlage";
  import { maakStabPdf } from "../../pdf/pdf";
  import { bereid, exporteer, pdfPaginas, planTaken, standaardOpties, type Opties, type Taak, type Uitkomst } from "../../export/export";
  import { maakTemplate } from "../../teken/template";
  import { maakHandleiding } from "../../teken/handleiding";
  import { maakStappenblad } from "../../teken/stappenblad";
  import type { Bibliotheek, Item } from "../../bibliotheek/bibliotheek";
  import { inTauri } from "../../bibliotheek/tauri-bestanden";
  import { taal } from "../../../i18n/taal.svelte";
  import { getal, talen, type Taal } from "../../../i18n";
  import Menubalk from "../../../gedeeld/ui/raam/Menubalk.svelte";
  import Knop from "../../../gedeeld/ui/raam/Knop.svelte";
  import Icoon from "../../../gedeeld/ui/raam/Icoon.svelte";
  import Toast from "../../../gedeeld/ui/raam/Toast.svelte";
  import MapOpenen from "../../../gedeeld/ui/MapOpenen.svelte";
  import Dropdown from "../../../gedeeld/ui/raam/Dropdown.svelte";
  import Dialoog from "../../../gedeeld/ui/raam/Dialoog.svelte";
  import SneltoetsenVenster from "../studio/SneltoetsenVenster.svelte";
  import type { Menu, MenuRegel, Scherm } from "../../../gedeeld/ui/raam/menu";
  import { beeldRegels, helpRegels } from "../../../gedeeld/ui/raam/beeldmenu";
  import NaaiproefPaneel from "./NaaiproefPaneel.svelte";
  import { bundelMap, bundelOpties, exporteerBundel, zipSchrijver } from "../../export/bundel";
  import AfdrukVenster from "./AfdrukVenster.svelte";
  import Wikkel from "./Wikkel.svelte";
  import { leesAfbeelding } from "../../../gedeeld/wikkel/afbeelding";
  import { standaardInstellingen } from "../../../gedeeld/wikkel/instellingen";
  import { wikkelLetterCss } from "../../../gedeeld/wikkel/pdf";
  import { boekVan } from "../../wikkel/boek";
  import { bewaarWikkel, leesWikkel } from "../../wikkel/bewaren";
  import { afdrukSvg, binnenInhoud, formaatVoor, wikkelPdf, type BinnenOpties } from "../../wikkel/maak";
  import { NaaivolgordePastNiet, maakBinnenSvg } from "../../../gedeeld/wikkel/binnen";
  import { laadVakPatronen, wikkelPatronen, type PatroonKeuze } from "../../wikkel/vakken";
  import { wikkelStatus } from "../../wikkel/status";
  import type { WikkelToestand } from "../../wikkel/toestand";
  import { expand } from "../../kern/patroon";
  import type { Instance } from "../../kern/patroon";
  import type { AfdrukPagina } from "../../export/afdrukken";

  let {
    bib,
    item,
    tekst = null,
    actief = true,
    kiesScherm,
    naarStart,
    doos,
  }: { bib: Bibliotheek; item: Item | null; tekst?: string | null; actief?: boolean; kiesScherm: (s: Scherm) => void; naarStart?: () => void; doos?: (p: Patroon, o: Opties) => void } = $props();

  let patroon = $state.raw<Patroon | null>(null);
  /** N4: het Bibliotheek-item waar het geladen patroon uit komt (null: een los bestand). */
  let bronItem = $state.raw<Item | null>(null);
  let bronNaam = $state("");
  let fout = $state<string | null>(null);
  const OPT = "bound.stab.export";
  const MARGES = "bound.stab.marges";
  let opties = $state<Opties>(standaardOpties([]));
  let marges = $state<{ SLACK: string; START_TAIL: string; END_TAIL: string }>({ SLACK: "", START_TAIL: "", END_TAIL: "" });
  let blok = $state("");
  let map = $state("");
  let bezig = $state<{ gedaan: number; totaal: number; label: string } | null>(null);
  let stop = false;
  let uitkomst = $state.raw<Uitkomst | null>(null);
  let downloads = $state<{ naam: string; url: string }[]>([]);
  let voorbeeldSoort = $state<"template" | "guide" | "steps">("template");
  let rev = $state(0);

  // instellingen onthouden
  try {
    const o = JSON.parse(globalThis.localStorage?.getItem(OPT) ?? "null");
    // svelte-ignore state_referenced_locally
    if (o) opties = { ...opties, ...o, sizes: [] };
    const m = JSON.parse(globalThis.localStorage?.getItem(MARGES) ?? "null");
    if (m) marges = m;
  } catch {
    /* geen */
  }
  $effect(() => {
    globalThis.localStorage?.setItem(OPT, JSON.stringify({ ...opties, sizes: [], marges: {}, block: null }));
    globalThis.localStorage?.setItem(MARGES, JSON.stringify(marges));
  });

  // een patroon uit de Bibliotheek (Studio: "Controleren en exporteren", Bibliotheek: "Naar Export")
  $effect(() => {
    if (item) void laadItem(item);
  });
  $effect(() => {
    if (tekst) laadTekst(tekst, "pattern.json");
  });
  // ------------------------------------------------------------------ plan 0.7.1: Wikkel
  let wikkel = $state<WikkelToestand | null>(null);
  let wikkelLading = 0;
  /** WE2, WI1–WI3: de instellingen uit `<naam>_wikkel.json` (Bibliotheek) of de standaard (los bestand). */
  async function initWikkel(p: Patroon, it: Item | null) {
    const n = ++wikkelLading;
    const st = wikkelStatus(sizesOf(p), sizesOf(p), String(p.title ?? p.name));
    const maat = st.maten[0];
    const f = maat === undefined ? null : formaatVoor(maat);
    if (!f || maat === undefined) {
      wikkel = null;
      return;
    }
    const standaard = standaardInstellingen(boekVan(String(p.title ?? p.name), maat), f.id);
    let toestand: WikkelToestand = { i: standaard, eigen: null, fout: null };
    if (it) {
      try {
        const r = await leesWikkel(bib, it.name, standaard);
        toestand = { i: r.instellingen, eigen: r.data ? leesAfbeelding(r.data) : null, fout: null };
        if (!toestand.eigen && toestand.i.bron === "eigen") toestand.i = { ...toestand.i, bron: "patroon", afbeelding: null };
      } catch {
        /* de standaard */
      }
    }
    if (n === wikkelLading) wikkel = toestand;
  }
  /** WI1: bewaren naast het patroon als het uit de Bibliotheek komt; WI3: anders alleen in het geheugen. */
  async function wijzigWikkel(nieuw?: { data: Uint8Array; ext: string } | "wis") {
    if (!wikkel || !bronItem) return;
    try {
      const uit = await bewaarWikkel(bib, bronItem.name, wikkel.i, nieuw);
      if (wikkel) wikkel.i.afbeelding = uit.afbeelding;
    } catch (e) {
      wikkel.fout = String((e as Error).message ?? e);
    }
  }
  /** Plan 0.7.2, WV2, WV8: de patronen van de Bibliotheek voor de vakken en de geladen patronen die de vakken noemen. */
  let wikkelPatronenLijst = $state.raw<PatroonKeuze[]>([]);
  let vakPatronen = $state.raw<Map<string, Instance | null>>(new Map());
  $effect(() => {
    const w = wikkel;
    const maat = wikkelMaat;
    if (!w?.i.gemengd || maat === null) return;
    const namen = w.i.vakken.map((k) => k.patroon);
    void (async () => {
      const [lijst, kaart] = await Promise.all([wikkelPatronen(bib, maat), laadVakPatronen(bib, namen, maat)]);
      wikkelPatronenLijst = lijst;
      vakPatronen = kaart;
    })();
  });
  /** WD4, WD5: taal van Export; de titel in die taal; de verborgen knoop volgens Export. */
  const binnenOpties = $derived<BinnenOpties>({ taal: opties.lang, titel: vertaal(opties.lang, "wikkel.naaivolgorde"), kop: vertaal(opties.lang, "wikkel.binnenKop"), staart: vertaal(opties.lang, "wikkel.binnenStaart"), verborgenKnoop: opties.hiddenKnot });
  const wikkelInfo = $derived(patroon ? wikkelStatus(sizesOf(patroon), opties.sizes, String(patroon.title ?? patroon.name)) : null);
  const wikkelMaat = $derived(wikkelInfo ? (wikkelInfo.perMaat.find((m) => opties.sizes.includes(m.maat))?.maat ?? wikkelInfo.maten[0] ?? null) : null);
  /** WE9: de wikkel-PDF van één maat, met de instellingen van het scherm. */
  const wikkelMaker = async (inst: Instance, maat: number): Promise<Uint8Array> => {
    const f = formaatVoor(maat, wikkel?.i.formaat);
    if (!f) throw new Error(`no wrapper format for ${maat} mm`);
    const w = wikkel ?? { i: standaardInstellingen(boekVan(String(patroon?.title ?? patroon?.name ?? ""), maat), f.id), eigen: null, fout: null };
    const kaart = w.i.gemengd ? await laadVakPatronen(bib, w.i.vakken.map((k) => k.patroon), maat) : new Map<string, Instance | null>();
    try {
      return await wikkelPdf(f, inst, w.i, w.eigen, `${w.i.naam} – ${t("wikkel.vinkje")}`, t("wikkel.afdrukUitleg"), undefined, (n) => kaart.get(n) ?? null, binnenOpties);
    } catch (e) {
      // WD7: de export van de wikkel gaat niet door
      if (e instanceof NaaivolgordePastNiet) throw new Error(vul(t("wikkel.naaiPastNiet"), { n: e.slecht.map((x) => x.stappen).join(", ") }));
      throw e;
    }
  };
  async function drukWikkel() {
    if (!patroon || !wikkel || wikkelMaat === null) return;
    const f = formaatVoor(wikkelMaat, wikkel.i.formaat);
    if (!f) return;
    const inst = expand(patroon, wikkelMaat);
    const kaart = wikkel.i.gemengd ? await laadVakPatronen(bib, wikkel.i.vakken.map((k) => k.patroon), wikkelMaat) : new Map<string, Instance | null>();
    const paginas: AfdrukPagina[] = [{ svg: afdrukSvg(f, inst, wikkel.i, wikkel.eigen, (n) => kaart.get(n) ?? null), formaat: "staand" }];
    // WD10: dubbelzijdig = een tweede pagina met de naaivolgorde; de gebruiker drukt dubbelzijdig af
    if (wikkel.i.dubbelzijdig) {
      const b = binnenInhoud(f, inst, wikkel.i, binnenOpties, (n) => kaart.get(n) ?? null);
      paginas.push({ svg: maakBinnenSvg(f, { ...b, voorkantRechts: wikkel.i.voorkantRechts }), formaat: "staand" });
    }
    afdruk = {
      paginas,
      dubbel: wikkel.i.dubbelzijdig,
      titel: `${wikkel.i.naam} – ${t("wikkel.vinkje")}`,
      template: true,
      wikkel: wikkelLetterCss(f),
    };
  }

  async function laadItem(it: Item) {
    laadTekst(await bib.fs.lees(it.path), it.name);
    bronItem = it;
    map = it.exports;
    if (patroon) await initWikkel(patroon, it);
  }
  function laadTekst(s: string, naam: string) {
    const r = leesPatroon(s);
    if (!r.ok) {
      fout = vul(t("stab.e.geenPatroon"), { naam });
      return;
    }
    fout = null;
    patroon = r.patroon;
    bronNaam = naam;
    bronItem = null;
    opties = { ...opties, sizes: sizesOf(r.patroon) };
    uitkomst = null;
    wikkel = null; // WZ6: geen oude toestand
    void initWikkel(r.patroon, null);
    if (!map) map = `${bib.root.replace(/Patronen$/, "Export")}/${r.patroon.name}`;
    rev++;
  }
  /** J4/J5: een bestand laden: patroon (.json) of template-PDF (patroon als bijlage). */
  async function laadBestand(naam: string, data: Uint8Array) {
    if (naam.toLowerCase().endsWith(".pdf")) {
      const s = leesBijlage(data);
      if (!s) fout = vul(t("stab.e.geenBijlage"), { naam });
      else laadTekst(s, naam);
    } else laadTekst(new TextDecoder().decode(data), naam);
  }
  async function kies() {
    if (inTauri()) {
      const { open } = await import("@tauri-apps/plugin-dialog");
      const { readFile } = await import("@tauri-apps/plugin-fs");
      const p = await open({ multiple: false, filters: [{ name: "Pattern / template", extensions: ["json", "pdf"] }] });
      if (typeof p === "string") await laadBestand(p.split(/[\\/]/).pop()!, await readFile(p));
      return;
    }
    const inv = document.createElement("input");
    inv.type = "file";
    inv.accept = ".json,.pdf";
    inv.onchange = async () => {
      const f = inv.files?.[0];
      if (f) await laadBestand(f.name, new Uint8Array(await f.arrayBuffer()));
    };
    inv.click();
  }
  async function sleep(e: DragEvent) {
    e.preventDefault();
    const f = e.dataTransfer?.files?.[0];
    if (f) await laadBestand(f.name, new Uint8Array(await f.arrayBuffer()));
  }

  const margeWaarden = $derived.by((): Marges => {
    const n = (s: string) => (s.trim() === "" ? undefined : Number(s.replace(",", ".")));
    return { SLACK: n(marges.SLACK) !== undefined ? n(marges.SLACK)! / 100 : undefined, START_TAIL: n(marges.START_TAIL), END_TAIL: n(marges.END_TAIL) };
  });
  const echteOpties = $derived<Opties>({ ...opties, lang: opties.lang, block: blok.trim() ? Number(blok.replace(",", ".")) : null, marges: margeWaarden });
  /** De ene berekening per maat (feiten, controles, draad). */
  const perMaat = $derived.by(() => {
    void rev;
    if (!patroon) return [];
    return sizesOf(patroon).map((s) => {
      try {
        return { s, v: bereid(patroon!, s, echteOpties) };
      } catch (e) {
        return { s, v: null, fout: String((e as Error).message) };
      }
    });
  });
  const taken = $derived(patroon ? planTaken(patroon.name, sizesOf(patroon), echteOpties) : []);

  async function png(svg: string, b: number, h: number): Promise<Uint8Array> {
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

  async function kiesMap() {
    if (!inTauri()) return;
    const { open } = await import("@tauri-apps/plugin-dialog");
    const p = await open({ directory: true, defaultPath: map || undefined });
    if (typeof p === "string") map = p.replaceAll("\\", "/");
  }

  export async function exporteerNu() {
    if (!patroon || bezig) return;
    stop = false;
    uitkomst = null; // C4: een nieuwe export sluit de melding
    downloads.forEach((d) => URL.revokeObjectURL(d.url));
    downloads = [];
    const opgeslagen: { naam: string; data: Uint8Array | string }[] = [];
    const schrijf = {
      tekst: async (n: string, s: string) => {
        await bib.fs.schrijf(`${map}/${n}`, s);
        opgeslagen.push({ naam: n, data: s });
      },
      binair: async (n: string, d: Uint8Array) => {
        await bib.fs.schrijfBinair(`${map}/${n}`, d);
        opgeslagen.push({ naam: n, data: d });
      },
    };
    uitkomst = await exporteer(
      patroon,
      echteOpties,
      schrijf,
      { pdf: (p, ti, pat) => maakStabPdf(p, ti, pat), png, wikkel: wikkelMaker },
      (g, n, taak) => (bezig = taak ? { gedaan: g, totaal: n, label: taak.bestand } : null),
      () => stop,
    );
    bezig = null;
    if (!inTauri())
      downloads = opgeslagen.map((o) => ({
        naam: o.naam,
        url: URL.createObjectURL(new Blob([typeof o.data === "string" ? o.data : new Uint8Array(o.data)], { type: o.naam.endsWith(".pdf") ? "application/pdf" : "application/octet-stream" })),
      }));
  }

  // N9 (EB1, EB2): alles voor het atelier, per gekozen maat, in een map of als zip (de keuze onthouden)
  const BUNDEL = "bound.stab.bundel";
  let bundelZip = $state(globalThis.localStorage?.getItem(BUNDEL) === "zip");
  $effect(() => {
    globalThis.localStorage?.setItem(BUNDEL, bundelZip ? "zip" : "map");
  });
  export async function bundelNu() {
    if (!patroon || bezig) return;
    stop = false;
    uitkomst = null;
    downloads.forEach((d) => URL.revokeObjectURL(d.url));
    downloads = [];
    const opgeslagen: { naam: string; data: Uint8Array | string }[] = [];
    const naar = (sub: string) => ({
      tekst: async (n: string, t: string) => {
        await bib.fs.schrijf(`${map}/${sub}/${n}`, t);
        opgeslagen.push({ naam: `${sub}/${n}`, data: t });
      },
      binair: async (n: string, d: Uint8Array) => {
        await bib.fs.schrijfBinair(`${map}/${sub}/${n}`, d);
        opgeslagen.push({ naam: `${sub}/${n}`, data: d });
      },
    });
    let laatste: Uitkomst | null = null;
    const alle: string[] = [];
    for (const maat of opties.sizes) {
      const sub = bundelMap(patroon.name, maat);
      const z = bundelZip ? zipSchrijver(sub) : null;
      if (!z) await bib.fs.maakMap(`${map}/${sub}`);
      laatste = await exporteerBundel(patroon, maat, echteOpties, z ? z.schrijver : naar(sub), { pdf: (p, ti, pat) => maakStabPdf(p, ti, pat), png, wikkel: wikkelMaker }, (g, n, taak) => (bezig = taak ? { gedaan: g, totaal: n, label: taak.bestand } : null), () => stop);
      if (laatste.fout || laatste.geannuleerd) break;
      if (z) {
        const data = z.klaar();
        await bib.fs.schrijfBinair(`${map}/${sub}.zip`, data);
        opgeslagen.push({ naam: `${sub}.zip`, data });
        alle.push(`${sub}.zip`);
      } else alle.push(...laatste.bestanden.map((b) => `${sub}/${b}`));
    }
    bezig = null;
    if (laatste) uitkomst = { ...laatste, bestanden: alle };
    if (!inTauri())
      downloads = opgeslagen.map((o) => ({
        naam: o.naam.split("/").pop()!,
        url: URL.createObjectURL(new Blob([typeof o.data === "string" ? o.data : new Uint8Array(o.data)], { type: o.naam.endsWith(".pdf") ? "application/pdf" : o.naam.endsWith(".zip") ? "application/zip" : "application/octet-stream" })),
      }));
  }

  // N10 (DA1): afdrukken op 100 %, per PDF of alles van de bundel
  let afdruk = $state.raw<{ paginas: AfdrukPagina[]; titel: string; template: boolean; wikkel?: string; dubbel?: boolean } | null>(null);
  const isPdf = (tk: Taak) => tk.soort === "template" || tk.soort === "guide" || tk.soort === "steps";
  function afdrukVan(tk: Taak, o: Opties) {
    return pdfPaginas(tk, bereid(patroon!, tk.size!, o), o);
  }
  function drukTaak(tk: Taak) {
    const pp = afdrukVan(tk, echteOpties);
    afdruk = { paginas: pp.paginas, titel: tk.bestand, template: tk.soort === "template" };
  }
  function drukBundel() {
    if (!patroon) return;
    const paginas: AfdrukPagina[] = [];
    for (const maat of opties.sizes) {
      const bo = bundelOpties(echteOpties, maat);
      for (const tk of planTaken(patroon.name, [maat], bo).filter(isPdf)) paginas.push(...afdrukVan(tk, bo).paginas);
    }
    afdruk = { paginas, titel: `${patroon.name} – ${t("stab.e.bundel")}`, template: true };
  }

  const voorbeeld = $derived.by(() => {
    void rev;
    if (!perMaat[0]?.v) return [];
    const v = perMaat.find((p) => opties.sizes.includes(p.s))?.v ?? perMaat[0].v;
    if (voorbeeldSoort === "template") return maakTemplate(v.inst, v.thread, echteOpties.lang).paginas;
    if (voorbeeldSoort === "guide") return maakHandleiding(v.inst, v.steps, v.thread, echteOpties.lang, opties.front).paginas.map((p) => p.svg);
    return maakStappenblad(v.inst, v.steps, v.thread, opties.cols[0] ?? 2, opties.simpleSteps).paginas.slice(0, 2);
  });

  function toets(e: KeyboardEvent) {
    if (!actief) return;
    const ctrl = e.ctrlKey || e.metaKey;
    if (ctrl && e.shiftKey && e.key.toLowerCase() === "o") {
      e.preventDefault();
      void bib.fs.toon?.(map);
    } else if (ctrl && e.key.toLowerCase() === "o") {
      e.preventDefault();
      void kies();
    } else if (ctrl && e.key.toLowerCase() === "e") {
      e.preventDefault();
      void exporteerNu();
    } else if (e.key === "F1") {
      e.preventDefault();
      toetsenOpen = true;
    } else if (e.key === "F5") {
      e.preventDefault();
      rev++;
    }
  }
  const zet = (k: keyof Opties, w: unknown) => (opties = { ...opties, [k]: w });

  // ------------------------------------------------------------------ plan UI-vernieuwing, 4.4
  const g = (v: number) => getal(taal.huidig, v);
  let open_ = $state<"split" | "wikkel" | null>(null);
  let margesOpen = $state(false);
  let naaiproefOpen = $state(false);
  let controleOpen = $state(false);
  let toetsenOpen = $state(false);
  let pagina = $state(0);
  let meldingWeg = $state(false);
  let mapMeldingWeg = $state(false);
  $effect(() => {
    void uitkomst;
    meldingWeg = false;
    mapMeldingWeg = false;
  });
  // C1, C5: na elke geslaagde export (ook de bundel, map en zip, en Ctrl+E); niet bij een fout of annuleren
  const mapMelding = $derived(!!uitkomst && !uitkomst.fout && !uitkomst.geannuleerd && uitkomst.bestanden.length > 0 && !!bib.fs.toon && !mapMeldingWeg);
  /** C3: het eerste nieuwe bestand (bij een zip: de zip) kiezen in Verkenner. */
  function openMapNu() {
    if (!uitkomst?.bestanden.length) return;
    void bib.fs.toon?.(`${map}/${uitkomst.bestanden[0]}`);
  }
  $effect(() => {
    void voorbeeldSoort;
    void rev;
    pagina = 0;
  });
  const eerste = $derived(perMaat.find((p) => opties.sizes.includes(p.s)) ?? perMaat[0]);
  const fouten = $derived(perMaat.reduce((n, p) => n + (p.v ? p.v.problemen.length : 1), 0));
  /** KC:KS7: een patroon met fouten in de maat die meegaat (KC:KS6) krijgt geen kaft; de reden staat in de tooltip. */
  const geenKaft = $derived.by(() => {
    const p = perMaat.find((x) => x.s === (opties.sizes[0] ?? perMaat[0]?.s));
    return p?.v ? (p.v.problemen[0] ?? null) : (p?.fout ?? null);
  });
  const geenPatroon = $derived(patroon ? null : t("stab.ui.e.laadEerst"));
  const pdfTaken = $derived(taken.filter(isPdf));
  type BestandRij = { sleutel: keyof Opties; icoon: string; naam: string; soort?: "template" | "guide" | "steps" };
  const RIJEN: BestandRij[] = [
    { sleutel: "template", icoon: "diagram", naam: "stab.e.template", soort: "template" },
    { sleutel: "guide", icoon: "notities", naam: "stab.e.handleiding", soort: "guide" },
    { sleutel: "steps", icoon: "reeks", naam: "stab.e.stappenblad", soort: "steps" },
    { sleutel: "sequence", icoon: "reeks", naam: "stab.e.reeks" },
    { sleutel: "diagram", icoon: "diagram", naam: "stab.e.diagram" },
  ];
  const menus = $derived<Menu[]>([
    { naam: t("stab.ui.m.bestand"), regels: [
      { icoon: "import", naam: t("stab.e.laad"), toets: "Ctrl+O", doe: () => void kies() },
      { icoon: "export", naam: t("stab.e.exporteer"), toets: "Ctrl+E", grijs: geenPatroon ?? (taken.length ? null : t("stab.ui.e.geenBestanden")), doe: () => void exporteerNu() },
      { icoon: "find_in_folder", naam: t("stab.e.openMap"), toets: "Ctrl+Shift+O", grijs: bib.fs.toon ? geenPatroon : t("stab.ui.e.alleenApp"), doe: () => bib.fs.toon?.(map) },
      "-",
      { icoon: "zip", naam: t("stab.e.bundel"), tip: t("stab.e.bundelUitleg"), sub: [
        { icoon: "map", naam: t("stab.e.bundelMap"), grijs: geenPatroon, doe: () => { bundelZip = false; void bundelNu(); } },
        { icoon: "zip", naam: t("stab.e.bundelZip"), grijs: geenPatroon, doe: () => { bundelZip = true; void bundelNu(); } },
      ] },
      { icoon: "afdrukken", naam: t("stab.ui.e.afdrukken"), sub: [
        { icoon: "afdrukken", naam: t("stab.e.allesAfdrukken"), grijs: geenPatroon, doe: drukBundel },
        ...(pdfTaken.length ? ["-" as const] : []),
        ...pdfTaken.map((tk) => ({ naam: tk.bestand, doe: () => drukTaak(tk) })),
      ] },
      ...(naarStart ? ["-" as const, { icoon: "terug", naam: t("start.terug"), doe: naarStart }] : []),
    ] },
    { naam: t("stab.ui.m.instellingen"), regels: [
      { icoon: "rope", naam: t("stab.ui.e.marges"), doe: () => (margesOpen = true) },
      { icoon: "map", naam: t("stab.ui.e.mapKiezen"), grijs: inTauri() ? geenPatroon : t("stab.ui.e.alleenApp"), doe: () => void kiesMap() },
      { icoon: "taal", naam: t("stab.ui.e.taalPdf"), sub: talen.map((c: Taal) => ({ naam: t(`taal.${c}`), vink: opties.lang === c, doe: () => zet("lang", c) })) },
      "-",
      { naam: t("stab.ui.e.controlesOpnieuw"), toets: "F5", doe: () => rev++ },
    ] },
    { naam: t("stab.ui.m.naaien"), regels: [
      { icoon: "naaiproef-toevoegen", naam: t("stab.ui.e.naaiproefToevoegen"), grijs: geenPatroon ?? (bronItem ? null : t("stab.np.alleenBibliotheek")), doe: () => (naaiproefOpen = true) },
      { icoon: "naaiproeven", naam: t("stab.ui.e.naaiproeven"), grijs: geenPatroon, doe: () => (naaiproefOpen = true) },
      { icoon: "controles", naam: t("stab.e.controles"), grijs: geenPatroon, doe: () => (controleOpen = true) },
      ...(doos ? ["-" as const, { icoon: "box", naam: t("stab.ui.doos"), grijs: geenPatroon ?? geenKaft, doe: () => patroon && doos(patroon, echteOpties) }] : []),
    ] },
    // plan 0.9.8, DM6 (voorlopig): Export krijgt een menu Beeld met alleen Thema en Taal, zoals elk scherm van Bound
    { naam: t("stab.ui.m.beeld"), regels: beeldRegels() },
    // LG6: Help › Over Bound opent het gedeelde venster
    { naam: t("stab.ui.m.help"), regels: helpRegels([{ icoon: "help", naam: t("stab.ui.sneltoetsen"), toets: "F1", doe: () => (toetsenOpen = true) }]) },
  ]);
  const splitRegels = $derived<MenuRegel[]>([
    { icoon: "map", naam: `${t("stab.e.bundel")} – ${t("stab.e.bundelMap")}`, tip: t("stab.e.bundelUitleg"), grijs: opties.sizes.length ? null : t("stab.ui.e.kiesMaat"), doe: () => { bundelZip = false; void bundelNu(); } },
    { icoon: "zip", naam: `${t("stab.e.bundel")} – ${t("stab.e.bundelZip")}`, tip: t("stab.e.bundelUitleg"), grijs: opties.sizes.length ? null : t("stab.ui.e.kiesMaat"), doe: () => { bundelZip = true; void bundelNu(); } },
    { icoon: "afdrukken", naam: t("stab.e.allesAfdrukken"), grijs: opties.sizes.length ? null : t("stab.ui.e.kiesMaat"), doe: drukBundel },
  ]);
  const wissel = <T,>(lijst: T[], v: T) => (lijst.includes(v) ? lijst.filter((x) => x !== v) : [...lijst, v]);
</script>

<!-- de split-knop sluit bij een klik elders; het wikkelpaneel blijft open tot het tandwiel het sluit -->
<svelte:window onkeydown={toets} onpointerdown={(e) => { if (open_ === "split" && !(e.target as HTMLElement).closest?.(".uitklap")) open_ = null; }} />

{#snippet titel()}
  {#if patroon}<b>{(patroon.title as string) ?? patroon.name}</b><span class="zacht">· {bronNaam}</span>{:else}<span class="zacht">{t("stab.tab.export")}</span>{/if}
{/snippet}

<div class="export" role="region" aria-label={t("stab.tab.export")} ondragover={(e) => e.preventDefault()} ondrop={sleep}>
  <Menubalk {menus} {titel} scherm="export" {kiesScherm} {naarStart} />

  <!-- 4.4: de werkbalk van Export -->
  <div class="werkbalk" role="toolbar" aria-label={t("stab.ui.werkbalk")}>
    <Knop icoon="import" tip={`${t("stab.e.laad")} (Ctrl+O)`} onclick={() => void kies()} />
    {#if patroon}
      <span class="streep"></span>
      <span class="chips" role="group" aria-label={t("stab.e.maten")}>
        {#each sizesOf(patroon) as m (m)}<button type="button" aria-pressed={opties.sizes.includes(m)} data-tip={`${t("stab.e.maten")}: ${m} mm`} onclick={() => zet("sizes", wissel(opties.sizes, m))}>{m}</button>{/each}
      </span>
      <span class="streep"></span>
      <span class="chips" role="group" aria-label={t("stab.e.taal")}>
        <button type="button" aria-pressed={opties.lang === "en"} data-tip={`${t("stab.e.taal")}: English`} onclick={() => zet("lang", "en")}>EN</button>
        <button type="button" aria-pressed={opties.lang === "nl"} data-tip={`${t("stab.e.taal")}: Nederlands`} onclick={() => zet("lang", "nl")}>NL</button>
      </span>
      <span class="streep"></span>
      <label class="veld" data-tip={`${t("stab.e.dikte")}: ${t("stab.e.dikteUitleg")}`}><input bind:value={blok} placeholder={String(patroon.block ?? 5)} aria-label={t("stab.e.dikte")} /><span class="eenheid">mm</span></label>
      <span class="streep"></span>
      <Knop icoon="knot" tip={t("stab.e.verborgen")} aan={opties.hiddenKnot} onclick={() => zet("hiddenKnot", !opties.hiddenKnot)} />
    {/if}
    <span class="ruimte"></span>
    {#if patroon}
      <button type="button" class="tknop" data-tip={`${t("stab.e.controles")} (F5)`} onclick={() => (controleOpen = true)}>
        {#if fouten}<Icoon naam="fout" maat={12} accent />{fouten}{:else}<Icoon naam="goed" maat={14} />{t("stab.ui.naaibaar")}{/if}
      </button>
    {/if}
    <span class="split uitklap">
      <button type="button" class="primair" disabled={!taken.length || !!bezig} data-tip={`${t("stab.e.exporteer")} (Ctrl+E)`} onclick={exporteerNu}><Icoon naam="export" />{t("stab.e.exporteer")}</button>
      <button type="button" class="primair pijl" aria-label={t("stab.ui.e.meer")} aria-haspopup="true" aria-expanded={open_ === "split"} data-tip={t("stab.ui.e.meer")} disabled={!patroon || !!bezig} onclick={() => (open_ = open_ === "split" ? null : "split")}>▾</button>
      {#if open_ === "split"}<Dropdown regels={splitRegels} sluit={() => (open_ = null)} rechts />{/if}
      {#if mapMelding && open_ !== "split"}<MapOpenen open={openMapNu} sluit={() => (mapMeldingWeg = true)} />{/if}
    </span>
    {#if bezig}<span class="voortgang" style={`width:${(bezig.gedaan / Math.max(1, bezig.totaal)) * 100}%`}></span>{/if}
  </div>

  <div class="werk">
    {#if patroon}
      <!-- links: de bestanden als schakelaars met icoon; de suboptie verschijnt pas als het bestand aan staat -->
      <div class="bestanden" role="list" aria-label={t("stab.e.bestanden")}>
        {#each RIJEN as r (r.sleutel)}
          <div class="r" class:gekozen={r.soort && voorbeeldSoort === r.soort} role="listitem">
            <button type="button" class="wissel" role="switch" aria-checked={!!opties[r.sleutel]} aria-label={t(r.naam as never)} onclick={() => zet(r.sleutel, !opties[r.sleutel])}></button>
            <Icoon naam={r.icoon} maat={16} />
            <button type="button" class="naam" onclick={() => r.soort && (voorbeeldSoort = r.soort)} data-tip={r.soort ? t("stab.ui.e.toonVoorbeeld") : undefined}>{t(r.naam as never)}</button>
            {#if r.soort}{#each pdfTaken.filter((tk) => tk.soort === r.soort).slice(0, 1) as tk (tk.bestand)}<Knop icoon="afdrukken" tip={`${t("stab.e.afdrukken")} ${tk.bestand}`} aria-label={`${t("stab.e.afdrukken")} ${tk.bestand}`} maat={24} icoonMaat={14} onclick={() => drukTaak(tk)} />{/each}{/if}
          </div>
          {#if r.sleutel === "guide" && opties.guide}
            <div class="onder chips"><button type="button" aria-pressed={opties.front} onclick={() => zet("front", !opties.front)}>{t("stab.e.voorblad")}</button></div>
          {:else if r.sleutel === "steps" && opties.steps}
            <div class="onder chips">
              {#each [2, 3] as const as c (c)}<button type="button" aria-pressed={opties.cols.includes(c)} onclick={() => zet("cols", wissel(opties.cols, c))}>{vul(t("stab.e.kolommen"), { n: String(c) })}</button>{/each}
              <button type="button" aria-pressed={opties.simpleSteps} data-tip={t("stab.e.eenvoudigUitleg")} onclick={() => zet("simpleSteps", !opties.simpleSteps)}>{t("stab.e.eenvoudig")}</button>
            </div>
          {:else if r.sleutel === "diagram" && opties.diagram}
            <div class="onder"><select class="keuze" value={opties.diagramBreedte} aria-label={t("stab.e.diagram")} onchange={(e) => zet("diagramBreedte", Number(e.currentTarget.value))}>{#each [1200, 2400, 4800] as b (b)}<option value={b}>{b} px</option>{/each}</select></div>
          {/if}
        {/each}
        {#if wikkelInfo?.zichtbaar}
          <div class="r" role="listitem" data-wikkel-vinkje data-tip={!wikkelInfo.gekozen && wikkelInfo.kiesMaat !== null ? vul(t("wikkel.kiesMaat"), { mm: String(wikkelInfo.kiesMaat) }) : undefined}>
            <button type="button" class="wissel" role="switch" aria-checked={opties.wikkel && wikkelInfo.gekozen} aria-label={t("wikkel.vinkje")} disabled={!wikkelInfo.gekozen} onclick={() => zet("wikkel", !opties.wikkel)}></button>
            <Icoon naam="box" maat={16} />
            <span class="naam tekst">{t("wikkel.vinkje")}</span>
            {#if wikkel && wikkelMaat !== null}<Knop icoon="instellingen" tip={t("stab.ui.e.wikkelOpties")} aan={open_ === "wikkel"} maat={24} icoonMaat={16} data-wikkel-tandwiel onclick={() => (open_ = open_ === "wikkel" ? null : "wikkel")} />{/if}
          </div>
        {/if}
        <div class="r" role="listitem">
          <button type="button" class="wissel" role="switch" aria-checked={opties.pattern} aria-label={t("stab.e.patroonbestand")} onclick={() => zet("pattern", !opties.pattern)}></button>
          <Icoon naam="patterns" maat={16} />
          <span class="naam tekst">{t("stab.e.patroonbestand")}</span>
        </div>
        {#if downloads.length}
          <p class="kop">{t("stab.ui.e.klaar")}</p>
          <ul class="downloads">{#each downloads as dl (dl.naam)}<li><a href={dl.url} download={dl.naam}>{dl.naam}</a></li>{/each}</ul>
        {/if}
      </div>

      <!-- midden: groot voorbeeld van het gekozen bestand, met paginakeuze -->
      <div class="voorbeeld">
        {#if voorbeeld.length}
          <div class="pagina">{@html voorbeeld[Math.min(pagina, voorbeeld.length - 1)]}</div>
          <div class="bladeren">
            <Knop icoon="vorige" tip={t("stab.ui.e.vorige")} maat={26} grijs={pagina > 0 ? null : t("stab.ui.e.eerstePagina")} onclick={() => (pagina = Math.max(0, pagina - 1))} />
            <span>{Math.min(pagina, voorbeeld.length - 1) + 1} / {voorbeeld.length}</span>
            <Knop icoon="volgende" tip={t("stab.ui.e.volgende")} maat={26} grijs={pagina < voorbeeld.length - 1 ? null : t("stab.ui.e.laatstePagina")} onclick={() => (pagina = Math.min(voorbeeld.length - 1, pagina + 1))} />
          </div>
        {/if}
      </div>

      {#if open_ === "wikkel" && wikkelInfo?.zichtbaar && wikkel && wikkelMaat !== null}
        <div class="wikkelpaneel" role="dialog" aria-label={t("stab.ui.e.wikkelOpties")}>
          <Wikkel {patroon} status={wikkelInfo} maat={wikkelMaat} w={wikkel} wijzig={(n) => void wijzigWikkel(n)} drukaf={() => void drukWikkel()} patronen={wikkelPatronenLijst} {vakPatronen} {binnenOpties} />
        </div>
      {/if}
    {:else}
      <!-- geen patroon: slepen of openen -->
      <div class="leeg">
        <Icoon naam="import" maat={64} />
        <p>{t("stab.e.sleepHier")}</p>
        <button type="button" class="tknop groot" onclick={() => void kies()}><Icoon naam="import" maat={16} />{t("stab.e.laad")}</button>
        {#if fout}<p class="fout"><Icoon naam="fout" maat={14} accent />{fout}</p>{/if}
      </div>
    {/if}
    {#if uitkomst && !meldingWeg}
      <Toast soort={uitkomst.fout ? "fout" : uitkomst.problemen.length ? "waarschuwing" : "info"}
        tekst={uitkomst.fout ? uitkomst.fout : uitkomst.geannuleerd ? t("stab.e.geannuleerd") : vul(t("stab.e.klaar"), { n: String(uitkomst.bestanden.length) })}
        sluit={() => (meldingWeg = true)} />
    {/if}
  </div>

  <!-- statusbalk: map, draadlengte, voortgang -->
  <div class="statusbalk">
    <div class="hulp" data-tip={map}><Icoon naam="map" maat={14} /><span class="pad">{map}</span></div>
    {#if eerste?.v}<div data-tip={breakdown(eerste.v.thread)}><Icoon naam="rope" maat={14} />{vul(t("stab.e.draad"), { mm: String(eerste.s), cm: String(eerste.v.thread.cut_cm) })}{eerste.v.thread.assumed ? ` ${t("stab.e.aangenomen")}` : ""}</div>{/if}
    {#if bezig}<div>{bezig.label} · {bezig.gedaan} / {bezig.totaal}<button type="button" onclick={() => (stop = true)}>{t("stab.annuleren")}</button></div>{/if}
  </div>
</div>

{#if margesOpen}
  <Dialoog titel={t("stab.e.marges")} sluit={() => (margesOpen = false)}>
    <div class="velden">
      <label for="m-speling">{t("stab.e.speling")}</label><span class="rij"><input id="m-speling" bind:value={marges.SLACK} size="5" placeholder={String(PARAMS.SLACK * 100)} /><span class="eenheid">%</span></span>
      <label for="m-begin">{t("stab.e.beginstaart")}</label><span class="rij"><input id="m-begin" bind:value={marges.START_TAIL} size="5" placeholder={String(PARAMS.START_TAIL)} /><span class="eenheid">cm</span></span>
      <label for="m-eind">{t("stab.e.eindstaart")}</label><span class="rij"><input id="m-eind" bind:value={marges.END_TAIL} size="5" placeholder={String(PARAMS.END_TAIL)} /><span class="eenheid">cm</span></span>
      <span></span><span><button type="button" class="tknop" onclick={() => (marges = { SLACK: "", START_TAIL: "", END_TAIL: "" })}>{t("stab.e.standaard")}</button></span>
    </div>
  </Dialoog>
{/if}
{#if controleOpen && patroon}
  <Dialoog titel={t("stab.e.controles")} sluit={() => (controleOpen = false)} breedte={640}>
    {#each perMaat as p (p.s)}
      {#if p.v}
        <pre class="rapport">{p.v.rapport}</pre>
        <p><b>{vul(t("stab.e.draad"), { mm: String(p.s), cm: String(p.v.thread.cut_cm) })}</b>{p.v.thread.assumed ? ` ${t("stab.e.aangenomen")}` : ""}<br /><span class="zacht">{breakdown(p.v.thread)}</span></p>
      {:else}<p class="fout"><Icoon naam="fout" maat={14} accent />{p.s} mm: {p.fout}</p>{/if}
    {/each}
    {#if uitkomst}{#each uitkomst.problemen as pr (pr)}<p class="fout"><Icoon naam="waarschuwing" maat={14} accent />{regel(pr)}</p>{/each}{/if}
  </Dialoog>
{/if}
{#if naaiproefOpen && patroon}
  <Dialoog titel={t("stab.np.titel")} sluit={() => (naaiproefOpen = false)} breedte={640}>
    <NaaiproefPaneel
      {bib}
      item={bronItem}
      {patroon}
      marges={margeWaarden}
      dikte={echteOpties.block ?? Number(patroon.block ?? 5)}
      neemOver={(m) => (marges = { SLACK: String(Math.round(m.SLACK * 1000) / 10), START_TAIL: String(m.START_TAIL), END_TAIL: String(m.END_TAIL) })}
      herlaad={(tekst) => {
        const r = leesPatroon(tekst);
        if (r.ok) patroon = r.patroon;
      }}
    />
  </Dialoog>
{/if}
{#if toetsenOpen}<SneltoetsenVenster sluit={() => (toetsenOpen = false)} />{/if}

{#if afdruk}<AfdrukVenster
    paginas={afdruk.paginas}
    titel={afdruk.titel}
    template={afdruk.template}
    sluit={() => (afdruk = null)}
    fontCss={afdruk.wikkel}
    fontFamily={afdruk.wikkel ? '"Sorts Mill Goudy", serif' : undefined}
    honderd={afdruk.wikkel ? (afdruk.dubbel ? "wikkel.da.dubbel" : "wikkel.da.honderd") : undefined}
    vraag={afdruk.wikkel ? (afdruk.dubbel ? "wikkel.da.vraagDubbel" : "wikkel.da.vraag") : undefined}
    hulp={afdruk.dubbel ? "wikkel.da.hulpDubbel" : undefined}
  />{/if}

<style>
  .export {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-height: 0;
    background: var(--papier);
    color: var(--inkt);
    font: 13px/1.3 var(--letter);
  }
  .werkbalk {
    position: relative;
    display: flex;
    align-items: center;
    gap: 2px;
    height: 36px;
    flex: none;
    padding: 0 6px;
    background: var(--balk);
    border-bottom: 1px solid var(--rand);
    white-space: nowrap;
  }
  .streep {
    width: 1px;
    height: 18px;
    background: var(--rand);
    margin: 0 5px;
    flex: none;
  }
  .ruimte {
    flex: 1;
  }
  .chips {
    display: flex;
    gap: 2px;
    flex-wrap: wrap;
  }
  .chips button {
    height: 24px;
    min-width: 32px;
    border: 1px solid var(--rand);
    background: var(--papier);
    color: var(--inkt);
    border-radius: 2px;
    padding: 0 6px;
    font: inherit;
    font-variant-numeric: tabular-nums;
  }
  .chips button[aria-pressed="true"] {
    background: var(--inkt);
    color: var(--papier);
    border-color: var(--inkt);
  }
  .veld {
    display: inline-flex;
    align-items: center;
    /* CT2: de rand van een veld; in licht zoals het was (TH9) */
    border: 1px solid var(--veld-rand);
    background: var(--papier);
    border-radius: 2px;
    height: 24px;
    padding-right: 6px;
  }
  .veld input {
    border: 0;
    background: transparent;
    width: 52px;
    text-align: right;
    padding: 0 4px;
    font: inherit;
    color: inherit;
  }
  .eenheid {
    color: var(--inkt-55);
    font-size: 12px;
  }
  .tknop {
    height: 26px;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    border: 1px solid var(--rand);
    background: var(--papier);
    color: var(--inkt);
    font: inherit;
    padding: 0 8px;
    border-radius: 2px;
  }
  .tknop.groot {
    height: 32px;
    padding: 0 14px;
  }
  .split {
    display: flex;
    position: relative;
    margin-left: 6px;
  }
  .primair {
    display: flex;
    align-items: center;
    gap: 7px;
    height: 28px;
    padding: 0 12px 0 9px;
    border: 0;
    border-radius: 3px 0 0 3px;
    background: var(--inkt);
    color: var(--papier);
    font: inherit;
    font-weight: 700;
  }
  .primair.pijl {
    width: 22px;
    padding: 0;
    justify-content: center;
    border-radius: 0 3px 3px 0;
    border-left: 1px solid var(--inkt-55);
    font-size: 10px;
  }
  .primair:disabled {
    background: var(--inkt-30);
  }
  .voortgang {
    position: absolute;
    left: 0;
    bottom: -1px;
    height: 2px;
    background: var(--vermiljoen);
  }
  .werk {
    position: relative;
    flex: 1;
    min-height: 0;
    display: grid;
    grid-template-columns: 268px 1fr;
    background: var(--werkvlak);
  }
  .bestanden {
    background: var(--papier);
    border-right: 1px solid var(--rand);
    padding: 8px 0;
    overflow: auto;
    min-height: 0;
  }
  .r {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 0 10px;
    min-height: 32px;
  }
  .r:hover {
    background: var(--hover);
  }
  .r.gekozen {
    background: var(--verm-zacht);
    box-shadow: inset 2px 0 var(--vermiljoen);
  }
  .naam {
    flex: 1;
    min-width: 0;
    border: 0;
    background: none;
    font: inherit;
    color: inherit;
    text-align: left;
    padding: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .onder {
    padding: 0 10px 6px 42px;
  }
  .keuze {
    height: 24px;
    border: 1px solid var(--rand);
    background: var(--papier);
    color: var(--inkt);
    font: inherit;
  }
  .wissel {
    width: 28px;
    height: 16px;
    border-radius: 8px;
    background: var(--inkt-30);
    position: relative;
    flex: none;
    border: 0;
    padding: 0;
  }
  .wissel::after {
    content: "";
    position: absolute;
    top: 2px;
    left: 2px;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: var(--papier);
  }
  .wissel[aria-checked="true"] {
    background: var(--inkt);
  }
  .wissel[aria-checked="true"]::after {
    left: 14px;
  }
  .wissel:disabled {
    opacity: 0.5;
  }
  .kop {
    margin: 12px 12px 4px;
    font-weight: 700;
    color: var(--inkt-70);
    font-size: 12px;
  }
  .downloads {
    margin: 0;
    padding: 0 12px 0 28px;
    font-size: 12px;
  }
  .downloads a {
    color: var(--inkt);
  }
  .voorbeeld {
    display: grid;
    grid-template-rows: 1fr auto;
    gap: 12px;
    padding: 24px;
    min-height: 0;
    min-width: 0;
  }
  .pagina {
    min-height: 0;
    display: grid;
    place-items: center;
    overflow: auto;
  }
  .pagina :global(svg) {
    max-width: 100%;
    max-height: 100%;
    height: auto;
    /* IN2: een pagina is een vel: altijd licht (de tekening uit teken/ heeft vaste, donkere kleuren) */
    background: var(--vel);
    box-shadow: 0 4px 18px var(--schaduw);
  }
  .bladeren {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 8px;
    font-variant-numeric: tabular-nums;
  }
  .wikkelpaneel {
    position: absolute;
    left: 268px;
    top: 0;
    bottom: 0;
    width: min(640px, calc(100% - 280px));
    overflow: auto;
    z-index: 30;
    background: var(--papier);
    border-right: 1px solid var(--rand);
    box-shadow: 0 6px 18px var(--schaduw);
    padding: 8px 12px;
  }
  .leeg {
    grid-column: 1 / -1;
    display: grid;
    place-content: center;
    justify-items: center;
    gap: 12px;
    color: var(--inkt-70);
  }
  .fout {
    display: flex;
    gap: 6px;
    align-items: center;
    color: var(--inkt);
  }
  .statusbalk {
    display: flex;
    align-items: stretch;
    height: 24px;
    flex: none;
    background: var(--balk);
    border-top: 1px solid var(--rand);
    font-size: 12px;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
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
  .statusbalk .hulp {
    flex: 1;
    min-width: 0;
    overflow: hidden;
  }
  .pad {
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .statusbalk button {
    border: 1px solid var(--rand);
    background: var(--papier);
    color: var(--inkt);
    font: inherit;
    height: 20px;
    margin-left: 6px;
  }
  .rapport {
    white-space: pre-wrap;
    font-size: 12px;
    background: var(--balk);
    padding: 8px;
  }
  .zacht {
    color: var(--inkt-70);
  }
  .rij {
    display: flex;
    gap: 6px;
    align-items: center;
  }
</style>
