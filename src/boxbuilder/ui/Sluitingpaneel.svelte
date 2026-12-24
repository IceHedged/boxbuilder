<script lang="ts">
  // H13, SG4–SG6 (plan 0.5, Y4): paneel "Sluiting": de plaats van elke sluiting en elk lusje, met een slotje als
  // de plaats versleept (vastgezet) is; "Automatisch" = terug naar S3 (of het midden van het front).
  import { staat } from "./staat.svelte";
  import { getal } from "../../i18n";
  import { taal, t } from "../../i18n/taal.svelte";
  import { templateInfo, type TemplateResultaat } from "../kern/templates";
  import { PEN } from "../kern/bouwstenen/sluiting";
  import Keuzelijst from "../../gedeeld/ui/raam/Keuzelijst.svelte";
  import { FOLIE_STANDAARD, MAGNEET_LIJST, MAGNEET_STANDAARD, magneetVan, sleepMagneet } from "../kern/bouwstenen/magneet";
  import type { Magneet, Sluiting } from "../kern/ontwerp";
  import { BASIS } from "../kern/modulair/basis";
  import { meerRompen } from "../kern/modulair/rompen";
  import { schuiven } from "../kern/modulair/schuiven";
  import { vul } from "../../i18n";

  let { resultaat, symmetrie = $bindable(true) }: { resultaat: TemplateResultaat; symmetrie?: boolean } = $props();

  const o = $derived(staat.ontwerp);
  const g = (w: number) => getal(taal.huidig, Math.round(w * 10) / 10);
  const s = $derived(resultaat.sluiting);
  const lades = $derived((resultaat.lades ?? []).filter((l) => l.id !== "deksel"));

  // SP3, SP4 (plan 0.8.2, C): keuze "Pen en lus" / "Geen sluitpennen" als de template dat aangeeft (O4)
  const keuze = $derived(!!templateInfo(o.template).sluitingKeuze);
  const geen = $derived(o.sluiting?.aantal === 0);
  function zetGeen(aan: boolean) {
    if (aan) {
      // SP4: aantal 0, geen versleepte plaatsen
      o.sluiting = { ...(o.sluiting ?? { penLengte: PEN.lengte }), aantal: 0 };
      delete o.sluiting.posities;
    } else {
      o.sluiting = { ...(o.sluiting ?? { penLengte: PEN.lengte }), aantal: "auto" };
    }
  }

  function automatisch() {
    if (o.sluiting) delete o.sluiting.posities;
  }

  // H28 (bouwplan 0.8.5, MM10): de magneetsluiting van de Magneetdoos.
  // H28.12, PN1 (bouwplan 0.9, ronde 0.9.0): ook "Pen en lus"; H28.13, MF1: het paar "folie + folie".
  // MG17, MU40 (bouwplan 0.8.7): ook de modulaire doos met de basis Magneetdoos (de sluiting gaat mee naar de basis)
  const magneetdoos = $derived(o.template === "magneetdoos" || (o.template === "modulair" && !!o.modulair && BASIS[o.modulair.basis].template === "magneetdoos"));
  const m = $derived(resultaat.magneet);
  const soort = $derived(o.sluiting?.soort ?? "magneet");
  const basis = (): Sluiting => ({ ...(o.sluiting ?? { aantal: "auto", penLengte: PEN.lengte }) });
  // MG1: de soort; "geen" bewaart de magneet en de plaatsen niet weg
  // PN1, PN2: met pen en lus volgt het aantal S3 (automatisch) en zijn de plaatsen die van de rand; bij een andere
  // soort vervallen de versleepte plaatsen van pen en lus
  function zetSoort(x: "magneet" | "pen" | "geen") {
    const nieuw: Sluiting = { ...basis(), soort: x };
    if (x === "pen") nieuw.aantal = "auto";
    if (x === "pen" || soort === "pen") delete nieuw.posities;
    o.sluiting = nieuw;
  }
  function zetMagneet(deel: Partial<Magneet>, losVanPlaats = false) {
    const nieuw: Magneet = { ...magneetVan(o.sluiting), ...deel };
    // MG13: een andere magneet of een ander aantal paren: terug naar automatisch
    if (losVanPlaats) delete nieuw.plaatsen;
    // MF2: `opPapier` staat alleen bij folie in het bestand, en alleen als het aan staat
    if (nieuw.paar !== "folie" || !nieuw.opPapier) delete nieuw.opPapier;
    o.sluiting = { ...basis(), soort: "magneet", magneet: nieuw };
  }
  // MF1 (V257): bij folie is b de breedte (10) en d de dikte (0,5); terug naar een magneet: de standaard (MG4)
  function zetPaar(w: Magneet["paar"]) {
    const was = magneetVan(o.sluiting).paar;
    if (w === "folie") {
      if (was !== "folie") zetMagneet({ vorm: "blok", l: FOLIE_STANDAARD.b, b: FOLIE_STANDAARD.b, d: FOLIE_STANDAARD.d, paar: "folie" }, true);
    } else if (was === "folie") {
      const { vorm, l, b, d } = MAGNEET_STANDAARD;
      zetMagneet({ vorm, l, b, d, paar: w }, true);
      if (o.sluiting) o.sluiting = { ...o.sluiting, aantal: "auto" };
    } else zetMagneet({ paar: w });
  }
  const folie = $derived(m?.paar === "folie");
  // MF1: de dikte van de folie is vrij te geven (0,3 … 1,5); de kast volgt (MF1a)
  function zetFolieDikte(waarde: number) {
    if (!Number.isFinite(waarde)) return;
    zetMagneet({ d: Math.min(1.5, Math.max(0.3, Math.round(waarde * 10) / 10)) });
  }
  // MG4: de keuzelijst
  const lijstNaam = (x: Pick<Magneet, "vorm" | "l" | "b" | "d">) => `${t(`magneet.vorm.${x.vorm}`)} ${x.vorm === "schijf" ? `Ø ${g(x.l)} × ${g(x.d)}` : `${g(x.l)} × ${g(x.b)} × ${g(x.d)}`}`;
  const gekozen = $derived(m ? MAGNEET_LIJST.findIndex((x) => x.vorm === m.vorm && x.l === m.l && x.b === m.b && x.d === m.d) : -1);
  function zetAantal(waarde: string) {
    const s2: Sluiting = { ...basis(), soort: "magneet", aantal: waarde === "auto" ? "auto" : Number(waarde) };
    if (s2.magneet) {
      s2.magneet = { ...s2.magneet };
      delete s2.magneet.plaatsen;
    }
    o.sluiting = s2;
  }
  // MG12: een getypte plaats is vastgezet; de kern bewaakt de grenzen (MG6) en de symmetrie
  function zetPlaats(i: number, as: "x" | "y", waarde: number) {
    if (!m || !Number.isFinite(waarde)) return;
    const doel = { ...m.plaatsen[i]!, [as]: waarde };
    zetMagneet({ plaatsen: sleepMagneet(m.plaatsen, i, doel, m.grenzen, { symmetrie: m.symmetrisch, fijn: true }) });
  }
  // RP5 (0.9.6, stap D; V581): bij meer rompen heet een lusje naar zijn lade en haar romp ("Romp links · Lade 3"), niet
  // naar het pad; een lade met een knop of een halve maan heeft geen lusje en staat er niet. Eén romp: zoals altijd (G22)
  const rompNamen = $derived.by(() => {
    if (o.template !== "modulair" || !meerRompen(o)) return null;
    return new Map(
      schuiven(o, resultaat).map((x) => {
        const romp = x.romp ? vul(t(x.romp.sleutel), { n: String(x.romp.nummer ?? "") }) : "";
        const naam = x.nummer ? `${t(x.sleutel)} ${x.nummer}` : t(x.sleutel);
        return [x.id, romp ? `${romp} · ${naam}` : naam] as const;
      }),
    );
  });
  function lusjeAutomatisch(id: string) {
    if (!o.lusjes) return;
    delete o.lusjes[id];
    if (Object.keys(o.lusjes).length === 0) delete o.lusjes;
  }
</script>

{#if s || keuze || magneetdoos || Object.keys(o.lusjes ?? {}).length > 0}
  <section class="sluiting" data-testid="sluitingpaneel">
    <h2>{t("sluitingpaneel.titel")}</h2>
    {#if keuze}
      <div class="keuze" role="radiogroup" aria-label={t("sluitingpaneel.titel")}>
        <label class="vink"><input type="radio" name="sluiting-keuze" checked={!geen} onchange={() => zetGeen(false)} data-testid="sluiting-pen-en-lus" /> {t("sluitingpaneel.penEnLus")}</label>
        <label class="vink"><input type="radio" name="sluiting-keuze" checked={geen} onchange={() => zetGeen(true)} data-testid="sluiting-geen" /> {t("sluitingpaneel.geen")}</label>
      </div>
    {/if}
    {#if magneetdoos}
      <!-- H28, MG1 en H28.12, PN1: de soort staat boven de plaatsen -->
      <div class="keuze" role="radiogroup" aria-label={t("sluitingpaneel.soort")}>
        <label class="vink"><input type="radio" name="sluiting-soort" checked={soort === "magneet"} onchange={() => zetSoort("magneet")} data-testid="sluiting-soort-magneet" /> {t("sluitingpaneel.soortMagneet")}</label>
        <!-- H28.12, PN1: pen en lus op de Magneetdoos -->
        <label class="vink"><input type="radio" name="sluiting-soort" checked={soort === "pen"} onchange={() => zetSoort("pen")} data-testid="sluiting-soort-pen" /> {t("sluitingpaneel.penEnLus")}</label>
        <label class="vink"><input type="radio" name="sluiting-soort" checked={soort === "geen"} onchange={() => zetSoort("geen")} data-testid="sluiting-soort-geen" /> {t("sluitingpaneel.soortGeen")}</label>
      </div>
    {/if}
    {#if s}
      <p class="plaatsen" data-testid="sluiting-plaatsen">
        {#if s.vastgezet}<span data-tip={t("sluitingpaneel.vast")} data-testid="sluiting-slot">🔒</span>{/if}
        {t("sluitingpaneel.plaatsen")}: {s.posities.map(g).join(", ")} mm
      </p>
      <label class="vink"><input type="checkbox" bind:checked={symmetrie} /> {t("sluitingpaneel.symmetrie")}</label>
      {#if s.vastgezet}<button class="klein" onclick={automatisch}>{t("sluitingpaneel.automatisch")}</button>{/if}
      <p class="uitleg">{t("sluitingpaneel.uitleg")}</p>
    {/if}
    {#if magneetdoos}
      <!-- H28, MG1: soort; MG4: magneet; MG3: paar; MG12, MG13: plaats per paar; MG7: tussenlaag -->
      {#if m && folie}
        <!-- H28.13, MF1: paar folie + folie: één strook op de voorwand en één in de voorklep; MF2: op het papier -->
        <div class="rij"><span>{t("sluitingpaneel.paar")}</span>
          <Keuzelijst testid="sluiting-paar" waarde={m.paar} label={t("sluitingpaneel.paar")} kies={(w) => zetPaar(w as Magneet["paar"])}
            opties={[{ waarde: "magneet", tekst: t("sluitingpaneel.paarMagneet") }, { waarde: "staal", tekst: t("sluitingpaneel.paarStaal") }, { waarde: "folie", tekst: t("sluitingpaneel.paarFolie") }]} />
        </div>
        <p class="plaatsen" data-testid="sluiting-strook">{t("sluitingpaneel.strook")}: 2 × {g(m.l)} × {g(m.b)} mm</p>
        <div class="rij">
          <label>{t("sluitingpaneel.folieDikte")} <input type="number" step="0.1" min="0.3" max="1.5" value={m.d} onchange={(e) => zetFolieDikte(e.currentTarget.valueAsNumber)} data-testid="sluiting-folie-dikte" /></label>
          <label>{#if m.vastgezet}<span data-tip={t("sluitingpaneel.vast")}>🔒</span>{/if} {t("sluitingpaneel.hoogte")} <input type="number" step="1" value={m.plaatsen[0]?.y} onchange={(e) => zetPlaats(0, "y", e.currentTarget.valueAsNumber)} /></label>
        </div>
        <label class="vink"><input type="checkbox" checked={!!m.opPapier} onchange={(e) => zetMagneet({ opPapier: e.currentTarget.checked })} data-testid="sluiting-op-papier" /> {t("sluitingpaneel.opPapier")}</label>
        {#if m.vastgezet}<button class="klein" onclick={() => zetMagneet({}, true)}>{t("sluitingpaneel.automatisch")}</button>{/if}
        <p class="plaatsen" data-testid="sluiting-tussenlaag">{t("sluitingpaneel.tussenlaag")}: {g(m.tussenlaag)} mm</p>
        <p class="uitleg">{t(m.opPapier ? "sluitingpaneel.uitlegFolieOpPapier" : "sluitingpaneel.uitlegFolie")}</p>
      {:else if m}
        <div class="rij"><span>{t("sluitingpaneel.magneet")}</span>
          <Keuzelijst waarde={String(gekozen)} label={t("sluitingpaneel.magneet")} kies={(w) => { const x = MAGNEET_LIJST[Number(w)]; if (x) zetMagneet({ ...x }, true); }}
            opties={[...(gekozen < 0 ? [{ waarde: "-1", tekst: lijstNaam(m) }] : []), ...MAGNEET_LIJST.map((x, i) => ({ waarde: String(i), tekst: lijstNaam(x) }))]} />
        </div>
        <div class="rij"><span>{t("sluitingpaneel.paar")}</span>
          <Keuzelijst testid="sluiting-paar" waarde={m.paar} label={t("sluitingpaneel.paar")} kies={(w) => zetPaar(w as Magneet["paar"])}
            opties={[{ waarde: "magneet", tekst: t("sluitingpaneel.paarMagneet") }, { waarde: "staal", tekst: t("sluitingpaneel.paarStaal") }, { waarde: "folie", tekst: t("sluitingpaneel.paarFolie") }]} />
        </div>
        <div class="rij"><span>{t("sluitingpaneel.aantalParen")}</span>
          <Keuzelijst waarde={String(o.sluiting?.aantal ?? "auto")} label={t("sluitingpaneel.aantalParen")} kies={zetAantal}
            opties={[{ waarde: "auto", tekst: t("sluitingpaneel.automatisch") }, ...[1, 2, 3].map((n) => ({ waarde: String(n), tekst: String(n) }))]} />
        </div>
        {#each m.plaatsen as p, i (i)}
          <div class="rij">
            <span>{#if m.vastgezet}<span data-tip={t("sluitingpaneel.vast")}>🔒</span>{/if} {t("sluitingpaneel.paarNr").replace("{n}", String(i + 1))}</span>
            <label>{t("sluitingpaneel.vanLinks")} <input type="number" step="1" value={p.x} onchange={(e) => zetPlaats(i, "x", e.currentTarget.valueAsNumber)} /></label>
            <label>{t("sluitingpaneel.hoogte")} <input type="number" step="1" value={p.y} onchange={(e) => zetPlaats(i, "y", e.currentTarget.valueAsNumber)} /></label>
          </div>
        {/each}
        <label class="vink"><input type="checkbox" checked={m.symmetrisch} onchange={(e) => zetMagneet({ symmetrisch: e.currentTarget.checked })} /> {t("sluitingpaneel.symmetrisch")}</label>
        {#if m.vastgezet}<button class="klein" onclick={() => zetMagneet({}, true)}>{t("sluitingpaneel.automatisch")}</button>{/if}
        <p class="plaatsen" data-testid="sluiting-tussenlaag">{t("sluitingpaneel.tussenlaag")}: {g(m.tussenlaag)} mm</p>
        <p class="uitleg">{t("sluitingpaneel.uitlegMagneet")}</p>
      {/if}
    {/if}
    {#each lades.filter((l) => o.lusjes?.[l.id] !== undefined && !(rompNamen && l.zonderLusje)) as l (l.id)}
      <p class="plaatsen" data-lusje={l.id}>🔒 {rompNamen ? `${rompNamen.get(l.id) ?? ""} · ${t("sluitingpaneel.lusje").toLowerCase()}` : `${t("sluitingpaneel.lusje")} ${l.id}`}: {g(o.lusjes![l.id]!)} mm
        <button class="klein" onclick={() => lusjeAutomatisch(l.id)}>{t("sluitingpaneel.automatisch")}</button></p>
    {/each}
  </section>
{/if}

<style>
  .sluiting {
    display: flex;
    flex-direction: column;
    gap: 0.3rem;
    font-size: 0.85rem;
  }
  h2 {
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--inkt-55);
    margin: 0 0 0.2rem;
  }
  .plaatsen {
    margin: 0;
  }
  .uitleg {
    margin: 0;
    font-size: 0.75rem;
    color: var(--inkt-55);
  }
  .vink {
    font-size: 0.8rem;
    color: var(--inkt-70);
  }
  .keuze {
    display: flex;
    gap: 0.8rem;
  }
  .rij {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.8rem;
  }
  .rij input[type="number"] {
    width: 4.2rem;
  }
  .klein {
    font-size: 0.75rem;
    align-self: flex-start;
  }
</style>
