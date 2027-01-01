// 27.35 HB1, HB3, HB4, HB9, OB8, AK3, AK4, BO17 (0.9.12, fase E): de handleiding van doos 4 en doos 5: de doos op haar onderstel, en per
// laag alleen de armen en de bakken van die ouder, met de juiste namen, aantallen en maten.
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
import { doos4, doos4Boven, doos5, doos5Boven } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";

const tk = { nl: teksten("nl"), en: teksten("en") };
const zin = (t: unknown, taal: "nl" | "en" = "nl") => tekstVan(tk[taal], t as Parameters<typeof tekstVan>[1]);
function lees(ruw: Ontwerp) {
  const o = vulBekleding(ruw);
  const r = berekenTemplate(o);
  const stappen = handleidingStappen(o, r);
  const { model, fouten } = maakBeeldmodel(o, r, { camera: false });
  return { o, r, stappen, ids: stappen.map((s) => s.id), model, fouten: [...fouten, ...dekking(o, r, stappen), ...volgordeFouten(o, r, stappen), ...gvFouten(o, r, stappen)], stap: (id: string) => model.stappen.find((s) => s.id === id)!, h: (id: string) => stappen.find((s) => s.id === id)! };
}
const metGaten = (o: Ontwerp, doe: (z: NonNullable<NonNullable<Ontwerp["modulair"]>["zwenk"]>) => void): Ontwerp => { const uit = structuredClone(o); doe(uit.modulair!.zwenk!); return uit; };
const D4 = lees(doos4());
const D5 = lees(doos5());
const beelden = (x: typeof D4, id: string, taal: "nl" | "en" = "nl") => x.stap(id).beelden.map((b) => zin(b.zin, taal));
const kop = (x: typeof D4, id: string, taal: "nl" | "en" = "nl") => zin(x.stap(id).kop, taal);

describe("OB8, HB1: de doos op haar onderstel", () => {
  it("een eigen kop en uitleg met de naam van het onderstel; geen maat tot de kopwand", () => {
    expect([kop(D4, "samen.vastOpRand.bak"), kop(D5, "samen.vastOpRand.bak")]).toEqual(["Ladevak: de doos erop lijmen", "Ladekast: de doos erop lijmen"]);
    const u = zin(D4.h("samen.vastOpRand.bak").uitleg);
    expect(u).toMatch(/^Ladevak is het onderstel van de doos\. Haal de lade er eerst uit\./);
    expect(u).toMatch(/alle buitenkanten liggen gelijk.*De armen komen daarna\.$/);
    expect(u).not.toMatch(/ 0 mm/);
    // "alle buitenkanten liggen gelijk": uit de blokken
    for (const x of [D4, D5]) {
      const onder = x.r.modulair!.zwenk!.onder!.voor;
      const maat = (l: typeof x.r.blokken) => { const h = omhulling(l.filter((b) => b.groep === "bak" && b.materiaal === "karton")); return [h.min[0], h.max[0], h.min[2], h.max[2]]; };
      const [a, b] = [maat(x.r.blokken.filter((z) => z.id.startsWith(onder))), maat(x.r.blokken.filter((z) => !z.id.includes("~")))];
      a!.forEach((w, i) => expect(w).toBeCloseTo(b![i]!, 6));
    }
  });
  it("zonder bakken aan armen op de doos komt er geen arm in de uitleg", () => {
    const o = structuredClone(doos4());
    const ob = o.modulair!.zwenk!.opbouw!;
    for (const n of ["zwenkLinks", "zwenkRechts", "r2", "r3"]) delete ob.knopen[n];
    ob.armstellen = {};
    const x = lees(o);
    expect(zin(x.h("samen.vastOpRand.bak").uitleg)).not.toMatch(/armen/);
  });
});

describe("HB1, HB3, HB9: per laag de armen op de ouder en de bakken eraan", () => {
  it("de koppen noemen de romp met haar laag, in beide talen", () => {
    expect(["samen.armenOpDoos", "samen.bakkenOpArmen", "samen.armenOpDoos.zwenkbak", "samen.bakkenOpArmen.zwenkbak", "samen.armenOpDoos.r2", "samen.bakkenOpArmen.r2"].map((id) => kop(D5, id))).toEqual(["Armen op de doos", "Zwenkbakken op de armen", "Zwenkbak: armen op de wanden", "Zwenkbak, laag 2 op de armen", "Zwenkbak, laag 2: armen op de wanden", "Zwenkbak, laag 3 op de armen"]);
    expect(kop(D5, "samen.armenOpDoos.r2", "en")).toBe("Cantilever tray, level 2: arms onto the walls");
    // FA21: na de middenbak komen de bakken op de armen: in doos 4 is er intussen niets los te doen, in doos 5 de armen van laag 3
    expect(zin(D4.h("samen.vastOpRand.r1").drogen)).toBe("Laat 24 uur drogen onder gewicht.");
    expect(zin(D5.h("samen.vastOpRand.r1").drogen)).toContain("verder met: Arm (ZAB).");
  });
  it("de volgorde van onder naar boven: een bak is binnen af voor de volgende laag erop komt", () => {
    const volg = ["samen.vastOpRand.bak", "samen.armenOpDoos", "bak~bak.binnen:bak.binnen", "samen.vastOpRand.r1", "samen.bakkenOpArmen", "samen.armenOpDoos.zwenkbak", "zwenkbak~bak.binnen:bak.binnen", "samen.bakkenOpArmen.zwenkbak", "samen.armenOpDoos.r2", "r2~bak.binnen:bak.binnen", "samen.bakkenOpArmen.r2", "r4~bak.binnen:bak.binnen", "beweging", "klaar"];
    const plek = volg.map((id) => { expect(D5.ids).toContain(id); return D5.ids.indexOf(id); });
    expect([...plek].sort((a, b) => a - b)).toEqual(plek);
  });
  it("alleen de armen, de splitpennen en de bakken van die ouder", () => {
    for (const [x, id, rompen] of [[D4, "", ["zwenkLinks", "zwenkRechts"]], [D4, ".zwenkbak", ["r2", "r3"]], [D5, ".r2", ["r4", "r5"]]] as const) {
      const armen = x.r.modulair!.zwenk!.bakken.filter((b) => (rompen as readonly string[]).includes(b.romp)).flatMap((b) => b.armen.flatMap((a) => a.blokken)).sort();
      expect([...x.h(`samen.armenOpDoos${id}`).nieuw].sort(), id).toEqual(armen);
      expect(x.h(`samen.bakkenOpArmen${id}`).nieuw.every((b) => rompen.some((n) => b.startsWith(`${n}~`) )), id).toBe(true);
      for (const s of ["armenOpDoos", "bakkenOpArmen"]) expect((x.stap(`samen.${s}${id}`).nodig.onderdelen ?? []).map((n) => zin(n))).toEqual(["8 splitpennen 3 mm, been 12 mm"]);
      expect(x.stap(`samen.armenOpDoos${id}`).beelden.find((b) => b.zin.sleutel === "beeld.prikArm")!.symbolen.map((y) => y.tekst)).toEqual(["× 8"]);
    }
    // een arm van laag 2 is er pas vanaf haar eigen stap
    const later = D4.r.modulair!.zwenk!.bakken.find((b) => b.romp === "r2")!.armen[0]!.blokken[0]!;
    for (const id of ["samen.armenOpDoos", "samen.bakkenOpArmen"]) expect(D4.stap(id).beelden.some((b) => b.delen.some((d) => d.blok.id === later)), id).toBe(false);
  });
  it("de zinnen noemen de wand van die laag en de rand eronder, niet de doos", () => {
    expect(beelden(D4, "samen.armenOpDoos.zwenkbak").slice(0, 4)).toEqual(["Prik de gaten in BZ open door het papier, van binnen naar buiten.", "Prik de twee gaten van elke arm (ZA) open door het papier.", "Steek van buiten een splitpen door elke arm (ZA) en door het gat in BZ.", "Doe hetzelfde met de armen (ZA) op BZ."]);
    const z = beelden(D4, "samen.bakkenOpArmen.zwenkbak");
    expect(z).toContain("Zet de zwenkbakken tussen de armen, met de bodem op de rand eronder.");
    expect(z).toContain("Controleer of de zwenkbakken dicht precies op de rand eronder liggen.");
    expect(z.join(" ")).not.toMatch(/de doos/);
    expect(zin(D4.h("samen.armenOpDoos.zwenkbak").uitleg)).toContain("Zet 8 armen op de wanden van de bak eronder, 4 per bak");
    expect(beelden(D5, "samen.armenOpDoos.r2")[1]).toBe("Prik de twee gaten van elke arm (ZAB) open door het papier.");
  });
  it("ZO7: een kortere laag: de rust op de rand van haar eigen armstel", () => {
    expect(beelden(D5, "samen.bakkenOpArmen.zwenkbak").at(-1)).toContain("nog 5,4 mm op de rand");
    expect(beelden(D5, "samen.bakkenOpArmen.r2").at(-1)).toContain("nog 5,5 mm op de rand");
  });
  it("BO17, AK3: een wand met twee paar gaten: welk paar nu, welk paar voor de volgende laag", () => {
    const n = (x: typeof D4, id: string) => (x.stap(id).nodig.notities ?? []).map((q) => zin(q));
    expect(n(D4, "samen.bakkenOpArmen")).toEqual(["BZ heeft twee paar gaten. Nu: het paar het dichtst bij het midden van de doos, op 74,9 en 102,9 mm van de buitenkant van de bak. Het andere paar is voor de armen van laag 2."]);
    expect(n(D5, "samen.bakkenOpArmen.zwenkbak")).toEqual(["BZB heeft twee paar gaten. Nu: het paar het dichtst bij het midden van de doos, op 69,7 en 96,7 mm van de buitenkant van de bak. Het andere paar is voor de armen van laag 3."]);
    expect(n(D5, "samen.bakkenOpArmen.r2")).toEqual([]);
    // de armen van de volgende laag: het andere paar, met dezelfde maten als bij de kruisjes (12 en 40 vanaf de buitenkant)
    expect(n(D4, "samen.armenOpDoos.zwenkbak")).toEqual(["BZ heeft twee paar gaten. Nu: het paar bij de buitenkant, op 12 en 40 mm van de buitenkant van de bak. Aan het andere paar hangt de bak zelf."]);
    // (vanaf de beklede kopwand: het boorgat op het karton is 0,2 minder)
    expect(n(D4, "zwenkbak~bak.skelet")).toEqual(["Let op de gaten in BZ: zij horen 20 / 20,2 mm boven de onderrand, in beide wanden recht tegenover elkaar."]);
  });
  it("HB8: de beweging per laag, dan de kleppen, dan de lade; geen open plaats in een zin; geen fout", () => {
    expect(beelden(D4, "beweging")).toEqual(["Zwenk de zwenkbakken open.", "Zwenk daarna de bakken van laag 2 open.", "Open daarna elke klep.", "Trek daarna elke lade open."]);
    for (const x of [D4, D5]) expect(x.stappen.map((s) => `${zin(s.kop)} ${zin(s.uitleg)} ${s.drogen ? zin(s.drogen) : ""}`).join("\n")).not.toMatch(/\{[a-z]+\d?\}/);
    expect(D4.fouten).toEqual([]);
    // (bekend: `dekking` van het geheel kijkt alleen naar de eerste lade; bij doos 5 is dat het dekseltje. De twee stappen "lusje" staan er)
    expect(D5.fouten.filter((f) => f !== "lusje in geen stap")).toEqual([]);
    expect(D5.ids.filter((id) => id.endsWith(".lusje"))).toHaveLength(2);
  });
});

describe("de uitleg van elke stap past in de kop van de bladzijde", () => {
  it("doos 4 en doos 5, in beide talen", () => {
    for (const x of [D4, D5]) for (const taal of ["nl", "en"] as const) for (const s of x.model.stappen) expect(kopUitleg({ stap: s, uitleg: x.h(s.id).uitleg }, tk[taal])?.past ?? true, `${taal} ${s.id}`).toBe(true);
  });
});

describe("HB2: een middenbak die af is, komt met haar dekseltje op de rand", () => {
  it("doos 5: lijm, plaatsen en aandrukken, met alles wat erin zit", () => {
    const s = D5.stap("samen.vastOpRand.r1");
    expect(s.beelden.map((b) => b.zin.sleutel)).toEqual(["beeld.lijmOpRand", "beeld.plaats", "beeld.aandrukken"]);
    expect(s.beelden[1]!.delen.filter((d) => d.blok.id.startsWith("r1~") && d.rol !== "actie")).toEqual([]);
  });
});

describe("AK4: armen verder naar buiten rusten op een vulring", () => {
  it("armen van 15 breed op doos 4: de ringen, hun maat en het been", () => {
    const x = lees(metGaten(doos4Boven(), (z) => { for (const a of Object.values(z.opbouw!.armstellen!)) a.breedte = 15; z.been = 17; }));
    expect(x.r.modulair!.zwenk!.bakken.map((b) => b.maten!.buiten ?? 0)).toEqual([0, 0, 4.4, 4.4]);
    const n = (id: string) => (x.stap(id).nodig.notities ?? []).map((q) => zin(q));
    for (const id of ["samen.armenOpDoos.zwenkbak", "samen.bakkenOpArmen.zwenkbak"]) expect(n(id).filter((q) => !q.startsWith("BZ heeft"))).toEqual(["Maak eerst 8 vulringen: lijm per ring 2 plaatjes grijsbord van 15 × 15 mm op elkaar, met een gat van 3 mm. Steek bij elke splitpen een ring tussen de arm en de wand."]);
    expect(n("samen.armenOpDoos")).toEqual([]);
    // de plaatjes worden met het karton gesneden: 2 × 8 ringen van 2 lagen
    expect(n("karton").at(-1)).toBe("Snijd uit de rest ook 32 plaatjes van 15 × 15 mm, elk met een gat van 3 mm in het midden. Dat worden de vulringen onder de armen.");
    // been 17: 17 − 4,4 − 2,4 = 10,2 op de doos; 4,4 minder op laag 2
    expect([beelden(x, "samen.armenOpDoos").find((q) => q.startsWith("Vouw binnen")), beelden(x, "samen.armenOpDoos.zwenkbak").find((q) => q.startsWith("Vouw binnen"))]).toEqual(["Vouw binnen de benen van elke splitpen naar links en rechts, 10,2 mm plat.", "Vouw binnen de benen van elke splitpen naar links en rechts, 5,8 mm plat."]);
  });
});

describe("HB4: meer lagen zonder boren: de maten van de gaten", () => {
  it("een wand die draagt: haar eigen paar boven de onderkant, het paar van de volgende laag onder de rand", () => {
    const x = lees(metGaten(doos4(), (z) => void delete z.gaten));
    expect(beelden(x, "bak.gaten")[0]).toBe("Merk op B2: 12 en 40 van elke hoek, 20 onder de rand (mm).");
    expect(beelden(x, "zwenkbak.gaten")).toEqual(["Merk rechts op BZ: 28 en 56 van de hoek, 20,2 boven de onderkant (mm).", "Merk links op BZ: 12 en 40 van de hoek, 20 onder de rand (mm).", "Merk links op BZ: 28 en 56 van de hoek, 20,2 boven de onderkant (mm).", "Merk rechts op BZ: 12 en 40 van de hoek, 20 onder de rand (mm).", "Prik alle 8 gaten in BZ 4,5 mm wijd."]);
    expect(zin(x.h("zwenkbak.gaten").uitleg)).toContain("elk 4 gaten");
    expect(zin(x.h("r2.gaten").uitleg)).toContain("twee gaten");
    expect(x.fouten).toEqual([]);
  });
  it("korter: de maten tellen vanaf de hoek van de wand waar het gat in zit", () => {
    const x = lees(metGaten(doos5Boven(), (z) => void delete z.gaten));
    expect(beelden(x, "r2.gaten")[1]).toBe("Merk links op BZB: 12 en 37 van de hoek, 20 onder de rand (mm).");
  });
});
