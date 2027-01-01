// 27.35 HB1–HB5, BO14–BO18 (0.9.12, fase D): de beeldproef en de PDF van doos 6 (een middenbak, twee zwenkbakken,
// boren): geen tellende melding van de beeldcontroles, en de export in beide talen zonder id, sleutel of open plaats.
// Zwaar: draait met `npm run test:zwaar:boxbuilder`.
import { JSDOM } from "jsdom";
import { beforeAll, describe, expect, it } from "vitest";
import { vulBekleding } from "../../../src/boxbuilder/kern/bekleding/toewijzing";
import { handleidingStappen } from "../../../src/boxbuilder/kern/handleiding";
import { BEELDPROEF, splitsBekend } from "../../../src/boxbuilder/kern/instructie/proef";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { maakHandleidingVan } from "../../../src/boxbuilder/pdf/handleiding";
import { doos1, doos2, doos4, doos5, doos6, metMaten, proefstukTrap, uitneembaar } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import { zetEronder } from "../../../src/boxbuilder/vormen/zwenk/eronder";
import { snel } from "../../../src/boxbuilder/vormen/zwenk/opbouw-romp";
import { proef } from "../../helpers/composities";
import { maakBeeldmodel } from "../../helpers/eens";
import { getBBoxLibron } from "../../helpers/dom";

beforeAll(() => {
  const { window } = new JSDOM("<!doctype html><html><body></body></html>");
  const g = globalThis as Record<string, unknown>;
  for (const naam of ["window", "document", "DOMParser", "Node", "Element", "SVGElement", "getComputedStyle", "navigator"]) {
    if (g[naam] === undefined) g[naam] = naam === "window" ? window : (window as unknown as Record<string, unknown>)[naam];
  }
  const proto = (window as unknown as { SVGElement: { prototype: Record<string, unknown> } }).SVGElement.prototype;
  proto.getBBox ??= getBBoxLibron;
});

/** De voorbeelden, een doos met alleen een vaste of alleen een losse romp (KL1, KL2), en een armstel met een eigen splitpen, breedte en lagen (AK7). */
const K = { Li: 300, Wi: 150, Hi: 60, hb: 60 };
const metArmstel = (gaten?: "boren"): Ontwerp => {
  const o = structuredClone(doos6());
  const z = o.modulair!.zwenk!;
  z.opbouw!.armstellen = { ...z.opbouw!.armstellen, a2: { soort: "ketting", lagen: 3, breedte: 20, splitpen: 4 } };
  if (!gaten) delete z.gaten;
  return o;
};
/** AT1, KL3: een trap op een vaste middenbak, met een zwenkbak aan elke kant (de beelden van de zwenkbakken zien de bakjes nog niet). */
const trapOpMiddenbak = (): Ontwerp =>
  metMaten({ Li: 520, Wi: 120, Hi: 60, hb: 40 }, {
    knopen: {
      r9: { plaats: { op: "midden" }, koppeling: { soort: "vast" }, maten: { Li: 230, Hi: 50 } },
      zwenkLinks: { plaats: { op: "links" }, koppeling: { soort: "zwenk", armstel: "a1" } },
      zwenkRechts: { plaats: { op: "rechts" }, koppeling: { soort: "zwenk", armstel: "a2" } },
      r1: { ouder: "r9", plaats: { op: "heleRand" }, koppeling: { soort: "zwenk", armstel: "a3" }, maten: { Hi: 28 } },
      r2: { ouder: "r9", plaats: { op: "heleRand" }, koppeling: { soort: "zwenk", armstel: "a3" }, maten: { Hi: 28 } },
    },
    armstellen: { a1: { soort: "ketting" }, a2: { soort: "ketting" }, a3: { soort: "trap" } },
  });
const prikken = (maak: () => Ontwerp) => (): Ontwerp => { const o = structuredClone(maak()); delete o.modulair!.zwenk!.gaten; return o; };
const anders = (maak: () => Ontwerp, doe: (k: NonNullable<NonNullable<NonNullable<Ontwerp["modulair"]>["zwenk"]>["opbouw"]>["knopen"]) => void): Ontwerp => { const o = structuredClone(maak()); doe(o.modulair!.zwenk!.opbouw!.knopen); return o; };
const kap = (doe: (ob: NonNullable<NonNullable<NonNullable<Ontwerp["modulair"]>["zwenk"]>["opbouw"]>) => void): Ontwerp => { const o = structuredClone(doos1()); doe(o.modulair!.zwenk!.opbouw!); return o; };
const ONTWERPEN: Record<string, () => Ontwerp> = {
  doos6,
  doos2,
  uitneembaar,
  // fase E: meer lagen, een romp onder de doos, de trap
  doos4,
  doos5,
  proefstuk: proefstukTrap,
  // KL3: een bredere middenbak staat voor de benen; een kortere laag geeft meer codes bij elkaar
  ...Object.fromEntries([66, 76, 116].map((Li) => [`doos 5, middenbak ${Li}`, () => anders(doos5, (k) => { k.r1!.maten = { ...k.r1!.maten, Li }; })])),
  "doos 5, laag 2 dertig korter": () => anders(doos5, (k) => { k.r2!.korter = 30; k.r3!.korter = 30; }),
  "proefstuk, prikken": prikken(proefstukTrap),
  "doos 4, prikken": prikken(doos4),
  "trap op de middenbak": trapOpMiddenbak,
  // fase F: de kap (HB6, SA4, SA5) met de trap binnen in de doos (FA25); één sluiting, een lint, geen stopnok, een lege doos, prikken
  doos1,
  "doos 1, prikken": prikken(doos1),
  "doos 1, één sluiting, geen handvat": () => kap((ob) => { ob.kap = { aantal: 1 }; }),
  "doos 1, lint, geen stopnok": () => kap((ob) => { ob.kap = { sluiting: "lint" }; (ob.armstellen!.a1 as { nok?: boolean }).nok = false; }),
  "doos 1, lint en handvat": () => kap((ob) => { ob.kap = { sluiting: "lint", handvat: true }; }),
  // (FA26: op een rand van 200 schuift de sluiting naast de benen van het handvat)
  "een kleine kap met een handvat": () => { const k = structuredClone(doos1().modulair!.zwenk!.opbouw!.knopen); return metMaten({ Li: 196, Wi: 130, Hi: 50, hb: 40 }, { knopen: { r4: k.r4!, r5: k.r5! }, kap: { handvat: true } }); },
  // (FA30: de lades onder een kap; het handvat uit, zoals in het voorbeeld zonder handvat)
  ...Object.fromEntries((["ladevak", "ladekast"] as const).flatMap((soort) => [[`doos 1 op een ${soort}`, () => zetEronder(doos1(), soort)], [`doos 1 zonder handvat op een ${soort}`, () => zetEronder(kap((ob) => { delete ob.kap!.handvat; }), soort)]])),
  // (KL2, HB3: de losse bak pas op de rand als ook laag 2 hangt)
  "uitneembaar, laag erbij": () => { const o = structuredClone(uitneembaar()); o.modulair!.zwenk!.opbouw = snel(o, "laagErbij").opbouw; return o; },
  "een kap zonder trap": () => kap((ob) => { for (const n of ["r1", "r2", "r3"]) delete ob.knopen[n]; }),
  "doos 1 op een romp eronder": () => kap((ob) => { ob.onder = "r6"; ob.knopen.r6 = { plaats: { op: "heleRand" }, koppeling: { soort: "vast" }, maten: { Hi: 40 } }; }),
  "alleen vast, midden": () => metMaten(K, { knopen: { r1: { plaats: { op: "midden" }, koppeling: { soort: "vast" } } } }),
  "alleen vast, links": () => metMaten(K, { knopen: { r1: { plaats: { op: "links" }, koppeling: { soort: "vast" } } } }),
  "alleen vast, hele rand": () => metMaten(K, { knopen: { r1: { plaats: { op: "heleRand" }, koppeling: { soort: "vast" } } } }),
  "alleen los": () => metMaten(K, { knopen: { r1: { plaats: { op: "links" }, koppeling: { soort: "los" } } } }),
  "twee armstellen, boren": () => metArmstel("boren"),
  "twee armstellen, prikken": () => metArmstel(),
};
describe("HB1–HB9, KL1, KL2, AK7: geen tellende melding van de beeldcontroles", () => {
  for (const [naam, maak] of Object.entries(ONTWERPEN)) {
    it(naam, () => {
      const o = vulBekleding(maak());
      const r = berekenTemplate(o);
      const f = proef({ id: naam, kaart: naam, variant: "standaard" as never, maak: () => o });
      const { fouten } = splitsBekend(Object.fromEntries(BEELDPROEF.map((c) => [c, f[c] ?? []])), handleidingStappen(o, r), r, o);
      expect(fouten).toEqual([]);
    }, 240_000);
  }
});

describe("doos 6: de hele handleiding", () => {
  const o = doos6();
  const r = berekenTemplate(o);
  it("geen tellende melding van de beeldcontroles", () => {
    const f = proef({ id: "doos6", kaart: "doos6", variant: "standaard" as never, maak: () => o });
    const { fouten } = splitsBekend(Object.fromEntries(BEELDPROEF.map((c) => [c, f[c] ?? []])), handleidingStappen(o, r), r, o);
    expect(fouten).toEqual([]);
    expect(Object.entries(f).filter(([c, l]) => !BEELDPROEF.includes(c) && l.length > 0)).toEqual([]);
  }, 180_000);
  it("de export loopt niet vast; geen id, sleutel, tilde of open plaats op een pagina (nl en en); de nieuwe zinnen staan erin", () => {
    for (const taal of ["nl", "en"] as const) {
      const alles = maakHandleidingVan(o, r, taal).paginas.map((p) => p.svg).join("\n");
      expect(alles.match(/>[^<]*~[^<]*</g) ?? [], taal).toEqual([]);
      expect(alles.match(/>(?:deel|onderdeel|samen|stap|lid|beeld|nodig|hulp|hulpmiddel|rolkort|vlak|box|hkop|huitleg)\.[A-Za-z0-9.]+</g) ?? [], taal).toEqual([]);
      expect(alles.match(/>[^<]*\{[a-z]+\}[^<]*</g) ?? [], taal).toEqual([]);
      for (const tekst of taal === "nl" ? ["Gaten boren", "Splitpen 3 mm, been 12 mm, 16 stuks", "Boor 3 mm", "Priem of schroefpons", "Middenbak op de rand lijmen", "8 splitpennen 3 mm, been 12 mm"] : ["Drill the holes", "Split pin 3 mm, leg 12 mm, 16 pieces", "Awl or screw punch", "Centre tray: glue onto the rim"]) expect(alles, `${taal}: ${tekst}`).toContain(`>${tekst}<`);
    }
  }, 240_000);
});

describe("HB7, AT8, SA1: de PDF van het proefstuk, doos 1, doos 4 en doos 5", () => {
  const ZINNEN = { nl: ["De stopnokken lijmen", "Bakje 3 op de strips", "Splitpen 3 mm, been 12 mm, 16 stuks"], en: ["Gluing the stop blocks", "Small tray 3: onto the strips", "Split pin 3 mm, leg 12 mm, 16 pieces"] };
  for (const [naam, maak] of Object.entries({ proefstuk: proefstukTrap, doos1, doos4, doos5 })) for (const taal of ["nl", "en"] as const) it(`${naam}, ${taal}: geen id, sleutel, tilde of open plaats; ook de aftekentekening en de print 1:1`, () => {
    const o = vulBekleding(maak());
    const alles = maakHandleidingVan(o, berekenTemplate(o), taal, { aftekening: true, print: true }).paginas.map((p) => `${p.titel.replace(/[<>]/g, "")}\n${p.svg}`).join("\n");
    expect(alles.match(/>[^<]*~[^<]*</g) ?? []).toEqual([]);
    expect(alles.match(/>(?:deel|onderdeel|samen|stap|lid|beeld|nodig|hulp|hulpmiddel|rolkort|vlak|box|hkop|huitleg|zwenk)\.[A-Za-z0-9.]+</g) ?? []).toEqual([]);
    expect(alles.match(/>[^<]*\{[a-z]+\d?\}[^<]*</g) ?? []).toEqual([]);
    if (naam === "proefstuk") for (const tekst of ZINNEN[taal]) expect(alles, tekst).toContain(`>${tekst}<`);
  }, 240_000);
});

// (CW1: uit opbouw-handleiding.test.ts; het beeldmodel kost meer dan 1 s)
describe("KL1, HB9: de beelden van doos 6", () => {
  const o = doos6();
  const r = berekenTemplate(o);
  const { model, fouten } = maakBeeldmodel(o, r);
  it("geen fout in de beelden, elke stap heeft een beeld", () => {
    expect(fouten).toEqual([]);
    for (const s of model.stappen) expect(s.beelden.length, s.id).toBeGreaterThan(0);
  });
  it("de middenbak: lijm op de rand van de lange wanden, plaatsen, aandrukken", () => {
    const beelden = model.stappen.find((x) => x.id === "samen.vastOpRand.r1")!.beelden;
    expect(beelden.map((b) => b.zin.sleutel)).toEqual(["beeld.lijmOpRand", "beeld.plaats", "beeld.aandrukken"]);
    expect(beelden[0]!.lijm.map((l) => l.blok).sort()).toEqual(["B1", "B2"]);
  });
});
