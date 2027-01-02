<script lang="ts">
  // Bouwplan 0.8.4, hoofdstuk 7 (EX1–EX7), mockup 5: Export van de Boxbuilder in de vorm van Export in StabApp
  // (BB-B14). Links de lijst van wat je maakt (schakelaar per regel, de keuzes eronder alleen als de regel aan staat),
  // midden een groot voorbeeld met bladeren, werkbalk boven, statusbalk onder.
  import { onDestroy, untrack } from "svelte";
  import { getal, vul, type Sleutel, type Taal } from "../../../i18n";
  import { taal, t } from "../../../i18n/taal.svelte";
  import Menubalk from "../../../gedeeld/ui/raam/Menubalk.svelte";
  import Knop from "../../../gedeeld/ui/raam/Knop.svelte";
  import Icoon from "../../../gedeeld/ui/raam/Icoon.svelte";
  import Toast from "../../../gedeeld/ui/raam/Toast.svelte";
  import Dropdown from "../../../gedeeld/ui/raam/Dropdown.svelte";
  import Dialoog from "../../../gedeeld/ui/raam/Dialoog.svelte";
  import MapOpenen from "../../../gedeeld/ui/MapOpenen.svelte";
  import type { Menu, MenuRegel, Scherm } from "../../../gedeeld/ui/raam/menu";
  import { beeldRegels, helpRegels } from "../../../gedeeld/ui/raam/beeldmenu";
  import AfdrukVenster from "../../../stab/ui/export/AfdrukVenster.svelte";
  import { PAPIER, type Papier } from "../../../stab/export/afdrukken";
  import { inTauri, TauriBestanden } from "../../../stab/bibliotheek/tauri-bestanden";
  import { laadLetters, type Letters } from "../../../gedeeld/pdf/letters";
  import { koboBron, koboHandleiding, type KoboBron, type KoboStand } from "../../teken/kobopagina";
  import { maakKobo, metLetters } from "./kobo";
  import { cricutMatten, cricutStatus, cricutVoorbeeld, exporteerCricut, probeerCricut, straks, type CricutUitkomst } from "./cricut";
  import CricutKeuzes from "./CricutKeuzes.svelte";
  import Exportvoorbeeld from "./Exportvoorbeeld.svelte";
  import { lees, SLEUTEL, type Keuzes, type Regel } from "./keuzes";
  import Grijsbordpaneel from "../Grijsbordpaneel.svelte";
  import Materiaalprofielen from "../studio/Materiaalprofielen.svelte";
  import { staat } from "../staat.svelte";
  import { toonInVerkenner } from "../bestanden";
  import { uitslagTitel } from "../uitslagnamen";
  import type { Ontwerp } from "../../kern/ontwerp";
  import { standaardInstellingen } from "../../kern/ontwerp";
  import { berekenTemplate } from "../../kern/templates";
  import { soortenVoorExport } from "../../kern/export-soorten";
  import { alleVlakken } from "../../kern/bekleding/toewijzing";
  import { uitslagenPerVlak } from "../../kern/bekleding/uitslagen";
  import { effectieveStuklijst } from "../../kern/stuklijst";
  import { grijsbordKeuze } from "../../kern/kartonindeling";
  import { effectiefOntwerp, pasOnderdelenToe, pasToe, vertaalOntwerp, zoalsIn3D } from "../../kern/vrij/vertaal";
  import { tekenUitslag } from "../../teken/uitslag";
  import { handleidingLui, type Exportdeel, type Exportkeuze, type LuiePagina } from "../../pdf/handleiding";

  let {
    actief,
    kiesScherm,
    naarStart,
    naarHoofdmenu,
  }: {
    actief: boolean;
    kiesScherm: (s: Scherm) => void;
    naarStart?: () => void;
    naarHoofdmenu: () => void;
  } = $props();

  // ---------------------------------------------------------------- de keuzes (EX2), onthouden
  const PRINTPAPIER = "bound.boxbuilder.printpapier";
  let keuzes = $state<Keuzes>(lees());
  $effect(() => {
    globalThis.localStorage?.setItem(SLEUTEL, JSON.stringify(keuzes));
  });
  /** EX5: de taal van de PDF (begint als de taal van de app) */
  // svelte-ignore state_referenced_locally
  let exportTaal = $state<Taal>(taal.huidig);
  const bewaardPapier = globalThis.localStorage?.getItem(PRINTPAPIER);
  let printPapier = $state<Papier>(bewaardPapier && bewaardPapier in PAPIER ? (bewaardPapier as Papier) : "A4");
  $effect(() => {
    globalThis.localStorage?.setItem(PRINTPAPIER, printPapier);
  });

  // ---------------------------------------------------------------- het ontwerp
  const o = $derived(staat.ontwerp);
  const resultaat = $derived(berekenTemplate(o));
  const effectief = $derived(effectiefOntwerp(o));
  const effectiefRes = $derived(effectief === o ? resultaat : berekenTemplate(effectief));
  const stuklijst = $derived(effectieveStuklijst(effectief, effectiefRes));
  /** de papiersoorten die in dit ontwerp gebruikt worden (de keuzes onder Papier en linnen) */
  const soorten = $derived(soortenVoorExport(o, resultaat));
  const uitslagen = $derived.by(() => {
    const blokken = pasOnderdelenToe(resultaat.blokken, o.onderdelen);
    return uitslagenPerVlak(o, alleVlakken(o, resultaat), blokken).flatMap((u) => (u.opties[0]?.delen ?? []).filter((d) => d.uitslag).map((d) => ({ titel: uitslagTitel(d), maak: () => tekenUitslag(d.uitslag!, uitslagTitel(d)) })));
  });

  /** EX3: de keuze voor de kern uit de lijst */
  const keuze = $derived.by((): Exportkeuze => {
    const k = keuzes;
    const papier = k.aan.papier ? soorten.map((p) => p.id).filter((id) => !k.papierUit.includes(id)) : [];
    return {
      aftekening: k.aan.grijsbord || k.aan.papier,
      print: k.aan.print && (k.print.grijsbord || k.print.papier),
      handleiding: k.aan.handleiding ? { ...k.handleiding } : false,
      papiersoorten: [...(k.aan.grijsbord ? ["grijsbord"] : []), ...papier],
      printsoorten: [...(k.print.grijsbord ? ["grijsbord"] : []), ...(k.print.papier ? soorten.map((p) => p.id) : [])],
    };
  });
  const pdfAan = $derived(keuzes.aan.handleiding || keuzes.aan.grijsbord || keuzes.aan.papier || keuzes.aan.print);

  // ---------------------------------------------------------------- EX4: het voorbeeld
  type Voorbeeld = { titel: string; deel: Exportdeel | "uitslagen" | "kobo" | "cricut"; formaat?: "staand" | "liggend"; maak: () => string };
  let fout = $state<string | null>(null);
  const zonderKobo = $derived.by((): { paginas: Voorbeeld[]; pastNiet: string[] } => {
    if (!actief) return { paginas: [], pastNiet: [] };
    try {
      const h: { paginas: LuiePagina[]; pastNiet: string[] } = pdfAan ? handleidingLui(o, resultaat, exportTaal, keuze) : { paginas: [], pastNiet: [] };
      untrack(() => (fout = null));
      const svg: Voorbeeld[] = keuzes.aan.uitslagen ? uitslagen.map((u) => ({ titel: u.titel, deel: "uitslagen" as const, maak: u.maak })) : [];
      return { paginas: [...h.paginas, ...svg], pastNiet: h.pastNiet };
    } catch (e) {
      untrack(() => (fout = String(e instanceof Error ? e.message : e)));
      return { paginas: [], pastNiet: [] };
    }
  });
  // H25.14: de Kobo. Het beeldmodel en de lijst (voor het aantal pagina's) komen net na het openen, zodat het scherm er direct is
  const standen = $derived((["staand", "liggend"] as const).filter((s) => keuzes.kobo[s]));
  const koboAan = $derived(keuzes.aan.kobo && standen.length > 0);
  let koboModel = $state.raw<KoboBron | null>(null);
  let koboLetters = $state.raw<Letters | null>(null);
  $effect(() => {
    if (!actief) return;
    const [ontwerp, r, tl] = [o, resultaat, exportTaal];
    const wacht = setTimeout(() => {
      try {
        koboModel = koboBron(ontwerp, r, tl);
      } catch {
        koboModel = null; // de fout staat al bij het voorbeeld; bij het exporteren komt er een melding
      }
    }, 50);
    return () => clearTimeout(wacht);
  });
  $effect(() => {
    if ((keuzes.aan.kobo || keuzes.aan.cricut) && !koboLetters) void laadLetters().then((l) => (koboLetters = l), () => {});
  });
  const koboPaginas = $derived.by((): Voorbeeld[] => {
    const [m, l] = [koboModel, koboLetters];
    if (!m || !l || !koboAan) return [];
    // 11.4: een liggende pagina staat in het voorbeeld rechtop
    return standen.flatMap((stand: KoboStand) => koboHandleiding(m, stand).paginas.map((p) => ({ titel: `${t("box.e.kobo")} · ${p.titel}`, deel: "kobo" as const, formaat: stand, maak: () => metLetters(p.maak(), l) })));
  });
  let cricut = $state.raw<CricutUitkomst | null>(null); // H25.15 (6.3): alleen als de regel aan staat, net na het openen en na elke andere keuze, taal of ontwerp
  $effect(() => {
    const [ontwerp, r, tl, k] = [o, resultaat, exportTaal, $state.snapshot(keuzes.cricut)];
    if (actief && keuzes.aan.cricut) return straks(() => (cricut = probeerCricut(ontwerp, r, tl, k)));
    cricut = null;
  });
  const lijst = $derived({ paginas: [...zonderKobo.paginas, ...koboPaginas, ...cricutVoorbeeld(cricut, o.naam, exportTaal, koboLetters)], pastNiet: zonderKobo.pastNiet });
  /** de aantallen in de lijst: alles aan, zonder te tekenen (de pagina's zijn lui) */
  const aantallen = $derived.by((): Record<Regel, number> => {
    const tel: Record<Regel, number> = { handleiding: 0, kobo: 0, cricut: 0, grijsbord: 0, papier: 0, print: 0, uitslagen: uitslagen.length };
    if (!actief) return tel;
    try {
      for (const p of handleidingLui(o, resultaat, exportTaal, { aftekening: true, print: true }).paginas) tel[p.deel]++;
    } catch {
      /* de fout staat al bij het voorbeeld */
    }
    return tel;
  });
  /** het aantal pagina's per stand; staan ze allebei aan, dan samen */
  const koboAantal = $derived(koboModel ? (standen.length ? standen : (["staand"] as const)).reduce((n, s) => n + koboHandleiding(koboModel!, s).paginas.length, 0) : 0);
  const telTekst: Record<Regel, (n: number) => string> = {
    kobo: () => vul(t("box.e.paginas"), { n: String(koboAantal) }),
    cricut: () => cricutMatten(taal.huidig, cricut),
    handleiding: (n) => vul(t("box.e.paginas"), { n: String(n) }),
    grijsbord: (n) => vul(t("box.e.vellen"), { n: String(n) }),
    papier: (n) => vul(t("box.e.vellen"), { n: String(n) }),
    print: (n) => vul(t("box.e.paginas"), { n: String(n) }),
    uitslagen: (n) => vul(t("box.e.svg"), { n: String(n) }),
  };

  let pagina = $state(0);
  let gekozen = $state<Regel>("handleiding");
  const aantal = $derived(lijst.paginas.length);
  const huidig = $derived(lijst.paginas[Math.min(pagina, aantal - 1)]);
  // EX4: alleen de pagina in beeld wordt getekend, als afbeelding (blob-URL); de lijst verandert → opnieuw
  const urls = new Map<number, string>();
  let vorigeLijst: unknown = null;
  function wisUrls() {
    for (const u of urls.values()) URL.revokeObjectURL(u);
    urls.clear();
  }
  const beeld = $derived.by((): string | null => {
    const l = lijst;
    if (l !== vorigeLijst) {
      wisUrls();
      vorigeLijst = l;
    }
    const i = Math.min(pagina, l.paginas.length - 1);
    const p = l.paginas[i];
    if (!p) return null;
    let u = urls.get(i);
    if (!u) {
      try {
        u = URL.createObjectURL(new Blob([p.maak()], { type: "image/svg+xml" }));
      } catch (e) {
        untrack(() => (fout = String(e instanceof Error ? e.message : e)));
        return null;
      }
      urls.set(i, u);
    }
    return u;
  });
  onDestroy(wisUrls);
  $effect(() => {
    if (pagina > Math.max(0, aantal - 1)) pagina = Math.max(0, aantal - 1);
  });
  const DEEL_VAN: Record<Regel, (Exportdeel | "uitslagen" | "kobo" | "cricut")[]> = { handleiding: ["handleiding"], kobo: ["kobo"], cricut: ["cricut"], grijsbord: ["grijsbord"], papier: ["papier"], print: ["print"], uitslagen: ["uitslagen"] };
  /** EX4: een klik op een regel springt naar de eerste pagina daarvan */
  function kies(r: Regel) {
    gekozen = r;
    const i = lijst.paginas.findIndex((p) => DEEL_VAN[r].includes(p.deel));
    if (i >= 0) pagina = i;
  }
  const blader = (stap: number) => (pagina = Math.min(Math.max(0, aantal - 1), Math.max(0, pagina + stap)));
  // de regel van de pagina in beeld is gekozen
  $effect(() => {
    const d = huidig?.deel;
    if (!d) return;
    const r = (Object.keys(DEEL_VAN) as Regel[]).find((x) => DEEL_VAN[x].includes(d));
    if (r) untrack(() => (gekozen = r));
  });

  // ---------------------------------------------------------------- map (EX5)
  const veilig = (s: string) => s.replace(/[\\/:*?"<>|]/g, "_").trim() || "ontwerp";
  let eigenMap = $state<string | null>(null);
  let documenten = $state<string | null>(null);
  $effect(() => {
    if (!inTauri() || documenten !== null) return;
    void import("@tauri-apps/api/path")
      .then((p) => p.documentDir())
      .then((d) => (documenten = d ? d.replaceAll("\\", "/").replace(/\/$/, "") : ""))
      .catch(() => (documenten = ""));
  });
  /** de standaardmap: Documenten\Bound\Boxbuilder\<naam> */
  const map = $derived(eigenMap ?? (documenten ? `${documenten}/Bound/Boxbuilder/${veilig(o.naam)}` : ""));
  async function kiesMap() {
    if (!inTauri()) return;
    const { open } = await import("@tauri-apps/plugin-dialog");
    const p = await open({ directory: true, recursive: true, defaultPath: map || undefined });
    if (typeof p === "string") eigenMap = p.replaceAll("\\", "/");
  }
  const alleenApp = $derived(inTauri() ? null : t("box.e.alleenApp"));

  // ---------------------------------------------------------------- exporteren (EX5, EX6, EX7)
  let bezig = $state<string | null>(null);
  let melding = $state<{ soort: "info" | "waarschuwing" | "fout"; tekst: string } | null>(null);
  /** EX6, plan 0.8.2: de melding Map openen na een geslaagde export (alleen in de app, met een pad) */
  let mapPad = $state<string | null>(null);
  let laatste = $state<string | null>(null);
  /** EX6, H8.7: een open log uit vrij boetseren wordt nooit stil genegeerd */
  let vrijVraag = $state<"pdf" | "alles" | null>(null);

  function download(naam: string, data: BlobPart, mime: string) {
    const url = URL.createObjectURL(new Blob([data], { type: mime }));
    const a = document.createElement("a");
    a.href = url;
    a.download = naam.slice(naam.lastIndexOf("/") + 1); // H25.15, 6.1: de browser kent geen map Cricut
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function exporteer(soort: "pdf" | "alles", keuzeLog?: "doorvoeren" | "zoals3d") {
    if (bezig) return;
    if ((o.wijzigingslog ?? []).length > 0 && !keuzeLog) {
      vrijVraag = soort;
      return;
    }
    vrijVraag = null;
    if (keuzeLog === "doorvoeren") {
      const nu = $state.snapshot(staat.ontwerp) as Ontwerp;
      staat.ontwerp = pasToe(nu, vertaalOntwerp(nu));
    }
    const snapshot = $state.snapshot(staat.ontwerp) as Ontwerp;
    const ontwerp = keuzeLog === "zoals3d" ? zoalsIn3D(snapshot) : snapshot;
    const naam = veilig(ontwerp.naam);
    mapPad = null;
    melding = null;
    try {
      const bestanden: { naam: string; data: Uint8Array | string; mime: string }[] = [];
      let pastNiet: string[] = [];
      if (pdfAan) {
        bezig = t("box.e.pdf");
        const [{ maakHandleidingVan }, { maakPdf }] = await Promise.all([import("../../pdf/handleiding"), import("../../pdf/pdf")]);
        const h = maakHandleidingVan(ontwerp, berekenTemplate(ontwerp), exportTaal, keuze);
        pastNiet = h.pastNiet;
        bestanden.push({ naam: `${naam}.pdf`, data: await maakPdf(h.paginas, ontwerp.naam), mime: "application/pdf" });
      }
      if (soort === "alles" || keuzes.aan.uitslagen) {
        bezig = t("box.e.uitslagen");
        for (const u of uitslagen) bestanden.push({ naam: `${naam} – ${veilig(u.titel)}.svg`, data: u.maak(), mime: "image/svg+xml" });
      }
      // H25.14, 11.4: lukt een pagina voor de Kobo niet, dan een melding en geen half bestand; de andere bestanden komen er wel
      let koboFout: string | null = null;
      if (koboAan) {
        try {
          const zet = (n: number, totaal: number) => (bezig = vul(t("box.e.koboBezig"), { n: String(n), totaal: String(totaal) }));
          bezig = t("box.e.kobo");
          for (const k of await maakKobo(ontwerp, berekenTemplate(ontwerp), exportTaal, [...standen], zet))
            bestanden.push({ naam: `${naam} – ${t(k.stand === "staand" ? "kobo.bestandStaand" : "kobo.bestandLiggend")}.cbz`, data: k.data, mime: "application/vnd.comicbook+zip" });
        } catch (e) {
          koboFout = vul(t("box.e.koboFout"), { fout: String(e instanceof Error ? e.message : e) });
          if (bestanden.length === 0 && !keuzes.aan.cricut) {
            melding = { soort: "fout", tekst: koboFout }; // geen "De PDF kon niet worden gemaakt": er is geen PDF gevraagd
            return;
          }
        }
      }
      if (keuzes.aan.cricut) {
        bezig = t("box.e.cricut"); // H25.15, 6.1: de snijbestanden en de legkaarten (map Cricut); bij een fout een melding, de andere bestanden komen er wel
        const c = await exporteerCricut(ontwerp, berekenTemplate(ontwerp), exportTaal, $state.snapshot(keuzes.cricut), veilig).catch((e: unknown) => (koboFout = vul(t("box.e.cricutFout"), { fout: String(e instanceof Error ? e.message : e) })));
        if (typeof c !== "string") bestanden.push(...c);
        else if (bestanden.length === 0) {
          melding = { soort: "fout", tekst: c };
          return;
        }
      }
      if (bestanden.length === 0) {
        melding = { soort: "waarschuwing", tekst: t("box.e.niets") };
        return;
      }
      if (inTauri() && map) {
        const fs = new TauriBestanden();
        await fs.maakMap(map);
        for (const b of bestanden) {
          if (typeof b.data === "string") await fs.schrijf(`${map}/${b.naam}`, b.data);
          else await fs.schrijfBinair(`${map}/${b.naam}`, b.data);
        }
        mapPad = `${map}/${bestanden[0]!.naam}`;
      } else {
        for (const b of bestanden) download(b.naam, b.data as BlobPart, b.mime);
      }
      laatste = new Date().toLocaleTimeString(taal.huidig === "nl" ? "nl-NL" : "en-GB", { hour: "2-digit", minute: "2-digit" });
      melding = koboFout
        ? { soort: "fout", tekst: koboFout }
        : pastNiet.length
        ? { soort: "waarschuwing", tekst: t("handleiding.pastNiet", { soorten: pastNiet.join(", ") }) }
        : { soort: "info", tekst: vul(t("box.e.klaar"), { n: String(bestanden.length) }) };
    } catch (e) {
      mapPad = null;
      melding = { soort: "fout", tekst: `${t("handleiding.fout")}: ${String(e instanceof Error ? e.message : e)}` };
    } finally {
      bezig = null;
    }
  }

  let afdruk = $state.raw<{ svg: string; formaat: "staand" | "liggend" }[] | null>(null);
  function afdrukken() {
    afdruk = lijst.paginas.filter((p) => p.deel !== "uitslagen" && p.deel !== "kobo" && p.deel !== "cricut").map((p) => ({ svg: p.maak(), formaat: p.formaat ?? "liggend" }));
  }

  // ---------------------------------------------------------------- meldingen (EX5)
  const meldingen = $derived([
    ...resultaat.meldingen.map((m) => {
      const w = Object.fromEntries(Object.entries(m.waarden ?? {}).map(([k, v]) => [k, typeof v === "number" ? getal(taal.huidig, v) : v]));
      return vul(t(`melding.${m.code}` as Sleutel), w);
    }),
    ...(lijst.pastNiet.length ? [t("handleiding.pastNiet", { soorten: lijst.pastNiet.join(", ") })] : []),
    ...(fout ? [fout] : []),
  ]);
  let meldingenOpen = $state(false);

  // ---------------------------------------------------------------- werkbalk en menu's
  let open_ = $state<"split" | "grijsbord" | "printpapier" | null>(null);
  let grijsbordOpen = $state(false);
  let profielenOpen = $state(false);
  const g = (w: number) => getal(taal.huidig, w);
  const dikte = $derived(o.instellingen.t ?? standaardInstellingen.t);
  const formaatNaam = $derived.by(() => {
    const k = grijsbordKeuze(o.grijsbord, o.template, o.looprichting);
    const f = o.grijsbord?.formaat;
    return !f || f === "standaard" ? k.formaten.map((x) => x.naam).join("/") : f;
  });
  function zetFormaat(f: "standaard" | "A4") {
    staat.ontwerp = { ...staat.ontwerp, grijsbord: { ...(staat.ontwerp.grijsbord ?? {}), formaat: f } };
  }
  const formaat = $derived(o.grijsbord?.formaat ?? "standaard");
  const niets = $derived(pdfAan || keuzes.aan.uitslagen || koboAan || keuzes.aan.cricut ? null : t("box.e.niets"));
  const exportGrijs = $derived(bezig ? vul(t("box.e.bezig"), { wat: bezig }) : niets);

  const splitRegels = $derived<MenuRegel[]>([
    { icoon: "export", naam: t("box.e.pdf"), toets: "Ctrl+E", grijs: exportGrijs, doe: () => void exporteer("pdf") },
    { icoon: "zip", naam: t("box.e.allesMap"), toets: "Ctrl+Shift+E", grijs: bezig ? exportGrijs : null, doe: () => void exporteer("alles") },
    { icoon: "afdrukken", naam: t("box.e.afdrukken"), toets: "Ctrl+P", grijs: pdfAan ? null : t("box.e.niets"), doe: afdrukken },
  ]);
  const printPapierRegels = $derived<MenuRegel[]>((Object.keys(PAPIER) as Papier[]).map((p) => ({ naam: p, vink: printPapier === p, doe: () => (printPapier = p) })));
  const menus = $derived<Menu[]>([
    {
      naam: t("box.menu.bestand"),
      regels: [
        ...splitRegels,
        "-",
        { icoon: "find_in_folder", naam: t("box.e.mapOpenen"), toets: "Ctrl+Shift+O", grijs: alleenApp, doe: () => void toonInVerkenner(map) },
        { icoon: "map", naam: t("box.e.mapKiezen"), grijs: alleenApp, doe: () => void kiesMap() },
        "-",
        { icoon: "library", naam: t("box.menu.naarHoofdmenu"), toets: "Ctrl+H", doe: naarHoofdmenu },
        ...(naarStart ? [{ icoon: "terug", naam: t("box.menu.terug"), doe: naarStart }] : []),
      ],
    },
    {
      naam: t("box.menu.instellingen"),
      regels: [
        { icoon: "grijsbord", naam: t("box.e.grijsbordVoorraad"), doe: () => (grijsbordOpen = true) },
        { icoon: "taal", naam: t("box.e.taal"), sub: (["nl", "en"] as const).map((x) => ({ naam: t(`taal.${x}`), vink: exportTaal === x, doe: () => (exportTaal = x) })) },
        { icoon: "afdrukken", naam: t("box.e.printPapierKies"), sub: printPapierRegels },
        "-",
        { icoon: "profiel", naam: t("bb.profiel.beheerMenu"), doe: () => (profielenOpen = true) },
      ],
    },
    {
      naam: t("box.menu.beeld"),
      regels: [
        { icoon: "vorige", naam: t("box.e.vorige"), toets: "←", grijs: pagina > 0 ? null : t("box.e.eerstePagina"), doe: () => blader(-1) },
        { icoon: "volgende", naam: t("box.e.volgende"), toets: "→", grijs: pagina < aantal - 1 ? null : t("box.e.laatstePagina"), doe: () => blader(1) },
        "-",
        // plan 0.9.8, DM6: Thema en Taal, in elk scherm van Bound gelijk
        ...beeldRegels(),
      ],
    },
    // LG6: Help › Over Bound opent het gedeelde venster
    { naam: t("box.menu.help"), regels: helpRegels() },
  ]);

  function toets(e: KeyboardEvent) {
    if (!actief) return;
    // een open uitklappaneel (grijsbord) gaat dicht met Esc, ook als de focus erin staat
    if (e.key === "Escape" && open_ === "grijsbord") {
      e.preventDefault();
      open_ = null;
      return;
    }
    const doel = e.target as HTMLElement | null;
    if (doel?.closest?.("input, select, textarea, [role=dialog]")) return;
    const ctrl = e.ctrlKey || e.metaKey;
    const k = e.key.toLowerCase();
    if (ctrl && e.shiftKey && k === "o") {
      e.preventDefault();
      void toonInVerkenner(map);
    } else if (ctrl && e.shiftKey && k === "e") {
      e.preventDefault();
      void exporteer("alles");
    } else if (ctrl && k === "e") {
      e.preventDefault();
      if (!exportGrijs) void exporteer("pdf");
    } else if (ctrl && k === "p") {
      e.preventDefault();
      if (pdfAan) afdrukken();
    } else if (!ctrl && !e.altKey && e.key === "ArrowLeft") {
      e.preventDefault();
      blader(-1);
    } else if (!ctrl && !e.altKey && e.key === "ArrowRight") {
      e.preventDefault();
      blader(1);
    }
  }

  const RIJEN: { id: Regel; icoon: string; naam: Sleutel }[] = [
    { id: "handleiding", icoon: "diagram", naam: "box.e.handleiding" },
    { id: "kobo", icoon: "library", naam: "box.e.kobo" },
    { id: "cricut", icoon: "schaar", naam: "box.e.cricut" },
    { id: "grijsbord", icoon: "grijsbord", naam: "box.e.grijsbord" },
    { id: "papier", icoon: "papier", naam: "box.e.papier" },
    { id: "print", icoon: "ware-grootte", naam: "box.e.print" },
    { id: "uitslagen", icoon: "uitslag", naam: "box.e.uitslagen" },
  ];
  const delen = $derived(RIJEN.filter((r) => r.id !== "uitslagen" && r.id !== "kobo" && r.id !== "cricut" && keuzes.aan[r.id]).length);
  const wissel = <T,>(l: T[], v: T) => (l.includes(v) ? l.filter((x) => x !== v) : [...l, v]);
</script>

<svelte:window onkeydown={toets} onpointerdown={(e) => {
  const doel = e.target as HTMLElement;
  if (open_ && !doel.closest?.(".uitklap")) open_ = null;
}} />

{#snippet titel()}<b>{o.naam}</b>{/snippet}

<div class="export" role="region" aria-label={t("box.scherm.export")} data-export>
  <Menubalk {menus} {titel} scherm="export" {kiesScherm} {naarStart} schermNaam={(s) => t(`box.scherm.${s}`)} />

  <!-- EX5: de werkbalk -->
  <div class="werkbalk" role="toolbar" aria-label={t("box.studio.werkbalk")}>
    <Knop icoon="map" tip={t("box.e.mapKiezen")} grijs={alleenApp} onclick={() => void kiesMap()} />
    <Knop icoon="find_in_folder" tip={`${t("box.e.mapOpenen")} (Ctrl+Shift+O)`} grijs={alleenApp} onclick={() => void toonInVerkenner(map)} />
    <span class="streep"></span>
    <span class="chips" role="group" aria-label={t("box.e.taal")}>
      <button type="button" aria-pressed={exportTaal === "en"} onclick={() => (exportTaal = "en")}>EN</button>
      <button type="button" aria-pressed={exportTaal === "nl"} onclick={() => (exportTaal = "nl")}>NL</button>
    </span>
    <span class="streep"></span>
    <span class="uitklap">
      <button type="button" class="tknop" aria-haspopup="true" aria-expanded={open_ === "grijsbord"} data-grijsbordknop onclick={() => (open_ = open_ === "grijsbord" ? null : "grijsbord")}>
        <Icoon naam="grijsbord" maat={16} />{vul(t("box.e.grijsbordKnop"), { formaat: formaatNaam, dikte: g(dikte) })} ▾
      </button>
      {#if open_ === "grijsbord"}
        <!-- K1: de klasse bound-venster geeft de kale knoppen en velden van het paneel de stijl van Bound (thema.css) -->
        <div class="paneel bound-venster" role="dialog" aria-label={t("box.e.grijsbord")}><Grijsbordpaneel {stuklijst} /></div>
      {/if}
    </span>
    <span class="uitklap">
      <button type="button" class="tknop" aria-haspopup="true" aria-expanded={open_ === "printpapier"} aria-label={t("box.e.printPapierKies")} onclick={() => (open_ = open_ === "printpapier" ? null : "printpapier")}>
        <Icoon naam="afdrukken" maat={16} />{vul(t("box.e.printOp"), { papier: printPapier })} ▾
      </button>
      {#if open_ === "printpapier"}<Dropdown regels={printPapierRegels} sluit={() => (open_ = null)} />{/if}
    </span>
    <span class="ruimte"></span>
    <button type="button" class="tknop" data-meldingen onclick={() => (meldingenOpen = true)}>
      {#if meldingen.length}<Icoon naam="waarschuwing" maat={14} accent />{vul(t("box.e.meldingen"), { n: String(meldingen.length) })}{:else}<Icoon naam="goed" maat={14} />{t("box.e.geenMeldingen")}{/if}
    </button>
    <span class="split uitklap">
      <button type="button" class="primair" disabled={!!exportGrijs} data-tip={exportGrijs ?? `${t("box.e.exporteren")} (Ctrl+E)`} onclick={() => void exporteer("pdf")}><Icoon naam="export" />{t("box.e.exporteren")}</button>
      <button type="button" class="primair pijl" aria-label={t("box.e.meer")} aria-haspopup="true" aria-expanded={open_ === "split"} disabled={!!bezig} onclick={() => (open_ = open_ === "split" ? null : "split")}>▾</button>
      {#if open_ === "split"}<Dropdown regels={splitRegels} sluit={() => (open_ = null)} rechts />{/if}
      {#if mapPad && open_ !== "split"}<MapOpenen open={() => { void toonInVerkenner(mapPad ?? ""); mapPad = null; }} sluit={() => (mapPad = null)} />{/if}
    </span>
  </div>

  <div class="werk">
    <!-- EX2: de lijst; de keuzes onder een regel alleen als hij aan staat -->
    <div class="bestanden" role="list" aria-label={t("box.e.lijst")}>
      {#each RIJEN as r (r.id)}
        <div class="r" class:gekozen={gekozen === r.id} role="listitem" data-regel={r.id}>
          <button type="button" class="wissel" role="switch" aria-checked={keuzes.aan[r.id]} aria-label={vul(t("box.e.meenemen"), { naam: t(r.naam) })} onclick={() => (keuzes.aan[r.id] = !keuzes.aan[r.id])}></button>
          <Icoon naam={r.icoon} maat={16} />
          <button type="button" class="naam" onclick={() => kies(r.id)}>{t(r.naam)}</button>
          <span class="tel">{telTekst[r.id](aantallen[r.id])}</span>
        </div>
        {#if keuzes.aan[r.id]}
          {#if r.id === "handleiding"}
            <div class="onder chips">
              {#each ["voorblad", "snijoverzicht", "uitleg"] as const as k (k)}
                <button type="button" aria-pressed={keuzes.handleiding[k]} onclick={() => (keuzes.handleiding[k] = !keuzes.handleiding[k])}>{t(`box.e.${k}`)}</button>
              {/each}
            </div>
          {:else if r.id === "kobo"}
            <div class="onder chips">
              <button type="button" aria-pressed={keuzes.kobo.staand} onclick={() => (keuzes.kobo.staand = !keuzes.kobo.staand)}>{t("box.e.koboStaand")}</button>
              <button type="button" aria-pressed={keuzes.kobo.liggend} onclick={() => (keuzes.kobo.liggend = !keuzes.kobo.liggend)}>{t("box.e.koboLiggend")}</button>
            </div>
          {:else if r.id === "cricut"}
            <CricutKeuzes bind:keuzes={keuzes.cricut} uitkomst={cricut} />
          {:else if r.id === "grijsbord"}
            <div class="onder chips">
              <button type="button" aria-pressed={formaat === "standaard"} onclick={() => zetFormaat("standaard")}>{t("box.e.formaatStandaard")}</button>
              <button type="button" aria-pressed={formaat === "A4"} onclick={() => zetFormaat("A4")}>A4</button>
            </div>
          {:else if r.id === "papier"}
            <div class="onder chips">
              {#each soorten as p (p.id)}
                <button type="button" aria-pressed={!keuzes.papierUit.includes(p.id)} onclick={() => (keuzes.papierUit = wissel(keuzes.papierUit, p.id))}><span class="stip" style:background={p.kleur}></span>{p.naam}</button>
              {:else}<span class="zacht">{t("box.e.geenPapier")}</span>{/each}
            </div>
          {:else if r.id === "print"}
            <div class="onder chips">
              <button type="button" aria-pressed={keuzes.print.grijsbord} onclick={() => (keuzes.print.grijsbord = !keuzes.print.grijsbord)}>{t("box.e.printGrijsbord")}</button>
              <button type="button" aria-pressed={keuzes.print.papier} onclick={() => (keuzes.print.papier = !keuzes.print.papier)}>{t("box.e.printPapier")}</button>
            </div>
          {/if}
        {/if}
      {/each}
    </div>

    <!-- EX4: het voorbeeld -->
    <Exportvoorbeeld {beeld} titel={huidig?.titel ?? ""} staand={huidig?.formaat === "staand"} leeg={fout ?? (keuzes.aan[gekozen] ? t("box.e.niets") : t("box.e.staatUit"))} {pagina} {aantal} {blader} />
    {#if melding}
      <Toast soort={melding.soort} tekst={melding.tekst} sluit={() => (melding = null)} />
    {/if}
  </div>

  <!-- EX7: de statusbalk -->
  <div class="statusbalk">
    <div class="hulp"><span>{t("box.e.hulp")}</span></div>
    <div><Icoon naam="vellen" maat={14} />{vul(t("box.e.delen"), { n: String(delen), pdf: pdfAan ? t("box.e.eenPdf") : t("box.e.geenPdf") })}</div>
    <div class="pad" data-tip={map}><Icoon naam="map" maat={14} />{map || t("box.e.downloads")}</div>
    {#if cricut}<div data-cricut-status>{cricutStatus(taal.huidig, cricut)}</div>{/if}
    <div data-laatste>{vul(t("box.e.laatste"), { tijd: laatste ?? "–" })}</div>
    {#if bezig}<div role="status">{vul(t("box.e.bezig"), { wat: bezig })}</div>{/if}
  </div>
</div>

{#if vrijVraag}
  {@const soort = vrijVraag}
  <!-- EX6, H8.7, VB2: wijzigingen uit vrij boetseren die nog niet zijn doorgevoerd -->
  <Dialoog titel={t("export.vrijTitel")} sluit={() => (vrijVraag = null)}>
    <div data-testid="vrij-export">
      <p>{t("export.vrijUitleg")}</p>
      <div class="knoppen">
        <button type="button" class="tknop" onclick={() => void exporteer(soort, "doorvoeren")}>{t("export.vrijDoorvoeren")}</button>
        <button type="button" class="tknop" onclick={() => void exporteer(soort, "zoals3d")}>{t("export.vrijZoals3d")}</button>
        <button type="button" class="tknop" onclick={() => (vrijVraag = null)}>{t("export.vrijAnnuleren")}</button>
      </div>
    </div>
  </Dialoog>
{/if}
{#if meldingenOpen}
  <Dialoog titel={t("box.e.meldingenTitel")} sluit={() => (meldingenOpen = false)}>
    {#if meldingen.length}<ul class="meldingen">{#each meldingen as m, i (i)}<li><Icoon naam="waarschuwing" maat={14} accent />{m}</li>{/each}</ul>{:else}<p>{t("box.e.geenMeldingen")}</p>{/if}
  </Dialoog>
{/if}
{#if grijsbordOpen}
  <Dialoog titel={t("box.e.grijsbord")} sluit={() => (grijsbordOpen = false)} breedte={520}><div class="bound-venster"><Grijsbordpaneel {stuklijst} /></div></Dialoog>
{/if}
{#if profielenOpen}<Materiaalprofielen sluit={() => (profielenOpen = false)} />{/if}
{#if afdruk}<AfdrukVenster paginas={afdruk} titel={o.naam} template={false} sleutel={PRINTPAPIER} sluit={() => (afdruk = null)} />{/if}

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
  .uitklap {
    position: relative;
  }
  .paneel {
    position: absolute;
    top: 30px;
    left: 0;
    z-index: 40;
    width: 420px;
    max-height: 70vh;
    overflow: auto;
    background: var(--papier);
    border: 1px solid var(--rand);
    /* TH7: in donker een zwarte schaduw; in licht inkt 18 %, zoals het was (TH9) */
    box-shadow: 0 4px 16px var(--schaduw-18);
    padding: 8px;
  }
  .chips {
    display: flex;
    gap: 2px;
    flex-wrap: wrap;
  }
  .chips button {
    height: 24px;
    min-width: 32px;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    border: 1px solid var(--rand);
    background: var(--papier);
    color: var(--inkt);
    border-radius: 2px;
    padding: 0 6px;
    font: inherit;
  }
  .chips button[aria-pressed="true"] {
    background: var(--inkt);
    color: var(--papier);
    border-color: var(--inkt);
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
  .split {
    display: flex;
    margin-left: 6px;
  }
  .primair {
    height: 28px;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    border: 0;
    background: var(--inkt);
    color: var(--papier);
    font: inherit;
    font-weight: 600;
    padding: 0 12px;
    border-radius: 2px 0 0 2px;
  }
  .primair.pijl {
    padding: 0 8px;
    border-left: 1px solid color-mix(in oklab, var(--papier) 30%, var(--inkt));
    border-radius: 0 2px 2px 0;
  }
  .primair:disabled {
    opacity: 0.5;
  }
  .werk {
    flex: 1;
    min-height: 0;
    display: grid;
    grid-template-columns: 300px 1fr;
    position: relative;
  }
  .bestanden {
    border-right: 1px solid var(--rand);
    overflow: auto;
    padding: 6px 0;
  }
  .r {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 10px;
  }
  .r.gekozen {
    background: var(--hover);
  }
  .r .naam {
    flex: 1;
    text-align: left;
    border: 0;
    background: transparent;
    font: inherit;
    font-weight: 600;
    color: inherit;
    padding: 0;
    cursor: pointer;
  }
  .tel {
    color: var(--inkt-55);
    font-size: 12px;
    white-space: nowrap;
  }
  .onder {
    padding: 0 10px 8px 52px;
  }
  .stip {
    display: inline-block;
    width: 9px;
    height: 9px;
    border-radius: 50%;
    /* IN1, TH7: de ring om een papierkleur is in beide thema's donker (in licht inkt 25 %, zoals het was);
       op de gekozen chip (in donker een licht inktvlak) blijft een licht papier zo te zien */
    border: 1px solid color-mix(in oklab, var(--schaduw-inkt) 25%, transparent);
  }
  .wissel {
    width: 30px;
    height: 16px;
    flex: none;
    border-radius: 8px;
    border: 1px solid var(--inkt-30);
    background: var(--werkvlak);
    position: relative;
    padding: 0;
  }
  .wissel::after {
    content: "";
    position: absolute;
    top: 1px;
    left: 1px;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: var(--inkt-55);
    transition: left 0.12s;
  }
  .wissel[aria-checked="true"] {
    background: var(--inkt);
    border-color: var(--inkt);
  }
  .wissel[aria-checked="true"]::after {
    left: 15px;
    background: var(--papier);
  }
  .statusbalk {
    display: flex;
    align-items: center;
    gap: 16px;
    height: 24px;
    flex: none;
    padding: 0 10px;
    border-top: 1px solid var(--rand);
    background: var(--balk);
    font-size: 12px;
    color: var(--inkt-70);
    white-space: nowrap;
  }
  .statusbalk > div {
    display: inline-flex;
    align-items: center;
    gap: 5px;
  }
  .statusbalk .hulp {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .statusbalk .pad {
    max-width: 360px;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .zacht {
    color: var(--inkt-55);
  }
  .knoppen {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
  }
  .meldingen {
    list-style: none;
    padding: 0;
    margin: 0;
    display: grid;
    gap: 6px;
  }
  .meldingen li {
    display: flex;
    gap: 6px;
    align-items: flex-start;
  }
</style>
