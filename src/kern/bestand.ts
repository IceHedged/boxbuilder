// H9: een ontwerp wordt opgeslagen als één JSON-bestand (.boxbuilder, met schemaversie).
// Bouwplan H1: zod controleert het bestand bij openen; bij een fout een duidelijke melding.
import { z } from "zod";
import { SCHEMAVERSIE, type Ontwerp } from "./ontwerp";

const maat = z.number().finite();
const positief = maat.positive();
const nietNegatief = maat.nonnegative();

// H9.1: Parameter = waarde, bron, status.
const parameter = (waarde: z.ZodNumber) =>
  z.object({
    waarde,
    bron: z.enum(["template", "gebruiker", "nagemeten"]),
    status: z.enum(["afgeleid", "vastgezet"]),
  });

const ontwerpSchema = z.object({
  schema: z.literal(SCHEMAVERSIE),
  naam: z.string(),
  // Bouwplan H2: in 0.1 alleen het template "doosje met kraag".
  template: z.literal("kraagdoos"),
  modus: z.enum(["parametrisch", "vrij"]),
  taal: z.enum(["nl", "en"]),
  // H9.1: instellingen, overschrijfbaar per ontwerp; p is vast en wordt niet gelezen (H7).
  instellingen: z.object({
    t: positief.optional(),
    l: nietNegatief.optional(),
    sk: nietNegatief.optional(),
    o: positief.optional(),
    f: positief.optional(),
    binnenbodem: z.enum(["karton", "papier"]).optional(),
  }),
  parameters: z.object({
    Li: parameter(positief),
    Wi: parameter(positief),
    Hi: parameter(positief),
    u: parameter(positief).optional(),
    s: parameter(nietNegatief).optional(),
    hd: parameter(positief).optional(),
  }),
  papiersoorten: z
    .array(
      z.object({
        id: z.string(),
        naam: z.string(),
        kleur: z.string(),
        vellen: z.array(
          z.object({
            breedte: positief,
            hoogte: positief,
            aantal: z.number().int().positive(),
            looprichting: z.enum(["breedte", "hoogte"]).optional(),
          }),
        ),
      }),
    )
    .optional(),
  bekleding: z
    .array(
      z.object({
        papier: z.string(),
        vlakken: z.string(),
        methode: z.enum(["automatisch", "kruis", "band", "strook", "stuk"]),
        o: positief.optional(),
        f: positief.optional(),
      }),
    )
    .optional(),
  // H9.1: nagemeten maten (besluit na M2).
  nagemeten: z
    .object({
      binnenmaatBak: z.object({ lengte: positief.optional(), breedte: positief.optional() }).optional(),
      kraagBuiten: z.object({ lengte: positief.optional(), breedte: positief.optional() }).optional(),
    })
    .optional(),
});

/** Soort fout; de UI zet die om naar een tekst in nl of en. */
export type BestandsfoutCode =
  | "geen-json"
  | "nieuwere-versie"
  | "ontbreekt"
  | "verkeerd-type"
  | "te-klein"
  | "onbekende-waarde"
  | "ongeldig";

export interface Bestandsfout {
  code: BestandsfoutCode;
  /** Plaats in het bestand, bijv. "parameters.Li.waarde". Leeg voor het hele bestand. */
  pad: string;
}

export type Leesresultaat =
  | { ok: true; ontwerp: Ontwerp }
  | { ok: false; fouten: Bestandsfout[] };

function foutcode(issue: z.core.$ZodIssue): BestandsfoutCode {
  switch (issue.code) {
    case "invalid_type":
      return issue.input === undefined ? "ontbreekt" : "verkeerd-type";
    case "too_small":
      return "te-klein";
    case "invalid_value":
      return "onbekende-waarde";
    default:
      return "ongeldig";
  }
}

/** Leest de tekst van een .boxbuilder-bestand. Geen bijwerkingen. */
export function leesOntwerp(tekst: string): Leesresultaat {
  let data: unknown;
  try {
    data = JSON.parse(tekst);
  } catch {
    return { ok: false, fouten: [{ code: "geen-json", pad: "" }] };
  }

  if (
    typeof data === "object" &&
    data !== null &&
    "schema" in data &&
    typeof data.schema === "number" &&
    data.schema > SCHEMAVERSIE
  ) {
    return { ok: false, fouten: [{ code: "nieuwere-versie", pad: "schema" }] };
  }

  // reportInput: nodig om "ontbreekt" en "verkeerd type" uit elkaar te houden.
  const resultaat = ontwerpSchema.safeParse(data, { reportInput: true });
  // Het gelezen object moet een Ontwerp zijn; TypeScript controleert dat hier.
  if (resultaat.success) return { ok: true, ontwerp: resultaat.data satisfies Ontwerp };
  return {
    ok: false,
    fouten: resultaat.error.issues.map((issue) => ({
      code: foutcode(issue),
      pad: issue.path.map(String).join("."),
    })),
  };
}

/** Zet een ontwerp om naar de tekst van een .boxbuilder-bestand. */
export function schrijfOntwerp(ontwerp: Ontwerp): string {
  return JSON.stringify(ontwerp, null, 2) + "\n";
}
