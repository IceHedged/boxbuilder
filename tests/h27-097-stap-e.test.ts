// 0.9.7, stap E: de zinnen van de omgezette kaarten in twee talen (HS7, BC22; V864 … V868; V869 staat in
// tests/h27-096-herstel-ef.test.ts). Elke test bouwt het
// beeldmodel van een kaart en leest de zin zoals de handleiding hem toont.
import { describe, expect, it } from "vitest";
import { getal, vertaal, vul, type Taal } from "../src/i18n";
import en from "../src/i18n/en.json";
import nl from "../src/i18n/nl.json";
import { handleidingStappen } from "../src/boxbuilder/kern/handleiding";
import { maakBeeldmodel } from "./helpers/eens";
import type { Beeldmodel, Tekst } from "../src/boxbuilder/kern/instructie/handeling";
import type { Ontwerp } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, type TemplateResultaat } from "../src/boxbuilder/kern/templates";
import { werkerOordeel } from "../src/boxbuilder/ui/studio/handleidingoordeel";
import { breek } from "../src/boxbuilder/teken/handleiding";
import { BLAD, zinTekst } from "../src/boxbuilder/teken/stapblad";
import { uitlegBijBeelden } from "../src/boxbuilder/kern/handleiding";
import { KORTE_WAND } from "../src/boxbuilder/kern/instructie/bekleden";
import { STROOK_PER_KANT } from "../src/boxbuilder/kern/scharnieren";
import { kaarten097 } from "./helpers/kaarten-08";

const tk = (taal: Taal) => ({ t: (s: string, w?: Record<string, string>) => vul(vertaal(taal, s as never), w ?? {}), g: (n: number) => getal(taal, n) });
const kaarten = new Map(kaarten097().map((k) => [k.naam, k.o]));
/** De kaart zoals het menu hem geeft (OZ1). */
const ontwerpUitMenu = (kaart: string): Ontwerp => kaarten.get(`omgezet-${kaart}`)!;
const klaar = new Map<string, { o: Ontwerp; r: TemplateResultaat; model: Beeldmodel }>();
const van = (kaart: string) => {
  if (!klaar.has(kaart)) {
    const o = ontwerpUitMenu(kaart);
    const r = berekenTemplate(o);
    klaar.set(kaart, { o, r, model: maakBeeldmodel(o, r, { camera: false }).model });
  }
  return klaar.get(kaart)!;
};
const zinnen = (kaart: string, taal: Taal, stap = /./) =>
  van(kaart).model.stappen.filter((s) => stap.test(s.id)).flatMap((s) => s.beelden).map((b) => zinTekst(tk(taal), b.zin as Tekst & never));
const uitleg = (kaart: string, stap: string, taal: Taal) => {
  const s = handleidingStappen(van(kaart).o, van(kaart).r).find((x) => x.id === stap)!;
  return vul(vertaal(taal, s.uitleg!.sleutel as never), s.uitleg!.waarden ?? {});
};

describe("V864: de helft heeft een naam in elke taal", () => {
  it("de Bakkentoren: 'helft A' en 'half A', nergens 'helft' in het Engels", () => {
    expect(zinnen("bakkentoren", "nl", /bakkenVerlijmen/)[0]).toBe("Lijm bak 1 in helft A.");
    expect(zinnen("bakkentoren", "en", /bakkenVerlijmen/)[0]).toBe("Glue tray 1 into half A.");
    expect(zinnen("bakkentoren", "en").filter((z) => /helft/i.test(z))).toEqual([]);
  });
});

describe("V865, V867: één schot is enkelvoud, in de zin en in de uitleg", () => {
  it("de Pennenbak (één schot)", () => {
    const [plaats] = zinnen("o1-pennenbak", "nl", /schottenPlaatsen/);
    expect(plaats).toMatch(/^Zet het schot in de bak, /);
    expect(zinnen("o1-pennenbak", "en", /schottenPlaatsen/)[0]).toMatch(/^Put the divider into the tray, /);
    expect(uitleg("o1-pennenbak", "samen.schottenPlaatsen.bak", "nl")).toBe("Lijm het schot op zijn plaats. De flappen van 8 mm komen op de wanden. Controleer de vakmaten in het diagram.");
  });
  it("de Vakkenbak (een kruis): meervoud, zoals het was", () => {
    expect(zinnen("o1", "nl", /schottenPlaatsen/)[0]).toMatch(/^Zet de schotten in de bak/);
    expect(uitleg("o1", "samen.schottenPlaatsen.bak", "nl")).toMatch(/^Lijm de schotten één voor één: eerst de doorlopende, dan de korte/) /* V960 */;
  });
  it("O-097-40: schotten zonder papier: de uitleg noemt geen flappen", () => {
    for (const [kaart, begin] of [["o1", "Lijm eerst de doorlopende schotten"], ["o1-pennenbak", "Lijm het schot op zijn plaats"]] as const) {
      const met = ontwerpUitMenu(kaart);
      const o: Ontwerp = { ...met, bekleding: met.bekleding!.map((b) => (b.vlakken === "schotten" ? { ...b, papier: null } : b)) };
      const s = handleidingStappen(o, berekenTemplate(o)).find((x) => x.id === "samen.schottenPlaatsen.bak")!;
      const tekst = vertaal("nl", s.uitleg!.sleutel as never);
      expect(tekst, kaart).toContain(begin);
      expect(tekst, kaart).not.toContain("flappen");
    }
  });
});

describe("V866: twee platen met dezelfde code zijn meervoud", () => {
  it("het deksel van D5: G en G, H en H", () => {
    const z = zinnen("bakkentoren-d5", "nl", /^deksel\.skelet/);
    expect(z).toContain("Lijm de rand van F en zet G ertegen." /* V952 */);
    expect(z).toContain("Lijm de zijranden van H en zet ze tegen F en G.");
    expect(z.filter((x) => /zijrand van [GH]\b/.test(x))).toEqual([]);
  });
});

describe("V867, V868: de uitleg noemt alleen wat er is", () => {
  it("D5: het deksel gaat op de toren, en er is geen kraag en geen dak", () => {
    expect(uitleg("bakkentoren-d5", "samen.dekselPassen", "nl")).toBe("Zet het deksel op de toren. Het moet zonder kracht passen; schuur zo nodig de bovenrand.");
    expect(uitleg("bakkentoren-d5", "samen.dekselPassen", "en")).not.toMatch(/collar|box/);
    expect(uitleg("bakkentoren-d5", "helftA.skelet", "nl")).not.toMatch(/dak/);
    expect(uitleg("bakkentoren", "helftA.skelet", "nl")).toContain("daldriehoek");
  });
});

describe("HS7, BC22: de aangepaste zinnen", () => {
  it("nieuwe en aangepaste beeldzinnen: hoogstens 15 woorden en 2 regels met de langste vulling", () => {
    const w = { rol: "the short wall", plaat: "WU12 (sheet P12)", a: "138.5", b: "24.8", randA: "from the bottom", randB: "from the side" };
    const l = { rol: "de korte wand", plaat: "WU12 (vel P12)", a: "138,5", b: "24,8", randA: "van onder", randB: "van opzij" };
    for (const k of ["beeld.strookBegin", "beeld.strookBeginGelijk", "beeld.knop", "beeld.dekLijmSchot"] as const) {
      expect(breek(vul(en[k], w), 72, BLAD.zin).length, k).toBeLessThanOrEqual(2);
      expect(vul(en[k], w).split(/\s+/).length, k).toBeLessThanOrEqual(15);
      expect(vul(nl[k], l).split(/\s+/).length, k).toBeLessThanOrEqual(15);
      expect(en[k], k).toMatch(/\.$/);
    }
  });
});

describe("V870: BC12 geeft in de Engelse app dezelfde uitkomst als in de Nederlandse", () => {
  it("de Pennenbak: de maat 39.6 staat in de zin, geen fout (was: 'maat wand (39,6) niet in de zin')", () => {
    expect(werkerOordeel(ontwerpUitMenu("o1-pennenbak"), "en").fouten).toEqual([]);
  });
});

describe("het nakijken van stap E (de onafhankelijke lezer; V872 … V879)", () => {
  const stappen = (kaart: string) => handleidingStappen(van(kaart).o, van(kaart).r);
  const kop = (kaart: string, stap: string, taal: Taal) => zinTekst(tk(taal), stappen(kaart).find((x) => x.id === stap)!.kop as Tekst & never);

  it("BB8, BB9: O2: het binnenscharnier ligt 10 mm op elke plaat; één vel over alle platen", () => {
    expect(STROOK_PER_KANT).toBe(10);
    for (const t of [nl, en]) expect(t["huitleg.binnenScharnier"]).toContain(`(${STROOK_PER_KANT} mm `);
    const kast = stappen("o2").filter((x) => x.onderdeel === "kast").map((x) => vertaal("nl", x.uitleg.sleutel as never) as string);
    expect(kast.filter((x) => x.includes("binnenscharnier"))).toHaveLength(1);
    expect(kast.find((x) => x.includes("binnenscharnier"))).toContain("(10 mm op elke plaat)");
    expect(kast).toContain("Bekleed de binnenkant met één vel over alle platen, 2 mm van de buitenrand. Het vel is langer dan de platen samen: het zakt in elke spleet. Werk plaat voor plaat." /* V959 */);
  });
  it("SU2g: de zin telt alle sneden; dan staat er geen teken '× n' bij", () => {
    const { r, model } = van("bakkentoren");
    const b = model.stappen.flatMap((s) => s.beelden).find((x) => x.zin.sleutel === "beeld.snedenPlaatsHelft")!;
    expect(b.zin.waarden!.n).toBe(2 * r.sluiting!.posities.length);
    expect(b.symbolen.filter((x) => x.soort === "herhaal")).toEqual([]);
  });
  it("de codes die de stuklijst 'Korte wand' noemt, zijn precies die van KORTE_WAND", () => {
    const codes = (begin: string) => Object.entries(nl as Record<string, string>).filter(([k, w]) => k.startsWith("deel.") && w.startsWith(begin)).map(([k]) => k.split(".").at(-1)!.replace("#", "1"));
    expect(codes("Korte wand").length).toBeGreaterThanOrEqual(8);
    expect(codes("Korte wand").filter((c) => !KORTE_WAND.test(c))).toEqual([]);
    expect(codes("Lange wand").filter((c) => KORTE_WAND.test(c))).toEqual([]);
  });
  it.each(["bakkentoren", "bakkentoren-d5"])("%s: lang en kort in 'Vouw … omhoog' en 'Druk … aan' passen bij de plaat onder het paneel", (kaart) => {
    // (het vel plat: elk paneel draagt de code van zijn plaat; de zin van het vouwen noemt de rol van het paneel dat beweegt)
    const zien: string[] = [];
    for (const s of van(kaart).model.stappen) for (const b of s.beelden) {
      for (const p of b.papier) if (p.op && (p.rol === "langeWand" || p.rol === "korteWand")) {
        zien.push(p.op);
        expect(p.rol, `${b.id} op ${p.op}`).toBe(KORTE_WAND.test(p.op) ? "korteWand" : "langeWand");
      }
      if (!/^beeld\.(vouwOp|binnenWand|binnenTegen)$/.test(b.zin.sleutel) || !/Wand$/.test(b.zin.sleutels?.rol ?? "")) continue;
      expect([...new Set(b.papier.filter((p) => p.actie && /Wand$/.test(p.rol ?? "")).map((p) => `rol.${p.rol}`))], b.id).toEqual([b.zin.sleutels!.rol]);
    }
    expect(zien.some((c) => KORTE_WAND.test(c)) && zien.some((c) => !KORTE_WAND.test(c)), zien.join(" ")).toBe(true);
  });
  it("de Bakkentoren: het lipje op WK van helft A, de lus in WL van helft B, een uitleg zonder klep, en het binnenvel per helft", () => {
    expect(zinnen("bakkentoren", "nl", /sluiting/)).toContain("Helft A: lijm het lipje met de pen 25 mm op WK; 24 mm vrij.");
    expect(zinnen("bakkentoren", "en", /sluiting/)).toContain("Half A: glue the tab with the peg 25 mm onto WK; 24 mm free.");
    expect(stappen("bakkentoren").find((x) => x.soort === "sluiting")!.uitleg.sleutel).toBe("tstap.sluiting.uitlegToren");
    for (const k of ["tstap.sluiting.uitlegToren", "tstap.sluiting.uitlegRompen"] as const) expect(nl[k]).not.toMatch(/klep|inhoud/);
    expect(zinnen("bakkentoren", "nl", /sluiting/)).toContain("Helft B: snijd 4 sneden (7 mm) in WL, midden 35 van onder/boven, 10 ertussen.");
    expect(zinnen("bakkentoren", "en", /sluiting/)).toContain("Half B: cut 4 slots (7 mm) in WL, centre 35 from top/bottom, 10 apart.");
    expect(stappen("bakkentoren").find((x) => x.soort === "sluiting")!.kop.sleutel).toBe("hkop.sluitingHelften");
    // S5a: de uiteinden van de lus zitten in helft B (de lus op WB1, de pen op WA2); in helft A ligt niets onder het papier
    const binnen = (h: string) => [...new Set(stappen("bakkentoren").filter((x) => x.onderdeel === h && x.fase === 6).map((x) => x.uitleg.sleutel))];
    expect([binnen("helftA"), binnen("helftB")]).toEqual([["huitleg.binnen"], ["huitleg.binnenNaLus"]]);
    // "Let op" en de zin noemen allebei de bak
    expect(vul(nl["handleiding.laag"], { i: "2", helft: "B", z: "34" })).toBe("Bak 2: helft B, onderkant op 34 mm");
  });
  it("een strook om de wanden: de uitleg noemt geen basisvlak; een kruis houdt zijn uitleg", () => {
    const h = stappen("o2").filter((x) => x.uitleg.sleutel === "huitleg.buiten");
    const uit = h.map((x) => uitlegBijBeelden(x.uitleg, van("o2").model.stappen.find((y) => y.nummer === x.nummer)!.beelden).sleutel);
    expect(uit).toContain("huitleg.buitenStrook");
    expect(uitlegBijBeelden({ sleutel: "huitleg.buiten" }, [{ zin: { sleutel: "beeld.vouwOp" } }]).sleutel).toBe("huitleg.buiten");
    expect(uitlegBijBeelden({ sleutel: "huitleg.binnen" }, [{ zin: { sleutel: "beeld.strookBegin" } }]).sleutel).toBe("huitleg.binnen");
  });
  it("één schot: kop, naam en uitleg in het enkelvoud; het kruis staat er alleen bij een kruis", () => {
    const buiten = stappen("o1-pennenbak").find((x) => x.uitleg.sleutel.startsWith("tstap.schottenBekleden"))!;
    expect(zinTekst(tk("nl"), buiten.kop as Tekst & never)).toBe("Schot (bak) buiten bekleden");
    expect(zinTekst(tk("en"), buiten.kop as Tekst & never)).toBe("Divider (tray): cover the outside");
    expect(kop("o1-pennenbak", "samen.schottenPlaatsen.bak", "nl")).toBe("Schot in de bak plaatsen");
    for (const kaart of ["o1-pennenbak", "o2"]) {
      const t = stappen(kaart).map((s) => vertaal("nl", s.uitleg.sleutel as never)).join(" ");
      expect(t, kaart).not.toMatch(/schotten|kruis/);
      expect(t, kaart).toContain("Het schot komt daarna, op de beklede bodem.");
    }
    const sleutel = (o: Ontwerp) => handleidingStappen(o, berekenTemplate(o)).find((s) => s.uitleg.sleutel.startsWith("tstap.schottenBekleden"))!.uitleg.sleutel;
    const o1 = ontwerpUitMenu("o1");
    expect(sleutel(o1)).toBe("tstap.schottenBekleden.uitlegZonderKruis");
    const tekst = JSON.stringify(o1).replaceAll('"methode":"doorlopend"', '"methode":"kruis"');
    expect(tekst).toContain('"methode":"kruis"');
    expect(sleutel(JSON.parse(tekst) as Ontwerp)).toBe("tstap.schottenBekleden.uitleg");
  });
  it("een open bak wordt niet gesloten; een doos met een kast of een deksel wel", () => {
    for (const kaart of ["o1", "o1-pennenbak"]) expect(stappen(kaart).at(-1)!.uitleg.sleutel, kaart).toBe("tstap.drogen.uitlegBak");
    for (const kaart of ["o2", "bakkentoren", "bakkentoren-d5"]) expect(stappen(kaart).at(-1)!.uitleg.sleutel, kaart).toBe("tstap.drogen.uitleg");
  });
  it("de uitleg noemt geen losse letters uit een formule (g, u, uk)", () => {
    for (const t of [nl, en] as Record<string, string>[]) for (const k of ["tstap.kastBekleden.uitleg", "samen.bakOpKast.uitleg", "huitleg.kraagMaken", "samen.kraagInBak.uitleg", "tstap.kastBinnen.uitlegEenVel"]) expect(t[k], k).not.toMatch(/(^|[\s(])(g|u|uk)(?=[\s,.;)])/);
  });
  it("het deksel past: de zin heeft geen 'hij' (het deksel)", () => {
    for (const k of ["beeld.zitOp", "beeld.zitOpToren"] as const) expect(nl[k], k).not.toMatch(/\bhij\b/);
  });
  it("Engels: 'Press … down. Let dry …' klopt bij één en bij meer delen", () => {
    for (const k of ["beeld.aandrukken", "beeld.aandrukkenMeet", "beeld.aandrukkenVulling", "beeld.aandrukkenMeetVulling"] as const) expect(en[k], k).not.toMatch(/\bit\b/);
  });
});
