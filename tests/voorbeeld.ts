// Bouwplan hoofdstuk 3: voorbeeld voor de tests in M2.
import type { Binnenbodem, Nagemeten, Ontwerp, Parameter } from "../src/kern/ontwerp";

const gebruiker = (waarde: number): Parameter => ({ waarde, bron: "gebruiker", status: "vastgezet" });

export function voorbeeldOntwerp(
  opties: {
    binnenbodem?: Binnenbodem;
    u?: Parameter;
    hd?: Parameter;
    nagemeten?: Nagemeten;
  } = {},
): Ontwerp {
  return {
    schema: 1,
    naam: "Doosje met kraag",
    template: "kraagdoos",
    modus: "parametrisch",
    taal: "nl",
    instellingen: { t: 2, l: 0.3, sk: 0.2, binnenbodem: opties.binnenbodem ?? "karton" },
    parameters: {
      Li: gebruiker(112),
      Wi: gebruiker(72),
      Hi: gebruiker(66),
      u: opties.u ?? { waarde: 15, bron: "template", status: "vastgezet" },
      s: { waarde: 0.5, bron: "template", status: "vastgezet" },
      ...(opties.hd ? { hd: opties.hd } : {}),
    },
    ...(opties.nagemeten ? { nagemeten: opties.nagemeten } : {}),
  };
}
