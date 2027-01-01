// 27.35 HB1, HB2, HB5, HB9, OB8, BO11, BO14–BO17, KA3, AK3, SI2, MO2 (0.9.12, fase E, na de nakijkronde): de bouwer heeft alleen de PDF. Wat de
// handleiding hem zegt over de codes, de kruisjes, de gaten, de benen, het drogen, het kantelen en het onderstel klopt met het ontwerp.
import { describe, expect, it } from "vitest";
import { vulBekleding } from "../../../src/boxbuilder/kern/bekleding/toewijzing";
import { dekking, handleidingStappen, volgordeFouten } from "../../../src/boxbuilder/kern/handleiding";
import { maakBeeldmodel } from "../../../src/boxbuilder/kern/instructie/stappen";
import { voorbeeldRomp } from "../../../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { teksten } from "../../../src/boxbuilder/pdf/handleiding";
import { tekstVan } from "../../../src/boxbuilder/teken/handleiding";
import { rompnamen } from "../../../src/boxbuilder/teken/rompnamen";
import { kopUitleg } from "../../../src/boxbuilder/teken/stapblad";
import { SPLITPEN_CODE } from "../../../src/boxbuilder/vormen/zwenk/armstel";
import { doos2, doos4, doos4Boven, doos5, ladekastOnder, ladevakOnder, proefstukTrap } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";

const tk = { nl: teksten("nl"), en: teksten("en") };
type Taal = keyof typeof tk;
const zin = (t: unknown, taal: Taal = "nl") => tekstVan(tk[taal], t as Parameters<typeof tekstVan>[1]);
function lees(ruw: Ontwerp) {
  const o = vulBekleding(ruw);
  const r = berekenTemplate(o);
  const { model, stappen, fouten } = maakBeeldmodel(o, r, { camera: false });
  const stap = (id: string) => model.stappen.find((s) => s.id === id)!;
  return {
    o, r, stappen, model, fouten, stap,
    ids: stappen.map((s) => s.id),
    h: (id: string) => stappen.find((s) => s.id === id)!,
    beelden: (id: string, taal: Taal = "nl") => stap(id).beelden.map((b) => zin(b.zin, taal)),
    notities: (id: string) => (stap(id).nodig.notities ?? []).map((n) => zin(n)),
    hulp: (id: string) => stap(id).nodig.hulp.map((n) => zin(n)),
  };
}
const P = lees(proefstukTrap());
const D2 = lees(doos2());
const D4 = lees(doos4());
const D5 = lees(doos5());
const STD = lees(voorbeeldRomp("zwenk"));

describe("BO11, BO14: de codes en de kruisjes eerst, dan lijmen en boren", () => {
  it("stap 1 vraagt de code op elk deel en, met de hand gesneden, de kruisjes; met een potlood", () => {
    const [code, kruis] = P.notities("karton");
    expect(code).toMatch(/^Schrijf met potlood op elk deel zijn code, zoals op de bladen "Grijsbord – vel"\./);
    expect(kruis).toMatch(/^Snijd je met de hand, neem dan nu ook elk kruisje over van die bladen/);
    expect(P.hulp("karton")).toContain("Potlood");
    expect(P.ids.indexOf("karton")).toBeLessThan(P.ids.indexOf("arm.strip.lagen"));
  });
  it("geen stap noemt een blad dat in de PDF niet bestaat", () => {
    for (const x of [P, D4]) for (const taal of ["nl", "en"] as const) expect(x.stappen.map((s) => zin(s.uitleg, taal)).join("\n")).not.toMatch(/aftekentekening|marking-out/);
  });
  it("zonder boren: geen notitie bij het snijden", () => {
    expect(STD.stap("karton").nodig.notities ?? []).toEqual([]);
  });
});

describe("BO16: de boorgaten in de beelden van het bouwen", () => {
  const gaten = (x: typeof P, id: string) => x.stap(id).beelden.map((b) => b.delen.filter((d) => d.blok.id.startsWith("boorgat.")));
  it("de doos van het proefstuk: 2 gaten in elke lange wand, op beide kanten, 37 boven de onderrand en links", () => {
    for (const [i, lijst] of gaten(P, "bak~bak.skelet").entries()) {
      expect(lijst, `beeld ${i}`).toHaveLength(i === 0 ? 0 : 8);
      const wanden = P.stap("bak~bak.skelet").beelden[i]!.delen.filter((d) => /^B[12]$/.test(d.blok.id));
      for (const d of lijst) {
        expect(d.blok.code).toBe(SPLITPEN_CODE);
        const midden = [0, 1, 2].map((k) => (d.blok.min[k]! + d.blok.max[k]!) / 2);
        const wand = wanden.find((w) => Math.abs(midden[2]! - w.blok.min[2]) < 0.5 || Math.abs(midden[2]! - w.blok.max[2]) < 0.5)!;
        expect(midden[1]! - wand.blok.min[1]).toBeCloseTo(37, 6);
        expect(midden[0]! - wand.blok.min[0]).toBeLessThan(60);
      }
    }
  });
  it("elk bakje zijn eigen plaats; een wand zonder gat blijft dicht; zonder boren geen gat", () => {
    const x = (id: string) => [...new Set(gaten(P, id)[1]!.map((d) => Math.round((d.blok.min[0] + d.blok.max[0]) * 5) / 10))].sort((a, b) => a - b);
    expect(new Set(["r1", "r2", "r3"].map((n) => x(`${n}~bak.skelet`).join())).size).toBe(3);
    expect(gaten(D4, "r1~bak.skelet").flat()).toEqual([]);
    expect(STD.model.stappen.flatMap((s) => s.beelden).some((b) => b.delen.some((d) => d.blok.id.startsWith("boorgat.")))).toBe(false);
  });
  it("AT4: bij de stopnok het eerste gat, met de maat uit de zin", () => {
    const b = P.stap("samen.nokOpWand").beelden[0]!;
    expect(zin(b.zin)).toBe("Lijm ZN op B2, gelijk met hoek en rand; het gat zit 10,5 mm verder.");
    expect(b.maten.map((m) => [m.naam, m.waarde])).toEqual([["gat", 10.5]]);
    expect(Math.abs(b.maten[0]!.naar[0] - b.maten[0]!.van[0])).toBeCloseTo(10.5, 1);
  });
});

describe("BO17: de benen van een splitpen", () => {
  it("een opbouw noemt de richting, links en rechts; de gewone zwenkdoos houdt haar zin", () => {
    for (const x of [P, D4, D5]) for (const s of x.model.stappen) for (const b of s.beelden) expect(b.zin.sleutel).not.toMatch(/^beeld\.zwenkBenen/);
    expect(P.beelden("samen.stripsOpRomp", "en").slice(-2)).toEqual(["Inside, fold the legs of each split pin left and right, 5,2 mm flat.", "On the other wall, also fold the legs flat to the left and right."]);
    expect(STD.beelden("samen.armenOpDoos").join()).toContain("plat tegen de wand");
  });
  it("de doorsnede van een trap noemt de strip, die van een arm de arm", () => {
    const naam = (x: typeof P) => x.model.stappen.flatMap((s) => s.beelden).flatMap((b) => (b.snede ? [b.snede.naam] : []));
    expect(new Set(naam(P))).toEqual(new Set(["strip"]));
    expect(new Set(naam(D4))).toEqual(new Set([undefined]));
  });
  it("AT3: bij het prikken van een trap noemt de stap de omslag", () => {
    for (const id of ["samen.stripsOpRomp", "samen.bakjesOpStrips.r1", "samen.bakjesOpStrips.r3"]) expect(P.notities(id)[0], id).toMatch(/^Binnen ligt bovenaan de omslag van het papier\./);
  });
});

describe("HB5, KA3: knijpers en kantelen", () => {
  it("de stopnok droogt met twee knijpers, niet onder gewicht; zij staan ook in de stuklijst", () => {
    expect(P.hulp("samen.nokOpWand")).toEqual(["Lijm en kwast", "2 knijpers"]);
    expect(zin(P.stap("samen.nokOpWand").nodig.drogen)).toBe("Laat 24 uur drogen met de knijpers erop; ga intussen verder met: Strip van de trap.");
    expect(P.stap("samen.nokOpWand").beelden.flatMap((b) => b.symbolen.map((s) => s.soort))).not.toContain("drogen");
    expect(P.r.hulpmiddelen!.at(-1)).toMatchObject({ code: "knijper", aantal: 2 });
    expect(D4.r.hulpmiddelen!.some((h) => h.code === "knijper")).toBe(false);
  });
  it("de melding van het kantelen staat bij de beweging en bij Klaar; geen gewicht in de bakjes van een open trap", () => {
    expect(P.r.meldingen.map((m) => m.code)).toContain("zwenk-opbouwKanteltTrapLengteLagen");
    for (const id of ["beweging", "klaar"]) expect(P.notities(id), id).toEqual(["Open en vol kan dit stuk kantelen. Houd de doos vast als je opent, of leg eerst iets zwaars onder in de doos."]);
    expect(zin(P.h("klaar").uitleg)).toMatch(/met de trap open\. Leg alleen gewicht in de doos, niet in de bakjes/);
    expect(STD.h("klaar").uitleg.sleutel).toBe("tstap.drogen.uitleg");
    // (een opbouw die niet kantelt, houdt de gewone zin)
    const plat = lees(ladevakOnder());
    expect(plat.r.meldingen.some((m) => m.code.includes("Kantelt"))).toBe(plat.h("klaar").uitleg.sleutel === "huitleg.klaarKantelt");
  });
});

describe("OB8, SI2, HB1, HB9: de doos op haar onderstel", () => {
  it("een ladevak: lijm alleen op de rand, één lade, en de lade is uit het beeld; een ladekast: ook op de bovenplaat", () => {
    const u = zin(D4.h("samen.vastOpRand.bak").uitleg);
    expect(u).toMatch(/Haal de lade er eerst uit\. Lijm de doos met haar bodem op de rand van het onderstel; de dichte bovenkant ligt iets lager en krijgt geen lijm/);
    expect(D4.stap("samen.vastOpRand.bak").beelden.some((b) => b.delen.some((d) => /^r4~.*(LB|LV|LZ)/.test(d.blok.id)))).toBe(false);
    expect(zin(D5.h("samen.vastOpRand.bak").uitleg)).toMatch(/Haal de lades er eerst uit\. Lijm de doos met haar bodem op de rand en op de bovenplaat/);
  });
  it("de voetjes direct na de buitenkant van het ladevak, vóór haar lade en de doos; de kop noemt haar", () => {
    const volg = ["r4~bak.buiten:bak.buiten", "samen.voetjesPlakken", "r4~bak.binnen:bak.binnen", "r4~samen.ladePassen", "bak~bak.skelet", "samen.vastOpRand.bak", "samen.armenOpDoos", "bak~bak.binnen:bak.binnen", "samen.vastOpRand.r1", "samen.bakkenOpArmen"].map((id) => D4.ids.indexOf(id));
    expect(volg).not.toContain(-1);
    expect([...volg].sort((a, b) => a - b)).toEqual(volg);
    expect(zin(D4.stap("samen.voetjesPlakken").kop)).toBe("Ladevak: voetjes eronder lijmen");
    expect(zin(D4.h("samen.voetjesPlakken").uitleg)).not.toMatch(/onder de doos/);
    // V607 blijft zonder romp eronder: de voetjes na de bakken
    const boven = lees(doos4Boven());
    expect(boven.ids.indexOf("samen.voetjesPlakken")).toBeGreaterThan(boven.ids.indexOf("samen.bakkenOpArmen.zwenkbak"));
  });
  it("voetjes die niet passen: het ladevak is toch helemaal gebouwd", () => {
    const o = doos4();
    o.modulair!.voetjes = { soort: "gekocht", doorsnee: 200, hoogte: 5 };
    const x = lees(o);
    expect(x.r.meldingen.map((m) => m.code)).toContain("sier-voetjesKlein");
    expect(x.ids).not.toContain("samen.voetjesPlakken");
    expect(x.ids).toContain("r4~samen.ladePassen");
    expect([...x.fouten, ...dekking(x.o, x.r, handleidingStappen(x.o, x.r)), ...volgordeFouten(x.o, x.r, handleidingStappen(x.o, x.r))]).toEqual([]);
  });
  it("de bovenplaat van de ladekast: gelijk met de wanden, niet met \"de doos\"", () => {
    const x = lees(ladekastOnder());
    const s = x.stappen.find((h) => h.uitleg.sleutel.startsWith("samen.ladeplankenPlaatsen"))!;
    expect(zin(s.uitleg)).toMatch(/gelijk met de bovenrand van de wanden\.$/);
  });
  it("de stuklijst: de voetjes onder het ladevak; een bak van een hogere laag met haar laag, laag 1 zoals altijd", () => {
    const naam = (x: typeof D4, code: string) => rompnamen((s, w) => tk.nl.t(s as never, w), x.o, x.r)!.deel(code, "deel.modulair.A");
    expect(naam(D4, "VJ")).toMatch(/ · Ladevak$/);
    expect(["AZ", "AZB", "AZC"].map((c) => naam(D5, c)!.split(" · ").at(-1))).toEqual(["Zwenkbak", "Zwenkbak, laag 2", "Zwenkbak, laag 3"]);
  });
});

describe("HB2, HB3, MO2: een bak die al hangt", () => {
  it("draagt de bak nog een laag, dan komen eerst die armen en dan pas het binnenpapier", () => {
    for (const taal of ["nl", "en"] as const) {
      const laatste = taal === "nl" ? /Bekleed de binnenkant nog niet: zet eerst de armen van laag (\d) erop\.$/ : /Do not cover the inside yet: first fit the arms of level (\d)\.$/;
      expect(["samen.bakkenOpArmen", "samen.bakkenOpArmen.zwenkbak"].map((id) => laatste.exec(zin(D5.h(id).uitleg, taal))?.[1])).toEqual(["2", "3"]);
      expect(zin(D5.h("samen.bakkenOpArmen.r2").uitleg, taal)).not.toMatch(laatste);
    }
  });
  it("een klep in twee bakken die elkaars spiegelbeeld zijn: de wand aan de buitenkant, niet de linkerwand", () => {
    for (const x of [D2, D4]) {
      const s = x.model.stappen.find((m) => /klepPlaatsen/.test(m.id))!;
      const zinnen = s.beelden.map((b) => zin(b.zin)).join("\n");
      expect(zinnen).toContain("de wand aan de buitenkant");
      expect(zinnen).not.toMatch(/linkerwand|rechterwand/);
    }
  });
  it("de onderkant van die klep: niet op zijn kant leggen", () => {
    for (const x of [D2, D4]) {
      const alle = x.model.stappen.flatMap((s) => s.nodig.notities ?? []);
      expect(alle.map((n) => n.sleutel)).toContain("zwenk.notitie.klepBlok");
      expect(alle.map((n) => n.sleutel)).not.toContain("klepstop.doosOpScharnier");
    }
  });
});

describe("de uitleg van elke stap past in de kop van de bladzijde", () => {
  it("het proefstuk, doos 2, doos 4, doos 5 en een ladekast, in beide talen; geen open plaats", () => {
    for (const x of [P, D2, D4, D5, lees(ladekastOnder())]) for (const taal of ["nl", "en"] as const) for (const [i, s] of x.model.stappen.entries()) {
      expect(kopUitleg({ stap: s, uitleg: x.stappen[i]!.uitleg }, tk[taal])?.past ?? true, `${taal} ${s.id}`).toBe(true);
      expect([s.kop, x.stappen[i]!.uitleg, ...(s.nodig.notities ?? []), ...s.nodig.hulp, ...(s.nodig.drogen ? [s.nodig.drogen] : [])].map((t) => zin(t, taal)).join("\n"), s.id).not.toMatch(/\{[a-z]+\d?\}/);
    }
  });
});
