// Plan 0.7.1, WB7: het register van wikkelformaten. Een nieuw formaat is één bestand in formaten/ en één regel hier (hoofdstuk 7).
import type { Boek, WikkelFormaat } from "./formaat";
import { wikkel99 } from "./formaten/wikkel-99";

export const formaten: readonly WikkelFormaat[] = [wikkel99];

/** WZ1, WZ2: de formaten die bij dit boek passen (leeg → geen deel Wikkel in Export). */
export const zoekFormaten = (boek: Boek): WikkelFormaat[] => formaten.filter((f) => f.bindingen.includes(boek.binding) && f.past(boek));
