// 27.35 HB5, HB7, HB8, AT2–AT6, BO8, BO14–BO17 (0.9.12, fase E): de handleiding van de trap zoals de bouwer van het proefstuk haar
// leest: elk deel heeft zijn eigen gaten, de volgorde, de maten in de zinnen, en de beelden met de strips rechtop.
import { describe, expect, it } from "vitest";
import { vulBekleding } from "../../../src/boxbuilder/kern/bekleding/toewijzing";
import { dekking, gvFouten, handleidingStappen, volgordeFouten } from "../../../src/boxbuilder/kern/handleiding";
import { maakBeeldmodel } from "../../../src/boxbuilder/kern/instructie/stappen";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { omhulling } from "../../../src/boxbuilder/kern/ruimte";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { teksten } from "../../../src/boxbuilder/pdf/handleiding";
import { tekstVan } from "../../../src/boxbuilder/teken/handleiding";
import { kopUitleg } from "../../../src/boxbuilder/teken/stapblad";
import { boorgaten, boorgatenInBlokken } from "../../../src/boxbuilder/vormen/zwenk/boorgaten";
import { doos4, doos5, proefstukTrap } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";

const tk = { nl: teksten("nl"), en: teksten("en") };
const zin = (t: unknown, taal: "nl" | "en" = "nl") => tekstVan(tk[taal], t as Parameters<typeof tekstVan>[1]);
function lees(ruw: Ontwerp) {
  const o = vulBekleding(ruw);
  const r = berekenTemplate(o);
  const stappen = handleidingStappen(o, r);
  const { model, fouten } = maakBeeldmodel(o, r, { camera: false });
  return { o, r, stappen, ids: stappen.map((s) => s.id), model, fouten: [...fouten, ...dekking(o, r, stappen), ...volgordeFouten(o, r, stappen), ...gvFouten(o, r, stappen)], stap: (id: string) => model.stappen.find((s) => s.id === id)!, h: (id: string) => stappen.find((s) => s.id === id)! };
}
const zonderBoren = (o: Ontwerp): Ontwerp => { const uit = structuredClone(o); delete uit.modulair!.zwenk!.gaten; return uit; };
const P = lees(proefstukTrap());
const beelden = (x: typeof P, id: string, taal: "nl" | "en" = "nl") => x.stap(id).beelden.map((b) => zin(b.zin, taal));

describe("BO7, BO8: één code is één patroon van gaten", () => {
  for (const [naam, maak] of Object.entries({ proefstuk: proefstukTrap, doos4, doos5 })) {
    it(`${naam}: elke plaat met een code heeft de gaten van die code, of hun spiegelbeeld`, () => {
      const r = berekenTemplate(maak());
      const perCode = boorgaten(r)!;
      const perBlok = new Map<string, { code: string; x: number[] }>();
      for (const g of boorgatenInBlokken(r)) { const p = perBlok.get(g.blok) ?? { code: g.code, x: [] }; p.x.push(g.x); perBlok.set(g.blok, p); }
      for (const [blok, { code, x }] of perBlok) {
        const lengte = r.karton.find((k) => k.code === code)!.lengte;
        const rond = (l: number[]) => l.map((q) => Math.round(q * 2) / 2).sort((a, b) => a - b).join();
        const goed = [rond(perCode[code]!.map((q) => q.x)), rond(perCode[code]!.map((q) => lengte - q.x))];
        expect(goed, `${blok} ${code}`).toContain(rond(x));
      }
    });
  }
  it("AT2: de bakjes hebben elk hun eigen gaten: 78,1, 130,4 en 182,7 van de linkerrand van het karton", () => {
    const g = boorgaten(P.r)!;
    expect(["BZTA", "BZTB", "BZTC"].map((c) => g[c]!.map((q) => Math.round(q.x * 10) / 10))).toEqual([[78.1, 110.1], [130.4, 162.4], [182.7, 214.7]]);
  });
});

describe("HB5, HB7, BO14–BO17: de volgorde van het proefstuk", () => {
  it("strips lijmen, boren, bouwen, de nokken, de strips, de doos binnen, dan elk bakje: erop en meteen binnen bekleed", () => {
    const volg = ["karton", "arm.strip.lagen", "boren", "bak~bak.skelet", "r1~bak.skelet", "r3~bak.buiten:bak.buiten", "samen.nokOpWand", "samen.stripsOpRomp", "bak~bak.binnen:bak.binnen", "samen.bakjesOpStrips.r1", "r1~bak.binnen:bak.binnen", "samen.bakjesOpStrips.r2", "r2~bak.binnen:bak.binnen", "samen.bakjesOpStrips.r3", "r3~bak.binnen:bak.binnen", "beweging", "klaar"];
    const plek = volg.map((id) => { expect(P.ids).toContain(id); return P.ids.indexOf(id); });
    expect([...plek].sort((a, b) => a - b)).toEqual(plek);
    expect(P.ids.indexOf("arm.strip.buiten:arm.strip")).toBeLessThan(P.ids.indexOf("samen.stripsOpRomp"));
    expect(P.ids.slice(-2)).toEqual(["beweging", "klaar"]);
    expect(P.fouten).toEqual([]);
  });
  it("elke stap met de trap noemt de strip, niet de arm", () => {
    const tekst = P.stappen.map((s) => `${zin(s.kop)} ${zin(s.uitleg)}`).concat(P.model.stappen.flatMap((s) => [...s.beelden.map((b) => zin(b.zin)), ...(s.nodig.notities ?? []).map((n) => zin(n))])).join("\n");
    expect(tekst).not.toMatch(/\barm(en)?\b/i);
    expect(tekst).not.toMatch(/\{[a-z]+\d?\}/);
    expect(tekst).not.toMatch(/(samen|beeld|huitleg|lid|onderdeel)\.[a-zA-Z]/);
  });
  it("de uitleg past in de kop van de bladzijde, in beide talen", () => {
    for (const taal of ["nl", "en"] as const) for (const s of P.model.stappen) {
      const u = kopUitleg({ stap: s, uitleg: P.h(s.id).uitleg }, tk[taal]);
      expect(u?.past ?? true, `${taal} ${s.id}`).toBe(true);
    }
  });
});

describe("AT4, HB5: de stopnokken", () => {
  it("de plaats met de maten: links van voren gezien, gelijk met de hoek en de rand, 10,5 mm tot het gat", () => {
    const u = zin(P.h("samen.nokOpWand").uitleg);
    for (const x of ["gaten links in de voorwand", "15 mm", "gelijk met de rand en de zijkant met de hoek", "10,5 mm"]) expect(u).toContain(x);
    expect(P.h("samen.nokOpWand").herhaling).toBeUndefined();
    expect(beelden(P, "samen.nokOpWand")).toEqual(["Lijm ZN op B2, gelijk met hoek en rand; het gat zit 10,5 mm verder.", "Lijm de andere (ZN) achter op B1, aan dezelfde korte kant.", "Druk elke nok (ZN) aan en houd hem vast met een knijper."]);
    // de 10,5 uit de blokken: de beklede zijkant van de nok tot het draaipunt
    const t = P.r.modulair!.zwenk!.trappen![0]!;
    const nok = omhulling(P.r.blokken.filter((b) => t.nokken[0]!.blokken.includes(b.id)));
    expect(t.strips[0]!.punten[0]![0] - (nok.max[0] + 0.2)).toBeCloseTo(10.5, 1);
  });
});

describe("HB7, BO17: de strips en de bakjes", () => {
  it("de strips: prikken in de wand en in de strip (4 gaten), rechtop, splitpen, benen", () => {
    expect(beelden(P, "samen.stripsOpRomp")).toEqual(["Prik de gaten in B2 en B1 open door het papier, van binnen naar buiten.", "Prik de 4 gaten van elke strip (ZT) open door het papier.", "Zet elke strip (ZT) rechtop op B2: splitpen door het onderste gat.", "Doe hetzelfde met de strips (ZT) op B1.", "Vouw binnen de benen van elke splitpen naar links en rechts, 5,2 mm plat.", "Vouw ook op de andere wand de benen naar links en rechts plat."]);
    expect((P.stap("samen.stripsOpRomp").nodig.onderdelen ?? []).map((n) => zin(n))).toEqual(["4 splitpennen 3 mm, been 12 mm"]);
  });
  it("elk bakje: zijn eigen wand, zijn eigen gat in de strip, de hoogte en de kant die links hoort", () => {
    for (const [i, [code, a]] of ([["BZTA", "78,3"], ["BZTB", "130,6"], ["BZTC", "182,9"]] as const).entries()) {
      const id = `samen.bakjesOpStrips.r${i + 1}`;
      expect(zin(P.stap(id).kop)).toBe(`Bakje ${i + 1} op de strips`);
      expect(zin(P.h(id).uitleg)).toContain(`het linker gat ${a} mm van de linkerkant`);
      expect(zin(P.h(id).uitleg)).toContain(`door gat ${i + 2} van elke strip`);
      expect(beelden(P, id)).toEqual([`Prik de gaten in ${code} open door het papier, van binnen naar buiten.`, "Houd het bakje tussen de strips, 29,3 mm boven de rand eronder.", `Steek van voren een splitpen door gat ${i + 2} van elke strip en door ${code}.`, `Steek ook van achteren een splitpen door gat ${i + 2} en door ${code}.`, "Vouw binnen de benen van elke splitpen naar links en rechts, 5,2 mm plat.", "Vouw ook op de andere wand de benen naar links en rechts plat.", "Laat de trap zakken: het bakje ligt recht op de rand eronder."]);
      expect((P.stap(id).nodig.onderdelen ?? []).map((n) => zin(n))).toEqual(["4 splitpennen 3 mm, been 12 mm"]);
      expect((P.stap(`r${i + 1}~bak.binnen:bak.binnen`).nodig.notities ?? []).map((n) => n.sleutel)).toEqual(["zwenk.notitie.bakje"]);
    }
  });
  it("AT4: in de beelden staan de strips rechtop (100°) en staat een bakje 29,3 boven de rand", () => {
    const b = P.stap("samen.bakjesOpStrips.r1").beelden.find((x) => x.zin.sleutel === "beeld.trapPenBakje")!;
    const strip = omhulling(b.delen.filter((d) => d.blok.id === "arm.a1.voor1.1").map((d) => d.blok));
    expect(strip.max[1] - strip.min[1]).toBeGreaterThan(190);
    const bodem = Math.min(...b.delen.filter((d) => d.blok.id.startsWith("r1~")).map((d) => d.blok.min[1]));
    const rand = Math.max(...b.delen.filter((d) => d.blok.groep === "bak" && !d.blok.id.includes("~")).map((d) => d.blok.max[1]));
    // (het papier op de rand: 0,2)
    expect(bodem - rand - 0.2).toBeCloseTo(29.28, 1);
    // elk bakje staat er pas vanaf zijn eigen stap
    expect(b.delen.some((d) => d.blok.id.startsWith("r2~"))).toBe(false);
  });
  it("HB8: de beweging: de strips tegen de stopnok", () => {
    expect(beelden(P, "beweging")).toEqual(["Zwenk de bakjes open, tot de strips tegen de stopnok staan."]);
    expect(P.stap("beweging").beelden[0]!.pijlen).toHaveLength(3);
  });
});

describe("HB4: de trap zonder boren: een stap gaten prikken voor de doos, elk bakje en de strips", () => {
  const x = lees(zonderBoren(proefstukTrap()));
  it("de maten per wand, vanaf de dichtstbijzijnde hoek", () => {
    expect(beelden(x, "bak.gaten")).toEqual(["Merk links op B2: 26 en 58 van de hoek, 15,2 onder de rand (mm).", "Merk rechts op B1: 26 en 58 van de hoek, 15,2 onder de rand (mm).", "Prik alle 4 gaten in B2 en B1 4,5 mm wijd."]);
    expect(beelden(x, "r2.gaten")).toEqual(["Merk rechts op BZTB: 81,8 en 113,8 van de hoek, 15,2 boven de onderkant (mm).", "Merk links op BZTB: 81,8 en 113,8 van de hoek, 15,2 boven de onderkant (mm).", "Prik alle 4 gaten in BZTB 4,5 mm wijd."]);
    expect(beelden(x, "arm.strip.gaten")).toEqual(["Merk 4 gaten op ZT: 7,7 mm van het eind, dan steeds 60,4 mm verder.", "Prik de 4 gaten 4,5 mm wijd door alle lagen van ZT."]);
    expect(zin(x.h("r1.gaten").uitleg)).toBe("Teken op de voorwand en de achterwand elk 2 gaten af. Prik ze 4,5 mm wijd door het beklede bord.");
    expect(zin(x.h("arm.strip.gaten").uitleg)).toMatch(/^Teken op elke strip 4 gaten af/);
  });
  it("geen stap boren, geen prikbeeld bij het bevestigen; geen fout", () => {
    expect(x.ids).not.toContain("boren");
    expect(x.stap("samen.stripsOpRomp").beelden.map((b) => b.zin.sleutel)).not.toContain("beeld.prikWand");
    expect(x.ids.indexOf("arm.strip.gaten")).toBeLessThan(x.ids.indexOf("samen.stripsOpRomp"));
    expect(x.fouten).toEqual([]);
  });
});
