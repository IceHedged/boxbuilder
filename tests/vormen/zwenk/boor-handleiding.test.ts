// 27.35 BO1, BO5, BO6, BO14–BO19 (0.9.12, aanvulling 1): de handleiding bij de werkwijze boren: de armen lijmen direct na
// het snijden, één stap boren, geen stap aftekenen en prikken, het prikken bij het bevestigen, de hulpmiddelen.
import { describe, expect, it } from "vitest";
import { hulpmiddelTekst } from "../../../src/boxbuilder/kern/bouwstenen/magneet";
import { handleidingStappen } from "../../../src/boxbuilder/kern/handleiding";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { teksten } from "../../../src/boxbuilder/pdf/handleiding";
import { tekstVan } from "../../../src/boxbuilder/teken/handleiding";
import { ZWENKDOOS } from "../../../src/boxbuilder/vormen/zwenk";
import { boorgatTelling } from "../../../src/boxbuilder/vormen/zwenk/boorgaten";
import { BOORSTAP } from "../../../src/boxbuilder/vormen/zwenk/boorstap";
import { KRUISJE } from "../../../src/boxbuilder/vormen/zwenk/handleiding-boren";
import { doos6Kaal } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import nl from "../../../src/i18n/nl.json";
import en from "../../../src/i18n/en.json";
import { maakBeeldmodel } from "../../helpers/eens";

const o = doos6Kaal();
const r = berekenTemplate(o);
const stappen = handleidingStappen(o, r);
const model = maakBeeldmodel(o, r).model;
const ids = stappen.map((s) => s.id);
const tk = { nl: teksten("nl"), en: teksten("en") };
type T = Parameters<typeof tekstVan>[1];
const zin = (t: unknown, taal: "nl" | "en" = "nl") => tekstVan(tk[taal], t as T);
const stap = (id: string) => model.stappen.find((s) => s.id === id)!;
/** Dezelfde doos zonder het veld `gaten` (de werkwijze van 27.31). */
function prikken(): Ontwerp {
  const { gaten: _, ...zwenk } = o.modulair!.zwenk!;
  return { ...o, modulair: { ...o.modulair!, zwenk } };
}

describe("BO14–BO17: de volgorde van doos 6 bij boren", () => {
  it("snijden, armen lijmen, boren, bouwen en bekleden, de armen op de doos, de doos binnen, de middenbak (FA21), de bakken op de armen", () => {
    expect(ids).toEqual([
      "karton", "arm.lagen", BOORSTAP,
      "bak~bak.skelet", "bak~bak.buiten:bak.buiten",
      "zwenkbak~bak.skelet", "zwenkbak~bak.buiten:bak.buiten",
      "r1~bak.skelet",
      "arm.buiten:arm.buiten", "samen.armenOpDoos", "bak~bak.binnen:bak.binnen", "samen.vastOpRand.r1",
      "samen.bakkenOpArmen", "zwenkbak~bak.binnen:bak.binnen", "beweging", "klaar",
    ]);
    expect(stappen.map((s) => s.nummer)).toEqual(ids.map((_, i) => i + 1));
  });
  it("BO15, B13: geen stap aftekenen en prikken, en geen beeld dat aftekent", () => {
    expect(stappen.filter((s) => s.greep === "splitpengat" || s.id.endsWith(".gaten"))).toEqual([]);
    const zinnen = model.stappen.flatMap((s) => s.beelden.map((b) => b.zin.sleutel));
    expect(zinnen.filter((z) => /^beeld\.gat(Merk|Prik)/.test(z))).toEqual([]);
    for (const romp of ["bak", "zwenkbak", "r1", "arm"]) expect(ZWENKDOOS.gatenUitleg!(r, romp), romp).toBeUndefined();
  });
  it("BO14, BO19: de armen lijmen: het aantal lagen uit het ontwerp (2), het deel met de kruisjes boven; × 8", () => {
    const s = stappen.find((x) => x.id === "arm.lagen")!;
    expect([s.uitleg.sleutel, s.uitleg.waarden, s.herhaling, s.nieuwOnderdeel]).toEqual(["huitleg.armLagenBoren", { n: "2" }, 8, true]);
    expect(zin(s.uitleg)).toMatch(/^Elke arm is 2 stroken .* het deel met de kruisjes boven\./);
    expect(zin(s.uitleg)).not.toMatch(/drie|\b3\b/);
    expect(zin(s.uitleg, "en")).toMatch(/^Each arm is 2 strips .* crosses on top\./);
    expect(stap("arm.lagen").beelden.map((b) => zin(b.zin))).toEqual(["Lijm de bovenkant van laag 1 (ZA).", "Leg laag 2 (ZA) erop, de randen gelijk.", "Druk aan en laat onder gewicht drogen."]);
    // (HL10: de tussenkop van de arm staat ook bij het bekleden, na het boren)
    expect(stappen.find((x) => x.id === "arm.buiten:arm.buiten")!.nieuwOnderdeel).toBe(true);
  });
  it("BO16: bouwen en bekleden zoals altijd: elk vlak met papier in één stap, na het boren", () => {
    const boor = ids.indexOf(BOORSTAP);
    expect(stappen.filter((s) => s.soort === "bekleed").every((s) => s.nummer > boor + 1)).toBe(true);
    expect(stappen.filter((s) => s.soort === "bekleed").map((s) => s.vlak)).toEqual(["bak.buiten", "bak.buiten", "arm.buiten", "bak.binnen", "bak.binnen"]);
  });
});

describe("BO15, BO18: de stap boren", () => {
  const s = stap(BOORSTAP);
  it("de kop, de uitleg met de doorsnee en het totaal; geen lijm en geen droogtijd", () => {
    const h = stappen.find((x) => x.id === BOORSTAP)!;
    expect(zin(h.kop)).toBe("Gaten boren");
    expect(zin(h.uitleg)).toMatch(/^Boor op elk kruisje een gat van 3 mm: 48 gaten in totaal\. .*bladen "Grijsbord – vel" achterin\.$/);
    expect(zin(h.uitleg, "en")).toMatch(/^Drill a 3 mm hole on each cross: 48 holes in all\./);
    expect([h.drogen, h.onderdeel, h.vormstap]).toEqual([undefined, undefined, "boorgat"]);
  });
  it("het recept noemt elk deel met het juiste aantal: 4 per wand B (× 2), 2 per wand BZ (× 4), 2 per arm ZA (× 8)", () => {
    expect(s.beelden.map((b) => zin(b.zin))).toEqual([
      "Boor in B op elk kruisje een gat van 3 mm: 4 per deel.",
      "Boor in BZ op elk kruisje een gat van 3 mm: 2 per deel.",
      "Boor in elke arm (ZA) twee gaten van 3 mm, door alle lagen.",
    ]);
    expect(s.beelden.map((b) => b.symbolen.find((x) => x.soort === "herhaal")?.tekst)).toEqual(["× 2", "× 4", "× 8"]);
    // samen: 2 × 4 + 4 × 2 + 8 armen × 2 lagen × 2 = 48 (BO7)
    expect(boorgatTelling(r)).toEqual({ perCode: { B: 8, BZ: 8, ZA: 32 }, totaal: 48 });
    expect(s.nodig.notities!.map((n) => zin(n))).toEqual(["Boorgaten: B: 8, BZ: 8, ZA: 32. Samen 48, elk 3 mm."]);
    expect(s.nodig.hulp.map((n) => zin(n))).toEqual(["Boor 3 mm"]);
    expect(s.nodig.hulp.map((n) => zin(n, "en"))).toEqual(["Drill bit 3 mm"]);
  });
  it("BO9, BO18: elk beeld: het deel plat, per gat een kruisje van 5 mm, één boor met zijn naam; geen priem, geen merkteken", () => {
    for (const [i, n] of [4, 2, 2].entries()) {
      const b = s.beelden[i]!;
      expect(b.delen.filter((d) => d.rol === "actie").map((d) => d.blok.code), b.id).toEqual([["B", "BZ", "ZA"][i]]);
      expect(b.richtlijnen.length, b.id).toBe(2 * n);
      for (const l of b.richtlijnen) expect(Math.hypot(...l.van.map((x, k) => x - l.naar[k]!))).toBeCloseTo(2 * KRUISJE, 6);
      expect(2 * KRUISJE).toBe(5);
      expect(b.delen.filter((d) => d.blok.id.startsWith("gat.")).length, b.id).toBe(n);
      expect(b.namen, b.id).toEqual([{ blokken: ["boor.0"], rol: "boor" }]);
      expect(b.symbolen.some((x) => x.soort === "merk"), b.id).toBe(false);
    }
    // de arm ligt er met zijn twee lagen: 4 dik
    const arm = s.beelden[2]!.delen.find((d) => d.rol === "actie")!.blok;
    expect(arm.max[1] - arm.min[1]).toBe(4);
    expect([zin({ sleutel: "rolkort.boor" }), zin({ sleutel: "rolkort.boor" }, "en")]).toEqual(["boor", "drill"]);
  });
});

describe("BO17: prikken bij het bevestigen", () => {
  it("de armen op de doos: eerst de wand van binnen naar buiten, dan de armen, dan de splitpennen", () => {
    const s = stap("samen.armenOpDoos");
    expect(s.beelden.map((b) => b.zin.sleutel)).toEqual(["beeld.prikWand", "beeld.prikArm", "beeld.zwenkPenDoos", "beeld.zwenkPenDoosAchter", "beeld.benenOpzij", "beeld.benenOpzijAnder"]);
    expect(s.beelden.slice(0, 2).map((b) => zin(b.zin))).toEqual(["Prik de gaten in B2 en B1 open door het papier, van binnen naar buiten.", "Prik de twee gaten van elke arm (ZA) open door het papier."]);
    const [wand, arm] = s.beelden;
    // de priem staat binnen in de doos, voor de binnenkant van de achterste wand; 4 gaten in die wand, × 2 wanden
    expect([wand!.vanBinnen, wand!.kijkOp, wand!.namen?.[0]?.rol, wand!.symbolen.find((x) => x.soort === "herhaal")?.tekst]).toEqual([true, [0, 0, 1], "priem", "× 2"]);
    expect(wand!.delen.filter((d) => d.blok.id.startsWith("gat.")).length).toBe(4);
    expect(wand!.delen.filter((d) => d.blok.groep === "priem").every((d) => Math.abs((d.blok.min[2] + d.blok.max[2]) / 2) < 75)).toBe(true);
    // de armen liggen plat: de priem boven de twee gaten van de eerste, × 8
    expect([arm!.namen?.[0]?.rol, arm!.symbolen.find((x) => x.soort === "herhaal")?.tekst, arm!.delen.filter((d) => d.blok.id.startsWith("gat.")).length]).toEqual(["priem", "× 8", 2]);
    expect(zin(stappen.find((x) => x.id === s.id)!.uitleg)).toMatch(/^Prik eerst elk gat open door het papier, met een priem of een schroefpons: de gaten in de wand van binnen naar buiten, dan de twee gaten van elke arm\. Zet daarna/);
  });
  it("de bakken op de armen: eerst de wanden van de bakken prikken, dan de bakken op de rand en de splitpennen", () => {
    const s = stap("samen.bakkenOpArmen");
    expect(s.beelden.map((b) => b.zin.sleutel)).toEqual(["beeld.prikWand", "beeld.zwenkOpRand", "beeld.zwenkPenBak", "beeld.zwenkPenBakAchter", "beeld.benenOpzij", "beeld.benenOpzijAnder", "beeld.zwenkDicht", "beeld.zwenkOpen"]);
    expect(zin(stappen.find((x) => x.id === s.id)!.uitleg)).toMatch(/^Prik eerst de gaten in de wanden van de bakken open door het papier, van binnen naar buiten, met een priem of een schroefpons\./);
    expect(zin(stappen.find((x) => x.id === s.id)!.uitleg, "en")).toMatch(/^First pierce the holes in the walls of the trays open through the paper/);
  });
  it("BO6: bij elke stap de priem of schroefpons en 8 splitpennen met doorsnee 3 en been 12; geen lijm, geen droogtijd", () => {
    for (const id of ["samen.armenOpDoos", "samen.bakkenOpArmen"]) {
      const s = stap(id);
      expect(s.nodig.onderdelen!.map((h) => zin(h)), id).toEqual(["8 splitpennen 3 mm, been 12 mm"]);
      expect(s.nodig.onderdelen!.map((h) => zin(h, "en")), id).toEqual(["8 split pins 3 mm, leg 12 mm"]);
      expect(s.nodig.hulp.map((h) => zin(h)), id).toEqual(["Priem of schroefpons"]);
      expect(stappen.find((x) => x.id === id)!.drogen, id).toBeUndefined();
    }
  });
  it("BO5: het been dat binnen plat ligt: 12 − 4,4 − 2,4 = 5,2", () => {
    expect(zin(stap("samen.armenOpDoos").beelden[4]!.zin)).toBe("Vouw binnen de benen van elke splitpen naar links en rechts, 5,2 mm plat.");
    expect(stap("samen.armenOpDoos").beelden[4]!.snede!.been).toBe(5.2);
  });
});

describe("BO6: de hulpmiddelen van doos 6", () => {
  it("de splitpen met doorsnee 3 en been 12 (16 stuks), een boor van 3 mm, een priem of schroefpons", () => {
    expect(r.hulpmiddelen).toEqual([{ code: "splitpenBeen", lengte: 12, breedte: 3, aantal: 16, regel: "hulpmiddel.regel.splitpenBeen" }, { code: "boor", lengte: 0, breedte: 3, aantal: 1, regel: "hulpmiddel.regel.boor" }, { code: "priemPons", lengte: 0, breedte: 0, aantal: 1, regel: "hulpmiddel.priemPons" }]);
    expect(r.hulpmiddelen!.map((h) => hulpmiddelTekst(h, "nl"))).toEqual(["Splitpen 3 mm, been 12 mm, 16 stuks", "Boor 3 mm", "Priem of schroefpons"]);
    expect(r.hulpmiddelen!.map((h) => hulpmiddelTekst(h, "en"))).toEqual(["Split pin 3 mm, leg 12 mm, 16 pieces", "Drill bit 3 mm", "Awl or screw punch"]);
  });
});

describe("BO1: zonder het veld gaten blijft de werkwijze van 27.31", () => {
  const p = prikken();
  const rp = berekenTemplate(p);
  const sp = handleidingStappen(p, rp);
  it("de stappen aftekenen en prikken, geen stap boren, de armen na de rompen; de splitpen doorsnee × lengte", () => {
    const pid = sp.map((s) => s.id);
    expect(pid).not.toContain(BOORSTAP);
    expect(pid.filter((id) => id.endsWith(".gaten"))).toEqual(["bak.gaten", "zwenkbak.gaten", "arm.gaten"]);
    expect(pid.indexOf("arm.lagen")).toBeGreaterThan(pid.indexOf("r1~bak.skelet"));
    expect(pid.indexOf("samen.vastOpRand.r1")).toBeGreaterThan(pid.indexOf("bak~bak.binnen:bak.binnen")); // FA21
    expect(sp.find((s) => s.id === "arm.lagen")!.uitleg).toEqual({ sleutel: "huitleg.armLagen", waarden: { n: "3" } });
    expect(sp.find((s) => s.id === "samen.armenOpDoos")!.uitleg).toEqual({ sleutel: "samen.armenOpDoos.uitleg" });
    expect(rp.hulpmiddelen).toEqual([{ code: "splitpen", lengte: 15, breedte: 4, aantal: 16 }]);
    expect(ZWENKDOOS.stapNodig!(rp, sp.find((s) => s.id === "samen.armenOpDoos")!)).toBeUndefined();
  });
  it("KL1: de middenbak draagt geen armen: geen stap met gaten", () => {
    expect(ZWENKDOOS.gatenUitleg!(rp, "r1")).toBeUndefined();
    expect(ZWENKDOOS.gatenUitleg!(rp, "bak")?.sleutel).toBe("huitleg.splitpengat.doos");
  });
});

describe("BO19: elke tekst van de handleiding van doos 6 bestaat in beide talen", () => {
  it("de koppen, de uitleg, de zinnen en wat nodig is: geen ontbrekende sleutel, geen open plaats", () => {
    const sleutels = new Set<string>();
    const lees = (x: unknown): void => {
      if (!x || typeof x !== "object") return;
      if (Array.isArray(x)) return x.forEach(lees);
      const t = x as { sleutel?: unknown; sleutels?: Record<string, string> };
      if (typeof t.sleutel === "string") {
        sleutels.add(t.sleutel);
        for (const s of Object.values(t.sleutels ?? {})) sleutels.add(s);
      }
      for (const [k, v] of Object.entries(x)) if (k !== "blok" && k !== "delen") lees(v);
    };
    for (const s of stappen) lees([s.kop, s.uitleg, s.drogen]);
    for (const s of model.stappen) lees([s.nodig, s.beelden.map((b) => [b.zin, b.actieNaam])]);
    for (const b of model.stappen.flatMap((s) => s.beelden)) for (const n of b.namen ?? []) sleutels.add(`rolkort.${n.rol}`);
    const kent = (lijst: Record<string, string>, k: string) => lijst[k] !== undefined || lijst[k.replace(/\d+/g, "#")] !== undefined;
    // (de naam van een kartondeel heeft een eigen terugval: kern/plaatnamen.ts)
    const echte = [...sleutels].filter((k) => /^[a-z][A-Za-z]*\.[A-Za-z0-9.#]+$/.test(k) && !k.startsWith("deel."));
    expect(echte.length).toBeGreaterThan(40);
    expect(echte.filter((k) => !kent(nl as Record<string, string>, k))).toEqual([]);
    expect(echte.filter((k) => !kent(en as Record<string, string>, k))).toEqual([]);
    for (const taal of ["nl", "en"] as const) for (const s of stappen) for (const t of [s.kop, s.uitleg]) expect(zin(t, taal), `${taal} ${s.id}`).not.toMatch(/[{}]|^[a-z]+\.[a-zA-Z.]+$/);
  });
});
