// Handleiding samenstellen (bouwplan M7): titelpagina met stuklijst, bouwstappen 1–9 en de
// aftekentekeningen, als SVG-pagina's (A4 liggend). Geen DOM; de PDF wordt gemaakt in pdf.ts.
import { getal, vertaal, vul, type Sleutel, type Taal } from "../../i18n";
import { aftekeningen } from "../kern/aftekenen";
import type { Maten } from "../kern/maten";
import type { Ontwerp } from "../kern/ontwerp";
import { lagenVan, type PapierResultaat } from "../kern/papier";
import { bouwStappen, maakStuklijst } from "../kern/stappen";
import { tekenAftekening } from "../teken/aftekentekening";
import { tegelsMetInhoud, verdeelInTegels } from "../kern/tegels";
import { inhoudVan, overzichtSvg, tegelSvg, type TegelTeksten } from "../teken/tegel";
import { snijoverzichtPagina, stapPagina, stapPaginaH20, tekstVan, titelPagina, voorbladTemplate, type HandleidingTeksten, type Inzet, type Kleuren, type PapierInfo, type VlakInfo } from "../teken/handleiding";
import { alleVlakken, toewijzing } from "../kern/bekleding/toewijzing";
import { berekenPapier } from "../kern/bekleding/papier";
import { context, handleidingBlokken, handleidingVlakken, handleidingStappen, stapBlokken, werkstukBlokken } from "../kern/handleiding";
import { eigenBlokken } from "../kern/onderdelen";
import { standVan } from "../kern/stand";
import { vlakIndexen, type VlakIndexen } from "../kern/zicht";
import { inzettenVan, vouwInzetten } from "./inzetten";
import { vouwreeks } from "../kern/bekleding/vouwreeks";
import type { Uitslagdeel } from "../kern/uitslag";
import { berekenTemplate, kaartNaam } from "../kern/templates";
import { pasOnderdelenToe } from "../kern/vrij/vertaal";
import { grijsbordKeuze, grijsbordPerDikte, STANDAARD_FORMATEN, type Grijsbordformaat, type GrijsbordInstelling } from "../kern/kartonindeling";
import { standaardInstellingen } from "../kern/ontwerp";
import type { LinnenScharnier } from "../kern/scharnieren";
import { snijoverzicht } from "../kern/snijoverzicht";
import { effectieveStuklijst, type Stuklijst } from "../kern/stuklijst";
import type { TemplateResultaat } from "../kern/templates";

/** P7: keuze in het exportvenster: aftekentekening, print 1:1 of beide. */
export interface Exportkeuze {
  aftekening: boolean;
  print: boolean;
}

export interface Handleiding {
  paginas: { titel: string; svg: string; formaat?: "staand" | "liggend" }[];
  /** Papiersoorten die niet passen: daarvoor ontbreekt de aftekentekening. */
  pastNiet: string[];
}

export function teksten(taal: Taal): HandleidingTeksten {
  return {
    t: (sleutel, waarden) => vul(vertaal(taal, sleutel as Sleutel), waarden ?? {}),
    g: (n) => getal(taal, n),
  };
}

export function maakHandleiding(
  ontwerp: Ontwerp,
  maten: Maten,
  papier: PapierResultaat[],
  taal: Taal,
  keuze: Exportkeuze = { aftekening: true, print: false },
): Handleiding {
  const tk = teksten(taal);
  const kleuren: Kleuren = {};
  const groep = { "buiten-bak": "bak", "buiten-deksel": "deksel", kraag: "kraag", binnenbodem: "binnenbodem" } as const;
  for (const b of ontwerp.bekleding ?? []) {
    const kleur = ontwerp.papiersoorten?.find((p) => p.id === b.papier)?.kleur;
    if (!kleur) continue;
    for (const laag of lagenVan(b.vlakken)) if (laag in groep) kleuren[groep[laag as keyof typeof groep]] = kleur;
  }
  const bakKeuze = papier.flatMap((r) => r.keuzes).find((k) => k.laag === "buiten-bak");
  const methodeBak = bakKeuze?.optie.methode === "band" ? "band" : "kruis";
  const stappen = bouwStappen(maten, methodeBak);
  const lijst = maakStuklijst(maten, papier);

  const inhoud: { titel: string; maak: (voet: string) => string; formaat?: "staand" | "liggend" }[] = [];
  // P7: de print 1:1 is een eigen hoofdstuk, na de aftekentekeningen
  const print: typeof inhoud = [];
  inhoud.push({ titel: ontwerp.naam, maak: (voet) => titelPagina(ontwerp.naam, maten, lijst, tk, voet) });
  for (const stap of stappen) {
    inhoud.push({
      titel: `${stap.nummer}. ${tk.t(stap.kop)}`,
      maak: (voet) => stapPagina(stap, maten, kleuren, kleuren.bak ?? "#7fb3d5", tk, voet, stap.tafereel === "bekleed" ? kraagdoosVouw(ontwerp, bakKeuze, kleuren.bak ?? "#7fb3d5", tk) : undefined),
    });
  }
  // H6: aftekentekening per vel (of per deel zonder velmaat).
  const papierDeel = papierPaginas(papier, tk, keuze);
  inhoud.push(...papierDeel.inhoud);
  print.push(...papierDeel.print);
  const pastNiet = papierDeel.pastNiet;
  inhoud.push(...print);
  const totaal = inhoud.length;
  return {
    paginas: inhoud.map((p, i) => ({
      titel: p.titel,
      svg: p.maak(tk.t("handleiding.voet", { naam: ontwerp.naam, n: String(i + 1), totaal: String(totaal) })),
      ...(p.formaat ? { formaat: p.formaat } : {}),
    })),
    pastNiet,
  };
}

/** H23 (VR1, 3.4): de vouwreeks van bak.buiten van de kraagdoos (P1, kruis) voor stap 5. */
function kraagdoosVouw(ontwerp: Ontwerp, keuze: { optie: { delen: { uitslag?: Uitslagdeel }[] } } | undefined, kleur: string, tk: HandleidingTeksten): Inzet[] | undefined {
  if (!keuze) return undefined;
  const r = berekenTemplate(ontwerp);
  const vlak = r.bekleding.find((v) => v.id === "bak.buiten");
  if (!vlak) return undefined;
  const zijden = vlakIndexen(vlak, r.blokken);
  const skelet = r.blokken.filter((b) => b.groep === "bak");
  const fases = vouwreeks(vlak, keuze.optie.delen.map((d) => d.uitslag).filter((u): u is Uitslagdeel => u !== undefined), skelet, { t: ontwerp.instellingen.t ?? 2, zijden });
  return vouwInzetten(fases, "boven-voor-rechts", kleur, tk);
}

type Pagina = { titel: string; maak: (voet: string) => string; formaat?: "staand" | "liggend" };

/** Naam van een laag (kraagdoos) of een bekledingsvlak (H15.2). */
export function laagNaam(tk: HandleidingTeksten, laag: string): string {
  const tekst = tk.t(`laag.${laag}`);
  if (tekst !== `laag.${laag}`) return tekst;
  const vlak = tk.t(`vlak.${laag}`);
  return vlak !== `vlak.${laag}` ? vlak : laag;
}

/**
 * H6: aftekentekening per vel (of per deel zonder velmaat) van elke papiersoort, ook linnen (H16.5);
 * P7: de print 1:1 als eigen hoofdstuk. Gedeeld door de handleiding van de kraagdoos en van de templates.
 */
export function papierPaginas(papier: PapierResultaat[], tk: HandleidingTeksten, keuze: Exportkeuze): { inhoud: Pagina[]; print: Pagina[]; pastNiet: string[] } {
  const inhoud: Pagina[] = [];
  const print: Pagina[] = [];
  const pastNiet: string[] = [];
  for (const r of papier) {
    if (r.status === "past-niet") {
      pastNiet.push(r.papier.naam);
      continue;
    }
    const lijstA = aftekeningen(r);
    lijstA.forEach((a, i) => {
      const titel =
        r.status === "geen-maat"
          ? tk.t("afteken.deel", {
              soort: r.papier.naam,
              deel: `${a.delen[0]?.label ?? ""} ${laagNaam(tk, a.delen[0]?.deel.laag ?? "")} – ${a.delen[0]?.deel.naam ?? ""}`,
              breedte: tk.g(a.vel.breedte),
              hoogte: tk.g(a.vel.hoogte),
            })
          : tk.t("afteken.vel", { soort: r.papier.naam, nr: String(i + 1), totaal: String(lijstA.length), breedte: tk.g(a.vel.breedte), hoogte: tk.g(a.vel.hoogte) });
      const namen = new Map(a.delen.map((d) => [d.label, `${laagNaam(tk, d.deel.laag)} – ${d.deel.naam}`]));
      if (keuze.print) {
        // P2, P5: tegels met inhoud, en een overzichtspagina met het tegelraster
        const ind = verdeelInTegels(a.vel);
        const tegels = tegelsMetInhoud(ind, inhoudVan(a));
        const tt: TegelTeksten = {
          printinstructie: tk.t("print.instructie"),
          controle: tk.t("print.controle"),
          overzicht: tk.t("print.overzicht"),
          titel,
          getal: tk.g,
        };
        print.push({ titel: `${tk.t("print.overzicht")} – ${titel}`, maak: () => overzichtSvg(a, ind, tegels, r.papier.kleur, tt) });
        for (const tegel of tegels) {
          const codes = new Set(tegels.map((x) => x.code));
          print.push({ titel: `${tegel.code} – ${titel}`, formaat: ind.oriëntatie, maak: () => tegelSvg(a, ind, tegel, r.papier.kleur, tt, codes) });
        }
      }
      if (!keuze.aftekening) return;
      inhoud.push({
        titel,
        maak: () =>
          tekenAftekening(
            a,
            {
              titel,
              vanafLinks: tk.t("afteken.vanafLinks"),
              vanafBoven: tk.t("afteken.vanafBoven"),
              controleblok: tk.t("afteken.controleblok"),
              details: tk.t("afteken.details"),
              recht: tk.t("afteken.recht"),
              schuin: tk.t("afteken.schuin"),
              inzetPunt: (x, y) => tk.t("afteken.inzetPunt", { x, y }),
              gedeeldeSnee: (as, waarde, delen) => tk.t("afteken.gedeeldeSnee", { as, waarde, delen }),
              inzetAantal: (n, gespiegeld) => tk.t(gespiegeld ? "afteken.inzetGespiegeld" : "afteken.inzetAantal", { n: String(n) }),
              legenda: [
                [tk.t("afteken.snij"), "snij"],
                [tk.t("afteken.vouw"), "vouw"],
                [tk.t("afteken.naDrogen"), "naDrogen"],
                [r.papier.naam, "papier"],
              ],
              getal: tk.g,
              deelnaam: (label) => namen.get(label) ?? label,
            },
            r.papier.kleur,
          ),
      });
    });
  }
  return { inhoud, print, pastNiet };
}


// ---------- H20 (plan 0.5, Y12): één generator voor alle templates ----------

const KARTON_VEL = "#b9b6ae";

/**
 * Hoofdstuk 9, H14 E6: aftekentekening van het grijsbord (per dikte eigen vellen) en de print 1:1 daarvan (P7).
 * Gebruikt door de generator (H20).
 */
export function grijsbordPaginas(stuklijst: Stuklijst, tk: HandleidingTeksten, keuze: Exportkeuze, t: number, formaten: readonly Grijsbordformaat[] = STANDAARD_FORMATEN, instelling: GrijsbordInstelling = {}): { inhoud: Pagina[]; print: Pagina[] } {
  const inhoud: Pagina[] = [];
  const print: Pagina[] = [];
  const reeksen = grijsbordPerDikte(stuklijst, formaten, instelling);
  const vellen = reeksen.flatMap((reeks) => reeks.vellen.map((v) => ({ a: v.aftekening, naam: v.naam, dikte: reeks.dikte, rest: v.rest })));
  vellen.forEach(({ a, naam, dikte, rest }, i) => {
    // GB4: "Grijsbord – vel 2 van 5 (A5, 148 × 210)"; GB12 (plan 0.6.1): het grootste restdeel
    const basis = tk.t("afteken.karton", { nr: String(i + 1), totaal: String(vellen.length), naam, breedte: tk.g(a.vel.breedte), hoogte: tk.g(a.vel.hoogte) });
    const metDikte = reeksen.length > 1 || dikte !== t ? `${basis} · ${tk.t("afteken.grijsbordDikte", { dikte: tk.g(dikte) })}` : basis;
    const titel = rest && rest.b >= 10 && rest.h >= 10 ? `${metDikte} · ${tk.t("afteken.rest", { b: tk.g(rest.b), h: tk.g(rest.h) })}` : metDikte;
    if (keuze.aftekening) {
      inhoud.push({
        titel,
        maak: () =>
          tekenAftekening(
            a,
            {
              titel,
              vanafLinks: tk.t("afteken.vanafLinks"),
              vanafBoven: tk.t("afteken.vanafBoven"),
              controleblok: tk.t("afteken.controleblok"),
              details: tk.t("afteken.details"),
              recht: tk.t("afteken.recht"),
              schuin: tk.t("afteken.schuin"),
              inzetPunt: (x, y) => tk.t("afteken.inzetPunt", { x, y }),
              gedeeldeSnee: (as, waarde, delen) => tk.t("afteken.gedeeldeSnee", { as, waarde, delen }),
              inzetAantal: (n, gespiegeld) => tk.t(gespiegeld ? "afteken.inzetGespiegeld" : "afteken.inzetAantal", { n: String(n) }),
              legenda: [
                [tk.t("afteken.snij"), "snij"],
                [tk.t("laag.karton"), "papier"],
              ],
              getal: tk.g,
              deelnaam: (label) => label,
              kompact: true,
            },
            KARTON_VEL,
          ),
      });
    }
    if (keuze.print) {
      // P2, P5, P7: tegels met inhoud, na de aftekentekeningen
      const ind = verdeelInTegels(a.vel);
      const tegels = tegelsMetInhoud(ind, inhoudVan(a));
      const codes = new Set(tegels.map((x) => x.code));
      const tt = { printinstructie: tk.t("print.instructie"), controle: tk.t("print.controle"), overzicht: tk.t("print.overzicht"), titel, getal: tk.g };
      print.push({ titel: `${tk.t("print.overzicht")} – ${titel}`, maak: () => overzichtSvg(a, ind, tegels, KARTON_VEL, tt) });
      for (const tegel of tegels) {
        print.push({ titel: `${tegel.code} – ${titel}`, formaat: ind.oriëntatie, maak: () => tegelSvg(a, ind, tegel, KARTON_VEL, tt, codes) });
      }
    }
  });
  return { inhoud, print };
}

/** HL6: tekst van een linnen scharnier in de handleiding: naam, stripmaat en plaats. */
function scharnierRegel(s: LinnenScharnier, tk: HandleidingTeksten): string {
  const naam = `${tk.t(s.zijde === "buiten" ? "scharnier.buiten" : "scharnier.binnen")} ${s.platen[0]}–${s.platen[1]}`;
  if (s.strook) return `${naam} · ${tk.t("scharnier.binnenlinnen")} ${s.strook} ${tk.g(s.breedte)} × ${tk.g(s.lengte)}`;
  return s.apart ? `${naam} · ${tk.t("scharnier.linnen")} ${tk.g(s.breedte)} × ${tk.g(s.lengte)}` : `${naam} · ${tk.t("scharnier.inKast")}`;
}

/**
 * H20 (HL1–HL10): handleiding van een template uit de stappenbibliotheek. Volgorde (HL10): voorblad → snijoverzicht →
 * bouw- en bekleedstappen → aftekentekeningen grijsbord → papier → linnen → print 1:1.
 */
export function maakTemplateHandleiding(ontwerp: Ontwerp, parametrisch: TemplateResultaat, taal: Taal, keuze: Exportkeuze = { aftekening: true, print: false }): Handleiding {
  const tk = teksten(taal);
  const t = ontwerp.instellingen.t ?? standaardInstellingen.t;
  // H14, F1: één effectieve stuklijst voor voorblad, snijoverzicht, stappen en grijsbordindeling
  const stuklijst = effectieveStuklijst(ontwerp, parametrisch);
  const papier = berekenPapier(ontwerp, parametrisch);
  // H8.7, VB1 (plan 0.6.1): de tekeningen (voorblad, stappen) met de blokken zoals in 3D: uitzonderingen en vrije delen
  const r: TemplateResultaat = ontwerp.onderdelen ? { ...parametrisch, blokken: pasOnderdelenToe(parametrisch.blokken, ontwerp.onderdelen) } : parametrisch;
  const vlakken = alleVlakken(ontwerp, r);
  const papierVan = toewijzing(ontwerp, vlakken);
  const stappen = handleidingStappen(ontwerp, r);
  const inhoud: Pagina[] = [];

  // HL2: voorblad met papier per paletrol (linnen als rol of vel)
  const papierLijst: PapierInfo[] = papier
    .filter((x) => x.keuzes.length > 0)
    .map((x) => ({
      naam: x.papier.naam,
      kleur: x.papier.kleur,
      linnen: x.papier.soort === "linnen",
      oppervlak: Math.ceil(x.keuzes.reduce((s, k) => s + k.optie.delen.reduce((a, d) => a + d.b * d.h, 0), 0) / 100),
      vellen: x.rol
        ? tk.t("stuklijst.rol", { b: tk.g(x.rol.breedte), cm: tk.g(x.rol.lengteCm) })
        : x.status === "geen-maat"
          ? x.minimaleVelmaat
            ? tk.t("stuklijst.minVel", { b: tk.g(x.minimaleVelmaat.breedte), h: tk.g(x.minimaleVelmaat.hoogte) })
            : ""
          : tk.t("stuklijst.vellen", { n: String(x.vellen.length) }),
      vlakken: x.vlakken.map((v) => laagNaam(tk, v.vlak)),
    }));
  const dicht = standVan(r, 0, werkstukBlokken(r));
  const open = standVan(r, 1, werkstukBlokken(r));
  // GB4: het voorblad noemt de vellen grijsbord ("4 × A5, 1 × A4, dikte 2")
  // GB8, GB13 (plan 0.6.1): de gekozen formaten (standaard, A4 of een eigen formaat) en de velrand
  const { formaten, instelling } = grijsbordKeuze(ontwerp.grijsbord);
  const reeksen = grijsbordPerDikte(stuklijst, formaten, instelling);
  const grijsbordRegel = reeksen
    .map((x) => {
      const tel = new Map<string, number>();
      for (const v of x.vellen) tel.set(v.naam, (tel.get(v.naam) ?? 0) + 1);
      return tk.t("grijsbord.voorblad", { vellen: [...tel].map(([n, k]) => `${k} × ${n}`).join(", "), dikte: tk.g(x.dikte) });
    })
    .join(" · ");
  const velVan = new Map<string, number[]>();
  let nr = 0;
  for (const x of reeksen) for (const v of x.vellen) {
    nr++;
    for (const d of v.aftekening.delen) velVan.set(d.deel.naam, [...new Set([...(velVan.get(d.deel.naam) ?? []), nr])]);
  }
  const grijsMeldingen = reeksen.flatMap((x) => x.meldingen).map((m) => tk.t(`melding.${m.code}`, m.waarden));
  inhoud.push({ titel: ontwerp.naam, maak: (voet) => voorbladTemplate(ontwerp.naam, r, { dicht, open }, tk, voet, stuklijst, papierLijst, [grijsbordRegel, ...grijsMeldingen], kaartNaam(ontwerp)) });
  // HL3: snijoverzicht grijsbord (pagina 2)
  const snij = snijoverzicht(stuklijst);
  inhoud.push({ titel: tk.t("snijoverzicht.kop"), maak: (voet) => snijoverzichtPagina(ontwerp.naam, r.template, snij, tk, voet, velVan, instelling.velrand ?? 0) });

  // HL4–HL8, plan 0.6: elke stap met een eigen tekening (los onderdeel of samenvoeging, in zijn kijkhoek)
  const scharnieren = new Map((r.linnenScharnieren ?? []).map((s) => [s.id, s]));
  const ctx = context(r, handleidingVlakken(ontwerp, r));
  const dichtBlokken = handleidingBlokken(r);
  for (const stap of stappen) {
    let vlak: VlakInfo | undefined;
    let vlakZijden: VlakIndexen | undefined;
    if (stap.vlak) {
      const soort = ontwerp.papiersoorten?.find((p) => p.id === papierVan[stap.vlak!]);
      const k = papier.flatMap((x) => x.keuzes).find((x) => x.laag === stap.vlak);
      vlak = {
        naam: laagNaam(tk, stap.vlak),
        papier: soort?.naam ?? null,
        kleur: soort?.kleur ?? null,
        methode: k ? tk.t(`methode.${k.optie.methode}`) : null,
        codes: (k?.optie.delen ?? []).map((d) => d.label ?? "").filter((x) => x),
        ...(k?.optie.delen[0]?.uitslag ? { detail: k.optie.delen[0].uitslag } : {}),
      };
      const def = vlakken.find((v) => v.id === stap.vlak);
      if (def) vlakZijden = vlakIndexen(def, dichtBlokken);
    }
    const blokken = stap.soort === "klaar" || stap.soort === "karton" ? [] : stapBlokken(r, stap, ctx);
    // HL8: de verschillen per lade (Hk van O5 en D2)
    const verschillen =
      stap.herhaling && stap.id === "lade.skelet"
        ? Object.keys(r.segmenten)
            .filter((id) => /^lade\d+$/.test(id))
            .map((id) => `${id.replace("lade", tk.t("drie-d.lade") + " ")}: ${tk.g(r.segmenten[id]!.netto.lengte)} × ${tk.g(r.segmenten[id]!.netto.breedte)}`)
        : undefined;
    const regels = stap.scharnieren.map((id) => scharnieren.get(id)).filter((s): s is LinnenScharnier => s !== undefined).map((s) => scharnierRegel(s, tk));
    const titel = `${stap.nummer}. ${tekstVan(tk, stap.kop)}`;
    const onderdeel = stap.nieuwOnderdeel && stap.onderdeel ? ctx.onderdelen.find((x) => x.id === stap.onderdeel) : undefined;
    const inzetten = inzettenVan(ontwerp, r, stap, blokken, ctx, papier, tk);
    inhoud.push({
      titel,
      maak: (voet) =>
        stapPaginaH20(
          {
            stap,
            r,
            blokken,
            ...(vlakZijden ? { vlakZijden } : {}),
            stuklijst,
            ...(vlak ? { vlak } : {}),
            scharnieren: regels,
            ...(verschillen?.length ? { verschillen } : {}),
            ...(onderdeel ? { onderdeel: { naam: tk.t(onderdeel.naam ?? `onderdeel.${onderdeel.id}`), blokken: eigenBlokken(r, onderdeel, ctx.blokken) } } : {}),
            ...(inzetten.length ? { inzetten } : {}),
            ...(stap.soort === "klaar" ? { klaar: { dicht, open } } : {}),
          },
          tk,
          voet,
        ),
    });
  }

  // HL10: aftekentekeningen grijsbord → papier → linnen → print 1:1
  const grijs = grijsbordPaginas(stuklijst, tk, keuze, t, formaten, instelling);
  inhoud.push(...grijs.inhoud);
  const gesorteerd = [...papier.filter((x) => x.papier.soort !== "linnen"), ...papier.filter((x) => x.papier.soort === "linnen")];
  const papierDeel = papierPaginas(gesorteerd, tk, keuze);
  inhoud.push(...papierDeel.inhoud, ...grijs.print, ...papierDeel.print);
  const totaal = inhoud.length;
  return {
    paginas: inhoud.map((p, i) => ({
      titel: p.titel,
      svg: p.maak(tk.t("handleiding.voet", { naam: ontwerp.naam, n: String(i + 1), totaal: String(totaal) })),
      ...(p.formaat ? { formaat: p.formaat } : {}),
    })),
    pastNiet: papierDeel.pastNiet,
  };
}

/**
 * H20, HL1: één ingang voor de handleiding van elk ontwerp. De kraagdoos heeft zijn eigen stappen (de norm); de
 * vanaf 0.6 (N16) ook de bakkentoren: alle templates gebruiken de generator van H20.
 */
export function maakHandleidingVan(ontwerp: Ontwerp, r: TemplateResultaat, taal: Taal, keuze: Exportkeuze = { aftekening: true, print: false }): Handleiding {
  // OD1, SC-d (plan 0.6.1): een blok zonder onderdeel is een harde fout; geen PDF met ontbrekende stappen
  const fout = r.meldingen.find((m) => m.code === "blok-zonder-onderdeel");
  if (fout) throw new Error(vul(vertaal(taal, "melding.blok-zonder-onderdeel"), { blokken: String(fout.waarden?.blokken ?? "") }));
  return maakTemplateHandleiding(ontwerp, r, taal, keuze);
}
