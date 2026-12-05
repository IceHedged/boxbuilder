// Bouwplan 0.8.4, 6.12 (OM1–OM3): ongedaan maken en opnieuw.
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { Geschiedenis, handelingVan } from "../../src/boxbuilder/ui/geschiedenis";
import { nieuwOntwerp } from "../../src/boxbuilder/kern/ontwerp";

describe("OM1–OM3: de geschiedenis", () => {
  let tekst = "a";
  let g: Geschiedenis;
  beforeEach(() => {
    vi.useFakeTimers();
    tekst = "a";
    g = new Geschiedenis({ zet: (t) => (tekst = t), naam: (_oud, nieuw) => `naar ${nieuw}` });
    g.wis(tekst);
  });
  afterEach(() => vi.useRealTimers());
  const wijzig = (t: string) => {
    tekst = t;
    g.verander(t);
  };

  test("OM1: een stap na 400 ms rust; typen = één stap", () => {
    wijzig("ab");
    vi.advanceTimersByTime(200);
    wijzig("abc");
    vi.advanceTimersByTime(399);
    // de knop is al bruikbaar (de wachtende wijziging telt mee), maar er is nog geen stap vastgelegd
    expect(g.kanTerug).toBe(true);
    expect(g.stappen).toBe(0);
    vi.advanceTimersByTime(1);
    expect(g.stappen).toBe(1);
    expect(g.naamTerug).toBe("naar abc");
    g.ongedaan();
    expect(tekst).toBe("a");
    expect(g.kanTerug).toBe(false);
  });

  test("OM2: opnieuw; een nieuwe wijziging wist opnieuw", () => {
    wijzig("b");
    vi.advanceTimersByTime(400);
    g.ongedaan();
    expect(g.kanOpnieuw).toBe(true);
    expect(g.naamOpnieuw).toBe("naar b");
    g.opnieuw();
    expect(tekst).toBe("b");
    g.ongedaan();
    wijzig("c");
    vi.advanceTimersByTime(400);
    expect(g.kanOpnieuw).toBe(false);
  });

  test("ongedaan maken tijdens het wachten legt eerst de wijziging vast", () => {
    wijzig("b");
    g.ongedaan();
    expect(tekst).toBe("a");
    expect(g.kanOpnieuw).toBe(true);
  });

  test("het terugzetten zelf maakt geen stap; dezelfde tekst ook niet", () => {
    wijzig("b");
    vi.advanceTimersByTime(400);
    g.ongedaan();
    g.verander(tekst);
    vi.advanceTimersByTime(400);
    expect(g.kanTerug).toBe(false);
    expect(g.kanOpnieuw).toBe(true);
  });

  test("OM1: hoogstens 100 stappen", () => {
    for (let i = 0; i < 120; i++) {
      wijzig(`s${i}`);
      vi.advanceTimersByTime(400);
    }
    let n = 0;
    while (g.kanTerug) {
      g.ongedaan();
      n++;
    }
    expect(n).toBe(100);
    expect(tekst).toBe("s19");
  });

  test("OM3: wis (openen, nieuw) maakt de geschiedenis leeg; pauze (vrij boetseren) legt niets vast", () => {
    wijzig("b");
    vi.advanceTimersByTime(400);
    g.wis("x");
    expect(g.kanTerug).toBe(false);
    expect(g.kanOpnieuw).toBe(false);
    g.pauze = true;
    wijzig("y");
    vi.advanceTimersByTime(400);
    expect(g.kanTerug).toBe(false);
    g.pauze = false;
    g.verander("y");
    vi.advanceTimersByTime(400);
    expect(g.kanTerug).toBe(true);
  });
});

describe("OM2: de naam van de handeling", () => {
  test("een parameter, een instelling, de bekleding, het profiel", () => {
    const a = nieuwOntwerp("nl");
    const b = structuredClone(a);
    b.parameters.Li = { waarde: 120, bron: "gebruiker", status: "vastgezet" };
    expect(handelingVan(a, b)).toEqual({ soort: "parameter", naam: "Li", waarde: 120 });
    const c = structuredClone(a);
    c.instellingen.t = 2.5;
    expect(handelingVan(a, c)).toEqual({ soort: "parameter", naam: "t", waarde: 2.5 });
    const d = structuredClone(a);
    d.materiaalprofiel = "Dik";
    d.instellingen.t = 3;
    expect(handelingVan(a, d)).toEqual({ soort: "materiaalprofiel", naam: "Dik" });
    const e = structuredClone(a);
    e.bekleding = [];
    expect(handelingVan(a, e)).toEqual({ soort: "bekleding" });
  });
});
