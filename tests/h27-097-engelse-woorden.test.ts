// Ronde 0.9.6 (versie 0.9.7), stap F, na STOP 2: vraag 12 (T10; O-095-29, O-096-95; V907): voor één ding één Engels woord.
// frontplaat = front panel; romp = body; doos = box; bak = tray; trekker = pull tab; lusje = pull loop; snede en gleuf = slot;
// bodem = bottom. De test legt nl.json en en.json naast elkaar, sleutel voor sleutel. Een uitzondering staat hieronder met haar reden.
import { describe, expect, it } from "vitest";
import { beeldSvg } from "../src/boxbuilder/teken/beeld";
import { nieuwBeeld, type Beeldmodel } from "../src/boxbuilder/kern/instructie/handeling";
import { tekenInstelling } from "../src/boxbuilder/teken/stapblad";
import { teksten } from "../src/boxbuilder/pdf/handleiding";
import nlJson from "../src/i18n/nl.json";
import enJson from "../src/i18n/en.json";

const nl = nlJson as Record<string, string>;
const en = enJson as Record<string, string>;
/** De steekbinding heeft haar eigen woorden (SKILL.md); een `{romp}` is een plaats voor een naam, geen woord. */
const sleutels = Object.keys(nl).filter((k) => !k.startsWith("stab."));
const kaal = (s: string) => s.replace(/\{[^}]*\}/g, "…");

interface Woord {
  naam: string;
  /** Het Nederlandse woord, ook in een samenstelling en in het meervoud. */
  nl: RegExp;
  en: RegExp;
  /** Woorden die er alleen op lijken. */
  niet?: RegExp;
  /** Sleutel → reden. */
  uitzondering?: Record<string, string>;
}
const WOORDEN: Woord[] = [
  { naam: "frontplaat", nl: /frontpla(at|ten)/i, en: /\bfront panels?\b/i },
  { naam: "romp", nl: /\bromp(en)?\b/i, en: /\bbod(y|ies)\b/i },
  { naam: "doos", nl: /(doos|dozen)\b/i, en: /\bbox(es)?\b/i },
  { naam: "bak", nl: /bak(ken|je|jes)?\b|bakken/i, en: /\btrays?\b/i, niet: /prullenbak/gi },
  { naam: "trekker", nl: /\btrekkers?\b/i, en: /\bpull tabs?\b/i },
  { naam: "lusje", nl: /\blusjes?\b/i, en: /\bpull loops?\b/i },
  { naam: "snede, gleuf", nl: /\bsneden?\b|\bgleu(f|fje|ven)\b/i, en: /\bslots?\b/i },
  {
    naam: "bodem",
    nl: /bodem/i,
    en: /\bbottom\b/i,
    // een tussenbodem is geen bodem maar een vloer halverwege: "intermediate floor", in het middendeel van de ladetoren "middle floor"
    niet: /tussenbodem/gi,
    uitzondering: { "deel.bakkentoren.F": "de bodem van een deksel ligt boven: 'Lid top'" },
  },
];

describe("V907 (vraag 12): voor één ding één Engels woord", () => {
  it.each(WOORDEN)("$naam: zegt nl het woord, dan zegt en het vaste woord", (w) => {
    const bedoeld = sleutels.filter((k) => w.nl.test(kaal(nl[k]!).replace(w.niet ?? /$^/g, "")));
    expect(bedoeld.length).toBeGreaterThan(2);
    const anders = bedoeld.filter((k) => !w.en.test(kaal(en[k]!)));
    // precies de uitzonderingen: een uitzondering die niet meer nodig is, gaat uit de lijst
    expect(anders.map((k) => `${k}: ${en[k]}`)).toEqual(Object.keys(w.uitzondering ?? {}).map((k) => `${k}: ${en[k]}`));
  });

  it("de oude woorden staan nergens meer: front plate, front board, slit; box voor een bak, base voor een bodem, pull tab voor een lusje", () => {
    const met = (r: RegExp, ook: (k: string) => boolean = () => true) => sleutels.filter((k) => r.test(kaal(en[k]!)) && ook(k)).map((k) => `${k}: ${en[k]}`);
    expect(met(/\bfront (plates?|boards?)\b/i)).toEqual([]);
    expect(met(/\bslits?\b/i)).toEqual([]);
    expect(met(/\bpull tabs?\b/i, (k) => !/trekker/i.test(nl[k]!))).toEqual([]);
    expect(met(/\bbox(es)?\b/i, (k) => !/do(os|zen)/i.test(nl[k]!))).toEqual([]);
    // "base" is de basis van een modulaire doos (de keuze Bak, Toren, Ladetoren, Zwenkniveaus) of het basisvlak van een vel
    expect(met(/\bbases?\b/i, (k) => !/basis|zwenkniveaus/i.test(nl[k]!))).toEqual([]);
    expect(met(/\bbod(y|ies)\b/i, (k) => !/romp/i.test(nl[k]!))).toEqual([]);
    // de keuze "Zwenkniveaus" heet in het Engels naar haar bakken
    expect(met(/\btrays?\b/i, (k) => !/bak/i.test(nl[k]!)).map((x) => x.split(":")[0])).toEqual(["box.cel.basis.zwenk", "weiger.zwenkBasis.remedie"]);
  });

  it("BC22: elke zin bij een beeld blijft binnen 15 woorden (zonder de namen die erin komen)", () => {
    const telt = (s: string) => kaal(s).split(/\s+/).filter((x) => /[\p{L}\p{N}…]/u.test(x)).length;
    const lang = sleutels.filter((k) => k.startsWith("beeld.") && WOORDEN.some((w) => w.nl.test(nl[k]!)) && telt(en[k]!) > Math.max(15, telt(nl[k]!)));
    expect(lang.map((k) => `${telt(en[k]!)} ${k}: ${en[k]}`)).toEqual([]);
  });

  it("BT11: de letters op de kubus horen bij het woord: V en B in het Nederlands, F en T in het Engels", () => {
    const model = { stappen: [], patroon: [], actiekleur: "#d55e00", lijmkleur: "#009e73" } as unknown as Beeldmodel;
    const beeld = { ...nieuwBeeld(1, 0, { soort: "plaatsen", camera: "boven-voor-rechts", groep: "x", zin: { sleutel: "" } }) };
    const letters = (taal: "nl" | "en") => {
      const svg = beeldSvg(beeld, tekenInstelling(model, teksten(taal), { x: 0, y: 0, b: 100, h: 70 }));
      return [.../<g data-kubus.*?<\/g>/s.exec(svg)![0].matchAll(/>([A-Z])<\/text>/g)].map((x) => x[1]).sort();
    };
    expect(letters("nl")).toEqual(["B", "V"]);
    expect(letters("en")).toEqual(["F", "T"]);
    expect(en["legenda.kubus"]).toContain("F = front, T = top");
    expect(en["legenda.tafel"]).toContain("front (F) and top (T)");
  });
});
