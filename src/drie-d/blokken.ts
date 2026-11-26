// 3D-blokken: de opbouw staat in de kern (kern/ruimte.ts en per template).
export { omhulling, type Blok3D, type Vec3 } from "../kern/ruimte";
export { bouwBlokken } from "../kern/templates/kraagdoos3d";
export type Groep = "bak" | "binnenbodem" | "kraag" | "deksel";
