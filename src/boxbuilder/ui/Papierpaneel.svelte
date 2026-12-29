<script lang="ts">
  // Papierpaneel (H9.3): papiersoorten met vellen, papier per bekledingslaag, status en vel-indeling.
  import Getalveld from "./Getalveld.svelte";
  import { staat } from "./staat.svelte";
  import { getal, vul, type Sleutel } from "../../i18n";
  import { taal, t } from "../../i18n/taal.svelte";
  import type { Ontwerp, Papiersoort, Vel } from "../kern/ontwerp";
  import { palet, voegPapierToe, zorgVoorPalet } from "../kern/bekleding/palet";
  import type { Alternatief, PapierDeel, PapierResultaat, Reden } from "../kern/papier";
  import { plaatSleutel } from "../kern/bekleding/velnaam";
  import type { PapierPerVlak } from "../kern/bekleding/papier";
  import { namenMetRomp, vlakNaam } from "./namen";
  import { aftekeningen, opVel, type Aftekening } from "../kern/aftekenen";
  import { binnenPunt } from "../kern/polygoon";
  import { tekenAftekening, velTekens } from "../teken/aftekentekening";
  import { herzien } from "../kern/herzien";
  import { kiesEnSchrijf } from "./bestanden";
  import PapierMenu from "./PapierMenu.svelte";
  import Keuzelijst from "../../gedeeld/ui/raam/Keuzelijst.svelte";
  import Looprichtingkeuze from "./Looprichtingkeuze.svelte";
  import Kleurkiezer from "../../gedeeld/ui/raam/Kleurkiezer.svelte";
  import { bib, scanWeg, toonLade, vraagTegel } from "./bibliotheekopslag.svelte";
  import { regelVan, rekenMetHeleVellen, rekenMetVoorraad } from "../kern/papierlade";
  import { koppelLos, type BibliotheekVerschil } from "../kern/papierbibliotheek";
  import { paneelNaam, snijvelNaam } from "./uitslagnamen";

  // H6: aftekentekening per vel (of per deel zonder velmaat).
  let open = $state<string | null>(null);

  function aftekenTitel(r: PapierResultaat, a: Aftekening, i: number, totaal: number): string {
    const w = { soort: r.papier.naam, breedte: g(a.vel.breedte), hoogte: g(a.vel.hoogte) };
    if (r.status === "geen-maat") {
      const d = a.delen[0];
      // V733 (O-096-90): "uit een vel van ten minste …", zoals in de PDF
      return vul(t(herzien(staat.ontwerp) ? "afteken.deelTenMinste" : "afteken.deel"), { ...w, deel: d ? `${d.label} ${deelLaag(d.deel)} – ${paneelNaam(d.deel)}` : "" });
    }
    return vul(t("afteken.vel"), { ...w, nr: String(i + 1), totaal: String(totaal) });
  }

  function aftekenSvg(r: PapierResultaat, a: Aftekening, i: number, totaal: number): string {
    const namen = new Map(a.delen.map((d) => [d.label, snijvelNaam(`${deelLaag(d.deel)} – ${paneelNaam(d.deel)}`, d.deel)]));
    return tekenAftekening(
      a,
      {
        titel: aftekenTitel(r, a, i, totaal),
        vanafLinks: t("afteken.vanafLinks"),
        vanafBoven: t("afteken.vanafBoven"),
        controleblok: t("afteken.controleblok"),
        details: t("afteken.details"),
        recht: t("afteken.recht"),
        schuin: t("afteken.schuin"),
        inzetPunt: (x, y) => vul(t("afteken.inzetPunt"), { x, y }),
        gedeeldeSnee: (as, waarde, delen) => vul(t("afteken.gedeeldeSnee"), { as, waarde, delen }),
        gedeeldeSchuin: (x1, y1, x2, y2, delen) => vul(t("afteken.gedeeldeSchuin"), { x1, y1, x2, y2, delen }),
        snijSchuinNa: (a, b) => vul(t("handleiding.snijSchuinNa"), { a, b }),
        inzetAantal: (n, gespiegeld) => vul(t(gespiegeld ? "afteken.inzetGespiegeld" : "afteken.inzetAantal"), { n: String(n) }),
        legenda: [
          [t("afteken.snij"), "snij"],
          [t("afteken.vouw"), "vouw"],
          [t("afteken.naDrogen"), "naDrogen"],
          [r.papier.naam, "papier"],
        ],
        getal: g,
        deelnaam: (label) => namen.get(label) ?? label,
        // bouwplan 0.8.6, B5: de naam van een smalle strook ernaast (modulair, magneetdoos)
        // 0.9.7, V704 … V708, V728 … V732: dezelfde opmaak als in de PDF
        ...(herzien(staat.ontwerp) ? { naamBuiten: true, vrijVel: true, breekAf: r.papier.soort === "linnen", knipNaPlakken: t("afteken.knipNaPlakken"), tekens: velTekens(t) } : {}),
      },
      r.papier.kleur,
    );
  }

  async function bewaarAftekening(r: PapierResultaat, a: Aftekening, i: number, totaal: number) {
    try {
      await kiesEnSchrijf(aftekenSvg(r, a, i, totaal), aftekenTitel(r, a, i, totaal), "SVG", "svg", "image/svg+xml");
    } catch (e) {
      staat.fout = { kop: t("bestand.foutSchrijven"), regels: [String(e)] };
    }
  }

  let { resultaten }: { resultaten: PapierPerVlak[] } = $props();

  const o = $derived(staat.ontwerp);
  const g = (n: number) => getal(taal.huidig, n);
  // de kraagdoos houdt zijn laagnamen; de andere vlakken heten zoals hun vlak (H15.2)
  const laagNaam = (l: string) => {
    const tekst = t(`laag.${l}` as Sleutel);
    return tekst === `laag.${l}` ? vlakNaam(l) : tekst;
  };
  // 0.9.5 (V443, FP3): het vel van een ladeplank en van een frontplaat heet naar zijn plaat
  const deelLaag = (d: PapierDeel) => {
    const plaat = plaatSleutel(d);
    // RP5 (V592): bij meer rompen de romp ervoor
    return plaat ? (namenMetRomp({ blokken: [] })?.vlak(d.laag, () => t(plaat as Sleutel)) ?? t(plaat as Sleutel)) : laagNaam(d.laag);
  };
  const waarden = (w: Record<string, number | string> = {}) => Object.fromEntries(Object.entries(w).map(([k, v]) => [k, typeof v === "number" ? g(v) : v]));
  const methodeNaam = (m: string) => t(`methode.${m}` as Sleutel);

  // --- papiersoorten ---
  // H16.6, PS1: "Papier toevoegen" maakt een extra rol (Sierpapier 4 …)
  // PB13 (plan 0.8.2): "+ papiersoort" opent hetzelfde menu als het palet
  let menu = $state(false);
  function soortToevoegen() {
    staat.ontwerp = voegPapierToe(zorgVoorPalet($state.snapshot(staat.ontwerp) as Ontwerp)).ontwerp;
  }

  function soortVerwijderen(p: Papiersoort) {
    o.papiersoorten = (o.papiersoorten ?? []).filter((x) => x.id !== p.id);
    // H16.1: de vlakken van deze soort worden niet bekleed (papier leeg)
    o.bekleding = (o.bekleding ?? []).map((b) => (b.papier === p.id ? { ...b, papier: null } : b));
    if (staat.penseel === p.id) staat.penseel = null;
  }

  function velToevoegen(p: Papiersoort) {
    p.vellen.push({ breedte: 500, hoogte: 350, aantal: 1 });
  }

  function zetLooprichting(v: Vel, waarde: string) {
    if (waarde === "breedte" || waarde === "hoogte") v.looprichting = waarde;
    else delete v.looprichting;
  }

  // --- papierbibliotheek (plan 0.8.3, B7) ---
  /** PB25a: het papier staat in de bibliotheek: naam, kleur, soort en het eerste vel zijn alleen te lezen. */
  const uitBibliotheek = (p: Papiersoort) => !!regelVan(bib.regels, p.bibliotheek);

  // --- papierlade (H26.9) ---
  // PL5: de miniaturen
  $effect(() => {
    for (const p of palet(o)) vraagTegel(p.bibliotheek);
  });
  const mini = (p: Papiersoort) => (p.bibliotheek ? bib.urls[regelVan(bib.regels, p.bibliotheek)?.id ?? p.bibliotheek] : undefined);
  /** PL10: "1 × 290 × 410, 1 × 260 × 120" */
  const stukken = (v: { breedte: number; hoogte: number; aantal: number }[]) => v.map((x) => `${x.aantal} × ${g(x.breedte)} × ${g(x.hoogte)}`).join(", ");

  /** PB25a: "Bewerken in bibliotheek": de bibliotheek opent met het formulier van dit papier. */
  function bewerkInBibliotheek(p: Papiersoort) {
    bib.bewerkId = p.bibliotheek ?? null;
    bib.venster = "beheer";
  }

  /** PB25b: loskoppelen; Ctrl+Z (App) koppelt weer. */
  function loskoppelen(p: Papiersoort) {
    if (!p.bibliotheek) return;
    staat.losgekoppeld = { papier: p.id, bibliotheek: p.bibliotheek };
    staat.ontwerp = koppelLos($state.snapshot(staat.ontwerp) as Ontwerp, p.id);
  }

  /** PB25: "<naam>: gewijzigd in de papierbibliotheek (maat 300 × 400 → 320 × 400)." Eén regel per papier. */
  function veldWaarde(v: BibliotheekVerschil, w: string): string {
    if (v.veld === "soort") return t(w === "linnen" ? "papier.soortLinnen" : "papier.soortPapier");
    if (v.veld === "looprichting") return t(w === "breedte" ? "papier.lr.breedte" : w === "hoogte" ? "papier.lr.hoogte" : "papier.lr.geen");
    // PL6: een vel dat vervalt of er pas bij komt
    if (v.veld === "maat" && !w) return t("papier.geenMaat");
    if (v.veld === "maat") return w.split(" × ").map((x) => g(Number(x))).join(" × ");
    return w;
  }
  const bibMeldingen = $derived.by(() => {
    const per = new Map<string, string[]>();
    for (const v of staat.bibVerschillen ?? []) {
      const lijst = per.get(v.papier) ?? [];
      lijst.push(`${t(`bib.veld.${v.veld}` as Sleutel)} ${veldWaarde(v, v.oud)} → ${veldWaarde(v, v.nieuw)}`);
      per.set(v.papier, lijst);
    }
    return [...per].map(([naam, wat]) => vul(t("bib.gewijzigdInBibliotheek"), { naam, wat: wat.join("; ") }));
  });

  // --- teksten ---
  function redenTekst(r: Reden): string {
    const w: Record<string, string> = {};
    for (const [k, v] of Object.entries(r)) {
      if (typeof v === "number") w[k] = g(v);
      else if (k === "laag") w[k] = laagNaam(String(v));
      else if (k === "methode" || k === "van" || k === "naar") w[k] = methodeNaam(String(v));
      else if (k === "verlaagd") w[k] = v ? t("papier.verlaagdKort") : "";
      else if (Array.isArray(v)) w[k] = v.join(", ");
      else w[k] = String(v);
    }
    return vul(t(`reden.${r.code}` as Sleutel), w);
  }

  function alternatiefTekst(a: Alternatief): string {
    const w: Record<string, string> = {};
    for (const [k, v] of Object.entries(a)) {
      w[k] = typeof v === "number" ? g(v) : k === "laag" ? laagNaam(String(v)) : String(v);
    }
    return vul(t(`alternatief.${a.code}` as Sleutel), w);
  }

  function statusTekst(r: PapierResultaat): string {
    const tekst = t(`status.${r.status}` as Sleutel);
    return r.speling !== undefined ? `${tekst} · ${vul(t("papier.speling"), { speling: g(r.speling) })}` : tekst;
  }
</script>

<div class="papier">
  <section>
    <h2>{t("papier.soorten")}</h2>
    {#if bib.ladeFout}<p class="op" role="alert">{t("bib.ladeFout")}</p>{/if}
    {#if bibMeldingen.length}
      <!-- PB25: verschillen met de bibliotheek bij het openen; sluiten met × -->
      <div class="bibmelding" role="status" data-testid="bib-gewijzigd">
        <div>{#each bibMeldingen as m (m)}<p>{m}</p>{/each}</div>
        <button class="klein" aria-label={t("bib.sluiten")} data-tip={t("bib.sluiten")} onclick={() => (staat.bibVerschillen = null)}>×</button>
      </div>
    {/if}
    <div class="soorten">
      {#each palet(o) as p (p.id)}
        {@const vast = uitBibliotheek(p)}
        {@const regel = regelVan(bib.regels, p.bibliotheek)}
        {@const lade = regel?.lade}
        <div class="soort" class:vast data-soort={p.id}>
          <div class="kop">
            {#if mini(p)}
              <!-- PB16: miniatuur van de scan; de kleur blijft te wijzigen (voor de PDF, B5) -->
              <img class="mini" src={mini(p)} alt="" />
            {/if}
            <!-- PB25a: bij een bibliotheekpapier alleen te lezen (grijs) -->
            <Kleurkiezer waarde={p.kleur} kies={(k) => (p.kleur = k)} label={t("papier.kleur")} grijs={vast} />
            <input class="naam" type="text" bind:value={p.naam} aria-label={t("papier.naam")} readonly={vast} data-testid="soort-naam" />
            <!-- F3: linnen is een papiersoort -->
            <Keuzelijst waarde={p.soort ?? "papier"} label={t("papier.soortKeuze")} grijs={vast} kies={(w) => (p.soort = w as "papier" | "linnen")}
              opties={[{ waarde: "papier", tekst: t("papier.soortPapier") }, { waarde: "linnen", tekst: t("papier.soortLinnen") }]} />
            <!-- PS1: de vaste rollen van het palet blijven; alleen extra rollen gaan weg -->
            {#if !p.palet}<button class="klein" onclick={() => soortVerwijderen(p)}>{t("papier.verwijderen")}</button>{/if}
          </div>
          {#if p.bibliotheek}
            <div class="rij bibrij">
              {#if lade}
                <!-- PL8: wijzigen doe je in de papierlade -->
                <span class="noot">{t("bib.uitLade")}</span>
                <button class="klein" data-testid="toon-lade" onclick={() => void toonLade()}>{t("bib.tonen")}</button>
              {:else if vast}
                <span class="noot">{t("bib.uitBibliotheek")}</span>
                <button class="klein" data-testid="bewerk-in-bib" onclick={() => bewerkInBibliotheek(p)}>{t("bib.bewerkInBibliotheek")}</button>
              {/if}
              <button class="klein" data-testid="loskoppelen" onclick={() => loskoppelen(p)}>{t("bib.loskoppelen")}</button>
            </div>
          {/if}
          {#if regel && lade}
            <!-- PL10: wat er ligt; zonder de knop verandert het aantal vellen niet -->
            <div class="rij bibrij" data-testid="voorraad">
              {#if lade.voorraad === null}
                <span class="noot">{t("bib.nietGeteld")}</span>
              {:else if lade.voorraad.length === 0}
                <span class="op" role="status">{t("bib.op")}</span>
              {:else}
                <span class="noot">{vul(t("bib.inLade"), { stukken: stukken(lade.voorraad) })}</span>
                <button class="klein" data-testid="reken-voorraad" onclick={() => (staat.ontwerp = rekenMetVoorraad($state.snapshot(staat.ontwerp) as Ontwerp, p.id, regel))}>{t("bib.rekenVoorraad")}</button>
              {/if}
              {#if p.uitVoorraad}
                <button class="klein" data-testid="reken-heel" onclick={() => (staat.ontwerp = rekenMetHeleVellen($state.snapshot(staat.ontwerp) as Ontwerp, p.id, regel))}>{t("bib.rekenHeel")}</button>
              {/if}
            </div>
          {/if}
          {#if p.bibliotheek && bib.geladen && scanWeg(p.bibliotheek)}
            <!-- PR7, B4: de scan ontbreekt (ander pc); 3D toont de kleur -->
            <p class="geen" data-testid="scan-weg">{t("bib.nietGevonden")}</p>
          {/if}
          {#if p.soort === "linnen"}
            <!-- K15: linnen op rol (breedte; de app geeft de lengte) of op vel met een eigen maat -->
            <div class="vel" data-testid={`rol-${p.id}`}>
              <label><input type="radio" name={`rol-${p.id}`} checked={p.rol !== undefined} onchange={() => { p.rol = 1000; p.vellen = []; }} /> {t("papier.rol")}</label>
              <label><input type="radio" name={`rol-${p.id}`} checked={p.rol === undefined} onchange={() => { delete p.rol; }} /> {t("papier.vel")}</label>
              {#if p.rol !== undefined}
                <Getalveld id={`${p.id}-rol`} label={t("papier.rolBreedte")} waarde={p.rol} onwijzig={(w) => w !== undefined && (p.rol = w)} />
              {/if}
            </div>
          {/if}
          {#if p.vellen.length === 0 && p.rol === undefined}
            <p class="geen">{t("papier.vel")}: {t("papier.geenMaat")}</p>
          {/if}
          {#each p.vellen as v, i (i)}
            <!-- PL6, PL10: een eigen vel bij een onbekende velmaat en de stukken uit de lade zijn te wijzigen -->
            {@const velVast = vast && i === 0 && !(lade && (p.uitVoorraad || lade.velOnbekend))}
            <div class="vel">
              <span class="label">{t("papier.vel")}</span>
              <Getalveld id={`${p.id}-v${i}-b`} label="" waarde={v.breedte} uit={velVast} onwijzig={(w) => w !== undefined && (v.breedte = w)} />
              <span>×</span>
              <Getalveld id={`${p.id}-v${i}-h`} label="" waarde={v.hoogte} uit={velVast} onwijzig={(w) => w !== undefined && (v.hoogte = w)} />
              <label class="aantal">
                <input type="number" min="1" step="1" value={v.aantal}
                  oninput={(e) => { const n = Math.floor(Number(e.currentTarget.value)); if (n >= 1) v.aantal = n; }} />
                ×
              </label>
              <Keuzelijst waarde={v.looprichting ?? ""} grijs={velVast} kies={(w) => zetLooprichting(v, w)} label={t("papier.looprichting")} tip={t("papier.looprichting")}
                opties={[
                  { waarde: "", tekst: t("papier.lr.geen") },
                  { waarde: "breedte", tekst: t("papier.lr.breedte") },
                  { waarde: "hoogte", tekst: t("papier.lr.hoogte") },
                ]} />
              {#if !velVast}<button class="klein" onclick={() => p.vellen.splice(i, 1)} aria-label={t("papier.verwijderen")}>×</button>{/if}
            </div>
          {/each}
          {#if p.rol === undefined}
            <button class="klein" onclick={() => velToevoegen(p)}>{t("papier.velToevoegen")}</button>
          {/if}
          <!-- SM21 (H5.1): schuine delen samen plaatsen; ontbreekt = aan -->
          <label class="samen" data-tip={t("indeling.samenPlaatsenUitleg")}>
            <input type="checkbox" data-testid={`samen-${p.id}`} checked={p.samenPlaatsen !== false}
              onchange={(e) => { if (e.currentTarget.checked) delete p.samenPlaatsen; else p.samenPlaatsen = false; }} />
            {t("indeling.samenPlaatsen")}
          </label>
        </div>
      {/each}
    </div>
    <div class="rij">
      <span class="anker">
        <button aria-haspopup="menu" aria-expanded={menu} onclick={() => (menu = !menu)}>{t("papier.soortToevoegen")}</button>
        {#if menu}<PapierMenu onkleur={soortToevoegen} onbibliotheek={() => (bib.venster = "kies")} sluit={() => (menu = false)} />{/if}
      </span>
      <!-- PB6: de bibliotheek beheren -->
      <button onclick={() => (bib.venster = "beheer")} data-testid="bib-openen">{t("bib.openen")}</button>
    </div>
  </section>

  <section>
    <h2>{t("papier.status")}</h2>
    {#each resultaten as r (r.papier.id)}
      <div class="resultaat">
        <h3>
          <span class="stip" style:background={r.papier.kleur}></span>
          {r.papier.naam}
          <span class={`status ${r.status}`}>{statusTekst(r)}</span>
        </h3>
        {#if r.keuzes.length === 0}
          <p class="geen">{t("papier.geenLagen")}</p>
        {/if}
        <ul class="keuzes">
          {#each r.keuzes as k (k.laag)}
            <li>
              {laagNaam(k.laag)}: {methodeNaam(k.optie.methode)}
              {#if k.optie.o !== undefined}<span class="maat">o {g(k.optie.o)} · f {g(k.optie.f ?? 0)}</span>{/if}
            </li>
          {/each}
        </ul>
        {#if herzien(o) && r.keuzes.length}
          <!-- H27.23, LP1 (V309: alleen de kaarten van HERZIEN): de looprichting per papierdeel -->
          <p class="sub">{t("looprichting.kop")}</p>
          <ul class="looprichting" data-testid={`looprichting-${r.papier.id}`}>
            {#each r.keuzes.flatMap((k) => k.optie.delen) as d (d.id)}
              <Looprichtingkeuze sleutel={d.id} naam={`${d.label ?? ""} ${deelLaag(d)} – ${paneelNaam(d)}`.trim()} app={"appLooprichting" in d ? (d.appLooprichting ?? null) : d.looprichting} />
            {/each}
          </ul>
        {/if}
        {#each r.redenen as reden, i (i)}<p class="reden">{redenTekst(reden)}</p>{/each}
        {#each r.meldingen as m, i (i)}<p class="reden">⚠ {vul(t(`melding.${m.code}` as Sleutel), waarden(m.waarden))}</p>{/each}
        {#each r.alternatieven as a, i (i)}<p class="alternatief">→ {alternatiefTekst(a)}</p>{/each}

        {#if r.status === "geen-maat" && r.kleinsteVellen.length > 0}
          <p class="sub">{t("papier.kleinsteVel")}</p>
          <ul class="keuzes">
            {#each r.kleinsteVellen as k (k.deel.id)}
              <li>{deelLaag(k.deel)} – {paneelNaam(k.deel)}: {g(k.breedte)} × {g(k.hoogte)} mm</li>
            {/each}
          </ul>
          {#if r.minimaleVelmaat}
            <p class="sub">{vul(t("papier.minimaleVelmaat"), { breedte: g(r.minimaleVelmaat.breedte), hoogte: g(r.minimaleVelmaat.hoogte) })}</p>
          {/if}
        {/if}

        <div class="vellen">
          {#each r.vellen as v, vi (vi)}
            <figure>
              <!-- IN2: de vel-indeling is een vel: altijd licht, lijnen en tekst in --vel-inkt -->
              <svg viewBox={`-2 -2 ${v.vel.breedte + 4} ${v.vel.hoogte + 4}`} style:width={`${(v.vel.breedte + 4) * 0.6}px`}>
                <rect x="0" y="0" width={v.vel.breedte} height={v.vel.hoogte} style:fill="var(--vel)" style:stroke="var(--vel-inkt)" stroke-width="1" />
                {#each v.plaatsingen as p (p.id)}
                  {@const uit = p.deel.uitslag}
                  {@const d = p.draai ?? (p.gedraaid ? 90 : 0)}
                  {@const mid = uit ? opVel(binnenPunt(uit.contour), uit, p.x, p.y, d) : { x: p.x + p.b / 2, y: p.y + p.h / 2 }}
                  <!-- SM13: draai 0, 90, 180 of 270 (zoals opVel) -->
                  <g transform={`translate(${p.x + (d === 90 ? p.deel.h : d === 180 ? p.deel.b : 0)} ${p.y + (d === 180 ? p.deel.h : d === 270 ? p.deel.b : 0)}) rotate(${d})`}>
                    {#if uit}
                      <path d={uit.contour.map((q, i) => `${i ? "L" : "M"}${q.x} ${q.y}`).join(" ") + " Z"}
                        fill={r.papier.kleur} fill-opacity="0.55" style:stroke="var(--vel-inkt)" stroke-width="0.6" />
                    {:else}
                      <rect width={p.deel.b} height={p.deel.h} fill={r.papier.kleur} fill-opacity="0.55" style:stroke="var(--vel-inkt)" stroke-width="0.6" />
                    {/if}
                  </g>
                  <text x={mid.x} y={mid.y} font-size="9" text-anchor="middle" dominant-baseline="middle" style:fill="var(--vel-inkt)">{paneelNaam(p.deel)}</text>
                {/each}
              </svg>
              <figcaption>{g(v.vel.breedte)} × {g(v.vel.hoogte)} · {vul(t("papier.speling"), { speling: g(v.speling) })}</figcaption>
            </figure>
          {/each}
        </div>

        {#if r.status !== "past-niet"}
          {@const lijst = aftekeningen(r)}
          {#if lijst.length > 0}
            <p class="sub">{t("afteken.titel")}</p>
            <ul class="afteken">
              {#each lijst as a, i (i)}
                {@const sleutel = `${r.papier.id}-${i}`}
                <li>
                  <span>{aftekenTitel(r, a, i, lijst.length)}</span>
                  <button class="klein" onclick={() => (open = open === sleutel ? null : sleutel)}>
                    {open === sleutel ? t("afteken.verberg") : t("afteken.bekijk")}
                  </button>
                  <button class="klein" onclick={() => bewaarAftekening(r, a, i, lijst.length)}>{t("afteken.opslaan")}</button>
                  {#if open === sleutel}
                    <div class="aftekening">{@html aftekenSvg(r, a, i, lijst.length)}</div>
                  {/if}
                </li>
              {/each}
            </ul>
          {/if}
        {/if}
      </div>
    {/each}
  </section>
</div>

<style>
  .papier {
    height: 100%;
    overflow-y: auto;
    padding: 1rem 1.25rem;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
    font-size: 0.85rem;
  }
  h2 {
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--inkt-55);
    margin: 0 0 0.5rem;
  }
  h3 {
    font-size: 0.9rem;
    margin: 0 0 0.3rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  .soorten {
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
    margin-bottom: 0.5rem;
  }
  .soort,
  .resultaat {
    /* U1 (TH6): een kader met velden, knoppen en tekst is een UI-vlak, geen vel; de vellen erin zijn --vel (IN2) */
    background: var(--papier);
    border: 1px solid var(--rand);
    padding: 0.6rem;
  }
  .resultaat + .resultaat {
    margin-top: 0.6rem;
  }
  .kop {
    display: flex;
    gap: 0.5rem;
    align-items: center;
    margin-bottom: 0.4rem;
  }
  .rij {
    display: flex;
    gap: 0.4rem;
    flex-wrap: wrap;
  }
  .bibmelding {
    display: flex;
    gap: 0.5rem;
    align-items: flex-start;
    justify-content: space-between;
    padding: 0.4rem 0.6rem;
    margin-bottom: 0.5rem;
    background: var(--verm-zacht);
    border: 1px solid var(--rand);
    font-size: 0.8rem;
  }
  .bibmelding p {
    margin: 0;
  }
  .op {
    margin: 0;
    color: var(--vermiljoen);
    font-size: 0.8rem;
  }
  .soort.vast .naam {
    color: var(--inkt-55);
    background: var(--hover);
  }
  .bibrij {
    gap: 0.4rem;
    align-items: center;
    flex-wrap: wrap;
  }
  .mini {
    width: 1.6rem;
    height: 1.6rem;
    object-fit: cover;
    border: 1px solid var(--rand);
  }
  .naam {
    flex: 1;
    font: inherit;
    padding: 0.2rem 0.35rem;
    /* CT2: de rand van een invoerveld; in licht --rand, zoals het was (TH9) */
    border: 1px solid var(--veld-rand);
    border-radius: 3px;
  }
  .samen {
    display: flex;
    align-items: center;
    gap: 0.3rem;
    margin-top: 0.3rem;
    font-size: 0.85em;
  }
  .vel {
    display: flex;
    align-items: center;
    gap: 0.35rem;
    margin-bottom: 0.3rem;
    flex-wrap: wrap;
  }
  .vel :global(.veld) {
    grid-template-columns: 0 5rem 1.8rem;
    gap: 0.2rem;
  }
  .label {
    color: var(--inkt-70);
  }
  .aantal input {
    width: 3rem;
    font: inherit;
  }
  button.klein {
    font-size: 0.75rem;
    padding: 0.15rem 0.45rem;
  }
  .geen,
  .noot,
  .sub {
    color: var(--inkt-55);
    margin: 0.2rem 0;
    font-size: 0.8rem;
  }
  .vast {
    color: var(--inkt-55);
  }
  .stip {
    width: 0.8rem;
    height: 0.8rem;
    border-radius: 50%;
    border: 1px solid var(--inkt-30);
    display: inline-block;
  }
  .status {
    font-size: 0.75rem;
    font-weight: normal;
    padding: 0.1rem 0.45rem;
    border-radius: 999px;
    background: var(--hover);
  }
  .status.past {
    background: var(--hover);
    color: var(--inkt);
  }
  .status.krap {
    background: var(--verm-zacht);
    color: var(--vermiljoen);
  }
  .status.past-niet {
    background: var(--verm-zacht);
    color: var(--vermiljoen);
  }
  .keuzes {
    margin: 0.2rem 0;
    padding-left: 1.1rem;
  }
  .looprichting {
    list-style: none;
    margin: 0.2rem 0;
    padding-left: 0.4rem;
  }
  .maat {
    color: var(--inkt-55);
    margin-left: 0.4rem;
  }
  .reden,
  .alternatief {
    margin: 0.15rem 0;
  }
  .alternatief {
    color: var(--inkt-70);
  }
  .vellen {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    margin-top: 0.5rem;
  }
  figure {
    margin: 0;
  }
  figure svg {
    display: block;
    max-width: 100%;
    height: auto;
  }
  .afteken {
    list-style: none;
    padding: 0;
    margin: 0.2rem 0;
  }
  .afteken li {
    display: flex;
    flex-wrap: wrap;
    gap: 0.4rem;
    align-items: center;
    margin-bottom: 0.3rem;
  }
  .aftekening {
    flex-basis: 100%;
    border: 1px solid var(--rand);
  }
  .aftekening :global(svg) {
    display: block;
    width: 100%;
    height: auto;
  }
  figcaption {
    font-size: 0.75rem;
    color: var(--inkt-70);
    margin-top: 0.2rem;
  }
</style>
