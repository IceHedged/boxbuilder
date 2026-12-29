// Onderhoud 0.9.9, H6: het register van de vormen, de laag van de handleiding: de recepten van elke vorm. Geen DOM.
import { LADETOREN_HANDLEIDING } from "../../vormen/ladetoren/handleiding";
import { ZWENK_HANDLEIDING } from "../../vormen/zwenk/handleiding";
import type { VormHandleiding } from "./vorm";

export const VORM_HANDLEIDINGEN: readonly VormHandleiding[] = [LADETOREN_HANDLEIDING, ZWENK_HANDLEIDING];
