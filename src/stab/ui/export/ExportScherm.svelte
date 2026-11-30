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
  import type { Snippet } from "svelte";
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
    extra,
  }: { bib: Bibliotheek; item: Item | null; tekst?: string | null; actief?: boolean; extra?: Snippet<[{ patroon: Patroon; opties: Opties; map: string }]> } = $props();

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
  let toonVoorbeeld = $state(false);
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
    if (!toonVoorbeeld || !perMaat[0]?.v) return [];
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
    } else if (e.key === "F5") {
      e.preventDefault();
      rev++;
    }
  }
  const zet = (k: keyof Opties, w: unknown) => (opties = { ...opties, [k]: w });
  const wissel = <T,>(lijst: T[], v: T) => (lijst.includes(v) ? lijst.filter((x) => x !== v) : [...lijst, v]);
</script>

<svelte:window onkeydown={toets} />

<div class="export" role="region" aria-label={t("stab.tab.export")} ondragover={(e) => e.preventDefault()} ondrop={sleep}>
  <div class="kolom">
    <section class="kaart">
      <h3>{t("stab.e.patroon")}</h3>
      <p>{patroon ? `${(patroon.title as string) ?? patroon.name} · ${bronNaam}` : t("stab.e.sleepHier")}</p>
      <button onclick={kies} title="Ctrl+O">{t("stab.e.laad")}</button>
      {#if fout}<p class="fout">{fout}</p>{/if}
    </section>
    {#if patroon}
      <section class="kaart" aria-label={t("stab.e.controles")}>
        <h3>{t("stab.e.controles")} <button class="klein" onclick={() => rev++} title="F5">↻</button></h3>
        {#each perMaat as p (p.s)}
          {#if p.v}
            <pre class="rapport">{p.v.rapport}</pre>
            <p><strong>{vul(t("stab.e.draad"), { mm: String(p.s), cm: String(p.v.thread.cut_cm) })}</strong>{p.v.thread.assumed ? ` ${t("stab.e.aangenomen")}` : ""}<br /><span class="stil">{breakdown(p.v.thread)}</span></p>
          {:else}<p class="fout">{p.s} mm: {p.fout}</p>{/if}
        {/each}
        <p class="hint">{t("stab.e.controlesHint")}</p>
      </section>
      <!-- N4: naaiproeven -->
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
    {/if}
  </div>
  <div class="kolom">
    {#if patroon}
      <section class="kaart" aria-label={t("stab.e.keuzes")}>
        <h3>{t("stab.e.keuzes")}</h3>
        <div class="rij">{t("stab.e.maten")}: {#each sizesOf(patroon) as s (s)}<label><input type="checkbox" checked={opties.sizes.includes(s)} onchange={() => zet("sizes", wissel(opties.sizes, s))} /> {s} mm</label>{/each}</div>
        <div class="rij">{t("stab.e.taal")}: <label><input type="radio" name="taal" checked={opties.lang === "en"} onchange={() => zet("lang", "en")} /> EN</label><label><input type="radio" name="taal" checked={opties.lang === "nl"} onchange={() => zet("lang", "nl")} /> NL</label></div>
        <label class="rij">{t("stab.e.dikte")} <input bind:value={blok} size="5" placeholder={String(patroon.block ?? 5)} /> mm</label>
        <p class="hint">{t("stab.e.dikteUitleg")}</p>
        <label class="rij"><input type="checkbox" checked={opties.hiddenKnot} onchange={(e) => zet("hiddenKnot", e.currentTarget.checked)} /> {t("stab.e.verborgen")}</label>
        <h4>{t("stab.e.bestanden")}</h4>
        <label class="rij"><input type="checkbox" checked={opties.template} onchange={(e) => zet("template", e.currentTarget.checked)} /> {t("stab.e.template")}</label>
        <label class="rij"><input type="checkbox" checked={opties.sequence} onchange={(e) => zet("sequence", e.currentTarget.checked)} /> {t("stab.e.reeks")}</label>
        <label class="rij"><input type="checkbox" checked={opties.guide} onchange={(e) => zet("guide", e.currentTarget.checked)} /> {t("stab.e.handleiding")}
          <label><input type="checkbox" checked={opties.front} disabled={!opties.guide} onchange={(e) => zet("front", e.currentTarget.checked)} /> {t("stab.e.voorblad")}</label></label>
        <label class="rij"><input type="checkbox" checked={opties.steps} onchange={(e) => zet("steps", e.currentTarget.checked)} /> {t("stab.e.stappenblad")}
          {#each [2, 3] as const as c (c)}<label><input type="checkbox" checked={opties.cols.includes(c)} disabled={!opties.steps} onchange={() => zet("cols", wissel(opties.cols, c))} /> {vul(t("stab.e.kolommen"), { n: String(c) })}</label>{/each}
          <label title={t("stab.e.eenvoudigUitleg")}><input type="checkbox" checked={opties.simpleSteps} disabled={!opties.steps} onchange={(e) => zet("simpleSteps", e.currentTarget.checked)} /> {t("stab.e.eenvoudig")}</label></label>
        <label class="rij"><input type="checkbox" checked={opties.diagram} onchange={(e) => zet("diagram", e.currentTarget.checked)} /> {t("stab.e.diagram")}
          <select value={opties.diagramBreedte} disabled={!opties.diagram} onchange={(e) => zet("diagramBreedte", Number(e.currentTarget.value))}>{#each [1200, 2400, 4800] as b (b)}<option value={b}>{b} px</option>{/each}</select></label>
        {#if wikkelInfo?.zichtbaar}
          <label class="rij" data-wikkel-vinkje><input type="checkbox" checked={opties.wikkel && wikkelInfo.gekozen} disabled={!wikkelInfo.gekozen} onchange={(e) => zet("wikkel", e.currentTarget.checked)} /> {t("wikkel.vinkje")}
            {#if !wikkelInfo.gekozen && wikkelInfo.kiesMaat !== null}<span class="stil">{vul(t("wikkel.kiesMaat"), { mm: String(wikkelInfo.kiesMaat) })}</span>{/if}</label>
        {/if}
        <label class="rij"><input type="checkbox" checked={opties.pattern} onchange={(e) => zet("pattern", e.currentTarget.checked)} /> {t("stab.e.patroonbestand")}</label>
      </section>
      <!-- H6: draadmarges -->
      <section class="kaart" aria-label={t("stab.e.marges")}>
        <h3>{t("stab.e.marges")}</h3>
        <label class="rij">{t("stab.e.speling")} <input bind:value={marges.SLACK} size="4" placeholder={String(PARAMS.SLACK * 100)} /> %</label>
        <label class="rij">{t("stab.e.beginstaart")} <input bind:value={marges.START_TAIL} size="4" placeholder={String(PARAMS.START_TAIL)} /> cm</label>
        <label class="rij">{t("stab.e.eindstaart")} <input bind:value={marges.END_TAIL} size="4" placeholder={String(PARAMS.END_TAIL)} /> cm</label>
        <button class="klein" onclick={() => (marges = { SLACK: "", START_TAIL: "", END_TAIL: "" })}>{t("stab.e.standaard")}</button>
      </section>
      {#if wikkelInfo?.zichtbaar && wikkel && wikkelMaat !== null}
        <Wikkel {patroon} status={wikkelInfo} maat={wikkelMaat} w={wikkel} wijzig={(n) => void wijzigWikkel(n)} drukaf={() => void drukWikkel()} patronen={wikkelPatronenLijst} {vakPatronen} {binnenOpties} />
      {/if}
      {@render extra?.({ patroon, opties: echteOpties, map })}
    {/if}
  </div>
  <div class="kolom breed">
    {#if patroon}
      <section class="kaart">
        <h3>{t("stab.e.map")}</h3>
        <p class="pad">{map}</p>
        {#if inTauri()}<button onclick={kiesMap}>{t("stab.e.wijzig")}</button><button onclick={() => bib.fs.toon?.(map)} title="Ctrl+Shift+O">{t("stab.e.openMap")}</button>{/if}
        <ul class="taken">{#each taken as tk (tk.bestand)}<li>{tk.bestand}{#if isPdf(tk)} <button class="klein" onclick={() => drukTaak(tk)} aria-label={`${t("stab.e.afdrukken")} ${tk.bestand}`}>{t("stab.e.afdrukken")}</button>{/if}</li>{/each}</ul>
        <button class="primair" disabled={!taken.length || !!bezig} onclick={exporteerNu} title="Ctrl+E">{t("stab.e.exporteer")}</button>
        <div class="bundel">
          <button disabled={!opties.sizes.length || !!bezig} onclick={() => void bundelNu()} title={t("stab.e.bundelUitleg")}>{t("stab.e.bundel")}</button>
          <label><input type="radio" name="bundel" checked={!bundelZip} onchange={() => (bundelZip = false)} /> {t("stab.e.bundelMap")}</label>
          <label><input type="radio" name="bundel" checked={bundelZip} onchange={() => (bundelZip = true)} /> {t("stab.e.bundelZip")}</label>
          <button disabled={!opties.sizes.length || !!bezig} onclick={drukBundel}>{t("stab.e.allesAfdrukken")}</button>
        </div>
        {#if bezig}
          <progress max={bezig.totaal} value={bezig.gedaan}></progress> <span>{bezig.label}</span>
          <button onclick={() => (stop = true)}>{t("stab.annuleren")}</button>
        {/if}
        {#if uitkomst}
          <p class={uitkomst.fout ? "fout" : "goed"} role="status">
            {uitkomst.fout ? uitkomst.fout : uitkomst.geannuleerd ? t("stab.e.geannuleerd") : vul(t("stab.e.klaar"), { n: String(uitkomst.bestanden.length) })}
          </p>
          {#each uitkomst.problemen as p (p)}<p class="fout">{regel(p)}</p>{/each}
          {#if downloads.length}<ul class="taken">{#each downloads as d (d.naam)}<li><a href={d.url} download={d.naam}>{d.naam}</a></li>{/each}</ul>{/if}
        {/if}
      </section>
      <section class="kaart">
        <h3><label><input type="checkbox" bind:checked={toonVoorbeeld} /> {t("stab.e.voorbeeld")}</label>
          <select bind:value={voorbeeldSoort} disabled={!toonVoorbeeld}>
            <option value="template">{t("stab.e.template")}</option><option value="guide">{t("stab.e.handleiding")}</option><option value="steps">{t("stab.e.stappenblad")}</option>
          </select></h3>
        {#each voorbeeld as svg, i (i)}<div class="pagina">{@html svg}</div>{/each}
      </section>
    {/if}
  </div>
</div>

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
    display: grid;
    grid-template-columns: minmax(18rem, 1fr) minmax(18rem, 1fr) minmax(22rem, 1.4fr);
    gap: 0.6rem;
    padding: 0.6rem;
    overflow: auto;
    font-size: 0.85rem;
    min-height: 0;
  }
  .kolom {
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
    min-width: 0;
  }
  .kaart {
    background: white;
    border: 1px solid #e2ddd3;
    border-radius: 4px;
    padding: 0.5rem 0.7rem;
  }
  h3 {
    margin: 0 0 0.4rem;
    font-size: 0.9rem;
    display: flex;
    gap: 0.5rem;
    align-items: center;
  }
  h4 {
    margin: 0.6rem 0 0.2rem;
    font-size: 0.85rem;
  }
  .rij {
    display: flex;
    gap: 0.5rem;
    align-items: center;
    flex-wrap: wrap;
    margin: 0.2rem 0;
  }
  .rapport {
    white-space: pre-wrap;
    font-size: 0.75rem;
    background: #faf8f4;
    padding: 0.3rem;
  }
  .stil,
  .hint {
    color: #777;
    font-size: 0.8rem;
  }
  .fout {
    color: #b03a2e;
  }
  .goed {
    color: #2d6a3e;
  }
  .klein {
    padding: 0 0.4rem;
  }
  .primair {
    background: #6b5a45;
    color: white;
  }
  .pad {
    word-break: break-all;
    font-size: 0.8rem;
  }
  .taken {
    font-size: 0.8rem;
    padding-left: 1.1rem;
  }
  .pagina {
    border: 1px solid #ddd;
    margin-bottom: 0.5rem;
  }
  .pagina :global(svg) {
    width: 100%;
    height: auto;
    display: block;
  }
</style>
