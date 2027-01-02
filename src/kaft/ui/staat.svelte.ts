// KaftCraft: de staat van het scherm. Het ontwerp (`S`) is een gewoon object dat nooit ter plaatse verandert: elke
// wijziging geeft een nieuw object, zodat ongedaan maken (KC:UI3) het oude kan terugzetten. Alles wat uit het ontwerp
// volgt (maten, doos, vlakken, meldingen) rekent de kern.
import { regelVan } from "../../boxbuilder/kern/papierlade";
import type { PapierRegel } from "../../boxbuilder/kern/papierbibliotheek";
import { bib } from "../../boxbuilder/ui/bibliotheekopslag.svelte";
import { taal, t } from "../../i18n/taal.svelte";
import type { Sleutel } from "../../i18n";
import { type Instance, type Patroon } from "../../stab/kern/patroon";
import { write } from "../../stab/kern/reeks";
import { leesKaft, materialenVan, schrijfDoos, schrijfKaft, type Kaftleesresultaat } from "../kern/bestand";
import { boekmaat, doosinvoer, draadmaten, maakDoos, teDik, type Kaftdoos } from "../kern/doos";
import { buis, draadpaden } from "../kern/draadloop";
import { garenVan, type Garen } from "../kern/garen";
import { instVan, kadogireVan, matenVan, metPatroon, passendeBreedte, type Kaftmaten } from "../kern/maten";
import { GRENZEN, isOptioneel, isStofdeel, KANTEN, nieuwKaftontwerp, stofVan, type Dooslaag, type Doosmodel, type Kaftontwerp, type Kant, type Stof, type Stofdeel } from "../kern/ontwerp";
import { klem } from "../kern/omslag";
import { plaatvlakken, reliefmeldingen, reliefvlakken, type Plaatvlak, type Reliefvlak } from "../kern/reliefvlakken";
import { pasOpVlakken } from "../kern/reliefbewerken";
import { bewaarBreedte, leesBreedte } from "../../koppeling/boekdoos";
import { bewaarMaterialen, leesMaterialen } from "./opslag";

/** KC:KB18: boek in doos, boek los, doos los. */
export type Blik = "samen" | "boek" | "doos";
export type Rail = Kant | "doos";
export type Penseel = { soort: "stof" | "garen"; id: string } | { soort: "gum" };
export type Filter = "alles" | "papier" | "linnen" | "origami" | "garen";
export type Melding = { soort: "info" | "waarschuwing" | "fout"; tekst: string };
export const DELEN = ["voor", "achter", "strook", "kado", "hoek", "garen", "schut", "blok"] as const;
/** KC:UI3: zoveel stappen kan de gebruiker terug. */
export const STAPPEN = 100;
/** Snel na elkaar in hetzelfde veld (ms) is één stap. */
const SAMEN = 600;

const k = (s: string, w?: Record<string, string>) => t(`kaft.${s}` as Sleutel, w);

/** Rekent alleen opnieuw als de sleutel anders is; geeft anders hetzelfde object terug. */
function onthoud<T>(): (sleutel: string, maak: () => T) => T {
  let oud: { sleutel: string; waarde: T } | null = null;
  return (sleutel, maak) => (oud?.sleutel === sleutel ? oud : (oud = { sleutel, waarde: maak() })).waarde;
}

export class Kaftstaat {
  S = $state.raw<Kaftontwerp>(null!);
  garens = $state.raw<Garen[]>([]);
  // ── wat niet in het bestand staat (KC:BS3) ──
  blik = $state<Blik>("boek");
  /** De doos hoort bij het ontwerp zodra de gebruiker haar een keer zag. */
  doosAan = $state(false);
  /** Het gekozen deel: een deel van het boek, "d:<vlak>" van de doos, of "relief". */
  sel = $state<string>("voor");
  /** Het gekozen vlak voor reliëf, en de gekozen vormen (één of meer). */
  rv = $state("voor");
  rs = $state.raw<number[]>([]);
  reliefHoog = $state(false);
  penseel = $state.raw<Penseel | null>(null);
  /** Het deel onder het penseel. */
  boven = $state<string | null>(null);
  filter = $state<Filter>("alles");
  zoek = $state("");
  open = $state<string[]>(["relief", "omslag", "voor", "strook", "kado", "hoek"]);
  maten = $state(false);
  raster = $state(true);
  melding = $state.raw<Melding | null>(null);
  /** Teller: het gekozen deel licht even op. */
  flits = $state(0);
  /** Slepen aan een pijl: grovere driehoeken, en één stap in de geschiedenis. */
  sleept = $state(false);
  /** KC:RL9: hoe diep de bekleding komt, per vlak (komt uit 3D). */
  diepst = $state.raw<Record<string, number>>({});

  // ── het bestand en de geschiedenis ──
  pad = $state<string | null>(null);
  private bewaard = $state("");
  private verleden = $state.raw<Kaftontwerp[]>([]);
  private toekomst = $state.raw<Kaftontwerp[]>([]);
  private laatste = { veld: "", tijd: 0 };
  private voorSlepen: Kaftontwerp | null = null;

  // ── wat uit het ontwerp volgt ──
  private memo = { inst: onthoud<Instance>(), stappen: onthoud<number>(), draad: onthoud<{ grens: number[]; lengte: number }>(), doos: onthoud<Kaftdoos | null>() };
  private patroonNr = new WeakMap<object, number>();
  private teller = 0;
  private nrVan(p: object): number {
    let n = this.patroonNr.get(p);
    if (n === undefined) this.patroonNr.set(p, (n = ++this.teller));
    return n;
  }
  garen = $derived.by(() => garenVan(this.garens, this.S.garen));
  private dikte = $derived(this.garen?.dikte ?? 0.8);
  inst = $derived.by(() => this.memo.inst(`${this.nrVan(this.S.patroon)}|${this.S.maat}|${this.S.verborgen}`, () => instVan(this.S)));
  m: Kaftmaten = $derived.by(() => matenVan(this.S, this.inst, this.dikte));
  naaistappen = $derived.by(() => this.memo.stappen(`${this.nrVan(this.S.patroon)}|${this.S.maat}`, () => write(this.inst).length));
  private draad = $derived.by(() => {
    const d = draadmaten(this.m);
    return this.memo.draad(JSON.stringify([this.nrVan(this.S.patroon), this.S.maat, this.S.verborgen, d]), () => {
      const D = draadpaden(this.inst, d);
      const pos = buis(D.paden, d.d / 2, 40).pos;
      const g = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
      for (let i = 0; i < pos.length; i++) {
        const as = i % 3;
        g[as] = Math.min(g[as]!, pos[i]!);
        g[as + 3] = Math.max(g[as + 3]!, pos[i]!);
      }
      return { grens: g, lengte: D.lengte };
    });
  });
  draadlengte = $derived(this.draad.lengte);
  maat = $derived.by(() => boekmaat(this.S, this.m, this.draad.grens));
  /** KC:KB17: de doos volgt het boek. null = de doos past niet bij deze maten. */
  doos: Kaftdoos | null = $derived.by(() => {
    if (this.blik === "boek" && !this.doosAan) return null;
    const in_ = doosinvoer(this.S, this.m, this.maat, this.regel);
    return this.memo.doos(JSON.stringify([in_, this.maat.lo, bib.versie, taal.huidig]), () => {
      try {
        return { ...maakDoos(in_, this.regel, taal.huidig), maat: this.maat };
      } catch (e) {
        console.error(e);
        return null;
      }
    });
  });
  platen: Plaatvlak[] = $derived(this.doos ? plaatvlakken(this.doos) : []);
  private bron = $derived({ S: this.S, m: this.m, platen: this.platen });
  /** De vlakken die nu te zien zijn; en alle vlakken, voor de export. */
  vlakken: Reliefvlak[] = $derived.by(() => reliefvlakken(this.bron, { boek: this.blik !== "doos", doos: this.blik !== "boek" }, taal.huidig));
  alleVlakken: Reliefvlak[] = $derived.by(() => reliefvlakken(this.bron, { boek: true, doos: this.doosAan }, taal.huidig));
  vlak = $derived(this.vlakken.find((q) => q.id === this.rv) ?? this.vlakken.find((q) => q.doos && !q.doos.binnen && /^(K3|P3)$/.test(q.doos.blok)) ?? this.vlakken[0] ?? null);
  /** KC:RL15: de gekozen vormen op dit vlak. */
  vormen = $derived(this.S.relief.filter((r) => r.vlak === this.vlak?.id && this.rs.includes(r.id)));

  gewijzigd = $derived(schrijfKaft(this.S) !== this.bewaard);
  kanTerug = $derived(this.verleden.length > 0);
  kanOpnieuw = $derived(this.toekomst.length > 0);

  /** De meldingen in de statusbalk. */
  meldingen: string[] = $derived.by(() => {
    const { S, m, blik } = this;
    const uit: string[] = [];
    if (blik !== "doos") {
      uit.push(...m.fout);
      // KC:KR1
      if (KANTEN.some((q) => S.sch[q].soort !== "geen" && m.strook[q] < m.e.y_max + 3)) uit.push("strookkort");
      if (S.kado && kadogireVan(S, m.H).T < 3) uit.push("kadoDun");
      if (S.kado && S.kD < 10) uit.push("kadoKort");
    }
    if (blik !== "boek") {
      if (!this.doos) uit.push("doosFout");
      else if (teDik(this.doos)) uit.push("teDik"); // KC:KD9
    }
    uit.push(...reliefmeldingen(S, this.vlakken, this.diepst));
    return uit.map((c) => k(`melding.${c}`));
  });

  /** KC:GA1, KC:KD6: het papier bij een nummer, uit de papierbibliotheek en de Papierlade. */
  regel = (id: string | null | undefined): PapierRegel | undefined => regelVan(bib.regels, id ?? undefined);

  constructor(patroon: Patroon, garens: Garen[]) {
    this.garens = garens;
    this.begin(nieuwKaftontwerp(patroon, undefined, leesMaterialen()));
  }

  // ── openen ─────────────────────────────────────────────────────────────────────────────────────────────────────

  private begin(S: Kaftontwerp): void {
    this.S = S;
    this.verleden = [];
    this.toekomst = [];
    this.bewaard = schrijfKaft(S);
    this.pad = null;
    this.rs = [];
    this.sel = "voor";
    this.rv = "voor";
    this.penseel = null;
    this.laatste.veld = "";
  }
  /** KC:KR11, KC:KR12, KC:KS4, KC:KS5: een nieuw ontwerp voor een patroon. */
  nieuw(patroon: Patroon, maat?: number, dikte?: number, doos?: Doosmodel): void {
    let S = nieuwKaftontwerp(patroon, maat, leesMaterialen());
    if (dikte !== undefined) S = { ...S, T: klem(dikte, ...GRENZEN.T) };
    if (doos) S = { ...S, doos: { ...S.doos, soort: doos } };
    const bewaard = leesBreedte(patroon, S.maat);
    const W = bewaard !== null ? klem(bewaard, ...GRENZEN.W) : passendeBreedte(S, instVan(S), garenVan(this.garens, S.garen)?.dikte ?? 0.8);
    this.begin({ ...S, W });
  }
  /** KC:BS7: een bestand dat niet te lezen is, laat het ontwerp op het scherm staan. */
  laad(tekst: string, pad: string | null): Kaftleesresultaat {
    const r = leesKaft(tekst);
    if (!r.ok) return r;
    this.begin(r.ontwerp);
    this.doosAan = this.blik !== "boek" || Object.keys(r.ontwerp.doos.lagen).length > 0 || r.ontwerp.relief.some((v) => v.vlak.includes("/"));
    this.pad = pad;
    return r;
  }
  tekst = () => schrijfKaft(this.S);
  isBewaard(pad: string | null): void {
    this.bewaard = schrijfKaft(this.S);
    this.pad = pad ?? this.pad;
  }
  /** KC:KB19: de doos als .boxbuilder-bestand. */
  doosTekst(): string | null {
    this.doosAan = true;
    return this.doos && schrijfDoos(this.S, this.doos, this.platen);
  }

  // ── wijzigen ───────────────────────────────────────────────────────────────────────────────────────────────────

  /** Eén wijziging. Hetzelfde `veld` snel na elkaar (typen, slepen aan een schuif) is één stap. */
  zet(deel: Partial<Kaftontwerp>, veld = ""): void {
    const oud = this.S;
    let S: Kaftontwerp = { ...oud, ...deel };
    if (JSON.stringify({ ...S, patroon: 0 }) === JSON.stringify({ ...oud, patroon: 0 }) && S.patroon === oud.patroon) return;
    this.S = S;
    // KC:RL16: de vormen blijven op hun vlak. Twee keer: een verhoogde vorm verandert zelf de maten (KC:KR10).
    if (!this.sleept && S.relief.length)
      for (let i = 0; i < 2; i++) {
        const relief = pasOpVlakken(S.relief, this.alleVlakken);
        if (relief === S.relief) break;
        this.S = S = { ...S, relief };
      }
    if (!this.sleept) {
      const nu = Date.now();
      if (!veld || veld !== this.laatste.veld || nu - this.laatste.tijd > SAMEN) this.verleden = [...this.verleden.slice(1 - STAPPEN), oud];
      this.laatste = { veld, tijd: nu };
      this.toekomst = [];
    }
    if (deel.mat || deel.garen !== undefined || deel.achterZelfde !== undefined) bewaarMaterialen(materialenVan(S));
  }
  /** KC:UI3: slepen is één stap. */
  beginSlepen(): void {
    this.sleept = true;
    this.voorSlepen = this.S;
  }
  eindeSlepen(): void {
    const voor = this.voorSlepen;
    this.sleept = false;
    this.voorSlepen = null;
    this.laatste.veld = "";
    if (!voor || voor === this.S) return;
    this.verleden = [...this.verleden.slice(1 - STAPPEN), voor];
    this.toekomst = [];
    if (voor.W !== this.S.W) this.bewaarBreedte();
    const relief = pasOpVlakken(this.S.relief, this.alleVlakken);
    if (relief !== this.S.relief) this.S = { ...this.S, relief };
  }
  ongedaan(): void {
    const S = this.verleden.at(-1);
    if (!S || this.sleept) return;
    this.toekomst = [...this.toekomst, this.S];
    this.verleden = this.verleden.slice(0, -1);
    this.terugNaar(S);
  }
  opnieuw(): void {
    const S = this.toekomst.at(-1);
    if (!S || this.sleept) return;
    this.verleden = [...this.verleden, this.S];
    this.toekomst = this.toekomst.slice(0, -1);
    this.terugNaar(S);
  }
  private terugNaar(S: Kaftontwerp): void {
    this.S = S;
    this.laatste.veld = "";
    this.rs = this.rs.filter((id) => S.relief.some((r) => r.id === id));
  }

  private bewaarBreedte(): void {
    bewaarBreedte(this.S.patroon.name, this.S.maat, this.S.W);
  }
  zetBreedte(W: number): void {
    this.zet({ W }, "W");
    if (!this.sleept) this.bewaarBreedte();
  }
  /** KC:KR12: een ander patroon of een andere rugmaat. */
  zetPatroon(patroon: Patroon, maat: number): void {
    let S = metPatroon(this.S, patroon, maat, this.dikte);
    const eigen = maat === this.S.maat ? null : leesBreedte(patroon, maat);
    if (eigen !== null) S = { ...S, W: klem(eigen, ...GRENZEN.W) };
    this.zet(S);
  }
  zetMat(deel: Stofdeel, nieuw: Partial<Stof>, veld = ""): void {
    this.zet({ mat: { ...this.S.mat, [deel]: { ...this.S.mat[deel], ...nieuw } } }, veld);
  }
  /** KC:KD5: het papier op een vlak van de doos; null = kaal, undefined = weer zoals het boek. */
  zetLaag(vlak: string, laag: Dooslaag | null | undefined): void {
    const { [vlak]: _, ...rest } = this.S.doos.lagen;
    this.zet({ doos: { ...this.S.doos, lagen: laag === undefined ? rest : { ...rest, [vlak]: laag } } });
  }
  zetDoos(nieuw: Partial<Kaftontwerp["doos"]>, veld = ""): void {
    this.zet({ doos: { ...this.S.doos, ...nieuw } }, veld);
  }
  zetBlik(b: Blik): void {
    this.blik = b;
    if (b !== "boek") this.doosAan = true;
    if (b === "doos" && !this.sel.startsWith("d:") && this.sel !== "relief") this.sel = "d:kast.buiten";
    if (b === "boek" && this.sel.startsWith("d:")) this.sel = "voor";
    if (b === "doos" && this.penseel?.soort === "garen") this.penseel = null;
    if (b === "doos" && this.filter === "garen") this.filter = "alles";
    if (!this.vlakken.some((q) => q.id === this.rv)) this.rs = [];
  }

  // ── kiezen en het penseel ──────────────────────────────────────────────────────────────────────────────────────

  meld(tekst: string, soort: Melding["soort"] = "info"): void {
    this.melding = { soort, tekst };
  }
  naamVan(deel: string): string {
    return deel.startsWith("d:") ? (this.doos?.vlakken.find((v) => `d:${v.id}` === deel)?.naam ?? "") : k(`deel.${deel}`);
  }
  kies(deel: string): void {
    this.sel = deel;
    this.rs = [];
    if (deel === "voor" || deel === "achter") this.rv = deel;
    if (deel === "garen") this.filter = "garen";
    else if (this.filter === "garen") this.filter = "alles";
    if (!this.open.includes(deel)) this.open = [...this.open, deel];
    this.flits++;
  }
  /** KC:KP1: hetzelfde papier nog een keer = penseel weg. */
  pak(p: Penseel | null): void {
    const zelfde = p && this.penseel && p.soort === this.penseel.soort && (p.soort === "gum" || p.id === (this.penseel as { id?: string }).id);
    this.penseel = zelfde ? null : p;
    this.boven = null;
  }
  /** KC:KP5: het papier dat nu op een deel ligt. */
  opDeel(deel: string): Penseel | null {
    if (deel === "garen") return this.garen ? { soort: "garen", id: this.garen.id } : null;
    const id = deel.startsWith("d:") ? this.doos?.vlakken.find((v) => `d:${v.id}` === deel)?.papier : isStofdeel(deel) ? stofVan(this.S, deel).id : null;
    return id ? { soort: "stof", id } : null;
  }
  /** KC:KP2: de papieren van dit ontwerp, in vaste volgorde: toets 1 tot en met 9. */
  gebruikt = $derived.by((): PapierRegel[] => {
    const { S } = this;
    const ids: (string | null)[] = this.blik === "doos" ? [] : (["voor", "achter", ...(["strook", "kado", "hoek"] as const).filter((q) => S[q]), "schut"] as Stofdeel[]).map((q) => stofVan(S, q).id);
    if (this.blik !== "boek" && this.doos) ids.push(...this.doos.vlakken.map((v) => v.papier));
    const uit: PapierRegel[] = [];
    for (const id of ids) {
      const r = this.regel(id);
      if (r && !uit.includes(r)) uit.push(r);
    }
    return uit.slice(0, 9);
  });

  /** KC:KB20, KC:KP1–KC:KP7: het penseel op een deel. Geeft false als het deel dit niet neemt (met een melding). */
  verf(deel: string, p: Penseel | null = this.penseel): boolean {
    if (!p) return false;
    const nee = (s: string) => {
      this.meld(k(`penseel.${s}`), "waarschuwing");
      return false;
    };
    const linnen = p.soort === "stof" && this.regel(p.id)?.soort === "linnen";
    if (deel.startsWith("d:")) {
      const v = this.doos?.vlakken.find((q) => `d:${q.id}` === deel);
      if (!v) return false;
      if (p.soort === "garen") return nee("nietGaren");
      if (v.linnen && !linnen) return nee("alleenLinnen"); // KC:KP4
      this.zetLaag(v.id, p.soort === "gum" ? null : { id: p.id, draai: v.draai });
    } else if (p.soort === "garen") {
      // KC:KP7: garen hoort bij de binding, waar je ook klikt
      this.zet({ garen: p.id });
      deel = "garen";
    } else if (deel === "garen") return nee("nietOpGaren");
    else if (deel === "blok" || !isStofdeel(deel)) return nee("nietBlok");
    else if (p.soort === "gum") {
      if (!isOptioneel(deel)) return nee("nietGum"); // KC:KP3
      this.zet({ [deel]: false });
    } else {
      // KC:KP6: met het penseel krijgt het achterplat een eigen papier
      const los = deel === "achter" && this.S.achterZelfde;
      const mat = { ...this.S.mat, [deel]: { ...stofVan(this.S, deel), id: p.id } };
      this.zet({ mat, ...(los ? { achterZelfde: false } : {}), ...(isOptioneel(deel) ? { [deel]: true } : {}) });
    }
    this.sel = deel;
    this.rs = [];
    this.boven = null;
    this.flits++;
    return true;
  }
}
