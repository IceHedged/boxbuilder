// De aansluiting van de recepten van de ladetoren op de gedeelde code (kern/contract/vorm.ts, register vormen-handleiding.ts).
import type { VormHandleiding } from "../../kern/contract/vorm";
import { LADETOREN_VORM } from ".";
import { rompenDicht } from "./rompen-dicht";

export const LADETOREN_HANDLEIDING: VormHandleiding = {
  vorm: LADETOREN_VORM,
  // N52 a, LO1 (V786; O-096-80): een vel op een zijkant van het middendeel van de ladetoren: de rompen dicht
  bekleed: (c, beelden) => (c.stap.vlak === "midden.buiten" ? rompenDicht(c, beelden) : beelden),
};
