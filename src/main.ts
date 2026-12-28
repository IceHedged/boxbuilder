import { mount } from "svelte";
import "./gedeeld/thema.css";
import Bound from "./start/Bound.svelte";
import { leesStartbestand } from "./start/startbestand";
import { startThema } from "./gedeeld/thema";

// Plan 0.9.8, TK3: het thema staat op <html> vóór de eerste tekening (geen lichte flits bij de start in donker).
startThema();

const doel = document.getElementById("app");
if (!doel) throw new Error("Element #app ontbreekt in index.html");

// Plan 0.7, 3.1: eerst kijken of Bound met een bestand is gestart.
export default leesStartbestand().then((startbestand) => {
  try {
    return mount(Bound, { target: doel, props: { startbestand } });
  } finally {
    // LG5: de app staat er: het laadscherm van index.html gaat weg.
    document.getElementById("laad")?.remove();
    // TK3: de inline kleuren van index.html (tegen de lichte flits) gaan weg; vanaf nu geldt thema.css.
    document.documentElement.style.removeProperty("background");
    document.documentElement.style.removeProperty("color");
  }
});
