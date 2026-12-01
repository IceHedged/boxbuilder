// Plan 0.3, hoofdstuk 5 en W7: uitslagen voor elk vlak (snapshots per template), aftekentekening en
// print 1:1 voor elke papiersoort, ook linnen.
import { describe, expect, it } from "vitest";
import { aftekeningen } from "../src/boxbuilder/kern/aftekenen";
import { berekenPapier } from "../src/boxbuilder/kern/bekleding/papier";
import { alleVlakken } from "../src/boxbuilder/kern/bekleding/toewijzing";
import { uitslagenPerVlak } from "../src/boxbuilder/kern/bekleding/uitslagen";
import type { TemplateId } from "../src/boxbuilder/kern/ontwerp";
import { berekenTemplate, nieuwOntwerpVan } from "../src/boxbuilder/kern/templates";
import { pasOnderdelenToe } from "../src/boxbuilder/kern/vrij/vertaal";
import { maakHandleidingVan as maakTemplateHandleiding } from "../src/boxbuilder/pdf/handleiding";
import { tekenUitslag } from "../src/boxbuilder/teken/uitslag";

const TEMPLATES: TemplateId[] = ["kraagdoos", "o1", "o2", "o3", "o4", "o5", "chitsu"];

function uitslagen(id: TemplateId) {
  const o = nieuwOntwerpVan(id, "nl");
  const r = berekenTemplate(o);
  return uitslagenPerVlak(o, alleVlakken(o, r), pasOnderdelenToe(r.blokken, o.onderdelen));
}

describe("uitslagen-scherm: voor elk vlak een uitslag", () => {
  for (const id of TEMPLATES) {
    it(`${id}: vormen per vlak (snapshot)`, () => {
      const lijst = uitslagen(id).map((u) => ({
        vlak: u.vlak.id,
        vormen: u.opties.map((o) => ({ methode: o.methode, delen: o.delen.map((d) => `${d.naam} ${d.b} × ${d.h}`) })),
      }));
      expect(lijst).toMatchSnapshot();
    });
  }

  it("elk vlak met een papier heeft minstens één vorm (behalve een opleg met hetzelfde papier)", () => {
    for (const id of TEMPLATES) {
      for (const u of uitslagen(id)) {
        if (u.papier === null || u.vlak.id === "lade.front") continue;
        expect(u.opties.length, `${id} ${u.vlak.id}`).toBeGreaterThan(0);
      }
    }
  });

  it("de SVG van een uitslag toont snij-, vouw- en overmaatlijnen (O3 dekselbak, wand-3)", () => {
    const u = uitslagen("o3").find((x) => x.vlak.id === "dekselbak.buiten")!;
    const svg = tekenUitslag(u.opties[0]!.delen[0]!.uitslag!, "Strook om 3 wanden");
    expect(svg).toContain('width="539mm"');
    expect(svg).toContain('stroke-dasharray="1.5 1"');
    expect(svg).toMatchSnapshot();
  });

  it("BK1: de inkepingen van de opening staan in de SVG (O4 romp)", () => {
    const u = uitslagen("o4").find((x) => x.vlak.id === "romp.buiten")!;
    const deel = u.opties[0]!.delen[0]!.uitslag!;
    expect(deel.sneden).toHaveLength(2);
    expect(tekenUitslag(deel, "romp").match(/<path/g)!.length).toBeGreaterThanOrEqual(5);
  });
});

describe("aftekentekening en print 1:1 voor alle papiersoorten", () => {
  it("chitsu A: een aftekentekening van het linnen (K15: rol 1000 breed, zo lang als nodig)", () => {
    const o = nieuwOntwerpVan("chitsu", "nl", "A");
    const r = berekenPapier(o, berekenTemplate(o));
    const linnen = r.find((x) => x.papier.soort === "linnen")!;
    const a = aftekeningen(linnen);
    expect(a).toHaveLength(1);
    expect(a[0]!.vel).toEqual({ breedte: 1000, hoogte: linnen.rol!.lengteCm * 10 });
    // CH2, CH4 (plan 0.5, 8.5): het buitenlinnen in één stuk en de stroken binnenlinnen op S2 en S1 (groot → klein)
    expect(a[0]!.delen.map((d) => d.deel.naam)).toEqual(["linnen", "S2", "S1"]);
  });

  it("chitsu A: print 1:1 van het linnenvel in de PDF (overzicht en tegels)", () => {
    const o = nieuwOntwerpVan("chitsu", "nl", "A");
    const h = maakTemplateHandleiding(o, berekenTemplate(o), "nl", { aftekening: true, print: true });
    const titels = h.paginas.map((p) => p.titel);
    const rol = berekenPapier(o, berekenTemplate(o)).find((x) => x.papier.soort === "linnen")!.rol!;
    const linnenVel = titels.filter((x) => x.includes("Linnen") && x.includes(`1000 × ${rol.lengteCm * 10}`));
    expect(linnenVel.some((x) => x.startsWith("Print 1:1"))).toBe(true);
    // P5: alleen tegels met inhoud, elk met een tegelcode
    expect(linnenVel.filter((x) => /^[A-Z]\d+ – /.test(x)).length).toBeGreaterThan(0);
    expect(h.pastNiet).toEqual([]);
  });

  it("elke template: de handleiding heeft een aftekentekening voor elke gebruikte papiersoort", () => {
    for (const id of TEMPLATES.filter((x) => x !== "kraagdoos")) {
      const o = nieuwOntwerpVan(id, "nl");
      const r = berekenTemplate(o);
      const soorten = berekenPapier(o, r).filter((x) => x.keuzes.length > 0).map((x) => x.papier.naam);
      const titels = maakTemplateHandleiding(o, r, "nl").paginas.map((p) => p.titel).join("\n");
      for (const naam of soorten) expect(titels, `${id} ${naam}`).toContain(naam);
    }
    // W9: de handleiding maakt nu voor elk ontwerp het beeldmodel (± 1 s per ontwerp)
  }, 60000);
});
