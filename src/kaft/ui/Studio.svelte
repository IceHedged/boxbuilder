<script lang="ts">
  // KaftCraft: het scherm (KC:UI1, KC:UI2): menubalk, werkbalk, links het palet, in het midden 3D, rechts de
  // eigenschappen, onder de statusbalk. Hier staan ook de opdrachten van Bestand (KC:UI4) en de toetsen.
  import { onMount } from "svelte";
  import { bib } from "../../boxbuilder/ui/bibliotheekopslag.svelte";
  import { kiesEnLeesMetPad, kiesEnSchrijf } from "../../boxbuilder/ui/bestanden";
  import { beeldRegels, helpRegels } from "../../gedeeld/ui/raam/beeldmenu";
  import { beeld as beeldkeuze } from "../../gedeeld/ui/raam/beeld.svelte";
  import Dialoog from "../../gedeeld/ui/raam/Dialoog.svelte";
  import Icoon from "../../gedeeld/ui/raam/Icoon.svelte";
  import Menubalk from "../../gedeeld/ui/raam/Menubalk.svelte";
  import type { Menu } from "../../gedeeld/ui/raam/menu";
  import Statusbalk from "../../gedeeld/ui/raam/Statusbalk.svelte";
  import Toast from "../../gedeeld/ui/raam/Toast.svelte";
  import { t } from "../../i18n/taal.svelte";
  import { inTauri, TauriBestanden } from "../../stab/bibliotheek/tauri-bestanden";
  import DoosVenster from "../../stab/ui/DoosVenster.svelte";
  import { KAFTEXTENSIE } from "../kern/bestand";
  import { titelVan } from "../kern/doos";
  import { leesGarenlade } from "../kern/garen";
  import type { Doosmodel } from "../kern/ontwerp";
  import { rustig, type Kaftbeeld } from "./beeld.svelte";
  import Beeld3D from "./Beeld3D.svelte";
  import { download, kiesBestanden } from "./bestanden";
  import Boekpaneel from "./Boekpaneel.svelte";
  import Doospaneel from "./Doospaneel.svelte";
  import Lade from "./Lade.svelte";
  import { bewaarGarens } from "./opslag";
  import Patroonkeuze from "./Patroonkeuze.svelte";
  import { groepeer, hefOp, isGroep, naarRelief, verwijder } from "./reliefacties";
  import Reliefpaneel from "./Reliefpaneel.svelte";
  import type { Blik, Kaftstaat } from "./staat.svelte";
  import Uitvoer from "./Uitvoer.svelte";
  import Werkbalk from "./Werkbalk.svelte";

  let { k, beeld, bestand, naarStart, naarStab, naarDoos }: { k: Kaftstaat; beeld: Kaftbeeld; bestand?: { tekst: string; pad: string } | undefined; naarStart?: (() => void) | undefined; naarStab?: (() => void) | undefined; naarDoos?: ((tekst: string) => void) | undefined } = $props();

  let venster = $state<null | "patroon" | "uitvoer" | "hulp" | "doos">(null);
  let gesleept = $state<string | null>(null);
  const bestandsnaam = $derived(k.pad ? k.pad.split(/[\\/]/).pop()!.replace(/\.kaftcraft$/i, "") : `${titelVan(k.S)} ${k.S.maat}`);

  // ── KC:BS4: eerst vragen als er wijzigingen zijn ──
  let vraag = $state.raw<((keuze: "opslaan" | "niet" | "annuleren") => void) | null>(null);
  async function magWeg(): Promise<boolean> {
    if (!k.gewijzigd) return true;
    const keuze = await new Promise<"opslaan" | "niet" | "annuleren">((klaar) => (vraag = klaar));
    vraag = null;
    return keuze === "niet" || (keuze === "opslaan" && (await opslaan()));
  }
  const weg = (doe: (() => void) | undefined) => void magWeg().then((mag) => mag && doe?.());
  onMount(() => {
    if (!inTauri()) return;
    let stop: (() => void) | null = null;
    void import("@tauri-apps/api/window").then(async ({ getCurrentWindow }) => {
      const raam = getCurrentWindow();
      stop = await raam.onCloseRequested(async (e) => {
        if (k.gewijzigd && !(await magWeg())) e.preventDefault();
      });
    }).catch((e: unknown) => console.error(e));
    return () => stop?.();
  });

  // ── Bestand (KC:UI4) ──
  function leesTekst(tekst: string, pad: string | null) {
    const r = k.laad(tekst, pad);
    // KC:BS7: een melding met de reden; het ontwerp op het scherm blijft
    if (!r.ok) return k.meld(`${t("kaft.fout.kop")} ${t(`kaft.fout.${r.fout.code}`, { pad: r.fout.pad ?? "" })}`, "fout");
    if (r.onbekend.length) k.meld(t("kaft.fout.onbekend", { velden: r.onbekend.join(", ") }), "waarschuwing");
    beeld.allesDicht();
    beeld.zicht("voor");
  }
  // svelte-ignore state_referenced_locally
  if (bestand) leesTekst(bestand.tekst, bestand.pad);
  async function openen() {
    if (!(await magWeg())) return;
    try {
      const b = await kiesEnLeesMetPad(t("kaft.bestandsnaam"), KAFTEXTENSIE);
      if (b) leesTekst(b.tekst, b.pad || null);
    } catch (e) {
      k.meld(`${t("kaft.fout.kop")} ${String(e)}`, "fout");
    }
  }
  /** Geeft false bij annuleren of een fout. */
  async function opslaan(als = false): Promise<boolean> {
    const tekst = k.tekst();
    try {
      let pad: string | null = null;
      if (k.pad && !als && inTauri()) {
        try {
          await new TauriBestanden().schrijf(k.pad.replaceAll("\\", "/"), tekst);
          pad = k.pad;
        } catch {
          // geen recht op deze plaats (bijvoorbeeld een dubbelgeklikt bestand): vraag de plaats
        }
      }
      pad ??= await kiesEnSchrijf(tekst, bestandsnaam, t("kaft.bestandsnaam"), KAFTEXTENSIE);
      if (pad === null) return false;
      k.isBewaard(pad || null);
      k.meld(t("kaft.opgeslagen", { naam: bestandsnaam }));
      return true;
    } catch (e) {
      k.meld(`${t("kaft.fout.schrijven")} ${String(e)}`, "fout");
      return false;
    }
  }
  const nieuw = () => weg(() => {
    k.nieuw(k.S.patroon, k.S.maat);
    beeld.allesDicht();
    beeld.zicht("voor");
  });
  async function doosOpslaan() {
    const tekst = k.doosTekst();
    if (!tekst || !k.doos) return k.meld(t("kaft.doos.fout"), "fout");
    try {
      const naam = k.doos.ontwerp.naam;
      if ((await kiesEnSchrijf(tekst, `${naam} ${k.S.maat}`, t("kaft.doosBestand"))) !== null) k.meld(t("kaft.opgeslagen", { naam }));
    } catch (e) {
      k.meld(`${t("kaft.fout.schrijven")} ${String(e)}`, "fout");
    }
  }
  /** KC:KS12 */
  function doosOpenen() {
    const tekst = k.doosTekst();
    if (tekst) weg(() => naarDoos?.(tekst));
    else k.meld(t("kaft.doos.fout"), "fout");
  }
  async function garenlade() {
    const [b] = await kiesBestanden(".js,.json");
    if (!b) return;
    const r = leesGarenlade(b.tekst);
    if (!r?.garens.length) return k.meld(t("kaft.fout.garenlade"), "fout"); // KC:GA4
    try {
      k.garens = await bewaarGarens(r.garens);
      k.kies("garen");
      k.meld(r.overgeslagen ? t("kaft.fout.garenOver", { n: String(r.overgeslagen) }) : t("kaft.geladen", { naam: b.naam }), r.overgeslagen ? "waarschuwing" : "info");
    } catch (e) {
      k.meld(`${t("kaft.fout.schrijven")} ${String(e)}`, "fout");
    }
  }
  async function foto() {
    const url = beeld.foto();
    if (url) download(`${bestandsnaam}.png`, await (await fetch(url)).blob());
  }

  function zetBlik(b: Blik) {
    const eerst = k.blik === "boek" && b !== "boek";
    k.zetBlik(b);
    beeld.allesDicht();
    beeld.speelt.doos = 0;
    if (eerst) {
      beeld.p.doos = rustig() ? 1 : 0;
      beeld.speelt.doos = rustig() ? 0 : 1;
    }
    beeld.zicht("voor");
  }
  /** KC:KS2: het keuzemenu in KaftCraft verandert alleen het model van de doos en de weergave. */
  function kiesDoos(soort: Doosmodel) {
    venster = null;
    k.zetDoos({ soort });
    zetBlik("samen");
  }

  const reliefGekozen = $derived(k.sel === "relief" && k.vormen.length > 0);
  const menus = $derived<Menu[]>([
    {
      naam: t("menu.bestand"),
      regels: [
        ...(naarStab ? [{ icoon: "terug", naam: t("kaft.menu.terugStab"), doe: () => weg(naarStab) }, "-" as const] : []), // KC:KS9
        { icoon: "new-document", naam: t("kaft.menu.nieuw"), toets: "Ctrl+N", doe: nieuw },
        { icoon: "map", naam: t("kaft.menu.openen"), toets: "Ctrl+O", doe: () => void openen() },
        { icoon: "save", naam: t("kaft.menu.opslaan"), toets: "Ctrl+S", doe: () => void opslaan() },
        { naam: t("kaft.menu.opslaanAls"), toets: "Ctrl+Shift+S", doe: () => void opslaan(true) },
        "-",
        { icoon: "box", naam: t("kaft.keuze.opdracht"), doe: () => (venster = "doos") }, // KC:KS2
        { icoon: "patterns", naam: t("kaft.menu.patroon"), doe: () => (venster = "patroon") },
        { icoon: "rope", naam: t("kaft.menu.garenlade"), doe: () => void garenlade() },
        "-",
        { icoon: "export", naam: t("kaft.menu.exporteren"), toets: "Ctrl+E", doe: () => (venster = "uitvoer") },
        { icoon: "foto", naam: t("kaft.menu.beeldOpslaan"), doe: () => void foto() },
        { icoon: "save", naam: t("kaft.menu.doosOpslaan"), doe: () => void doosOpslaan() },
        ...(naarDoos ? [{ naam: t("kaft.menu.doosOpenen"), doe: doosOpenen }] : []),
        ...(naarStart ? ["-" as const, { naam: t("start.terug"), doe: () => weg(naarStart) }] : []),
      ],
    },
    {
      naam: t("kaft.menu.bewerken"),
      regels: [
        { icoon: "undo", naam: t("kaft.menu.ongedaan"), toets: "Ctrl+Z", grijs: k.kanTerug ? null : t("kaft.menu.ongedaan"), doe: () => k.ongedaan() },
        { icoon: "redo", naam: t("kaft.menu.opnieuw"), toets: "Ctrl+Y", grijs: k.kanOpnieuw ? null : t("kaft.menu.opnieuw"), doe: () => k.opnieuw() },
        "-",
        { icoon: "selection", naam: t("kaft.menu.groeperen"), toets: "Ctrl+G", grijs: k.vormen.length > 1 && !isGroep(k) ? null : t("kaft.relief.gekozen", { n: String(k.vormen.length) }), doe: () => groepeer(k) },
        { icoon: "modules", naam: t("kaft.menu.opheffen"), toets: "Ctrl+Shift+G", grijs: isGroep(k) ? null : t("kaft.relief.gekozen", { n: String(k.vormen.length) }), doe: () => hefOp(k) },
      ],
    },
    {
      naam: t("menu.beeld"),
      regels: [
        ...(["samen", "boek", "doos"] as const).map((b) => ({ naam: t(`kaft.blik.${b}`), vink: k.blik === b, doe: () => zetBlik(b) })),
        "-",
        { naam: t("kaft.relief.kop"), doe: () => naarRelief(k, beeld) },
        { naam: t("kaft.zicht.passend"), toets: "Ctrl+0", doe: () => beeld.passend() },
        { naam: t("kaft.zicht.maten"), toets: "M", vink: k.maten, doe: () => (k.maten = !k.maten) },
        { naam: t("kaft.zicht.raster"), vink: k.raster, doe: () => (k.raster = !k.raster) },
        "-",
        ...beeldRegels({ logo: true }),
      ],
    },
    { naam: t("menu.help"), regels: helpRegels([{ icoon: "help", naam: t("kaft.menu.hulp"), toets: "F1", doe: () => (venster = "hulp") }]) },
  ]);

  // ── toetsen ──
  const vrij = $derived(!venster && !vraag && !beeldkeuze.overOpen);
  function toets(e: KeyboardEvent) {
    if (!vrij || e.defaultPrevented) return;
    const el = e.target as HTMLElement;
    const schrijft = el.matches?.("input:not([type=range]):not([type=checkbox]), textarea, select");
    const ctrl = e.ctrlKey || e.metaKey;
    const c = e.key.toLowerCase();
    const doe = (f: () => void) => {
      e.preventDefault();
      f();
    };
    if (ctrl && !e.altKey) {
      if (c === "s") return doe(() => void opslaan(e.shiftKey));
      if (c === "o") return doe(() => void openen());
      if (c === "n") return doe(nieuw);
      if (c === "e") return doe(() => (venster = "uitvoer"));
      if (c === "0") return doe(() => beeld.passend());
      if (c === "g" && reliefGekozen) return doe(() => (e.shiftKey ? hefOp(k) : groepeer(k)));
      // KC:UI3: ook als een knop de focus heeft, niet in een tekstveld
      if (c === "z" && !schrijft) return doe(() => (e.shiftKey ? k.opnieuw() : k.ongedaan()));
      if (c === "y" && !schrijft) return doe(() => k.opnieuw());
      return;
    }
    if (e.key === "F1") return doe(() => (venster = "hulp"));
    if (e.key === "Escape" && k.penseel) return doe(() => k.pak(null)); // KC:KP1
    if (schrijft || e.altKey) return;
    if (e.key === "Delete" && reliefGekozen) return doe(() => verwijder(k, k.vormen.map((r) => r.id)));
    if (/^[0-9]$/.test(e.key)) {
      // KC:KP2
      const r = k.gebruikt[Number(e.key) - 1];
      if (e.key === "0") return doe(() => k.pak({ soort: "gum" }));
      if (r) return doe(() => k.pak({ soort: "stof", id: r.id }));
      return;
    }
    if (c === "m") return doe(() => (k.maten = !k.maten));
    if (e.key === " " && !el.closest?.("button, summary, [role=combobox], input")) {
      const rail = (["voor", "achter", "doos"] as const).find((q) => beeld.railAan(q));
      if (rail) doe(() => beeld.speel(rail));
    }
  }
</script>

<svelte:head><title>{k.gewijzigd ? "• " : ""}{bestandsnaam} – {t("kaft.naam")}</title></svelte:head>
<svelte:window onkeydown={toets} />

<div class="kaft">
  <Menubalk {menus} {...(naarStart ? { naarStart: () => weg(naarStart) } : {})}>
    {#snippet titel()}<b>{t("kaft.naam")}</b> <span class="naam" data-titel>{bestandsnaam}{k.gewijzigd ? " •" : ""}</span>{/snippet}
  </Menubalk>
  <Werkbalk {k} {beeld} {zetBlik} kiesPatroon={() => (venster = "patroon")} exporteer={() => (venster = "uitvoer")} doosOpslaan={() => void doosOpslaan()} />
  <main>
    <Lade {k} sleep={(id) => (gesleept = id)} />
    <Beeld3D {k} {beeld} {gesleept} />
    <aside class="eigenschappen" data-eigenschappen>
      <Reliefpaneel {k} {beeld} />
      {#if k.blik !== "boek"}<Doospaneel {k} />{/if}
      {#if k.blik !== "doos"}<Boekpaneel {k} {beeld} />{/if}
    </aside>
  </main>
  <Statusbalk>
    <div data-meldingen class="let">{#if k.meldingen.length}<Icoon naam="waarschuwing" maat={14} accent />{/if}<span role="status">{k.meldingen.join(" · ") || t("kaft.status.goed")}</span></div>
    <div>{t("kaft.status.gaten", { g: String(Object.keys(k.inst.holes).length), s: String(k.naaistappen) })}</div>
    <div>{t("kaft.lade.aantal", { n: String(bib.regels.length) })}</div>
  </Statusbalk>
</div>

{#if k.melding}<Toast soort={k.melding.soort} tekst={k.melding.tekst} sluit={() => (k.melding = null)} />{/if}
{#if venster === "patroon"}
  <Patroonkeuze nu={{ naam: k.S.patroon.name, maat: k.S.maat }} sluit={() => (venster = null)} kies={(r) => { venster = null; k.zetPatroon(r.patroon, r.maat); }} />
{:else if venster === "uitvoer"}
  <Uitvoer {k} sluit={() => (venster = null)} />
{:else if venster === "doos"}
  <DoosVenster boek={{ titel: titelVan(k.S), maat: k.m.H, breedte: k.S.W, dikte: k.S.T }} sluit={() => (venster = null)} kies={kiesDoos} />
{:else if venster === "hulp"}
  <Dialoog titel={t("kaft.menu.hulp")} sluit={() => (venster = null)} breedte={520}>
    {#each ["kiezen", "penseel", "relief", "draaien", "toetsen"] as const as h (h)}<p>{t(`kaft.hulp.${h}`)}</p>{/each}
  </Dialoog>
{/if}
{#if vraag}
  <Dialoog titel={t("kaft.vraag.titel")} sluit={() => vraag?.("annuleren")} primair={t("kaft.vraag.opslaan")} doe={() => vraag?.("opslaan")}>
    {#snippet links()}<button type="button" class="niet" onclick={() => vraag?.("niet")}>{t("kaft.vraag.niet")}</button>{/snippet}
    <p>{t("kaft.vraag.tekst")}</p>
  </Dialoog>
{/if}

<style>
  .kaft {
    position: fixed;
    inset: 0;
    display: flex;
    flex-direction: column;
    background: var(--papier);
    color: var(--inkt);
    font-size: 13px;
    line-height: 1.35;
  }
  main {
    flex: 1;
    min-height: 0;
    display: grid;
    grid-template-columns: 262px minmax(0, 1fr) 312px;
  }
  .eigenschappen {
    min-height: 0;
    overflow: auto;
    border-left: 1px solid var(--rand);
    background: var(--papier);
  }
  .naam {
    color: var(--inkt-70);
  }
  .let {
    display: flex;
    align-items: center;
    gap: 5px;
  }
  .niet {
    height: 28px;
    padding: 0 14px;
    border: 1px solid var(--inkt-55);
    border-radius: 3px;
    background: var(--papier);
    color: var(--inkt);
    font: inherit;
  }
  .niet:hover {
    background: var(--hover);
  }
  p {
    margin: 0 0 8px;
  }
  @media (max-width: 1000px) {
    main {
      grid-template-columns: 180px minmax(0, 1fr) 280px;
    }
  }
</style>
