// 27.35 FA21 (0.9.12, STOP 2): de volgorde van de samenvoegingen bij elke ouder: een stopnok, de armen op de ouder, de
// ouder binnen met haar inhoud, de vaste rompen, de bakken op de armen, de losse rompen.
import { describe, expect, it } from "vitest";
import { montages } from "../../../src/boxbuilder/vormen/zwenk/bouwplan";

type Plan = Parameters<typeof montages>[0];
type Lid = [romp: string, ouder: string, koppeling: "zwenk" | "vast" | "los" | "trap"];
/** Een plan met alleen wat `montages` leest: per romp haar ouder, haar koppeling en een eigen soort. */
function plan(leden: Lid[], rest: object = {}): Plan {
  const soort = new Map(leden.map(([romp], i) => [romp, i]));
  const armen = (k: string) => k === "zwenk" || k === "trap";
  return {
    bakken: leden.filter((l) => armen(l[2])).map(([romp, ouder, k]) => ({ romp, soort: soort.get(romp), maten: { ouder }, ...(k === "trap" ? { trap: {} } : {}) })),
    anderen: leden.filter((l) => !armen(l[2])).map(([romp, ouder, koppeling]) => ({ romp, ouder, koppeling, soort: soort.get(romp) })),
    ...rest,
  } as unknown as Plan;
}
const volg = (p: Plan) => montages(p).samen.map((s) => s.id);
const van = (p: Plan, id: string) => montages(p).samen.find((s) => s.id === id)!;

describe("FA21: per ouder de armen, de vaste rompen, de bakken, de losse rompen", () => {
  it("de doos met een middenbak, een zwenkbak en een losse bak", () => {
    const p = plan([["b1", "bak", "zwenk"], ["m", "bak", "vast"], ["l", "bak", "los"]]);
    expect(volg(p)).toEqual(["armenOpDoos", "vastOpRand.m", "bakkenOpArmen", "losOpRand.l"]);
    // de ouder is helemaal af (geen `fase`) voor de middenbak komt; haar binnenkant wacht op de splitpennen
    expect(van(p, "armenOpDoos").voor).toEqual({ bak: 4 });
    expect(van(p, "vastOpRand.m")).toEqual({ id: "vastOpRand.m", delen: ["bak", "m"], verbinding: "lijm", opRand: true, na: ["armenOpDoos"] });
    expect(van(p, "bakkenOpArmen").na).toEqual(["armenOpDoos", "vastOpRand.m"]);
    expect(van(p, "losOpRand.l").na).toEqual(["vastOpRand.m", "bakkenOpArmen"]);
    expect(montages(p).montage.get("bak")).toBe("armenOpDoos");
  });
  it("een zwenkbak die een vaste romp en een bak draagt: dezelfde volgorde, na haar eigen armen", () => {
    const p = plan([["b1", "bak", "zwenk"], ["m", "b1", "vast"], ["b2", "b1", "zwenk"]]);
    expect(volg(p)).toEqual(["armenOpDoos", "bakkenOpArmen", "armenOpDoos.b1", "vastOpRand.m", "bakkenOpArmen.b1"]);
    expect(van(p, "armenOpDoos.b1").na).toEqual(["bakkenOpArmen"]);
    expect(van(p, "vastOpRand.m").na).toEqual(["armenOpDoos.b1"]);
  });
  it("KL2, HB3: een losse romp komt pas na de bakken op elke laag; wat op haar staat, komt na haar", () => {
    const p = plan([["l", "bak", "los"], ["b1", "bak", "zwenk"], ["b2", "b1", "zwenk"]]);
    expect(volg(p)).toEqual(["armenOpDoos", "bakkenOpArmen", "armenOpDoos.b1", "bakkenOpArmen.b1", "losOpRand.l"]);
    expect(van(p, "losOpRand.l").na).toEqual(["bakkenOpArmen", "bakkenOpArmen.b1"]);
    const q = plan([["l", "bak", "los"], ["k", "l", "zwenk"], ["l2", "l", "los"], ["b1", "bak", "zwenk"], ["b2", "b1", "zwenk"]]);
    expect(volg(q)).toEqual(["armenOpDoos", "bakkenOpArmen", "armenOpDoos.b1", "bakkenOpArmen.b1", "losOpRand.l", "armenOpDoos.l", "bakkenOpArmen.l", "losOpRand.l2"]);
    expect(van(q, "armenOpDoos.l").na).toEqual(["losOpRand.l"]);
  });
  it("een zwenkbak met alleen een vaste romp: eerst binnen af, dan de vaste romp", () => {
    const p = plan([["b1", "bak", "zwenk"], ["m", "b1", "vast"]]);
    expect(volg(p)).toEqual(["armenOpDoos", "bakkenOpArmen", "vastOpRand.m"]);
    expect(van(p, "vastOpRand.m")).toMatchObject({ na: ["bakkenOpArmen"] });
    expect(van(p, "vastOpRand.m").fase).toBeUndefined();
  });
  it("een vaste romp die zelf armen draagt: alleen buiten bekleed op de rand, dan haar armen, dan haar binnenkant", () => {
    const p = plan([["m", "bak", "vast"], ["b1", "m", "zwenk"]]);
    expect(volg(p)).toEqual(["vastOpRand.m", "armenOpDoos.m", "bakkenOpArmen.m"]);
    expect(van(p, "vastOpRand.m")).toMatchObject({ fase: { m: 3 }, voor: { m: 4 } });
  });
  it("een trap: de stopnok, de strips, dan de bakjes; een losse romp na het laatste bakje", () => {
    const trappen = [{ ouder: "bak", nokCode: "ZN", nokken: [{ wand: "voor", blokken: [] }], stripCode: "ZT" }];
    const p = plan([["t1", "bak", "trap"], ["t2", "bak", "trap"], ["l", "bak", "los"]], { trappen });
    expect(volg(p)).toEqual(["nokOpWand", "stripsOpRomp", "bakjesOpStrips.t1", "bakjesOpStrips.t2", "losOpRand.l"]);
    expect(van(p, "losOpRand.l").na).toEqual(["bakjesOpStrips.t2"]);
  });
  it("een doos op een onderstel: eerst op het onderstel gelijmd", () => {
    const p = plan([["b1", "bak", "zwenk"], ["m", "bak", "vast"]], { onder: { romp: "o", voor: "o~" } });
    expect(volg(p)).toEqual(["vastOpRand.bak", "armenOpDoos", "vastOpRand.m", "bakkenOpArmen"]);
    expect(van(p, "armenOpDoos").na).toEqual(["vastOpRand.bak"]);
  });
  it("zonder armen: de doos is helemaal af, dan de vaste en de losse rompen", () => {
    const p = plan([["m", "bak", "vast"], ["l", "bak", "los"]]);
    expect(volg(p)).toEqual(["vastOpRand.m", "losOpRand.l"]);
    expect(van(p, "vastOpRand.m")).toEqual({ id: "vastOpRand.m", delen: ["bak", "m"], verbinding: "lijm", opRand: true });
  });
});
