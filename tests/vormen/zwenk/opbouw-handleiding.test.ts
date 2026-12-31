// 27.35 HB1–HB5, HB9, KL1, KL2 (0.9.12, fase D): de handleiding van de opbouw, van onder naar boven: een vaste romp op de
// rand lijmen, de armen per ouder, een losse romp erop zetten; de namen van de rompen in de koppen.
import { describe, expect, it } from "vitest";
import { dekking, gvFouten, handleidingStappen, volgordeFouten } from "../../../src/boxbuilder/kern/handleiding";
import { voorbeeldRomp } from "../../../src/boxbuilder/kern/modulair/voorbeeld-rompen";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { teksten } from "../../../src/boxbuilder/pdf/handleiding";
import { tekstVan } from "../../../src/boxbuilder/teken/handleiding";
import { ZWENKDOOS } from "../../../src/boxbuilder/vormen/zwenk";
import { ARMEN_OP_DOOS, BAKKEN_OP_ARMEN } from "../../../src/boxbuilder/vormen/zwenk/armstel";
import { SAMEN } from "../../../src/boxbuilder/vormen/zwenk/boorstap";
import { LOS_OP_RAND, montages, VAST_OP_RAND } from "../../../src/boxbuilder/vormen/zwenk/bouwplan";
import { STANDAARD_OPBOUW, type Opbouw } from "../../../src/boxbuilder/vormen/zwenk/opbouw";
import { doos6, metMaten } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import { maakBeeldmodel } from "../../helpers/eens";

const tk = { nl: teksten("nl"), en: teksten("en") };
const zin = (t: unknown, taal: "nl" | "en" = "nl") => tekstVan(tk[taal], t as Parameters<typeof tekstVan>[1]);
const MATEN = { Li: 300, Wi: 150, Hi: 60, hb: 60 };
/** Doos 6 met een andere middelste romp (een titel, of los op de rand). */
function metMidden(knoop: Opbouw["knopen"][string]): Ontwerp {
  const ob = structuredClone(STANDAARD_OPBOUW) as Opbouw;
  ob.knopen.r1 = knoop;
  return metMaten(MATEN, ob);
}
const o = doos6();
const r = berekenTemplate(o);
const stappen = handleidingStappen(o, r);
const ids = stappen.map((s) => s.id);
const na = (a: string, b: string) => expect(ids.indexOf(a), `${b} na ${a}`).toBeLessThan(ids.indexOf(b));

describe("HB1–HB5: doos 6 van onder naar boven", () => {
  it("de namen van de samenvoegingen zijn die van het bouwplan", () => {
    expect(SAMEN).toEqual({ vast: VAST_OP_RAND, los: LOS_OP_RAND, armen: ARMEN_OP_DOOS, bakken: BAKKEN_OP_ARMEN });
    expect(montages(r.modulair!.zwenk!).samen.map((s) => s.id)).toEqual(["vastOpRand.r1", "armenOpDoos", "bakkenOpArmen"]);
  });
  it("HB2: elke romp eerst los gebouwd; HB3, HB5: de middenbak gelijmd vóór de armen op de doos, de bakken daarna", () => {
    expect(ids.indexOf("samen.vastOpRand.r1")).toBeGreaterThan(-1);
    na("bak~bak.buiten:bak.buiten", "samen.vastOpRand.r1");
    na("r1~bak.skelet", "samen.vastOpRand.r1");
    na("samen.vastOpRand.r1", "samen.armenOpDoos");
    na("samen.armenOpDoos", "bak~bak.binnen:bak.binnen");
    na("samen.armenOpDoos", "samen.bakkenOpArmen");
    na("zwenkbak~bak.buiten:bak.buiten", "samen.bakkenOpArmen");
    na("samen.bakkenOpArmen", "zwenkbak~bak.binnen:bak.binnen");
    expect(ids.at(-1)).toBe("klaar");
  });
  it("KL1, HB9: de stap van de middenbak: haar naam in de kop, de maat tot de kopwand (122), lijm en een lange droogtijd", () => {
    const s = stappen.find((x) => x.id === "samen.vastOpRand.r1")!;
    expect(zin(s.kop)).toBe("Middenbak op de rand lijmen");
    expect(zin(s.kop, "en")).toBe("Centre tray: glue onto the rim");
    expect(zin(s.uitleg)).toMatch(/^Lijm deze bak op de rand van de doos, met de bodem op de rand: 122 mm van de buitenkant van de korte wand\./);
    expect(zin(s.uitleg, "en")).toMatch(/^Glue this tray onto the rim of the box, with its bottom on the rim: 122 mm from/);
    // de doos is buiten 304 lang, de middenbak 60: (304 − 60) ÷ 2 = 122
    const lang = (voor: string) => { const b = r.blokken.filter((x) => x.materiaal === "karton" && x.groep === "bak" && (voor ? x.id.startsWith(voor) : !x.id.includes("~"))); return [Math.min(...b.map((x) => x.min[0])), Math.max(...b.map((x) => x.max[0]))]; };
    expect(lang("r1~")[0]! - lang("")[0]!).toBeCloseTo(122, 6);
    expect(lang("")[1]! - lang("r1~")[1]!).toBeCloseTo(122, 6);
    expect(s.drogen?.sleutel).toMatch(/^drogen\.lang/);
    const beelden = maakBeeldmodel(o, r).model.stappen.find((x) => x.id === s.id)!.beelden;
    expect(beelden.map((b) => b.zin.sleutel)).toEqual(["beeld.lijmOp", "beeld.plaats", "beeld.aandrukken"]);
    // de lijm op de rand van de doos (de bovenkant van haar lange wanden)
    expect(beelden[0]!.lijm.map((l) => l.blok).sort()).toEqual(["B1", "B2"]);
  });
  it("de handleiding is volledig: elk deel en elk vlak in een stap, de volgorde klopt, geen fout in de beelden", () => {
    expect(dekking(o, r, stappen)).toEqual([]);
    expect(volgordeFouten(o, r, stappen)).toEqual([]);
    expect(gvFouten(o, r, stappen)).toEqual([]);
    expect(maakBeeldmodel(o, r).fouten).toEqual([]);
    for (const s of maakBeeldmodel(o, r).model.stappen) expect(s.beelden.length, s.id).toBeGreaterThan(0);
  });
  it("HB3: het aantal splitpennen per stap: één per arm op die ouder (8); zonder stap de maten van de splitpen", () => {
    expect(ZWENKDOOS.splitpen!(r, "armenOpDoos")).toMatchObject({ inStap: 8, been: true, doorsnee: 3, lengte: 12, aantal: 16 });
    expect(ZWENKDOOS.splitpen!(r, "bakkenOpArmen").inStap).toBe(8);
    expect(ZWENKDOOS.splitpen!(r).inStap).toBeUndefined();
    const kaal = berekenTemplate(voorbeeldRomp("zwenk"));
    expect(ZWENKDOOS.splitpen!(kaal, "armenOpDoos")).toEqual({ ...kaal.modulair!.zwenk!.splitpen, inStap: 8 });
  });
});

describe("HB9: de titel van een romp in de kop", () => {
  it("een middenbak met de titel \"Pennenbak\"", () => {
    const p = metMidden({ plaats: { op: "midden" }, koppeling: { soort: "vast" }, titel: "Pennenbak" });
    const s = handleidingStappen(p, berekenTemplate(p)).find((x) => x.id === "samen.vastOpRand.r1")!;
    expect(zin(s.kop)).toBe("Pennenbak op de rand lijmen");
    expect(zin(s.kop, "en")).toBe("Pennenbak: glue onto the rim");
  });
});

describe("KL2, HB3: een losse romp op de rand komt na de armen", () => {
  const p = metMidden({ plaats: { op: "midden" }, koppeling: { soort: "los" } });
  const rp = berekenTemplate(p);
  const sp = handleidingStappen(p, rp);
  it("de stap \"op de rand zetten\" na de bakken op de armen, zonder lijm; geen splitpennen voor haar", () => {
    const pid = sp.map((s) => s.id);
    expect(pid.indexOf("samen.losOpRand.r1")).toBeGreaterThan(pid.indexOf("samen.bakkenOpArmen"));
    const s = sp.find((x) => x.id === "samen.losOpRand.r1")!;
    expect(zin(s.kop)).toBe("Losse bak op de rand zetten");
    expect(zin(s.uitleg)).toBe("Zet deze bak op de rand van de doos, zonder lijm. De bak rust op de rand en blijft uitneembaar.");
    expect(zin(s.uitleg, "en")).toBe("Set this tray on the rim of the box, without glue. The tray rests on the rim and can be lifted out.");
    expect(rp.hulpmiddelen!.find((h) => h.code === "splitpenBeen")!.aantal).toBe(16);
    expect(dekking(p, rp, sp)).toEqual([]);
    expect(volgordeFouten(p, rp, sp)).toEqual([]);
  });
});
