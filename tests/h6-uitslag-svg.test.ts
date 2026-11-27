// H6: tekening van de uitslagen (SVG-snapshots, bouwplan M4).
// De snapshots in tests/__snapshots__/ zijn gewone SVG-bestanden: open ze om ze te bekijken.
import { describe, expect, it } from "vitest";
import { berekenMaten } from "../src/boxbuilder/kern/maten";
import { berekenUitslagen } from "../src/boxbuilder/kern/uitslag";
import { STIJL, tekenUitslag } from "../src/boxbuilder/teken/uitslag";
import { voorbeeldOntwerp } from "./voorbeeld";

const u = berekenUitslagen(berekenMaten(voorbeeldOntwerp()));

describe("H6 SVG van de uitslagen (bouwplan voorbeeld)", () => {
  const gevallen = [
    ["kruis-bak", u.buitenBak.kruis, "Kruis – buiten bak"],
    ["band-bak", u.buitenBak.band[0]!, "Band – buiten bak"],
    ["S1-bak", u.buitenBak.band[1]!, "S1 – buiten bak"],
    ["S2-bak", u.buitenBak.band[2]!, "S2 – buiten bak"],
    ["kruis-deksel", u.buitenDeksel.kruis, "Kruis – buiten deksel"],
    ["band-deksel", u.buitenDeksel.band[0]!, "Band – buiten deksel"],
    ["binnen-deksel", u.binnenDeksel, "Kruis – binnen deksel"],
  ] as const;

  for (const [naam, deel, titel] of gevallen) {
    it(naam, async () => {
      await expect(tekenUitslag(deel, titel)).toMatchFileSnapshot(`./__snapshots__/${naam}.svg`);
    });
  }

  it("ware grootte: breedte en hoogte in mm (uitslag + 2 × 5 marge)", () => {
    const svg = tekenUitslag(u.buitenBak.kruis, "x");
    expect(svg).toContain('width="296mm" height="256mm"');
  });

  it("H6: snijlijn accentkleur, vouwlijn gestippeld grijs, overmaat rode stippellijn", () => {
    const svg = tekenUitslag(u.buitenBak.band[1]!, "S1");
    expect(svg).toContain(`stroke="${STIJL.snij.kleur}"`);
    expect(svg).toContain(`stroke-dasharray="${STIJL.vouw.streep}"`);
    expect(svg).toContain(`stroke="${STIJL.naDrogen.kleur}"`);
  });

  it("titel wordt veilig ingevoegd", () => {
    expect(tekenUitslag(u.buitenBak.kruis, "a < b & c")).toContain("a &lt; b &amp; c");
  });
});
