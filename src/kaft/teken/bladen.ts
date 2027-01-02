// KaftCraft, KC:KE9–KC:KE11, KC:RL11: alle bladen van het snijdocument: het overzicht, het snijplan voor de Acropaq, de
// vellen en uitslagen (H6, getekend door Boxbuilder), de snijmallen van het reliëf en de legkaarten van de Cricut.
import { maakAftekening, type Aftekening } from "../../boxbuilder/kern/aftekenen";
import type { PapierRegel } from "../../boxbuilder/kern/papierbibliotheek";
import type { Uitslagdeel } from "../../boxbuilder/kern/uitslag";
import { tekenAftekening, velTekens, type AftekenTeksten } from "../../boxbuilder/teken/aftekentekening";
import { cricutLegkaarten } from "../../boxbuilder/teken/cricutlegkaart";
import { getal, vertaal, vul, type Sleutel, type Taal } from "../../i18n";
import { titelVan } from "../kern/doos";
import type { Kaftmaten } from "../kern/maten";
import { KANTEN, type Kaftontwerp } from "../kern/ontwerp";
import { snijdelenVan, snijplan, SNEDE_MAX, type Resultaat, type Stuknaam } from "../kern/snijplan";
import type { Deelstuk } from "../kern/stukken";
import type { Bordvel, Kaftuitvoer } from "../kern/uitvoer";
import { BLAUW, breed, GRIJS, INKT, KARTON, lijn, maakBlad, pasLetter, Pen, ROOD, tekst, vak, type Blad } from "./blad";
import { mal, type Vertaler } from "./mal";

/** De kleur van grijsbord op een vel van Boxbuilder. */
const GRIJSBORD = "#b9b6ae";

interface Bladinvoer {
  S: Kaftontwerp;
  m: Kaftmaten;
  u: Kaftuitvoer;
  regel: (id: string) => PapierRegel | undefined;
  taal: Taal;
}

export function maakBladen(in_: Bladinvoer): Blad[] {
  const { S, u, taal } = in_;
  const algemeen = (s: string, w: Record<string, string | number> = {}) => vul(vertaal(taal, s as Sleutel), Object.fromEntries(Object.entries(w).map(([a, b]) => [a, String(b)])));
  const t: Vertaler = (s, w) => algemeen(`kaft.${s}`, w);
  const g = (v: number) => getal(taal, Math.round(v * 10) / 10);
  const boek = `${titelVan(S)} · ${g(in_.m.H)} × ${g(S.W)} mm`;
  const meerDiktes = u.grijsbord.diktes > 1;
  const bord = (v: Bordvel) => t("blad.bord", { c: g(v.dikte) });
  const velnaam = (v: Bordvel, i: number) => t("blad.vel", { n: i + 1, t: u.grijsbord.vellen.length, f: v.naam, b: g(v.breedte), h: g(v.hoogte) });
  const motief = S.ex.richting === "motief" ? t("blad.motiefpijl") : undefined;
  const papier = (d: Deelstuk) => (d.mat === null ? undefined : in_.regel(d.mat));

  /** H6: een vel of een los deel met linialen, maten en legenda, getekend door Boxbuilder. */
  const aftekening = (a: Aftekening, titel: string, kleur: string, materiaal: string, karton: boolean, voet: string, richting?: string) => {
    const teksten: AftekenTeksten = {
      titel,
      vanafLinks: algemeen("afteken.vanafLinks"),
      vanafBoven: algemeen("afteken.vanafBoven"),
      controleblok: algemeen("afteken.controleblok"),
      details: algemeen("afteken.details"),
      recht: algemeen("afteken.recht"),
      schuin: algemeen("afteken.schuin"),
      inzetPunt: (x, y) => algemeen("afteken.inzetPunt", { x, y }),
      gedeeldeSnee: (as, waarde, delen) => algemeen("afteken.gedeeldeSnee", { as, waarde, delen }),
      gedeeldeSchuin: (x1, y1, x2, y2, delen) => algemeen("afteken.gedeeldeSchuin", { x1, y1, x2, y2, delen }),
      snijSchuinNa: (p, q) => algemeen("handleiding.snijSchuinNa", { a: p, b: q }),
      inzetAantal: (n, gespiegeld) => algemeen(gespiegeld ? "afteken.inzetGespiegeld" : "afteken.inzetAantal", { n }),
      legenda: karton ? [[algemeen("afteken.snij"), "snij"], [materiaal, "papier"]] : [[algemeen("afteken.snij"), "snij"], [algemeen("afteken.vouw"), "vouw"], [materiaal, "papier"]],
      getal: (n) => getal(taal, n),
      deelnaam: (l) => l,
      ...(karton ? { kompact: true } : {}),
      ht6: { voet, schaal: (n, groot) => algemeen(groot ? "afteken.schaalGroot" : "stapblad.schaal", { n }) },
      looprichting: true,
      looprichtingNaam: richting ?? algemeen("afteken.looprichting"),
      vrijVel: true,
      tekens: velTekens((s) => algemeen(s)),
    };
    return tekenAftekening(a, teksten, kleur);
  };
  const deelblad = (d: Deelstuk): Blad => {
    const r = papier(d);
    const titel = `${d.code} – ${d.naam} – ${g(d.b)} × ${g(d.h)} mm`;
    const uitslag: Uitslagdeel = { naam: "plaat", laag: "kaft", methode: "stuk", breedte: d.b, hoogte: d.h, contour: d.contour, vouwlijnen: d.vouw, hulpvouwen: [], naDrogenSnijden: [], flappen: [], looprichting: d.lr };
    const a = maakAftekening({ breedte: Math.ceil(d.b - 1e-6), hoogte: Math.ceil(d.h - 1e-6) }, [{ deel: { id: d.code, laag: "kaft", naam: d.code, label: d.code, b: d.b, h: d.h, looprichting: d.lr, uitslag }, x: 0, y: 0, b: d.b, h: d.h, gedraaid: false }]);
    return { titel, groep: "uitslagen", formaat: "liggend", maak: (voet) => aftekening(a, titel, r?.kleur ?? "#cccccc", r?.naam ?? t("geenPapier"), false, voet, motief) };
  };
  const velblad = (v: Bordvel, i: number): Blad => {
    const titel = `${meerDiktes ? bord(v) : t("uit.grijsbord")} – ${velnaam(v, i)}`;
    return { titel, groep: "uitslagen", formaat: "liggend", maak: (voet) => aftekening(v.aftekening, titel, GRIJSBORD, bord(v), true, voet) };
  };
  const legkaarten = (): Blad[] => {
    const oud = algemeen("cricut.looprichting");
    return cricutLegkaarten(u.cricut, titelVan(S), taal).map((p) => ({
      titel: p.titel, groep: "legkaart", formaat: p.formaat,
      // KC:KE6: bij "motief" wijst de pijl de richting van het motief aan, niet die van de vezel
      maak: () => (motief ? p.svg.replaceAll(`>${oud}<`, `>${motief}<`) : p.svg),
    }));
  };

  return [
    overzicht(in_, t, g, boek, papier),
    ...u.grijsbord.vellen.map((v, i) => snijplanblad(v, `${t("blad.snijplan")} – ${meerDiktes ? `${bord(v)} – ` : ""}${velnaam(v, i)}`, i === 0, boek, t, g)),
    ...u.grijsbord.vellen.map(velblad),
    ...u.st.delen.map(deelblad),
    ...u.relief.map((q) => mal(q, S.ex.relief, boek, t, g)),
    ...legkaarten(),
  ];
}
/** De voettekst per pagina. */
export const voetVan = (S: Kaftontwerp, i: number, totaal: number, taal: Taal): string => vul(vertaal(taal, "kaft.blad.voet"), { n: titelVan(S), p: String(i + 1), t: String(totaal) });

/** De borden van buiten gezien, met de knepen, en de lijst van alle stukken. */
function overzicht({ m, u }: Bladinvoer, t: Vertaler, g: (v: number) => string, boek: string, papier: (d: Deelstuk) => PapierRegel | undefined): Blad {
  const { st } = u;
  let s = "";
  let y = 34;
  const breedte = (q: "voor" | "achter") => m.keten[q][m.keten[q].length - 1]!.b;
  const bw = Math.max(breedte("voor"), breedte("achter"));
  const k = Math.min(84 / bw, 105 / st.H);
  const hh = st.H * k;
  KANTEN.forEach((q, i) => {
    const W = breedte(q);
    const X0 = 12 + i * 98 + (84 - bw * k) / 2 + 2;
    const X = (v: number) => X0 + (q === "achter" ? W - v : v) * k;
    const Y = y + 8;
    s += tekst(12 + i * 98, y, t(`blad.${q}`), 3.4, { vet: true });
    for (const b of st.borden.filter((w) => w.kant === q && !w.relief)) {
      const a = Math.min(X(b.a), X(b.einde));
      const w = b.b * k;
      const mt = g(b.b);
      s += vak(a, Y, w, hh, KARTON) + tekst(a + w / 2, Y + hh / 2, b.teken ?? b.code, Math.min(9, w * 0.75), { vet: true, anker: "middle" });
      // een smal bord: de maat rechtop eronder
      s += w > breed(mt, 2.8) + 1 ? tekst(a + w / 2, Y + hh + 4, mt, 2.8, { anker: "middle" }) : tekst(a + w / 2 + 1, Y + hh + 2 + breed(mt, 2.8), mt, 2.8, { draai: -90 });
    }
    for (const d of m.keten[q]) if (d.kneep) s += lijn(X(d.a), Y - 1.5, X(d.b), Y - 1.5, BLAUW, 0.4) + tekst((X(d.a) + X(d.b)) / 2, Y - 2.6, g(d.b - d.a), 2.8, { anker: "middle", kleur: BLAUW });
    const l = m.linnen[q];
    if (l) s += lijn(X(l), Y - 0.5, X(l), Y + hh + 0.5, ROOD, 0.3, "2 1.2");
    if (m.hoek) for (const [a, r] of [[Y, 1], [Y + hh, -1]] as const) s += lijn(X(W - m.hoek), a, X(W), a + r * m.hoek * k, ROOD, 0.3, "2 1.2");
    s += tekst(q === "voor" ? X(0) - 1.5 : X(0) + 4, Y + hh / 2, t("blad.rug"), 2.8, { draai: -90, anker: "middle", kleur: GRIJS });
  });
  y += hh + 22;
  if (KANTEN.some((q) => m.keten[q].some((d) => d.kneep))) {
    const pen = new Pen(y - 4);
    pen.alinea(12, t("blad.kneep"), 186, 3.1);
    s += pen.svg;
    y = pen.y + 3;
  }
  const rijen = [
    ...st.borden.map((b) => [b.code, b.naam, t("blad.bord", { c: g(b.dikte) }), `${g(b.b)} × ${g(b.h)}`]),
    ...st.delen.map((d) => [d.code, d.naam, papier(d)?.naam ?? t("geenPapier"), `${g(d.b)} × ${g(d.h)}`]),
  ];
  const hr = Math.min(6, (280 - y - 6) / rijen.length);
  const letter = Math.min(3.3, hr * 0.62);
  const rij = (c: string[], op: number, vet = false) =>
    tekst(12, op, c[0]!, letter, { vet: true }) + tekst(26, op, c[1]!, pasLetter(c[1]!, 62, letter, vet), { vet }) + tekst(92, op, c[2]!, pasLetter(c[2]!, 66, letter, vet), { vet }) + tekst(198, op, c[3]!, letter, { anker: "end", vet });
  s += rij([t("blad.deel"), t("blad.naam"), t("blad.materiaal"), t("blad.maat")], y, true);
  y += 1.8;
  s += lijn(12, y, 198, y);
  for (const c of rijen) {
    y += hr;
    s += rij(c, y - hr * 0.3) + lijn(12, y, 198, y, "#cccccc", 0.15);
  }
  return maakBlad(t("blad.overzicht"), boek, "overzicht", s);
}

/** KC:KE9: één vel met de sneden in volgorde. Het eerste vel heeft ook de uitleg van de machine. */
function snijplanblad(v: Bordvel, titel: string, uitleg: boolean, boek: string, t: Vertaler, g: (v: number) => string): Blad {
  const delen = snijdelenVan(v.aftekening);
  const p = snijplan(v, delen);
  let s = "";
  let y = 34;
  if (uitleg) {
    const pen = new Pen(y);
    pen.alinea(12, t("blad.kop"), 186, 3.8, { vet: true });
    pen.y += 0.5;
    pen.alinea(12, t("blad.vooraf"), 186);
    for (let i = 1; i <= 7; i++) {
      pen.y += 0.6;
      pen.svg += tekst(12, pen.y, `${i}.`);
      pen.alinea(18, t(`blad.h${i}`), 180);
    }
    s += pen.svg;
    y = pen.y + 8;
  }
  const k = Math.min(86 / v.breedte, Math.min(125, 280 - y) / v.hoogte);
  const X = (q: number) => 16 + q * k;
  const Y = (q: number) => y + q * k;
  s += vak(X(0), Y(0), v.breedte * k, v.hoogte * k, "#ffffff");
  for (const d of delen) {
    const [w, h] = [d.b * k, d.h * k];
    const l = Math.min(9, w * 0.7, h * 0.7);
    const mt = `${g(d.b)} × ${g(d.h)}`;
    const [cx, cy] = [X(d.x) + w / 2, Y(d.y) + h / 2 + l * 0.2];
    s += vak(X(d.x), Y(d.y), w, h, KARTON, INKT, 0.15) + tekst(cx, cy, d.label, l, { vet: true, anker: "middle" });
    if (w > breed(mt, 2.6) + 2 && h > l + 6) s += tekst(cx, cy + 4.2, mt, 2.6, { anker: "middle" });
    else if (h > breed(mt, 2.6) + l * 2 + 6 && w > 3.4) s += tekst(cx + 0.9, Y(d.y) + h * 0.78, mt, 2.6, { anker: "middle", draai: -90 });
  }
  p.stappen.forEach((q, i) => {
    const { r } = q;
    const [ax, ay, bx, by] = q.as === "x" ? [q.c, r.y0, q.c, r.y1] : [r.x0, q.c, r.x1, q.c];
    // het nummer staat buiten het vel, of net in het stuk
    const [cx, cy] = q.as === "x" ? [X(ax), Y(ay) + (r.y0 < 1 ? -3 : 3.2)] : [X(ax) + (r.x0 < 1 ? -3 : 3.2), Y(ay)];
    s += lijn(X(ax), Y(ay), X(bx), Y(by), ROOD, 0.5) + `<circle cx="${cx.toFixed(3)}" cy="${cy.toFixed(3)}" r="2.3" fill="#ffffff" stroke="${ROOD}" stroke-width="0.3"/>` + tekst(cx, cy + 1, i + 1, 2.8, { anker: "middle", vet: true, kleur: ROOD });
  });
  const van = (q: Stuknaam | null) => (!q ? t("blad.hetVel") : q.soort === "stuk" ? t("blad.stuk", { n: q.stuk }) : q.soort === "deel" ? q.deel : "");
  const krijgt = (q: Resultaat) => {
    const maat = { b: g(q.b), h: g(q.h) };
    return q.soort === "deel" ? t("blad.deelMaat", { n: q.deel, ...maat }) : q.soort === "stuk" ? t("blad.stukMaat", { n: q.stuk, m: q.met.join(", "), ...maat }) : t("blad.restMaat", maat);
  };
  const pen = new Pen(y + 2);
  if (!p.lukt || !p.stappen.length) pen.alinea(110, t(p.lukt ? "blad.opMaat" : "blad.mes", { m: delen.map((d) => d.label).join(", ") }), 88);
  else
    p.stappen.forEach((q, i) => {
      pen.svg += tekst(110, pen.y, `${i + 1}.`, 3.3, { vet: true, kleur: ROOD });
      pen.alinea(117, t("blad.stap", { a: g(q.aanslag), van: van(q.van), rand: t(q.as === "x" ? "blad.links" : "blad.boven") }), 81);
      pen.alinea(117, t("blad.krijgt", { x: krijgt(q.voor), y: krijgt(q.achter) }), 81, 3.3, { kleur: "#444444" });
      if (q.lengte > SNEDE_MAX) pen.alinea(117, t("blad.lang"), 81, 3.3, { vet: true });
      pen.y += 2.6;
    });
  s += pen.svg;
  if (v.rest && v.rest.b >= 10 && v.rest.h >= 10) s += tekst(16, Y(v.hoogte) + 6, t("blad.restmaat", { b: g(v.rest.b), h: g(v.rest.h) }), 3, { kleur: GRIJS });
  return maakBlad(titel, boek, "snijplan", s);
}
