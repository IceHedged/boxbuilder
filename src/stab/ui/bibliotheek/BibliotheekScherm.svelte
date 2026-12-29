<script lang="ts">
  import { regel } from "../studio/regeltaal";
  // Plan 0.7, S5 (lijst J1, J2, J3, K9): de Bibliotheek: patronen en motieven.
  import { onMount, untrack } from "svelte";
  import { SvelteMap } from "svelte/reactivity";
  import { t } from "../../../i18n/taal.svelte";
  import { vul } from "../../../i18n";
  import { Bibliotheek, Motieven, neemOver, type Item, type Motief, type Sortering, KENMERKEN, ROLLEN } from "../../bibliotheek/bibliotheek";
  import { inTauri } from "../../bibliotheek/tauri-bestanden";
  import { expand, leesPatroon, type Patroon } from "../../kern/patroon";
  import { tinyPattern } from "../../kern/motief";
  import { schetsSvg } from "../../teken/schets";
  import type { Studio } from "../studio/toestand.svelte";
  import KnipVenster from "./KnipVenster.svelte";
  import { miniatuurSvg } from "./miniatuur";
  import FormaatVenster from "../studio/FormaatVenster.svelte";
  import { bewaarFormaat } from "../../bibliotheek/formaat";
  import type { FormaatResultaat } from "../../kern/formaat";
  import type { Sleutel } from "../../../i18n";
  import Menubalk from "../../../gedeeld/ui/raam/Menubalk.svelte";
  import Knop from "../../../gedeeld/ui/raam/Knop.svelte";
  import Icoon from "../../../gedeeld/ui/raam/Icoon.svelte";
  import Toast from "../../../gedeeld/ui/raam/Toast.svelte";
  import Dropdown from "../../../gedeeld/ui/raam/Dropdown.svelte";
  import Dialoog from "../../../gedeeld/ui/raam/Dialoog.svelte";
  import LegeToestand from "../../../gedeeld/ui/raam/LegeToestand.svelte";
  import StatusKeuze from "./StatusKeuze.svelte";
  import { STATUSSEN } from "../../bibliotheek/bibliotheek";
  import SneltoetsenVenster from "../studio/SneltoetsenVenster.svelte";
  import type { Menu, MenuRegel, Scherm } from "../../../gedeeld/ui/raam/menu";
  import { beeldRegels, helpRegels } from "../../../gedeeld/ui/raam/beeldmenu";

  let {
    bib,
    motiefMap,
    stabapp,
    studio,
    open,
    naarExport,
    openMotief,
    actief = true,
    kiesScherm,
    naarStart,
  }: { actief?: boolean; bib: Bibliotheek; motiefMap: string; stabapp: string | null; studio: Studio; open: (it: Item) => void; naarExport: (it: Item) => void; openMotief: () => void; kiesScherm: (s: Scherm) => void; naarStart?: () => void } = $props();

  let deel = $state<"patronen" | "motieven">("patronen");
  let zoek = $state("");
  let sort = $state<Sortering>("modified");
  let items = $state.raw<Item[]>([]);
  let gekozen = $state<string | null>(null);
  let melding = $state<string | null>(null);
  let knip = $state<Item | null>(null);
  // Plan 0.7.2, FW1: Formaat wijzigen bij een patroon
  let formaat = $state.raw<{ item: Item; patroon: Patroon } | null>(null);
  async function openFormaat(it: Item) {
    try {
      formaat = { item: it, patroon: (await bib.open(it)).naarPatroon() as Patroon };
    } catch (e) {
      melding = String((e as Error).message ?? e);
    }
  }
  async function pasFormaat(r: FormaatResultaat, kopie: boolean) {
    const f = formaat;
    if (!f) return;
    formaat = null;
    await doe(async () => {
      const nieuw = await bewaarFormaat(bib, f.item, f.patroon, r, kopie);
      gekozen = nieuw.name;
      melding = kopie ? vul(t("stab.melding.formaatKopie"), { titel: nieuw.title }) : vul(t("stab.melding.formaatToegepast"), { rug: String(r.rug), diepte: String(r.diepte) });
    });
  }
  // svelte-ignore state_referenced_locally
  const mot = new Motieven(bib.fs, motiefMap);
  let motieven = $state.raw<Motief[]>([]);
  let filter = $state<{ tag?: string; kenmerk?: string; rol?: string; status?: string; alleenGeldig?: boolean }>({});
  let voorbeeld = $state<Motief | null>(null);
  // LG4: een lege toestand hoort bij een lege bibliotheek, niet bij een lijst die nog wordt gelezen
  let geladen = $state(false);

  /** H2: na elke handeling de lijst opnieuw. */
  async function ververs() {
    items = await bib.items(zoek, sort);
    motieven = await mot.alle();
  }
  $effect(() => {
    void zoek;
    void sort;
    // H2: terug in de Bibliotheek (na opslaan in de Studio) staat de lijst weer goed
    if (actief) void ververs();
  });

  onMount(async () => {
    // K9: bij de eerste start de mappen van StabApp overnemen (het origineel blijft)
    const VLAG = "bound.stab.overgenomen";
    try {
      if (stabapp && !globalThis.localStorage?.getItem(VLAG)) {
        try {
          const [np, nm] = await neemOver(bib.fs, stabapp, bib.root, motiefMap);
          if (np || nm) melding = vul(t("stab.b.overgenomen"), { p: String(np), m: String(nm) });
        } catch {
          /* geen StabApp-map */
        }
        globalThis.localStorage?.setItem(VLAG, "1");
      }
      await ververs();
    } finally {
      // ook na een fout bij het lezen: de lege toestand blijft niet voor altijd weg
      geladen = true;
    }
  });

  const item = $derived(items.find((i) => i.name === gekozen) ?? null);
  const datum = (ms: number) => {
    const d = new Date(ms > 1e14 ? ms / 1000 : ms);
    const vandaag = new Date();
    return d.toDateString() === vandaag.toDateString() ? `${t("stab.b.vandaag")} ${d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}` : d.toLocaleDateString();
  };

  async function doe(f: () => Promise<unknown>) {
    try {
      melding = null;
      await f();
    } catch (e) {
      melding = String((e as Error).message ?? e);
    }
    await ververs();
  }

  /** Bestanden kiezen: in de app via het systeemvenster, in de browser via een invoerveld. */
  async function kiesBestanden(soort: "json" | "motief"): Promise<{ naam: string; tekst: string }[]> {
    if (inTauri()) {
      const { open: kies } = await import("@tauri-apps/plugin-dialog");
      const { readTextFile } = await import("@tauri-apps/plugin-fs");
      const paden = await kies({ multiple: true, filters: [{ name: soort === "json" ? "Pattern" : "Motif", extensions: ["json"] }] });
      const lijst = Array.isArray(paden) ? paden : paden ? [paden] : [];
      return Promise.all(lijst.map(async (p) => ({ naam: p.split(/[\\/]/).pop()!, tekst: await readTextFile(p) })));
    }
    return new Promise((ok) => {
      const inv = document.createElement("input");
      inv.type = "file";
      inv.multiple = true;
      inv.accept = ".json,application/json";
      inv.onchange = async () => ok(await Promise.all([...(inv.files ?? [])].map(async (f) => ({ naam: f.name, tekst: await f.text() }))));
      inv.click();
    });
  }

  function miniatuur(it: Item): string {
    // een kleine lijntekening (gemaakt bij het tonen; geen bestand nodig)
    try {
      return cache.get(`${it.name}|${it.modified}`) ?? "";
    } catch {
      return "";
    }
  }
  // reactief: een klaar gekomen tekening ververst de {@html miniatuur(it)} van zijn kaart zonder nieuwe items
  const cache = new SvelteMap<string, string>();
  /** Bestanden die al gelezen worden of zijn (niet reactief: het effect start er niet door opnieuw). */
  const bezig = new Set<string>();
  $effect(() => {
    for (const it of items) {
      const k = `${it.name}|${it.modified}`;
      if (untrack(() => cache.has(k)) || bezig.has(k)) continue;
      bezig.add(k);
      void bib.fs.lees(it.path).then((tekst) => {
        const r = leesPatroon(tekst);
        if (!r.ok) return;
        try {
          cache.set(k, miniatuurSvg(expand(r.patroon as Patroon)));
        } catch {
          /* geen tekening */
        }
      });
    }
  });
  function motiefVoorbeeld(m: Motief): string {
    try {
      return m.data ? schetsSvg(expand(tinyPattern(m.data, 3), 210), [0, 210], 3, false, false) : "";
    } catch {
      return "";
    }
  }
  const opties = $derived({
    tag: [...new Set(motieven.flatMap((m) => m.tags))].sort(),
    kenmerk: [...new Set([...KENMERKEN, ...motieven.flatMap((m) => m.kenmerken)])],
    rol: [...new Set([...ROLLEN, ...motieven.map((m) => m.rol).filter(Boolean)])] as string[],
    status: [...STATUSSEN], // B8: alleen concept en genaaid
  });

  // ------------------------------------------------------------------ plan UI-vernieuwing, 4.3: menu's, werkbalk, toetsen
  const kiesEerst = $derived(t("stab.ui.b.kiesEerst"));
  let open_ = $state<"sort" | "filter" | "toevoegen" | null>(null);
  let toetsenOpen = $state(false);
  function nieuwPatroon() {
    studio.vraagNieuw = true;
    openMotief();
  }
  const importeerPatronen = () => doe(async () => { for (const b of await kiesBestanden("json")) await bib.importeer(b.tekst); });
  /** B2: `draft` = concept, `sewn` = genaaid (EN: draft, sewn). */
  const statusNaam = (s: string | null) => (s ? (["draft", "sewn", "approved"].includes(s) ? t(`status.${s}` as Sleutel) : s) : "?");
  // D4: dezelfde naam bestaat al: Vervangen / Beide bewaren / Annuleren
  let botsing = $state.raw<{ naam: string; antwoord: (k: "replace" | "both" | "cancel") => void } | null>(null);
  const vraagBotsing = (naam: string) => new Promise<"replace" | "both" | "cancel">((ok) => (botsing = { naam, antwoord: (k) => { botsing = null; ok(k); } }));
  const importeerMotieven = () =>
    doe(async () => {
      const r = await mot.importeer(await kiesBestanden("motief"), vraagBotsing);
      // D3: een ongeldig motief komt niet in de bibliotheek; de melding noemt de reden
      const uitleg = (w: string, reden?: string) => `${t(`stab.b.geweigerd.${w}` as Sleutel)}${reden ? `: ${regel(reden)}` : ""}`;
      if (r.geweigerd.length) melding = r.geweigerd.map(([n, w, reden]) => `${n}: ${uitleg(w, reden)}`).join("; ");
    });

  // D5: motieven kiezen (klik; Ctrl of Shift voegt toe) en naar de prullenbak
  let gekozenMotieven = $state<string[]>([]);
  const gekozenM = $derived(motieven.filter((m) => gekozenMotieven.includes(m.pad)));
  function kiesMotief(m: Motief, e: MouseEvent | KeyboardEvent) {
    gekozenMotieven = e.ctrlKey || e.metaKey || e.shiftKey ? (gekozenMotieven.includes(m.pad) ? gekozenMotieven.filter((p) => p !== m.pad) : [...gekozenMotieven, m.pad]) : [m.pad];
  }
  function verwijderMotieven() {
    const lijst = gekozenM;
    if (!lijst.length) return;
    if (confirm(vul(t("stab.b.verwijderMotieven"), { n: String(lijst.length) }))) void doe(async () => { await mot.verwijder(lijst); gekozenMotieven = []; });
  }
  // D2: Motief toevoegen: een motiefbestand importeren of een motief knippen uit een patroon
  const toevoegRegels = $derived<MenuRegel[]>([
    { icoon: "import", naam: t("stab.b.importeerMotieven"), doe: importeerMotieven },
    { icoon: "schaar", naam: t("stab.b.knip"), grijs: item ? null : kiesEerst, doe: () => item && (knip = item) },
  ]);
  let ctx = $state<{ x: number; y: number; m: Motief } | null>(null);
  const ctxRegels = $derived<MenuRegel[]>(
    ctx
      ? [
          { icoon: "studio", naam: t("stab.b.open"), grijs: ctx.m.data ? null : t("stab.b.onleesbaar"), doe: () => { const m = ctx!.m; if (m.data) { studio.openMotief(m.pad, m.data); openMotief(); } } },
          { icoon: "copy", naam: vul(t("stab.b.dupliceerConcept"), { status: statusNaam("draft") }), grijs: ctx.m.data ? null : t("stab.b.onleesbaar"), doe: () => { const m = ctx!.m; void doe(() => mot.dupliceerAlsConcept(m)); } },
          "-",
          { icoon: "delete", naam: t("stab.b.verwijder"), toets: "Del", doe: verwijderMotieven },
        ]
      : [],
  );
  function hernoem() {
    const it = item;
    if (!it) return;
    const n = prompt(t("stab.b.nieuweTitel"), it.title);
    if (n) void doe(async () => (gekozen = (await bib.hernoem(it, n)).name));
  }
  function verwijder() {
    const it = item;
    if (!it) return;
    if (confirm(vul(t("stab.b.verwijderVraag"), { titel: it.title }))) void doe(async () => { await bib.verwijder(it); gekozen = null; });
  }
  async function zetStatus(it: Item, status: string) {
    await doe(() => bib.zetStatus(it, status)); // B5: bewaren en de lijst direct verversen
  }
  const SORT: Sortering[] = ["modified", "title", "status", "spine", "holes"];
  const sorteerRegels = $derived<MenuRegel[]>(SORT.map((x) => ({ naam: t(`stab.b.sort.${x}` as Sleutel), vink: sort === x, doe: () => (sort = x) })));
  const keuzeRegels = (soort: "tag" | "kenmerk" | "rol" | "status", lijst: string[]): MenuRegel[] => [
    { naam: "–", vink: !filter[soort], doe: () => (filter = { ...filter, [soort]: undefined }) },
    ...lijst.map((x) => ({ naam: soort === "status" ? statusNaam(x) : x, vink: filter[soort] === x, doe: () => (filter = { ...filter, [soort]: x }) })),
  ];
  const filterRegels = $derived<MenuRegel[]>([
    { naam: t("stab.b.tag"), sub: keuzeRegels("tag", opties.tag) },
    { naam: t("stab.b.kenmerk"), sub: keuzeRegels("kenmerk", opties.kenmerk) },
    { naam: t("stab.b.rol"), sub: keuzeRegels("rol", opties.rol) },
    { naam: t("stab.b.status"), sub: keuzeRegels("status", opties.status) },
    "-",
    { naam: t("stab.b.alleenGeldig"), vink: !!filter.alleenGeldig, doe: () => (filter = { ...filter, alleenGeldig: !filter.alleenGeldig }) },
  ]);
  const menus = $derived<Menu[]>([
    { naam: t("stab.ui.m.bestand"), regels: [
      { icoon: "new-document", naam: t("stab.ui.b.nieuwPatroon"), toets: "Ctrl+N", doe: nieuwPatroon },
      "-",
      { icoon: "import", naam: t("stab.b.importeer"), doe: importeerPatronen },
      { icoon: "import", naam: t("stab.b.motiefToevoegen"), sub: toevoegRegels },
      ...(naarStart ? ["-" as const, { icoon: "terug", naam: t("start.terug"), doe: naarStart }] : []),
    ] },
    { naam: t("stab.ui.m.bewerken"), regels: [
      { icoon: "studio", naam: t("stab.b.open"), toets: "Enter", grijs: item ? null : kiesEerst, doe: () => item && open(item) },
      { icoon: "check-export", naam: t("stab.b.naarExport"), toets: "Ctrl+E", grijs: item ? null : kiesEerst, doe: () => item && naarExport(item) },
      "-",
      { icoon: "copy", naam: t("stab.b.dupliceer"), grijs: item ? null : kiesEerst, doe: () => item && doe(() => bib.dupliceer(item)) },
      { icoon: "rename", naam: t("stab.b.hernoem"), toets: "F2", grijs: item ? null : kiesEerst, doe: hernoem },
      { icoon: "resize", naam: t("stab.studio.formaat.knop"), grijs: item ? null : kiesEerst, doe: () => item && void openFormaat(item) },
      { icoon: "delete", naam: t("stab.b.verwijder"), toets: "Del", grijs: item ? null : kiesEerst, doe: verwijder },
      "-",
      { icoon: "find_in_folder", naam: t("stab.b.toon"), grijs: item && bib.fs.toon ? null : kiesEerst, doe: () => item && bib.fs.toon?.(item.folder) },
      { icoon: "schaar", naam: t("stab.b.knip"), grijs: item ? null : kiesEerst, doe: () => item && (knip = item) },
      "-",
      { icoon: "delete", naam: `${t("stab.b.verwijder")} – ${t("stab.b.motieven").toLowerCase()}`, toets: "Del", grijs: gekozenM.length ? null : kiesEerst, doe: verwijderMotieven },
    ] },
    { naam: t("stab.ui.m.beeld"), regels: [
      { icoon: "patterns", naam: t("stab.b.patronen"), vink: deel === "patronen", doe: () => (deel = "patronen") },
      { icoon: "motieven", naam: t("stab.b.motieven"), vink: deel === "motieven", doe: () => (deel = "motieven") },
      "-",
      { icoon: "sorteren", naam: t("stab.b.sorteer"), sub: sorteerRegels },
      { icoon: "filter", naam: t("stab.ui.b.filter"), sub: filterRegels },
      "-",
      // plan 0.9.8, DM6: Thema en Taal, in elk scherm van Bound gelijk
      ...beeldRegels(),
    ] },
    // LG6: Help › Over Bound opent het gedeelde venster
    { naam: t("stab.ui.m.help"), regels: helpRegels([{ icoon: "help", naam: t("stab.ui.sneltoetsen"), toets: "F1", doe: () => (toetsenOpen = true) }]) },
  ]);
  function toets(e: KeyboardEvent) {
    if (!actief || knip || formaat || voorbeeld || toetsenOpen || botsing) return;
    const el = e.target as HTMLElement | null;
    if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT")) return;
    const ctrl = e.ctrlKey || e.metaKey;
    const k = e.key.toLowerCase();
    let gedaan = true;
    if (ctrl && k === "n") nieuwPatroon();
    else if (ctrl && k === "e" && item) naarExport(item);
    else if (e.key === "F1") toetsenOpen = true;
    else if (e.key === "F2" && item) hernoem();
    else if (e.key === "Delete" && deel === "motieven" && gekozenM.length) verwijderMotieven();
    else if (e.key === "Delete" && deel === "patronen" && item) verwijder();
    else if (e.key === "Enter" && item && deel === "patronen" && !(el instanceof HTMLButtonElement && !el.dataset.ontwerp)) open(item);
    else gedaan = false;
    if (gedaan) e.preventDefault();
  }
</script>

{#snippet titel()}
  <b>{t("stab.tab.bibliotheek")}</b>
  <span class="zacht">· {deel === "patronen" ? `${items.length} ${t("stab.b.patronen").toLowerCase()}` : `${motieven.length} ${t("stab.b.motieven").toLowerCase()}`}</span>
{/snippet}

<div class="bib">
  <Menubalk {menus} {titel} scherm="bibliotheek" {kiesScherm} {naarStart} />

  <!-- 4.3: de werkbalk van de Bibliotheek -->
  <div class="werkbalk" role="toolbar" aria-label={t("stab.ui.werkbalk")}>
    <Knop icoon="new-document" tip={`${t("stab.ui.b.nieuwPatroon")} (Ctrl+N)`} onclick={nieuwPatroon} />
    {#if deel === "patronen"}
      <Knop icoon="import" tip={t("stab.b.importeer")} onclick={importeerPatronen} />
    {:else}
      <span class="uitklap">
        <button type="button" class="tknop" aria-haspopup="true" aria-label={t("stab.b.motiefToevoegen")} aria-expanded={open_ === "toevoegen"} data-motief-toevoegen data-tip={t("stab.b.motiefToevoegen")} onclick={() => (open_ = open_ === "toevoegen" ? null : "toevoegen")}><Icoon naam="import" maat={16} />+<span class="pijl">▾</span></button>
        {#if open_ === "toevoegen"}<Dropdown regels={toevoegRegels} sluit={() => (open_ = null)} />{/if}
      </span>
      <Knop icoon="delete" tip={`${t("stab.b.verwijder")} (Del)`} data-motief-verwijder grijs={gekozenM.length ? null : t("stab.ui.b.kiesEerst")} onclick={verwijderMotieven} />
    {/if}
    <span class="streep"></span>
    {#if deel === "patronen"}
      <Knop icoon="studio" tip={`${t("stab.b.open")} (Enter)`} grijs={item ? null : kiesEerst} onclick={() => item && open(item)} />
      <Knop icoon="check-export" tip={t("stab.b.naarExport")} grijs={item ? null : kiesEerst} onclick={() => item && naarExport(item)} />
      <Knop icoon="copy" tip={t("stab.b.dupliceer")} grijs={item ? null : kiesEerst} onclick={() => item && doe(() => bib.dupliceer(item))} />
      <Knop icoon="rename" tip={`${t("stab.b.hernoem")} (F2)`} grijs={item ? null : kiesEerst} onclick={hernoem} />
      <Knop icoon="resize" tip={t("stab.studio.formaat.knop")} data-formaat-bib grijs={item ? null : kiesEerst} onclick={() => item && void openFormaat(item)} />
      <Knop icoon="delete" tip={`${t("stab.b.verwijder")} (Del)`} grijs={item ? null : kiesEerst} onclick={verwijder} />
      {#if bib.fs.toon}<Knop icoon="find_in_folder" tip={t("stab.b.toon")} grijs={item ? null : kiesEerst} onclick={() => item && bib.fs.toon?.(item.folder)} />{/if}
      <Knop icoon="schaar" tip={t("stab.b.knip")} grijs={item ? null : kiesEerst} onclick={() => item && (knip = item)} />
    {/if}
    <span class="ruimte"></span>
    {#if deel === "patronen"}
      <label class="zoekveld" data-tip={t("stab.b.zoek")}><Icoon naam="zoeken" maat={16} /><input type="search" bind:value={zoek} aria-label={t("stab.b.zoek")} /></label>
      <span class="uitklap">
        <button type="button" class="tknop" aria-haspopup="true" aria-expanded={open_ === "sort"} aria-label={t("stab.b.sorteer")} data-tip={`${t("stab.b.sorteer")}: ${t(`stab.b.sort.${sort}` as Sleutel)}`} onclick={() => (open_ = open_ === "sort" ? null : "sort")}><Icoon naam="sorteren" maat={16} /><span class="pijl">▾</span></button>
        {#if open_ === "sort"}<Dropdown regels={sorteerRegels} sluit={() => (open_ = null)} rechts />{/if}
      </span>
    {:else}
      <span class="uitklap">
        <button type="button" class="tknop" aria-haspopup="true" aria-expanded={open_ === "filter"} aria-label={t("stab.ui.b.filterTip")} data-tip={t("stab.ui.b.filterTip")} onclick={() => (open_ = open_ === "filter" ? null : "filter")}><Icoon naam="filter" maat={16} /><span class="pijl">▾</span></button>
        {#if open_ === "filter"}<Dropdown regels={filterRegels} sluit={() => (open_ = null)} rechts />{/if}
      </span>
    {/if}
  </div>

  <div class="inhoud">
    <div class="soort" role="tablist">
      <button role="tab" aria-selected={deel === "patronen"} onclick={() => (deel = "patronen")}><Icoon naam="patterns" maat={16} />{t("stab.b.patronen")}</button>
      <button role="tab" aria-selected={deel === "motieven"} onclick={() => (deel = "motieven")}><Icoon naam="motieven" maat={16} />{t("stab.b.motieven")}</button>
    </div>

    {#if deel === "patronen"}
      <!-- LG4: een lege bibliotheek en een leeg zoekresultaat zijn twee toestanden -->
      {#if geladen && !items.length}
        {#if zoek.trim()}
          <LegeToestand kop={vul(t("stab.b.nietsGevonden"), { zoek: zoek.trim() })} uitleg={t("stab.b.nietsGevondenUitleg")} />
        {:else}
          <LegeToestand kop={t("stab.b.leegKop")} uitleg={t("stab.b.leeg")} knop={{ naam: t("stab.ui.b.nieuwPatroon"), icoon: "new-document", doe: nieuwPatroon }} />
        {/if}
      {/if}
      <ul class="kaarten" aria-label={t("stab.b.patronen")}>
        {#each items as it (it.name)}
          <li>
            <div class="kaart" role="button" tabindex="0" class:gekozen={gekozen === it.name} onclick={() => (gekozen = it.name)} onkeydown={(e) => { if (e.target === e.currentTarget && (e.key === " " || e.key === "Enter")) { e.preventDefault(); gekozen = it.name; } }} ondblclick={() => open(it)} data-ontwerp={it.name} data-tip={`${t("stab.b.bewerkt")} ${datum(it.modified)}`}>
              <span class="mini">{@html miniatuur(it)}</span>
              <span class="tekst">
                <b>{it.title}</b>
                <StatusKeuze status={it.status} titel={it.title} kies={(s) => zetStatus(it, s)} />
                <span class="regel">{vul(t("stab.ui.b.regel"), { rug: String(it.spine), gaten: String(it.holes) })}</span>
              </span>
            </div>
          </li>
        {/each}
      </ul>
    {:else}
      <!-- LG4: nog geen motief, of een filter zonder treffer -->
      {#if !geladen}
        <!-- de lijst wordt nog gelezen: geen lege toestand -->
      {:else if !motieven.length}
        <LegeToestand kop={t("stab.b.motievenLeegKop")} uitleg={t("stab.b.motievenLeeg")} knop={{ naam: t("stab.b.importeerMotieven"), icoon: "import", doe: importeerMotieven }} />
      {:else if !motieven.some((m) => Motieven.past(m, filter))}
        <LegeToestand kop={t("stab.b.filterLeegKop")} uitleg={t("stab.b.filterLeeg")} />
      {/if}
      <ul class="kaarten" aria-label={t("stab.b.motieven")}>
        {#each motieven.filter((m) => Motieven.past(m, filter)) as m (m.pad)}
          <li>
            <div class="kaart motief" role="button" tabindex="0" class:gekozen={gekozenMotieven.includes(m.pad)} data-motief={m.stam} data-tip={m.problemen.length ? regel(m.problemen[0]!) : undefined}
              onclick={(e) => kiesMotief(m, e)}
              onkeydown={(e) => { if (e.target === e.currentTarget && (e.key === " " || e.key === "Enter")) { e.preventDefault(); kiesMotief(m, e); } }}
              oncontextmenu={(e) => { e.preventDefault(); if (!gekozenMotieven.includes(m.pad)) gekozenMotieven = [m.pad]; ctx = { x: e.clientX, y: e.clientY, m }; }}>
              <span class="mini">{@html motiefVoorbeeld(m)}</span>
              <span class="tekst">
                <b>{m.titel}</b>
                {#if m.geldig === true}<span data-tip={t("stab.b.geldig")}><Icoon naam="goed" maat={16} /></span>
                {:else}<span data-tip={m.geldig === null ? t("stab.b.onleesbaar") : t("stab.b.ongeldig")}><Icoon naam="fout" maat={14} accent /></span>{/if}
                <span class="regel">{statusNaam(m.status)}</span>
              </span>
              <span class="zweef" role="presentation" onclick={(e) => e.stopPropagation()}>
                <Knop icoon="studio" tip={t("stab.b.open")} maat={26} grijs={m.data ? null : t("stab.b.onleesbaar")} onclick={() => { if (m.data) { studio.openMotief(m.pad, m.data); openMotief(); } }} />
                <Knop icoon="row_of_copies" tip={t("stab.b.voorbeeld3")} maat={26} grijs={m.data ? null : t("stab.b.onleesbaar")} onclick={() => (voorbeeld = m)} />
                <Knop icoon="copy" tip={vul(t("stab.b.dupliceerConcept"), { status: statusNaam("draft") })} maat={26} grijs={m.data ? null : t("stab.b.onleesbaar")} onclick={() => doe(() => mot.dupliceerAlsConcept(m))} />
                <!-- MI1: in het open ontwerp; grijs met de reden als er geen bewerkbaar ontwerp open is -->
                <Knop icoon="insert_motif" tip={t("stab.studio.motiefInvoegen.inOntwerp")} maat={26} data-motief-invoegen={m.stam}
                  grijs={!m.data ? t("stab.b.onleesbaar") : m.geldig !== true ? t("stab.b.ongeldig") : studio.motiefInvoegenReden ? t(`stab.melding.motiefInvoegenReden.${studio.motiefInvoegenReden}` as Sleutel) : null}
                  onclick={() => { if (m.data) { studio.startMotiefInvoegen(m.data); openMotief(); } }} />
              </span>
            </div>
          </li>
        {/each}
      </ul>
    {/if}
    {#if melding}<Toast soort="info" tekst={melding} sluit={() => (melding = null)} />{/if}
  </div>

  <div class="statusbalk">
    <div class="hulp"><span>{deel === "patronen" ? (item ? item.title : t("stab.ui.b.dubbelklik")) : t("stab.ui.b.hover")}</span></div>
    <div data-tip={bib.root}><Icoon naam="map" maat={14} /><span class="pad">{bib.root}</span></div>
    <div>{deel === "patronen" ? `${items.length} ${t("stab.b.patronen").toLowerCase()}` : `${motieven.filter((x) => x.geldig).length} / ${motieven.length} ${t("stab.b.geldig")}`}</div>
  </div>
</div>

{#if voorbeeld && voorbeeld.data}
  <Dialoog titel={`${voorbeeld.titel} – ${t("stab.b.drieKopieen")}`} sluit={() => (voorbeeld = null)} breedte={900}>
    <div class="groot">{@html schetsSvg(expand(tinyPattern(voorbeeld.data, 3), 210), [0, 210], 4, true, false)}</div>
  </Dialoog>
{/if}

{#if formaat}<FormaatVenster patroon={formaat.patroon} toepassen={pasFormaat} sluit={() => (formaat = null)} />{/if}

{#if knip}
  <KnipVenster {bib} {mot} item={knip} sluit={async () => { knip = null; await ververs(); }} />
{/if}
{#if botsing}
  <Dialoog titel={t("stab.b.motiefToevoegen")} primair={t("stab.b.botsing.vervang")} doe={() => botsing?.antwoord("replace")} sluit={() => botsing?.antwoord("cancel")} breedte={420}>
    {#snippet links()}<button type="button" class="beide" onclick={() => botsing?.antwoord("both")}>{t("stab.b.botsing.beide")}</button>{/snippet}
    <p>{vul(t("stab.b.botsing.vraag"), { naam: botsing.naam })}</p>
  </Dialoog>
{/if}
{#if ctx}<span class="ctxanker"><Dropdown regels={ctxRegels} punt={{ x: ctx.x, y: ctx.y }} sluit={() => (ctx = null)} /></span>{/if}
{#if toetsenOpen}<SneltoetsenVenster sluit={() => (toetsenOpen = false)} />{/if}

<svelte:window onkeydown={toets} onpointerdown={(e) => { const el = e.target as HTMLElement; if (open_ && !el.closest?.(".uitklap")) open_ = null; if (ctx && !el.closest?.(".dropdown")) ctx = null; }} />

<style>
  .bib {
    display: flex;
    flex-direction: column;
    min-height: 0;
    height: 100%;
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
    overflow: hidden;
  }
  .streep {
    width: 1px;
    height: 18px;
    background: var(--rand);
    margin: 0 5px;
  }
  .ruimte {
    flex: 1;
  }
  .zoekveld {
    display: flex;
    align-items: center;
    gap: 6px;
    height: 26px;
    /* CT2: de rand van een veld; in licht zoals het was (TH9) */
    border: 1px solid var(--veld-rand);
    background: var(--papier);
    padding: 0 8px;
    width: 220px;
    color: var(--inkt-70);
  }
  .zoekveld input {
    border: 0;
    background: transparent;
    font: inherit;
    color: var(--inkt);
    flex: 1;
    min-width: 0;
    outline: none;
  }
  .uitklap {
    position: relative;
    margin-left: 4px;
  }
  .tknop {
    height: 26px;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    border: 1px solid var(--rand);
    background: var(--papier);
    color: var(--inkt);
    font: inherit;
    padding: 0 7px;
  }
  .pijl {
    font-size: 10px;
  }
  .inhoud {
    position: relative;
    flex: 1;
    min-height: 0;
    overflow: auto;
  }
  .soort {
    display: flex;
    gap: 2px;
    padding: 10px 16px;
    border-bottom: 1px solid var(--rand);
  }
  .soort button {
    display: flex;
    align-items: center;
    gap: 6px;
    height: 28px;
    padding: 0 10px;
    border: 1px solid var(--rand);
    background: var(--papier);
    color: var(--inkt);
    font: inherit;
    border-radius: 3px;
  }
  .soort button[aria-selected="true"] {
    background: var(--inkt);
    color: var(--papier);
    border-color: var(--inkt);
  }
  .kaarten {
    list-style: none;
    padding: 16px;
    margin: 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(208px, 1fr));
    gap: 14px;
  }
  .kaart {
    display: flex;
    flex-direction: column;
    width: 100%;
    text-align: left;
    background: var(--papier);
    color: var(--inkt);
    border: 1px solid var(--rand);
    padding: 0;
    font: inherit;
    position: relative;
    height: 100%;
  }
  .kaart.gekozen {
    outline: 2px solid var(--vermiljoen);
    outline-offset: -1px;
  }
  .mini {
    display: grid;
    place-items: center;
    height: 112px;
    background: var(--balk);
    border-bottom: 1px solid var(--rand);
    overflow: hidden;
    padding: 6px;
  }
  .mini :global(svg) {
    max-width: 100%;
    max-height: 100%;
    height: auto;
  }
  .tekst {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 2px 8px;
    align-items: center;
    padding: 8px 10px;
  }
  .tekst b {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .regel {
    color: var(--inkt-70);
    font-size: 12px;
    font-variant-numeric: tabular-nums;
  }
  /* 4.3: de knoppen van een motief verschijnen bij hover */
  .zweef {
    position: absolute;
    top: 6px;
    right: 6px;
    display: flex;
    gap: 2px;
    background: var(--papier);
    border: 1px solid var(--rand);
    padding: 2px;
    box-shadow: 0 2px 8px var(--schaduw);
    opacity: 0;
    transition: opacity 0.12s;
  }
  .kaart:hover .zweef,
  .kaart:focus-within .zweef {
    opacity: 1;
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
    min-width: 0;
  }
  .statusbalk > div {
    display: flex;
    align-items: center;
    gap: 5px;
    padding: 0 9px;
    border-right: 1px solid var(--rand);
    flex: none;
    min-width: 0;
  }
  .statusbalk > :last-child {
    border-right: 0;
  }
  .statusbalk .hulp {
    flex: 1;
    overflow: hidden;
  }
  .pad {
    max-width: 360px;
    overflow: hidden;
    text-overflow: ellipsis;
    direction: rtl;
  }
  .zacht {
    color: var(--inkt-70);
  }
  .beide {
    height: 28px;
    padding: 0 12px;
    border: 1px solid var(--rand);
    background: var(--papier);
    color: var(--inkt);
    font: inherit;
  }
  .ctxanker {
    position: fixed;
    left: 0;
    top: 0;
  }
  .groot :global(svg) {
    max-width: 100%;
    height: auto;
  }
</style>
