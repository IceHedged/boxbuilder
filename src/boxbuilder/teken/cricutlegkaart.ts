// H25.15, stap 7 (plan 0.9.11, 6.1 en 6.2): de legkaarten van de export voor de Cricut, als SVG-tekst voor de PDF.
// Eerst het overzicht (de matten, de stukken, de standen, wat niet past of ontbreekt), dan één pagina per mat. Zonder DOM.
// Elke pagina is A4 staand in mm. Vaste indeling: kop boven, tekeningen links, teksten rechts; zo ligt geen tekst over een andere.
import { getal, vertaal, vul, type Sleutel, type Taal } from "../../i18n";
import { BLOKHOEK, KLEUR, MAT, type CricutMat, type CricutMateriaal, type CricutUitkomst, type Maat, type Punt } from "../kern/cricut";
import { inVeelhoek, omhullende, opPlaats } from "../kern/cricut/meetkunde";
import { snijlijnen } from "../kern/cricut/snijlijnen";
import { binnenPunt } from "../kern/polygoon";
import { escape } from "./handleiding";
import { breedteVan, breekRegels } from "./kobolijst";

export interface Legkaart {
  titel: string;
  svg: string;
  formaat: "staand" | "liggend";
}

const PAGINA = { b: 210, h: 297, marge: 12 } as const;
/** De twee kolommen van een legkaart: links de tekeningen, rechts de teksten. */
const LINKS = { x: PAGINA.marge, b: 96 } as const;
const RECHTS = { x: 116, b: PAGINA.b - PAGINA.marge - 116 } as const;
const BOVEN = 38;
const ONDER = PAGINA.h - PAGINA.marge;
/** De grootste hoogte van de tekening van de mat (de grote mat is dan 96 × 192 mm). */
const MAT_HOOGTE = 192;
const INKT = "#222222";
const GRIJS = "#666666";
const RASTER = "#d0d0d0";
const MATVLAK = "#f2f2f2";
const DEELVLAK = "#e3eef6";
/** Een inch: de afstand tussen twee lijnen van het raster van de mat (F1). */
const INCH = 25.4;
/** De lettergrootten (mm) van de teksten rechts: de grootste die past. */
const GROOTTEN = [3.1, 2.8, 2.5, 2.2] as const;
const REGELHOOGTE = 1.38;

type T = (sleutel: Sleutel, waarden?: Record<string, string>) => string;
const n = (v: number): string => String(Math.round(v * 100) / 100 + 0);

// ── tekst zetten ────────────────────────────────────────────────────────────────────────────────────────────────────

/** Eén alinea: een kopje, of een regel met (voor een lijst) een merk ervoor ("1.", "–"). */
interface Regel {
  tekst: string;
  kop?: true;
  vet?: true;
  merk?: string;
}
/** Eén gezette tekstregel. `in` = inspringen (mm), `boven` = wit erboven (in regels). */
interface Lijn {
  tekst: string;
  vet: boolean;
  kop: boolean;
  in: number;
  merk?: string;
  boven: number;
}

/** Een woord dat breder is dan de kolom (een lange naam zonder spaties) wordt per teken afgebroken. */
function hak(tekst: string, breedte: number, g: number, vet: boolean): string[] {
  const letter = vet ? "Libron-Bold" : "Libron";
  if (breedteVan(tekst, g, letter) <= breedte) return [tekst];
  const uit: string[] = [];
  let deel = "";
  for (const teken of tekst) {
    if (deel && breedteVan(deel + teken, g, letter) > breedte) {
      uit.push(deel);
      deel = teken;
    } else deel += teken;
  }
  return deel ? [...uit, deel] : uit;
}

/** De alinea's in regels van ten hoogste `breedte` mm bij lettergrootte `g` mm. */
function zet(regels: readonly Regel[], breedte: number, g: number): Lijn[] {
  const uit: Lijn[] = [];
  for (const r of regels) {
    const vet = !!(r.kop || r.vet);
    const inspring = r.merk ? breedteVan(r.merk, g) + g * 0.5 : 0;
    const stukken = breekRegels(r.tekst, breedte - inspring, g, vet ? "Libron-Bold" : "Libron").flatMap((x) => hak(x, breedte - inspring, g, vet));
    stukken.forEach((tekst, i) => uit.push({ tekst, vet, kop: !!r.kop, in: inspring, ...(i === 0 && r.merk ? { merk: r.merk } : {}), boven: i === 0 && r.kop && uit.length ? 0.7 : 0 }));
  }
  return uit;
}
const hoogteVan = (lijnen: readonly Lijn[], g: number): number => lijnen.reduce((s, l) => s + (1 + l.boven) * g * REGELHOOGTE, 0);

function tekst(x: number, y: number, inhoud: string, g: number, extra = ""): string {
  return `<text x="${n(x)}" y="${n(y)}" font-family="sans-serif" font-size="${n(g)}" fill="${INKT}"${extra}>${escape(inhoud)}</text>`;
}
/** De regels onder elkaar; `y` is de bovenkant van de eerste regel. */
function tekenLijnen(lijnen: readonly Lijn[], x: number, y: number, g: number): string {
  const uit: string[] = [];
  for (const l of lijnen) {
    y += l.boven * g * REGELHOOGTE;
    const vet = l.vet ? ' font-weight="bold"' : "";
    if (l.merk) uit.push(tekst(x, y + g, l.merk, g));
    uit.push(tekst(x + l.in, y + g, l.tekst, g, vet));
    y += g * REGELHOOGTE;
  }
  return uit.join("");
}
/** De regels over pagina's van `hoogte` mm. Een kopje staat nooit onderaan zonder twee regels eronder. */
function verdeel(lijnen: readonly Lijn[], g: number, hoogte: number): Lijn[][] {
  const uit: Lijn[][] = [];
  let pagina: Lijn[] = [];
  let vol = 0;
  for (const l of lijnen) {
    const nodig = (1 + l.boven + (l.kop ? 2 : 0)) * g * REGELHOOGTE;
    if (pagina.length && vol + nodig > hoogte) {
      uit.push(pagina);
      pagina = [];
      vol = 0;
    }
    const eerste = pagina.length === 0;
    pagina.push(eerste ? { ...l, boven: 0 } : l);
    vol += (1 + (eerste ? 0 : l.boven)) * g * REGELHOOGTE;
  }
  if (pagina.length) uit.push(pagina);
  return uit;
}

// ── de pagina ───────────────────────────────────────────────────────────────────────────────────────────────────────

/** Een tekst op één regel: kleiner als zij anders breder is dan `breedte`, maar niet kleiner dan `klein`; dan kort met "…". */
function passend(x: number, y: number, inhoud: string, g: number, klein: number, breedte: number, extra: string, vet: boolean): string {
  const breed = (s: string) => Math.max(breedteVan(s, 1, vet ? "Libron-Bold" : "Libron"), 0.001);
  let kort = inhoud;
  if (breed(inhoud) * klein > breedte) {
    const tekens = [...inhoud];
    while (tekens.length > 1 && breed(`${tekens.join("").trimEnd()}…`) * klein > breedte) tekens.pop();
    kort = `${tekens.join("").trimEnd()}…`;
  }
  return tekst(x, y, kort, Math.min(g, Math.floor((breedte / breed(kort)) * 100) / 100), extra + (vet ? ' font-weight="bold"' : ""));
}
/** Een pagina met haar kop: de titel en eronder de naam van het ontwerp. De eerste laag is een witte rechthoek (voor de PDF). */
function pagina(titel: string, onder: string, inhoud: string): Legkaart {
  const breed = PAGINA.b - 2 * PAGINA.marge;
  const kop = passend(PAGINA.marge, 18, titel, 5, 3.4, breed, " data-titel=\"1\"", true) + passend(PAGINA.marge, 24, onder, 3.2, 2.6, breed, "", false).replace(`fill="${INKT}"`, `fill="${GRIJS}"`);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${PAGINA.b}mm" height="${PAGINA.h}mm" viewBox="0 0 ${PAGINA.b} ${PAGINA.h}"><title>${escape(titel)}</title><rect width="${PAGINA.b}" height="${PAGINA.h}" fill="#ffffff"/>${kop}${inhoud}</svg>`;
  return { titel, svg, formaat: "staand" };
}
/** Pagina's met alleen tekst (het overzicht, en het vervolg van een legkaart waar de tekst niet op past). */
function tekstPaginas(titel: string, onder: string, lijnen: readonly Lijn[], g: number, t: T, vervolg = false): Legkaart[] {
  return verdeel(lijnen, g, ONDER - 30).map((deel, i) => pagina(i === 0 && !vervolg ? titel : t("cricut.vervolg", { titel }), onder, tekenLijnen(deel, PAGINA.marge, 30, g)));
}

/** Een pijl van a naar b; `dubbel` = een punt aan beide einden. */
function pijl(a: Punt, b: Punt, dubbel: boolean): string {
  const l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  const u = { x: (b.x - a.x) / l, y: (b.y - a.y) / l };
  const k = 1.7;
  const punt = (p: Punt, r: 1 | -1) => `M${n(p.x)} ${n(p.y)} L${n(p.x - r * u.x * k - u.y * k * 0.4)} ${n(p.y - r * u.y * k + u.x * k * 0.4)} L${n(p.x - r * u.x * k + u.y * k * 0.4)} ${n(p.y - r * u.y * k - u.x * k * 0.4)} Z`;
  return `<path d="M${n(a.x)} ${n(a.y)} L${n(b.x)} ${n(b.y)}" stroke="${INKT}" stroke-width="0.3" fill="none"/><path d="${punt(b, 1)}${dubbel ? ` ${punt(a, -1)}` : ""}" fill="${INKT}"/>`;
}
/** CR8: de looprichting als pijl met twee punten in een vak van 8 × 6 mm: liggend (langs x) of staand (langs y). */
const looppijl = (x: number, y: number, as: "x" | "y"): string => `<g data-looprichting="${as}">${as === "x" ? pijl({ x, y: y + 3 }, { x: x + 8, y: y + 3 }, true) : pijl({ x: x + 4, y }, { x: x + 4, y: y + 6 }, true)}</g>`;

// ── de teksten ──────────────────────────────────────────────────────────────────────────────────────────────────────

const maker = (taal: Taal) => {
  const t: T = (sleutel, waarden) => (waarden ? vul(vertaal(taal, sleutel), waarden) : vertaal(taal, sleutel));
  const maat = (m: Maat) => t("cricut.maat", { b: getal(taal, m.breedte), h: getal(taal, m.hoogte) });
  /** CM8: de naam van de mat zoals in de naam van het bestand (6.1): "mat 2 (groot)", de mat van CM3. */
  const matNaam = (m: CricutMat) => t("cricut.matNaam", { n: String(m.nummer), mat: t(m.indeling.mat === "klein" ? "cricut.klein" : "cricut.groot") });
  /** CI11: de standen van de twee schakelaars; zij staan op de eerste pagina en op elke legkaart. */
  const standen = (u: CricutUitkomst): Regel[] => [
    { tekst: `${t("cricut.overmaten")}: ${t(u.standen.overmaten ? "cricut.aan" : "cricut.uit")}` },
    { tekst: `${t("cricut.bogen")}: ${t(u.standen.bogen ? "cricut.aan" : "cricut.uit")}` },
  ];
  /** Het stuk met zijn herkomst: uit een vel gesneden (CM9) of van de rol (CM2). */
  const stuk = (m: CricutMat): string => {
    const i = m.indeling;
    if (i.bron === "matstuk" && i.matstuk) return t("cricut.stuk.matstuk", { maat: maat(i.stuk), vel: maat(i.matstuk.vel) });
    return i.bron === "rol" ? t("cricut.stuk.rol", { maat: maat(i.stuk) }) : maat(i.stuk);
  };
  return { taal, t, maat, matNaam, standen, stuk, keer: (k: number) => t("cricut.keer", { n: String(k) }) };
};
type Maker = ReturnType<typeof maker>;

const REDEN = { "te-groot": "cricut.reden.teGroot", "grote-mat-uit": "cricut.reden.groteMatUit", "geen-vel-lang-genoeg": "cricut.reden.geenVelLangGenoeg" } as const;

/** 6.1: de eerste pagina: de matten, de stukken, de standen, wat niet past of ontbreekt, en wat de controle afkeurde. */
function overzicht(u: CricutUitkomst, k: Maker): Regel[] {
  const { t, maat, matNaam } = k;
  const uit: Regel[] = [{ tekst: t("cricut.o.standen"), kop: true }, ...k.standen(u), { tekst: t("cricut.ci6") }];
  const perMateriaal = (kop: Sleutel, regels: (m: CricutMateriaal) => Regel[]) => {
    const delen = u.materialen.map((m) => ({ m, regels: regels(m) })).filter((x) => x.regels.length);
    if (delen.length) uit.push({ tekst: t(kop), kop: true }, ...delen.flatMap((x) => [{ tekst: x.m.naam, vet: true as const }, ...x.regels]));
  };
  if (!u.materialen.some((m) => m.matten.length)) uit.push({ tekst: t("cricut.o.matten"), kop: true }, { tekst: t("cricut.o.geenMatten") });
  perMateriaal("cricut.o.matten", (m) =>
    m.matten.map((x) =>
      // stap 8: een afgekeurd bestand wordt niet geëxporteerd; de legkaart meldt het met de regels die niet klopten
      x.controle.goed
        ? { merk: "–", tekst: t("cricut.o.matRegel", { mat: matNaam(x), stuk: maat(x.indeling.stuk), keer: k.keer(x.keer), codes: x.codes.map((c) => c.join(", ")).join(" | ") }) }
        : { merk: "–", tekst: t("cricut.o.afgekeurd", { mat: matNaam(x), regels: [...new Set(x.controle.fouten.map((f) => f.regel))].join(", ") }) },
    ),
  );
  // de stukken die nodig zijn: per materiaal de maat en het aantal; bij een matstuk het vel waar het uit komt (CM9)
  perMateriaal("cricut.o.stukken", (m) => {
    const telling = new Map<string, number>();
    for (const x of m.matten) if (x.controle.goed) telling.set(k.stuk(x), (telling.get(k.stuk(x)) ?? 0) + x.keer);
    return [...telling].map(([tekstStuk, aantal]) => ({ merk: "–", tekst: t("cricut.o.stukRegel", { aantal: String(aantal), stuk: tekstStuk }) }));
  });
  // CR9, CM7: de delen die niet passen, met code, maat en reden; CM10: wat ontbreekt, als oppervlak en als delen
  perMateriaal("cricut.o.pastNiet", (m) => [
    ...m.pastNiet.map((p) => ({ merk: "–", tekst: t("cricut.o.pastNietRegel", { code: p.code, maat: maat({ breedte: p.b, hoogte: p.h }), reden: t(REDEN[p.reden]) }) })),
    ...(m.tekort ? [{ merk: "–", tekst: t("cricut.o.tekort", { opp: getal(k.taal, m.tekort.oppervlak / 100), codes: m.tekort.codes.join(", ") }) }] : []),
    // 27.35, BO10, BO11: hun boorgaten tekent de gebruiker zelf af; de aftekentekening heeft ze
    ...(m.zonderKruis ? [{ merk: "–", tekst: t("cricut.o.zonderKruis", { n: String(m.zonderKruis.aantal), codes: m.zonderKruis.codes.join(", ") }) }] : []),
  ]);
  // PL6 en het besluit bij CI2: papier zonder vel, of een papiersoort die op geen vel past: geen snijbestand
  const geen = u.materialen.filter((m) => m.groep.geenBestand);
  if (geen.length) uit.push({ tekst: t("cricut.o.geenBestand"), kop: true }, ...geen.map((m) => ({ merk: "–", tekst: t(m.groep.geenBestand === "geen-maat" ? "cricut.o.geenMaat" : "cricut.o.pastOpGeenVel", { materiaal: m.naam }) })));
  return uit;
}

/** 6.2: de teksten van één legkaart: de kop, het matstuk, de meldingen en de handelingen in Design Space. */
function kaartTeksten(u: CricutUitkomst, mat: CricutMateriaal, m: CricutMat, k: Maker): Regel[] {
  const { t, maat } = k;
  const i = m.indeling;
  const soort = mat.groep.soort;
  const zacht = soort === "papier" || soort === "linnen";
  const uit: Regel[] = [
    { tekst: `${t("cricut.kop.materiaal")}: ${mat.naam}` },
    { tekst: `${t("cricut.kop.mat")}: ${k.matNaam(m)}` },
    { tekst: `${t("cricut.kop.stuk")}: ${k.stuk(m)}` },
    { tekst: `${t("cricut.kop.blok")}: ${maat({ breedte: i.blok.b, hoogte: i.blok.h })}` },
    { tekst: `${t("cricut.kop.rand")}: ${t("cricut.mm", { n: getal(k.taal, i.rand) })}` },
    ...k.standen(u),
    // CR11: het materiaal dat de gebruiker in Design Space kiest; leeg = geen regel
    ...(mat.keuze.materiaal ? [{ tekst: `${t("cricut.kop.designSpace")}: ${mat.keuze.materiaal}` }] : []),
    { tekst: `${t("cricut.kop.mes")}: ${t(mat.profiel.gereedschap.mes === "diep" ? "cricut.mes.diep" : "cricut.mes.fijn")}` },
    // CR12: gelijke matten zijn één bestand: "2× snijden", met de codes van elke keer
    ...(m.keer > 1 ? [{ tekst: k.keer(m.keer), vet: true as const }, ...m.codes.map((c, j) => ({ tekst: t("cricut.keerRegel", { i: String(j + 1), codes: c.join(", ") }) }))] : [{ tekst: `${t("cricut.kop.delen")}: ${(m.codes[0] ?? []).join(", ")}` }]),
  ];
  // CM9, 4.4: het matstuk en de twee reststukken: de gegevens voor "Gebruiken" in de papierlade
  if (i.bron === "matstuk" && i.matstuk) {
    uit.push({ tekst: t("cricut.matstuk.kop"), kop: true }, { tekst: t("cricut.matstuk.vel", { maat: maat(i.matstuk.vel) }) }, { tekst: t("cricut.matstuk.stuk", { maat: maat(i.matstuk) }) }, { tekst: t("cricut.matstuk.volgorde") });
    i.matstuk.resten.forEach((r, j) => uit.push({ tekst: t("cricut.matstuk.rest", { n: "AB"[j] ?? String(j + 1), maat: maat(r) }) }));
    if (i.matstuk.gedraaid) uit.push({ tekst: t("cricut.matstuk.gedraaid") });
    uit.push({ tekst: t("cricut.matstuk.lade") });
  } else if (i.bron === "rol") uit.push({ tekst: t("cricut.rol", { maat: maat(i.stuk) }), vet: true });
  const meldingen: string[] = [];
  // stap 8: een afgekeurd bestand wordt niet geëxporteerd
  if (!m.controle.goed) meldingen.push(t("cricut.o.afgekeurd", { mat: k.matNaam(m), regels: [...new Set(m.controle.fouten.map((f) => f.regel))].join(", ") }));
  const codes = (c: readonly string[]) => ({ codes: [...new Set(c)].join(", ") });
  if (i.smalleRand) meldingen.push(t("cricut.m.smalleRand", { rand: getal(k.taal, i.rand), keuze: getal(k.taal, mat.keuze.rand) })); // CR10
  if (i.ingekort) meldingen.push(t("cricut.m.ingekort", { lengte: getal(k.taal, MAT.klein.raster.h) })); // CM6
  if (m.zonderCode.length) meldingen.push(t("cricut.m.zonderCode", codes(m.zonderCode))); // CR7a
  if (m.handwerk.length) meldingen.push(t("cricut.m.handwerk", codes(m.handwerk))); // besluit bij CI3: inkepingen blijven handwerk
  for (const d of m.boorgaten?.d ?? []) meldingen.push(t("cricut.m.boorgaten", { d: getal(k.taal, d) })); // 27.35, BO10
  if (m.losStuk.length) meldingen.push(t("cricut.m.losStuk", codes(m.losStuk))); // CI10
  if (m.zonderOvermaat) meldingen.push(t("cricut.m.zonderOvermaat")); // CI8
  if (m.metSneden && zacht) meldingen.push(t("cricut.m.metSneden")); // CI9
  if (zacht && !mat.groep.uitVoorraad) meldingen.push(t("cricut.m.geenVoorraad")); // 4.4, PL10
  meldingen.push(t("cricut.ci6")); // CI6
  uit.push({ tekst: t("cricut.letOp"), kop: true }, ...meldingen.map((x) => ({ merk: "–", tekst: x })));
  // 6.2: de vier handelingen; de tweede hangt af van het materiaal (grijsbord: alleen als de pen aan staat, CR7a)
  // 27.35, BO10: met kruisjes is er ook een groep voor de pen als "code met de pen" uit staat
  const pen = mat.profiel.gereedschap.pen;
  const tweede = soort === "grijsbord" ? (m.boorgaten ? [t(pen ? "cricut.h.penKruisjes" : "cricut.h.kruisjes")] : pen ? [t("cricut.h.pen")] : []) : [t("cricut.h.vouwlijn")];
  uit.push({ tekst: t("cricut.designSpace"), kop: true }, ...[t("cricut.h.uploaden"), ...tweede, t("cricut.h.bijvoegen"), t("cricut.h.maken")].map((x, j) => ({ merk: `${j + 1}.`, tekst: x })));
  return uit;
}

// ── de tekeningen ───────────────────────────────────────────────────────────────────────────────────────────────────

const rechthoek = (x: number, y: number, b: number, h: number, extra: string): string => `<rect x="${n(x)}" y="${n(y)}" width="${n(b)}" height="${n(h)}" ${extra}/>`;

type Stuk = readonly [Punt, Punt];
/** Raakt het lijnstuk a–b het vak met midden c en halve maten hb × hh? (Het lijnstuk afgeknipt op het vak.) */
function raaktVak([a, b]: Stuk, c: Punt, hb: number, hh: number): boolean {
  let t0 = 0;
  let t1 = 1;
  for (const [p, d, half] of [[a.x - c.x, b.x - a.x, hb], [a.y - c.y, b.y - a.y, hh]] as const) {
    if (Math.abs(d) < 1e-9) {
      if (Math.abs(p) >= half) return false;
      continue;
    }
    const u = (-half - p) / d;
    const v = (half - p) / d;
    t0 = Math.max(t0, Math.min(u, v));
    t1 = Math.min(t1, Math.max(u, v));
  }
  return t0 < t1;
}

/**
 * De code in een deel: zo groot als past, en een kwartslag gedraaid als het deel daarvoor te smal is. Zij staat op het
 * punt dat het verst van de rand ligt; loopt daar een snij- of rillijn door de letters (een uitsnede, een snede), dan op
 * de vrije plaats die het dichtst bij dat punt ligt. Is er geen vrije plaats, dan blijft zij in het midden.
 */
function codeIn(code: string, punten: readonly Punt[], lijnen: readonly Stuk[]): string {
  const vak = omhullende(punten);
  const b = vak.x1 - vak.x0;
  const h = vak.y1 - vak.y0;
  let c = binnenPunt(punten.map((p) => ({ x: p.x, y: p.y })));
  const breed = Math.max(breedteVan(code, 1, "Libron-Bold"), 0.001);
  const liggend = Math.min(3, h * 0.7, (b * 0.85) / breed);
  const staand = Math.min(3, b * 0.7, (h * 0.85) / breed);
  const g = Math.max(0.8, liggend, staand);
  const gedraaid = staand > liggend * 1.2;
  // het vak van de letters, met 0,3 mm lucht
  const lang = (breed * g) / 2 + 0.3;
  const kort = g * 0.45 + 0.3;
  const [hb, hh] = gedraaid ? [kort, lang] : [lang, kort];
  const dichtbij = lijnen.filter(([p, q]) => Math.max(p.x, q.x) > vak.x0 && Math.min(p.x, q.x) < vak.x1 && Math.max(p.y, q.y) > vak.y0 && Math.min(p.y, q.y) < vak.y1);
  const vrij = (m: Punt) => !dichtbij.some((l) => raaktVak(l, m, hb, hh));
  if (!vrij(c)) {
    const stap = Math.max(b, h) / 16;
    const proef: Punt[] = [];
    for (let x = vak.x0 + hb; x <= vak.x1 - hb; x += stap) for (let y = vak.y0 + hh; y <= vak.y1 - hh; y += stap) proef.push({ x, y });
    const midden = c;
    const afstand = (m: Punt) => Math.hypot(m.x - midden.x, m.y - midden.y);
    c = proef.sort((p, q) => afstand(p) - afstand(q)).find((m) => vrij(m) && [-1, 1].every((i) => [-1, 1].every((j) => inVeelhoek({ x: m.x + i * hb, y: m.y + j * hh }, punten)))) ?? c;
  }
  const draai = gedraaid ? ` transform="rotate(-90 ${n(c.x)} ${n(c.y)})"` : "";
  return tekst(c.x, c.y + g * 0.35, code, g, ` text-anchor="middle" font-weight="bold" data-code="${escape(code)}"${draai}`);
}

/**
 * 6.2: de mat op schaal `s` met haar rasterhoek op (ox, oy): het raster in inches (F1), het stuk met zijn linkerbovenhoek op
 * de rasterhoek (CR4), de grens van het snijvlak, de ankersnede (CR5), de delen met hun code, en de snij- en rillijnen.
 */
function tekenMat(m: CricutMat, ox: number, oy: number, s: number): string {
  const i = m.indeling;
  const mat = MAT[i.mat];
  const X = (x: number) => ox + x * s;
  const Y = (y: number) => oy + y * s;
  const uit: string[] = [rechthoek(ox, oy, mat.raster.b * s, mat.raster.h * s, `fill="${MATVLAK}" stroke="${GRIJS}" stroke-width="0.2" data-mat="${i.mat}"`)];
  const raster: string[] = [];
  for (let x = INCH; x < mat.raster.b - 1; x += INCH) raster.push(`M${n(X(x))} ${n(oy)} L${n(X(x))} ${n(Y(mat.raster.h))}`);
  for (let y = INCH; y < mat.raster.h - 1; y += INCH) raster.push(`M${n(ox)} ${n(Y(y))} L${n(X(mat.raster.b))} ${n(Y(y))}`);
  uit.push(`<path d="${raster.join(" ")}" stroke="${RASTER}" stroke-width="0.1" fill="none"/>`);
  // CR4: de linkerbovenhoek van het stuk ligt op de rasterhoek
  uit.push(rechthoek(ox, oy, i.stuk.breedte * s, i.stuk.hoogte * s, `fill="#ffffff" stroke="${INKT}" stroke-width="0.25" data-stuk="1"`));
  // de delen als vlak; hun randen komen uit de snijlijnen (CR2: een gedeelde lijn staat er één keer)
  const contouren = i.plaatsen.map((p) => p.deel.contour.map((q) => opPlaats(q, p, p.deel.h)).map((q) => ({ x: X(BLOKHOEK + q.x), y: Y(BLOKHOEK + q.y) })));
  for (const c of contouren) uit.push(`<path d="M${c.map((q) => `${n(q.x)} ${n(q.y)}`).join(" L")} Z" fill="${DEELVLAK}" stroke="none"/>`);
  const lijnen: Stuk[] = [];
  for (const pad of snijlijnen(i)) {
    if (pad.groep === "schrijven") continue;
    const pt = pad.punten.map((q) => ({ x: X(BLOKHOEK + q.x), y: Y(BLOKHOEK + q.y) }));
    pt.forEach((q, j) => (j + 1 < pt.length || pad.gesloten) && lijnen.push([q, pt[(j + 1) % pt.length]!]));
    const d = `M${pad.punten.map((q) => `${n(X(BLOKHOEK + q.x))} ${n(Y(BLOKHOEK + q.y))}`).join(" L")}${pad.gesloten ? " Z" : ""}`;
    // CR7: snijden zwart, rillen blauw en dun
    uit.push(`<path d="${d}" stroke="${KLEUR[pad.groep]}" stroke-width="${pad.groep === "rillen" ? 0.15 : 0.3}" fill="none" data-groep="${pad.groep}"/>`);
  }
  // 27.35, BO10: de kruisjes van de boorgaten, in de kleur van de pen; de code van het deel ontwijkt ze
  for (const pad of m.boorgaten?.paden ?? []) {
    const [a, b] = pad.punten.map((q) => ({ x: X(BLOKHOEK + q.x), y: Y(BLOKHOEK + q.y) })) as [Punt, Punt];
    lijnen.push([a, b]);
    uit.push(`<path d="M${n(a.x)} ${n(a.y)} L${n(b.x)} ${n(b.y)}" stroke="${KLEUR.schrijven}" stroke-width="0.2" fill="none" data-groep="schrijven" data-kruis="1"/>`);
  }
  // CR4, F4: het snijvlak begint 6,35 mm uit de rasterhoek
  uit.push(rechthoek(X(BLOKHOEK), Y(BLOKHOEK), mat.snijvlak.b * s, mat.snijvlak.h * s, `fill="none" stroke="${GRIJS}" stroke-width="0.2" stroke-dasharray="1 1" data-snijvlak="1"`));
  i.plaatsen.forEach((p, j) => uit.push(codeIn(p.deel.code, contouren[j]!, lijnen)));
  return `<g data-tekening="mat">${uit.join("")}</g>`;
}

/** De uitleg onder de tekening: de lijnen, en de looprichting van het vel als pijl (CR8; ontbreekt zij, dan geen pijl). */
function legenda(m: CricutMat, x: number, y: number, t: T): string {
  const g = 2.7;
  const lijn = (lx: number, ly: number, extra: string) => `<path d="M${n(lx)} ${n(ly)} L${n(lx + 8)} ${n(ly)}" fill="none" ${extra}/>`;
  const half = LINKS.b / 2;
  const uit = [
    lijn(x, y + 2, `stroke="${KLEUR.snijden}" stroke-width="0.3"`) + tekst(x + 10, y + 3, t("cricut.legenda.snijden"), g),
    // CR11: grijsbord heeft geen rillijnen; dan ook geen regel in de uitleg
    ...(m.indeling.plaatsen.some((p) => p.deel.rillen.length) ? [lijn(x + half, y + 2, `stroke="${KLEUR.rillen}" stroke-width="0.15"`) + tekst(x + half + 10, y + 3, t("cricut.legenda.rillen"), g)] : []),
    lijn(x, y + 9, `stroke="${GRIJS}" stroke-width="0.2" stroke-dasharray="1 1"`) + tekst(x + 10, y + 10, t("cricut.legenda.snijvlak"), g),
  ];
  const as = m.indeling.looprichting;
  if (as) uit.push(looppijl(x + half, y + 6, as) + tekst(x + half + 10, y + 10, t("cricut.looprichting"), g));
  return `<g data-legenda="1">${uit.join("")}</g>`;
}

/**
 * CM9: het vel met het matstuk (M) in de hoek, de twee sneden in hun volgorde (1, 2) en de reststukken (A, B). Past in een
 * vak van 44 × `hoogte` mm vanaf (x, y), met 4 mm rand voor de nummers; rechts ervan de looprichting van het vel.
 */
function tekenVel(m: CricutMat, x: number, y: number, hoogte: number, t: T): string {
  const ms = m.indeling.matstuk!;
  // het matstuk in de assen van het vel: gedraaid = een kwartslag ten opzichte van de mat
  const w = ms.gedraaid ? ms.hoogte : ms.breedte;
  const h = ms.gedraaid ? ms.breedte : ms.hoogte;
  const s = Math.min(40 / ms.vel.breedte, (hoogte - 4) / ms.vel.hoogte);
  const ox = x + 4;
  const oy = y + 4;
  const B = ms.vel.breedte * s;
  const H = ms.vel.hoogte * s;
  const dwars = ms.eerst === "dwars";
  // de twee reststukken: na de eerste snede het stuk over de hele zijde, na de tweede het stuk naast het matstuk
  const vakken = (dwars ? [{ x: 0, y: h, b: ms.vel.breedte, h: ms.vel.hoogte - h }, { x: w, y: 0, b: ms.vel.breedte - w, h }] : [{ x: w, y: 0, b: ms.vel.breedte - w, h: ms.vel.hoogte }, { x: 0, y: h, b: w, h: ms.vel.hoogte - h }]).filter((v) => v.b > 0.01 && v.h > 0.01);
  /** De letter van een reststuk: zijn plaats in `resten` (het grootste eerst), zodat tekening en tekst gelijk zijn. */
  const over = ms.resten.map((r, j) => ({ r, letter: "AB"[j] ?? String(j + 1) }));
  const letterVan = (v: { b: number; h: number }): string => {
    const j = over.findIndex((o) => (Math.abs(o.r.breedte - v.b) < 0.01 && Math.abs(o.r.hoogte - v.h) < 0.01) || (Math.abs(o.r.breedte - v.h) < 0.01 && Math.abs(o.r.hoogte - v.b) < 0.01));
    return j < 0 ? "" : over.splice(j, 1)[0]!.letter;
  };
  const midden = (cx: number, cy: number, inhoud: string, extra = "") => tekst(ox + cx * s, oy + cy * s + 0.9, inhoud, 2.6, ` text-anchor="middle"${extra}`);
  const snede = (a: Punt, b: Punt) => `<path d="M${n(ox + a.x * s)} ${n(oy + a.y * s)} L${n(ox + b.x * s)} ${n(oy + b.y * s)}" stroke="${KLEUR.snijden}" stroke-width="0.3" fill="none" data-matsnede="1"/>`;
  const boven = (nr: string) => tekst(ox + w * s, oy - 1, nr, 2.6, ' text-anchor="middle" font-weight="bold"');
  const opzij = (nr: string) => tekst(ox + B + 1, oy + h * s + 0.9, nr, 2.6, ' font-weight="bold"');
  const uit = [rechthoek(ox, oy, B, H, `fill="#ffffff" stroke="${INKT}" stroke-width="0.25" data-vel="1"`), rechthoek(ox, oy, w * s, h * s, `fill="${DEELVLAK}" stroke="none" data-matstuk="1"`), midden(w / 2, h / 2, "M", ' font-weight="bold"')];
  for (const v of vakken) uit.push(midden(v.x + v.b / 2, v.y + v.h / 2, letterVan(v)));
  if (dwars) {
    if (h < ms.vel.hoogte - 0.01) uit.push(snede({ x: 0, y: h }, { x: ms.vel.breedte, y: h }), opzij("1"));
    if (w < ms.vel.breedte - 0.01) uit.push(snede({ x: w, y: 0 }, { x: w, y: h }), boven(h < ms.vel.hoogte - 0.01 ? "2" : "1"));
  } else {
    if (w < ms.vel.breedte - 0.01) uit.push(snede({ x: w, y: 0 }, { x: w, y: ms.vel.hoogte }), boven("1"));
    if (h < ms.vel.hoogte - 0.01) uit.push(snede({ x: 0, y: h }, { x: w, y: h }), tekst(ox - 1, oy + h * s + 0.9, w < ms.vel.breedte - 0.01 ? "2" : "1", 2.6, ' text-anchor="end" font-weight="bold"'));
  }
  // CM9, CR8: de looprichting in de assen van het vel
  const as = m.indeling.looprichting;
  if (as) uit.push(looppijl(ox + B + 6, oy, ms.gedraaid ? (as === "x" ? "y" : "x") : as) + tekst(ox + B + 16, oy + 4, t("cricut.looprichting"), 2.6));
  return `<g data-tekening="vel">${uit.join("")}</g>`;
}

/** 6.2: de legkaart van één mat (en, als de tekst er niet op past, een vervolgpagina). */
function kaart(u: CricutUitkomst, mat: CricutMateriaal, m: CricutMat, ontwerpNaam: string, k: Maker): Legkaart[] {
  const { t } = k;
  const i = m.indeling;
  const titel = t("cricut.kaartTitel", { materiaal: mat.naam, n: String(m.nummer), mat: t(i.mat === "klein" ? "cricut.klein" : "cricut.groot") });
  const raster = MAT[i.mat].raster;
  const s = Math.min(LINKS.b / Math.max(raster.b, i.stuk.breedte), MAT_HOOGTE / Math.max(raster.h, i.stuk.hoogte));
  const midden = LINKS.x + (raster.b * s) / 2;
  // y = 0 gaat eerst de machine in: de pijl wijst aan de bovenkant van de mat weg
  const machine = `<g data-machine="1">${tekst(midden, BOVEN - 5.5, t("cricut.machine"), 2.8, ' text-anchor="middle"')}${pijl({ x: midden, y: BOVEN - 0.5 }, { x: midden, y: BOVEN - 4.5 }, false)}</g>`;
  const onderMat = BOVEN + Math.max(raster.h, i.stuk.hoogte) * s + 3;
  const links = machine + tekenMat(m, LINKS.x, BOVEN, s) + legenda(m, LINKS.x, onderMat, t) + (i.bron === "matstuk" && i.matstuk ? tekenVel(m, LINKS.x, onderMat + 15, Math.min(60, ONDER - onderMat - 15), t) : "");
  const regels = kaartTeksten(u, mat, m, k);
  const ruimte = ONDER - 30;
  const g = GROOTTEN.find((x) => hoogteVan(zet(regels, RECHTS.b, x), x) <= ruimte) ?? GROOTTEN.at(-1)!;
  const [eerste = [], ...rest] = verdeel(zet(regels, RECHTS.b, g), g, ruimte);
  return [pagina(titel, ontwerpNaam, links + `<g data-teksten="1">${tekenLijnen(eerste, RECHTS.x, 30, g)}</g>`), ...(rest.length ? tekstPaginas(titel, ontwerpNaam, rest.flat(), g, t, true) : [])];
}

/**
 * De legkaarten van de export voor de Cricut (6.1, 6.2), in de taal van de export: eerst het overzicht (zo nodig over meer
 * pagina's), dan één pagina per mat. Ook een afgekeurde mat krijgt haar kaart: het overzicht zegt dat haar bestand ontbreekt.
 */
export function cricutLegkaarten(u: CricutUitkomst, ontwerpNaam: string, taal: Taal): Legkaart[] {
  const k = maker(taal);
  const eerst = tekstPaginas(k.t("cricut.titel"), ontwerpNaam, zet(overzicht(u, k), PAGINA.b - 2 * PAGINA.marge, 3.3), 3.3, k.t);
  return [...eerst, ...u.materialen.flatMap((mat) => mat.matten.flatMap((m) => kaart(u, mat, m, ontwerpNaam, k)))];
}
