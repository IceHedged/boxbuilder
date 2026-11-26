// Handleiding samenstellen (bouwplan M7): titelpagina met stuklijst, bouwstappen 1–9 en de
// aftekentekeningen, als SVG-pagina's (A4 liggend). Geen DOM; de PDF wordt gemaakt in pdf.ts.
import { getal, vertaal, vul, type Sleutel, type Taal } from "../i18n";
import { aftekeningen } from "../kern/aftekenen";
import type { Maten } from "../kern/maten";
import type { Ontwerp } from "../kern/ontwerp";
import { lagenVan, type PapierResultaat } from "../kern/papier";
import { bouwStappen, maakStuklijst } from "../kern/stappen";
import { tekenAftekening } from "../teken/aftekentekening";
import { stapPagina, titelPagina, type HandleidingTeksten, type Kleuren } from "../teken/handleiding";

export interface Handleiding {
  paginas: { titel: string; svg: string }[];
  /** Papiersoorten die niet passen: daarvoor ontbreekt de aftekentekening. */
  pastNiet: string[];
}

export function teksten(taal: Taal): HandleidingTeksten {
  return {
    t: (sleutel, waarden) => vul(vertaal(taal, sleutel as Sleutel), waarden ?? {}),
    g: (n) => getal(taal, n),
  };
}

export function maakHandleiding(ontwerp: Ontwerp, maten: Maten, papier: PapierResultaat[], taal: Taal): Handleiding {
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

  const inhoud: { titel: string; maak: (voet: string) => string }[] = [];
  inhoud.push({ titel: ontwerp.naam, maak: (voet) => titelPagina(ontwerp.naam, maten, lijst, tk, voet) });
  for (const stap of stappen) {
    inhoud.push({
      titel: `${stap.nummer}. ${tk.t(stap.kop)}`,
      maak: (voet) => stapPagina(stap, maten, kleuren, kleuren.bak ?? "#7fb3d5", tk, voet),
    });
  }
  // H6: aftekentekening per vel (of per deel zonder velmaat).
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
              deel: `${a.delen[0]?.label ?? ""} ${tk.t(`laag.${a.delen[0]?.deel.laag}`)} – ${a.delen[0]?.deel.naam ?? ""}`,
              breedte: tk.g(a.vel.breedte),
              hoogte: tk.g(a.vel.hoogte),
            })
          : tk.t("afteken.vel", { soort: r.papier.naam, nr: String(i + 1), totaal: String(lijstA.length), breedte: tk.g(a.vel.breedte), hoogte: tk.g(a.vel.hoogte) });
      const namen = new Map(a.delen.map((d) => [d.label, `${tk.t(`laag.${d.deel.laag}`)} – ${d.deel.naam}`]));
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
                [tk.t("afteken.afval"), "afval"],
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
  const totaal = inhoud.length;
  return {
    paginas: inhoud.map((p, i) => ({
      titel: p.titel,
      svg: p.maak(tk.t("handleiding.voet", { naam: ontwerp.naam, n: String(i + 1), totaal: String(totaal) })),
    })),
    pastNiet,
  };
}
