// 27.35 ZO1, AK2 (0.9.12, fase E, de nakijkronde): de maten van de rompen en de armen worden per ontwerp onthouden. Het scherm
// wijzigt een maat in het ontwerp zelf: dan moet de app opnieuw rekenen (anders houden de bakken hun oude lengte).
import { describe, expect, it } from "vitest";
import type { Ontwerp } from "../../../src/boxbuilder/kern/ontwerp";
import { berekenTemplate } from "../../../src/boxbuilder/kern/templates";
import { zwenkStellen } from "../../../src/boxbuilder/vormen/zwenk/controles";
import { doos4 } from "../../../src/boxbuilder/vormen/zwenk/voorbeeld-opbouw";
import { rompMaten } from "../../../src/boxbuilder/vormen/zwenk/zones";

const lang = (o: Ontwerp, Li: number): Ontwerp => ({ ...o, parameters: { ...o.parameters, Li: { ...o.parameters.Li!, waarde: Li } } });

describe("ZO1, AK2: het scherm wijzigt een maat in het ontwerp zelf", () => {
  it("na een andere lengte in hetzelfde object volgen de bakken, hun armen en de melding", () => {
    const o = doos4();
    berekenTemplate(o);
    o.parameters.Li!.waarde = 400;
    const vers = lang(doos4(), 400);
    expect(rompMaten(o).rompen.map((r) => r.Li)).toEqual(rompMaten(vers).rompen.map((r) => r.Li));
    expect(zwenkStellen(o).map((s) => s.a.arm)).toEqual(zwenkStellen(vers).map((s) => s.a.arm));
    expect(berekenTemplate(o).meldingen).toEqual(berekenTemplate(vers).meldingen);
  });
});
