// H20, HL1 (plan 0.5): de bakkentoren behoudt zijn handleiding van 0.4 (plan 0.2 T11, plan 0.4 X11): titelpagina met
// stuklijst, vaste stappenreeks uit de bouwstenen, aftekentekening van de kartondelen en (P7) de print 1:1.
// Alle andere templates gebruiken de generator van H20 (pdf/handleiding.ts).
import type { Taal } from "../i18n";
import { grijsbordPerDikte } from "../kern/kartonindeling";
import { effectieveStuklijst } from "../kern/stuklijst";
import { standaardInstellingen } from "../kern/ontwerp";
import type { Ontwerp } from "../kern/ontwerp";
import { tegelsMetInhoud, verdeelInTegels } from "../kern/tegels";
import type { TemplateResultaat } from "../kern/templates";
import { templateStappen } from "../kern/templates/stappen";
import { tekenAftekening } from "../teken/aftekentekening";
import { inhoudVan, overzichtSvg, tegelSvg } from "../teken/tegel";
import { stapPaginaTemplate, titelPaginaTemplate, type PapierRegel, type VlakPapier } from "../teken/bakkentoren";
import { laagNaam, papierPaginas, teksten, type Exportkeuze, type Handleiding } from "./handleiding";
import { alleVlakken, toewijzing } from "../kern/bekleding/toewijzing";
import { berekenPapier } from "../kern/bekleding/papier";

const KARTON = "#b9b6ae";

export function maakBakkentorenHandleiding(
  ontwerp: Ontwerp,
  r: TemplateResultaat,
  taal: Taal,
  keuze: Exportkeuze = { aftekening: true, print: false },
): Handleiding {
  const tk = teksten(taal);
  const inhoud: { titel: string; maak: (voet: string) => string; formaat?: "staand" | "liggend" }[] = [];
  // H14, F1: één effectieve stuklijst voor stuklijst, stappen en grijsbordindeling
  const t = ontwerp.instellingen.t ?? standaardInstellingen.t;
  const stuklijst = effectieveStuklijst(ontwerp, r);
  // H16: papier per vlak en per soort (stuklijst, bekleedstappen, aftekentekening)
  const papier = berekenPapier(ontwerp, r);
  const vlakken = alleVlakken(ontwerp, r);
  const papierVan = toewijzing(ontwerp, vlakken);
  const bekleding: Record<string, VlakPapier> = {};
  for (const v of vlakken) {
    const soort = ontwerp.papiersoorten?.find((p) => p.id === papierVan[v.id]);
    const laag = v.extra?.laag ?? v.id;
    const keuze = papier.flatMap((x) => x.keuzes).find((k) => k.laag === laag);
    bekleding[v.id] = {
      naam: laagNaam(tk, v.id),
      papier: soort?.naam ?? null,
      kleur: soort?.kleur ?? null,
      methode: keuze ? tk.t(`methode.${keuze.optie.methode}`) : null,
    };
  }
  const papierLijst: PapierRegel[] = papier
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
  inhoud.push({ titel: ontwerp.naam, maak: (voet) => titelPaginaTemplate(ontwerp.naam, r, tk, voet, stuklijst, t, papierLijst) });
  for (const stap of templateStappen(r)) {
    inhoud.push({ titel: `${stap.nummer}. ${tk.t(`tstap.${stap.id}.kop`)}`, maak: (voet) => stapPaginaTemplate(stap, r, tk, voet, stuklijst, t, bekleding) });
  }
  // Hoofdstuk 9: aftekentekening van de kartondelen (rechthoeken, R1–R8); H14, E6: per dikte eigen vellen
  const reeksen = grijsbordPerDikte(stuklijst);
  const vellen = reeksen.flatMap((reeks) => reeks.aftekeningen.map((a) => ({ a, dikte: reeks.dikte })));
  const print: typeof inhoud = [];
  vellen.forEach(({ a, dikte }, i) => {
    const basis = tk.t("afteken.karton", { nr: String(i + 1), totaal: String(vellen.length), breedte: tk.g(a.vel.breedte), hoogte: tk.g(a.vel.hoogte) });
    const titel = reeksen.length > 1 || dikte !== t ? `${basis} · ${tk.t("afteken.grijsbordDikte", { dikte: tk.g(dikte) })}` : basis;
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
            KARTON,
          ),
      });
    }
    if (keuze.print) {
      // P2, P5, P7: tegels met inhoud, na de aftekentekeningen
      const ind = verdeelInTegels(a.vel);
      const tegels = tegelsMetInhoud(ind, inhoudVan(a));
      const codes = new Set(tegels.map((x) => x.code));
      const tt = { printinstructie: tk.t("print.instructie"), controle: tk.t("print.controle"), overzicht: tk.t("print.overzicht"), titel, getal: tk.g };
      print.push({ titel: `${tk.t("print.overzicht")} – ${titel}`, maak: () => overzichtSvg(a, ind, tegels, KARTON, tt) });
      for (const tegel of tegels) {
        print.push({ titel: `${tegel.code} – ${titel}`, formaat: ind.oriëntatie, maak: () => tegelSvg(a, ind, tegel, KARTON, tt, codes) });
      }
    }
  });
  // H16.5, plan 0.3 hoofdstuk 5: aftekentekening en print 1:1 van elke papiersoort, ook linnen
  const papierDeel = papierPaginas(papier, tk, keuze);
  inhoud.push(...papierDeel.inhoud);
  inhoud.push(...print, ...papierDeel.print);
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
