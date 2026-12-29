// Plan 0.9.8, TT5: elk scherm van de lijst (tests/ui/helpers/schermen) in donker.
// (a) de achtergrond van <body> is --papier in donker en <html> heeft data-thema="donker" (TH2, TH4);
// (b) geen zichtbaar element met eigen tekst heeft een contrast onder 3 : 1 met zijn eigen achtergrond.
// Niet gemeten: tekst op een vel (IN2), inhoud (IN1: een staal, een scan, <img>, <canvas>, tekst in <svg>),
// uitgeschakelde elementen (:disabled, aria-disabled, .grijs) en tekst waar iets anders overheen ligt.
// Geen vergelijking van beelden: de test draait ook op Windows (de CI).
// Met DONKER_BEELD=<map> schrijft de test van elk scherm een beeld (<id>.png) en de meting (contrast/<id>.json en
// contrast.json, ook het aantal kleine teksten onder 4,5 : 1, CT1; metingen/<id>.txt: elke meting) in die map. Nooit in docs/.
import { mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { SCHERMEN, bereidVoor, velSelectors } from "./helpers/schermen";

test.use({ viewport: { width: 1280, height: 800 } });

const DONKER = "rgb(42, 38, 32)"; // TH2: --papier in donker (#2a2620)
const DREMPEL = 3; // TT5
const MAP = process.env.DONKER_BEELD;

interface Meting {
  tekst: string;
  element: string;
  kleur: string;
  achtergrond: string;
  contrast: number;
  px: number;
  vet: boolean;
  uit: boolean;
}
interface Uitkomst {
  gemeten: number;
  /** tekst met een contrast onder 4,5 : 1 (ook de overtredingen onder 3 : 1 en de uitgeschakelde elementen) */
  laag: Meting[];
  /** tekst in <svg> buiten een vel: telt niet mee voor TT5 (een tekening kan inhoud zijn, IN1) */
  svgTekst: number;
  /** GEGEVEN: tekst in <svg> buiten een vel met een contrast onder 3 : 1 tussen de vulkleur en het vlak achter de tekening */
  svgLaag: Meting[];
  /** tekst op een vel (IN2): niet gemeten */
  opVel: number;
  /** tekst op een vlak met een eigen kleur in het style-attribuut (een staal, IN1): niet gemeten */
  inhoud: string[];
  /** tekst op een vlak met een achtergrondbeeld of verloop: niet te meten */
  beeld: string[];
  /** tekst waar iets anders overheen ligt (een sluier, een dialoog, een menu): niet gemeten */
  afgedekt: number;
  /** alleen met DONKER_BEELD: elke meting (om de meting na te kijken naast het beeld) */
  alle: Meting[];
  /** alleen met DONKER_BEELD: de afgedekte teksten, met wat erop ligt */
  onder: string[];
}

/** De meting, in de pagina. */
function meet([vellen, alles]: [string[], boolean]): Uitkomst {
  const doek = document.createElement("canvas");
  doek.width = doek.height = 1;
  const ctx = doek.getContext("2d", { willReadFrequently: true })!;
  type Rgba = [number, number, number, number];
  const bekend = new Map<string, Rgba>();
  /** één beeldpunt in deze kleur op een dekkende ondergrond */
  const punt = (kleur: string, onder: string): number[] => {
    ctx.globalAlpha = 1;
    ctx.fillStyle = onder;
    ctx.fillRect(0, 0, 1, 1);
    ctx.fillStyle = kleur;
    ctx.fillRect(0, 0, 1, 1);
    return [...ctx.getImageData(0, 0, 1, 1).data];
  };
  /** Een CSS-kleur (ook oklab(...), color(...), color-mix(...)) naar sRGB 0–255 met dekking 0–1. */
  const naarRgba = (kleur: string): Rgba => {
    const al = bekend.get(kleur);
    if (al) return al;
    let uit: Rgba;
    const m = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/.exec(kleur);
    const deel = (s: string) => (s.endsWith("%") ? parseFloat(s) / 100 : parseFloat(s));
    if (m) uit = [+m[1]!, +m[2]!, +m[3]!, m[4] === undefined ? 1 : deel(m[4])];
    else {
      const d = /^(\w+\([^()]*?)\s*\/\s*([\d.]+%?)\s*\)$/.exec(kleur);
      if (d) {
        // de dekking staat in de tekst; de kleur zelf (zonder dekking) gaat langs het canvas
        const p = punt(`${d[1]})`, "#000");
        uit = [p[0]!, p[1]!, p[2]!, deel(d[2]!)];
      } else {
        // onbekende vorm: teken op zwart en op wit en reken de dekking terug
        const z = punt(kleur, "#000");
        const w = punt(kleur, "#fff");
        const a = Math.min(1, Math.max(0, 1 - (w[0]! - z[0]!) / 255));
        uit = a > 0 ? [Math.min(255, z[0]! / a), Math.min(255, z[1]! / a), Math.min(255, z[2]! / a), a] : [0, 0, 0, 0];
      }
    }
    bekend.set(kleur, uit);
    return uit;
  };
  type Rgb = [number, number, number];
  const over = (boven: Rgba, onder: Rgb, dekking = 1): Rgb => {
    const a = boven[3] * dekking;
    return [boven[0] * a + onder[0] * (1 - a), boven[1] * a + onder[1] * (1 - a), boven[2] * a + onder[2] * (1 - a)];
  };
  const meng = (a: Rgb, b: Rgb, t: number): Rgb => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const licht = (c: Rgb) => {
    const f = (v: number) => {
      const s = v / 255;
      return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]);
  };
  const contrast = (a: Rgb, b: Rgb) => {
    const [x, y] = [licht(a), licht(b)];
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  };
  const hex = (c: Rgb) => "#" + c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");

  /** de voorouders van buiten naar binnen: <html> … het element */
  const keten = (el: Element): Element[] => {
    const k: Element[] = [];
    for (let e: Element | null = el; e; e = e.parentElement) k.unshift(e);
    return k;
  };
  /**
   * Wat je ziet: de achtergrond achter de tekst en de tekst zelf. Elk element legt zijn background-color (met dekking)
   * op wat eronder ligt; een element met opacity mengt zichzelf en alles erin met wat eronder ligt.
   */
  const zichtbaar = (k: Element[], i: number, onder: Rgb, tekstkleur: string): { vlak: Rgb; tekst: Rgb } => {
    const cs = getComputedStyle(k[i]!);
    const hier = over(naarRgba(cs.backgroundColor), onder);
    const binnen = i === k.length - 1 ? { vlak: hier, tekst: over(naarRgba(tekstkleur), hier) } : zichtbaar(k, i + 1, hier, tekstkleur);
    const o = parseFloat(cs.opacity);
    return o < 1 ? { vlak: meng(onder, binnen.vlak, o), tekst: meng(onder, binnen.tekst, o) } : binnen;
  };

  const uitkomst: Uitkomst = { gemeten: 0, laag: [], svgTekst: 0, svgLaag: [], opVel: 0, inhoud: [], beeld: [], afgedekt: 0, alle: [], onder: [] };
  const naam = (el: Element) => {
    const klasse = typeof el.className === "string" ? el.className.trim().split(/\s+/).filter((c) => c && !c.startsWith("svelte-")).join(".") : "";
    const ouder = el.parentElement;
    const ok = ouder && typeof ouder.className === "string" ? ouder.className.trim().split(/\s+/).filter((c) => c && !c.startsWith("svelte-")).join(".") : "";
    return `${ouder ? ouder.tagName.toLowerCase() + (ok ? "." + ok : "") + " > " : ""}${el.tagName.toLowerCase()}${klasse ? "." + klasse : ""}`;
  };

  /** Ligt het punt in het venster en ligt dit element daar bovenaan? */
  let erop: Element | null = null;
  const bovenaan = (el: Element, x: number, y: number): boolean => {
    if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) return false;
    // een element zonder muis (pointer-events: none) wordt door elementFromPoint overgeslagen: zet het even aan
    const h = el as HTMLElement;
    const geenMuis = getComputedStyle(el).pointerEvents === "none";
    const oud = geenMuis ? h.style.getPropertyValue("pointer-events") : "";
    const oudBelang = geenMuis ? h.style.getPropertyPriority("pointer-events") : "";
    if (geenMuis) h.style.setProperty("pointer-events", "auto", "important");
    const top = document.elementFromPoint(x, y);
    if (geenMuis) {
      if (oud) h.style.setProperty("pointer-events", oud, oudBelang);
      else h.style.removeProperty("pointer-events");
    }
    erop = top;
    if (!top || top === el) return !!top;
    if (!el.contains(top)) return false;
    // een kind van het element ligt op de tekst: dekt het de tekst af (een eigen vlak of een beeld), dan is zij niet te zien
    for (let e: Element | null = top; e && e !== el; e = e.parentElement) {
      if (/^(img|canvas|svg|video)$/i.test(e.tagName) || naarRgba(getComputedStyle(e).backgroundColor)[3] > 0.5) return false;
    }
    return true;
  };

  const beoordeel = (el: Element, tekst: string, rechthoeken: DOMRect[], tekstkleur: string) => {
    if (vellen.some((v) => el.closest(v))) return void uitkomst.opVel++;
    const inSvg = !!el.closest("svg");
    if (inSvg) {
      // de tekst van een tekening: de vulkleur telt, niet `color`; alleen als gegeven (de vormen onder de tekst zijn onbekend)
      const cs = getComputedStyle(el);
      rechthoeken = [el.getBoundingClientRect()];
      tekstkleur = cs.fill;
      if (!/^(rgb|oklab|oklch|lab|lch|color)/.test(tekstkleur) || parseFloat(cs.fillOpacity) === 0) return void uitkomst.svgTekst++;
    }
    const k = keten(el);
    // onzichtbaar: display none, visibility hidden, opacity 0
    if (getComputedStyle(el).visibility !== "visible") return;
    if (k.some((e) => getComputedStyle(e).display === "none" || parseFloat(getComputedStyle(e).opacity) === 0)) return;
    const vakken = rechthoeken.filter((r) => r.width > 1 && r.height > 1);
    if (!vakken.length) return;
    // zichtbaar als het midden van een van de regels van de tekst in het venster ligt en het element daar bovenaan ligt
    const inVenster = vakken.filter((r) => r.right > 0 && r.bottom > 0 && r.left < innerWidth && r.top < innerHeight);
    if (!inVenster.length) return;
    if (!inVenster.slice(0, 4).some((r) => bovenaan(el, r.left + r.width / 2, r.top + r.height / 2))) {
      if (alles) uitkomst.onder.push(`${naam(el)}  "${tekst.slice(0, 40)}"  onder  ${erop ? naam(erop) : "niets"}`);
      return void uitkomst.afgedekt++;
    }

    // IN1: een vlak met een eigen kleur in het style-attribuut (geen token) is inhoud (een staal); een beeld of verloop is niet te meten
    for (let j = k.length - 1; j >= 0; j--) {
      const e = k[j] as HTMLElement;
      const cs = getComputedStyle(e);
      if (cs.backgroundImage !== "none") return void uitkomst.beeld.push(`${naam(el)}: ${tekst.slice(0, 40)}`);
      const eigen = e.style ? e.style.backgroundColor || e.style.background : "";
      if (eigen && !/var\(|transparent|none|inherit|currentcolor/i.test(eigen)) return void uitkomst.inhoud.push(`${naam(el)}: ${tekst.slice(0, 40)}`);
      if (naarRgba(cs.backgroundColor)[3] >= 1) break; // een dekkend vlak: wat eronder ligt, doet niet mee
    }

    const { vlak, tekst: kleur } = zichtbaar(k, 0, [255, 255, 255], tekstkleur);
    const c = contrast(kleur, vlak);
    if (inSvg) {
      uitkomst.svgTekst++;
      if (c < 3) uitkomst.svgLaag.push({ tekst: tekst.slice(0, 40), element: naam(el), kleur: hex(kleur), achtergrond: hex(vlak), contrast: Math.round(c * 100) / 100, px: parseFloat(getComputedStyle(el).fontSize), vet: false, uit: false });
      return;
    }
    uitkomst.gemeten++;
    if (c >= 4.5 && !alles) return;
    const cs = getComputedStyle(el);
    const px = parseFloat(cs.fontSize);
    const vet = (parseInt(cs.fontWeight) || 400) >= 700;
    const uit = !!el.closest(':disabled, [aria-disabled="true"], .grijs, [inert]');
    const m = { tekst: tekst.slice(0, 40), element: naam(el), kleur: hex(kleur), achtergrond: hex(vlak), contrast: Math.round(c * 100) / 100, px, vet, uit };
    if (alles) uitkomst.alle.push(m);
    if (c < 4.5) uitkomst.laag.push(m);
  };

  const bereik = document.createRange();
  const loper = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const gezien = new Set<Element>();
  for (let n = loper.nextNode(); n; n = loper.nextNode()) {
    const tekst = (n.textContent ?? "").replace(/\s+/g, " ").trim();
    const el = n.parentElement;
    if (!tekst || !el || gezien.has(el)) continue;
    if (/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|OPTION|OPTGROUP|TITLE)$/.test(el.tagName)) continue;
    gezien.add(el);
    // alle tekstknopen die direct in dit element staan
    const rechthoeken: DOMRect[] = [];
    const delen: string[] = [];
    for (const kind of el.childNodes) {
      if (kind.nodeType !== Node.TEXT_NODE || !(kind.textContent ?? "").trim()) continue;
      bereik.selectNodeContents(kind);
      rechthoeken.push(...bereik.getClientRects());
      delen.push((kind.textContent ?? "").replace(/\s+/g, " ").trim());
    }
    beoordeel(el, delen.join(" "), rechthoeken, getComputedStyle(el).color);
  }
  // de waarde en de placeholder van een invoerveld
  for (const el of document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>("input, textarea, select")) {
    if (el instanceof HTMLInputElement && /^(checkbox|radio|range|color|file|hidden|image)$/.test(el.type)) continue;
    const waarde = el instanceof HTMLSelectElement ? (el.selectedOptions[0]?.textContent ?? "") : el.value;
    const vak = el.getBoundingClientRect();
    if (waarde.trim()) beoordeel(el, waarde.trim(), [vak], getComputedStyle(el).color);
    else if (!(el instanceof HTMLSelectElement) && el.placeholder.trim()) beoordeel(el, `(placeholder) ${el.placeholder.trim()}`, [vak], getComputedStyle(el, "::placeholder").color);
  }
  return uitkomst;
}

/** kleine tekst (CT1): onder 18 px vet of 24 px gewoon */
const klein = (m: Meting) => (m.vet ? m.px < 18 : m.px < 24);
const regel = (m: Meting) => `  "${m.tekst}"  ${m.element}  kleur ${m.kleur} op ${m.achtergrond}  contrast ${m.contrast.toFixed(2)} : 1  (${m.px} px${m.vet ? " vet" : ""})`;

/** DONKER_BEELD: de meting van dit scherm bewaren en contrast.json opnieuw samenstellen uit alle schermen. */
function bewaar(id: string, u: Uitkomst): void {
  if (!MAP) return;
  const per = join(MAP, "contrast");
  mkdirSync(per, { recursive: true });
  const telt = u.laag.filter((m) => !m.uit);
  const gegeven = {
    id,
    gemeten: u.gemeten,
    onder3: telt.filter((m) => m.contrast < DREMPEL),
    kleinOnder45: telt.filter((m) => klein(m) && m.contrast >= DREMPEL).length,
    kleinOnder45Voorbeelden: [...new Map(telt.filter((m) => klein(m) && m.contrast >= DREMPEL).map((m) => [`${m.kleur} op ${m.achtergrond}`, m])).values()].slice(0, 8),
    uitgeschakeldOnder45: u.laag.filter((m) => m.uit).length,
    svgOnder3: u.svgLaag.length,
    svgOnder3Voorbeelden: [...new Map(u.svgLaag.map((m) => [`${m.element} ${m.kleur} op ${m.achtergrond}`, m])).values()].slice(0, 8),
    nietGemeten: { svgTekst: u.svgTekst, opVel: u.opVel, afgedekt: u.afgedekt, inhoud: u.inhoud, beeld: u.beeld },
  };
  writeFileSync(join(per, `${id}.json`), JSON.stringify(gegeven, null, 1));
  mkdirSync(join(MAP, "metingen"), { recursive: true });
  writeFileSync(join(MAP, "metingen", `${id}.txt`), u.alle.map((m) => `${m.contrast.toFixed(2).padStart(5)}  ${m.kleur} op ${m.achtergrond}  ${m.uit ? "UIT " : ""}${m.element}  "${m.tekst}"`).join("\n") + "\n" + u.onder.map((r) => `AFGEDEKT  ${r}\n`).join(""));
  const alles = readdirSync(per)
    .filter((n) => n.endsWith(".json"))
    .sort()
    .map((n) => JSON.parse(readFileSync(join(per, n), "utf8")) as typeof gegeven);
  const tijdelijk = join(MAP, `contrast.${process.pid}.tmp`);
  writeFileSync(tijdelijk, JSON.stringify(alles, null, 1));
  renameSync(tijdelijk, join(MAP, "contrast.json"));
}

// Valse stilte is erger dan een valse melding: de meting moet een bekende fout zien. Deze test zet vlakken met een
// bekend contrast op het hoofdmenu en vergelijkt de uitkomst.
test("TT5: de meting zelf: zij meldt slechte tekst en slaat over wat niet meetelt", async ({ page }) => {
  await bereidVoor(page, SCHERMEN.find((s) => s.module === "start")!, "donker", true);
  await page.goto("/");
  await page.evaluate(() => {
    const stijl = document.createElement("style");
    stijl.textContent = `
      .proef { position: fixed; left: 0; top: 0; z-index: 99999; width: 600px; padding: 4px; font-size: 14px; background: var(--papier); color: var(--inkt); }
      .proef > * { display: block; height: 22px; margin: 2px; }
      .p-wit { background: white; }
      .p-mix { color: color-mix(in oklab, var(--inkt) 20%, var(--papier)); }
      .p-dekking { opacity: 0.25; }
      .p-laag { background: rgb(255 255 255 / 0.85); }
      .p-geenmuis { pointer-events: none; color: var(--inkt-30); }
      .p-vel { background: var(--vel); color: var(--vel-inkt); }
      .p-onder { position: relative; }
      .p-onder > i { position: absolute; inset: 0; background: var(--papier); }
      .p-veld { background: white; color: var(--inkt); }
      .p-veld::placeholder { color: var(--inkt); }
      .p-uit { color: var(--inkt-30); }
      .p-inkt { background: var(--inkt); color: var(--papier); }
    `;
    document.head.append(stijl);
    const d = document.createElement("div");
    d.className = "proef";
    d.innerHTML = `
      <span class="p-goed">GOED gewone tekst</span>
      <span class="p-inkt">GOED inktvlak</span>
      <span class="p-wit">FOUT wit vlak</span>
      <span class="p-mix">FOUT mengsel</span>
      <span class="p-dekking">FOUT dekking</span>
      <span class="p-laag"><b>FOUT laag</b></span>
      <span class="p-geenmuis">FOUT zonder muis</span>
      <input class="p-veld" value="FOUT veld" />
      <input class="p-veld" placeholder="FOUT plaats" />
      <span class="p-vel p-wit" data-proef-vel>VEL tekst</span>
      <span class="p-onder">ONDER tekst<i></i></span>
      <button class="p-uit" disabled>UIT knop</button>
      <span class="p-uit" aria-disabled="true">UIT regel</span>
      <svg width="200" height="22"><text x="2" y="15" fill="#333">SVG tekst</text></svg>
    `;
    document.body.append(d);
  });
  const u = await page.evaluate(meet, [["[data-proef-vel]"], true] as [string[], boolean]);
  const proef = (lijst: Meting[]) => lijst.filter((m) => /^(\(placeholder\) )?(GOED|FOUT|VEL|ONDER|UIT|SVG) /.test(m.tekst));
  const onder3 = proef(u.laag).filter((m) => !m.uit && m.contrast < DREMPEL).map((m) => m.tekst);
  expect(onder3.sort()).toEqual(["(placeholder) FOUT plaats", "FOUT dekking", "FOUT laag", "FOUT mengsel", "FOUT veld", "FOUT wit vlak", "FOUT zonder muis"]);
  // uitgeschakeld: wel gemeten, telt niet mee
  expect(proef(u.laag).filter((m) => m.uit).map((m) => m.tekst).sort()).toEqual(["UIT knop", "UIT regel"]);
  // goed: gemeten met het contrast van inkt op papier (TH2: 13,8 : 1), in beide richtingen
  const goed = proef(u.alle).filter((m) => m.tekst.startsWith("GOED"));
  expect(goed.map((m) => m.contrast)).toEqual([13.83, 13.83]);
  // een vel en afgedekte tekst: niet gemeten
  expect(proef(u.alle).some((m) => /^(VEL|ONDER)/.test(m.tekst))).toBe(false);
  expect(u.opVel).toBeGreaterThanOrEqual(1);
  expect(u.afgedekt).toBeGreaterThanOrEqual(1);
  // tekst in een tekening: alleen als gegeven
  expect(u.svgLaag.map((m) => m.tekst)).toContain("SVG tekst");
});

for (const s of SCHERMEN) {
  test(`donker: ${s.id}`, async ({ page }) => {
    await bereidVoor(page, s, "donker", true);
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    await s.open(page);

    // (a) TH2, TH4
    expect(await page.evaluate(() => document.documentElement.getAttribute("data-thema"))).toBe("donker");
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe(DONKER);

    // (c) het beeld, alleen op verzoek en nooit in docs/
    if (MAP) {
      mkdirSync(MAP, { recursive: true });
      await page.screenshot({ path: join(MAP, `${s.id}.png`), animations: "disabled", caret: "hide" });
    }

    // (b) TT5
    const u = await page.evaluate(meet, [velSelectors(s), !!MAP] as [string[], boolean]);
    bewaar(s.id, u);
    expect(u.gemeten, "er is tekst gemeten").toBeGreaterThan(0);
    const fout = u.laag.filter((m) => !m.uit && m.contrast < DREMPEL);
    expect(fout.length, `${s.id} (${s.naam}): ${fout.length} tekst(en) onder ${DREMPEL} : 1 in donker\n${fout.map(regel).join("\n")}\n`).toBe(0);
  });
}
