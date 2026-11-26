// Plan 0.2, hoofdstuk 9 (T11): handleiding voor de nieuwe templates: titelpagina met stuklijst,
// vaste stappenreeks uit de bouwstenen, aftekentekening van de kartondelen en (P7) de print 1:1.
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
import { stapPaginaTemplate, titelPaginaTemplate } from "../teken/templatehandleiding";
import { papierPaginas, teksten, type Exportkeuze, type Handleiding } from "./handleiding";
import { berekenPapier } from "../kern/bekleding/papier";

const KARTON = "#b9b6ae";

export function maakTemplateHandleiding(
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
  inhoud.push({ titel: ontwerp.naam, maak: (voet) => titelPaginaTemplate(ontwerp.naam, r, tk, voet, stuklijst, t) });
  for (const stap of templateStappen(r)) {
    inhoud.push({ titel: `${stap.nummer}. ${tk.t(`tstap.${stap.id}.kop`)}`, maak: (voet) => stapPaginaTemplate(stap, r, tk, voet, stuklijst, t) });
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
  const papierDeel = papierPaginas(berekenPapier(ontwerp, r), tk, keuze);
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
