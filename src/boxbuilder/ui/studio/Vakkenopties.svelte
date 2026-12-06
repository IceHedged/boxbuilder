<script lang="ts">
  // Bouwplan 0.8.4, 6.4: de optiezone bij het gereedschap Vakken: rij erbij / weg, vakken ± (rij 1), draai,
  // gelijk verdelen en de methode. Dezelfde bewerkingen als het paneel Vakken (H12.3, H12.5); een bewerking die
  // V4 breekt, gaat niet door (de reden in de tooltip van het fout-icoon).
  import { staat } from "../staat.svelte";
  import Icoon from "../../../gedeeld/ui/raam/Icoon.svelte";
  import Keuzelijst from "../../../gedeeld/ui/raam/Keuzelijst.svelte";
  import { getal, vul, type Sleutel } from "../../../i18n";
  import { taal, t } from "../../../i18n/taal.svelte";
  import { bewerk, controleer, kanKruis, type Bewerking } from "../../kern/bouwstenen/vakindeling";
  import { standaardInstellingen, type Vakindeling } from "../../kern/ontwerp";
  import type { SegmentResultaat } from "../../kern/templates";
  import type { Ontwerp } from "../../kern/ontwerp";
  import { weigerTekst } from "../namen";
  import { isWeigering } from "../../kern/modulair/gereedschap";
  import { zetVakindeling } from "../../kern/modulair/plaats";

  let { id, segment }: { id: string; segment: SegmentResultaat } = $props();

  const o = $derived(staat.ontwerp);
  const vi = $derived(segment.vakindeling);
  let fout = $state<string | null>(null);

  function doe(op: Bewerking) {
    const nieuw = bewerk($state.snapshot(vi) as Vakindeling, op);
    const regels = { vmin: o.instellingen.vmin ?? standaardInstellingen.vmin, vmax: o.instellingen.vmax ?? standaardInstellingen.vmax };
    const p = controleer(nieuw, segment.netto, segment.maten.ts, regels)[0];
    if (p) {
      const g = (w: number) => getal(taal.huidig, w);
      fout = vul(t(`vakken.fout.${p.reden}` as Sleutel), { rij: String(p.rij + 1), vak: String(p.vak + 1), vmin: g(regels.vmin), vmax: g(regels.vmax) });
      return;
    }
    fout = null;
    // H27, MU1, MA7: de vakindeling van een modulaire ruimte staat in de boom; de kaders gelden (MR22)
    if (o.template === "modulair") {
      const na = zetVakindeling($state.snapshot(o) as Ontwerp, id, nieuw);
      if (isWeigering(na)) fout = weigerTekst(na);
      else staat.ontwerp = na;
      return;
    }
    o.segmenten ??= {};
    o.segmenten[id] = { ...(o.segmenten[id] ?? {}), vakindeling: nieuw };
  }
  $effect(() => {
    void id;
    fout = null;
  });
</script>

<span class="groep" data-vakopties>
  <button type="button" class="tknop" onclick={() => doe({ soort: "rij-erbij" })}>{t("vakken.rijErbij")}</button>
  <button type="button" class="tknop" disabled={vi.rijen.length < 2} onclick={() => doe({ soort: "rij-weg", rij: vi.rijen.length - 1 })}>{t("vakken.rijWeg")}</button>
  <span class="streep"></span>
  <button type="button" class="tknop" data-tip={vul(t("vakken.vakkenMin"), { n: "1" })} data-optie="vak-weg" onclick={() => doe({ soort: "vak-weg", rij: 0 })}>−</button>
  <span class="tal">{vi.rijen[0]?.vakken.length ?? 0}</span>
  <button type="button" class="tknop" data-tip={vul(t("vakken.vakkenPlus"), { n: "1" })} data-optie="vak-erbij" onclick={() => doe({ soort: "vak-erbij", rij: 0 })}>+</button>
  <span class="streep"></span>
  <button type="button" class="tknop" onclick={() => doe({ soort: "draai" })}>{t("vakken.draai")}</button>
  <button type="button" class="tknop" onclick={() => doe({ soort: "gelijk" })}>{t("vakken.gelijk")}</button>
  {#if kanKruis(vi, segment.netto, segment.maten.ts) || vi.methode === "kruis"}
  <Keuzelijst label={t("vakken.methode")} waarde={vi.methode} kies={(w) => doe({ soort: "methode", methode: w === "kruis" ? "kruis" : "doorlopend" })}
    opties={[{ waarde: "doorlopend", tekst: t("vakken.methode.doorlopend") }, { waarde: "kruis", tekst: t("vakken.methode.kruis") }]} />
  {/if}
  {#if fout}<span data-fout data-tip={fout} role="alert" aria-label={fout}><Icoon naam="fout" maat={16} accent /></span>{/if}
</span>

<style>
  .groep {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }
  .streep {
    width: 1px;
    height: 18px;
    background: var(--rand);
    margin: 0 4px;
  }
  .tal {
    min-width: 16px;
    text-align: center;
    font-variant-numeric: tabular-nums;
  }
</style>
