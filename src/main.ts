import { mount } from "svelte";
import "./gedeeld/thema.css";
import Bound from "./start/Bound.svelte";
import { leesStartbestand } from "./start/startbestand";

const doel = document.getElementById("app");
if (!doel) throw new Error("Element #app ontbreekt in index.html");

// Plan 0.7, 3.1: eerst kijken of Bound met een bestand is gestart.
export default leesStartbestand().then((startbestand) => mount(Bound, { target: doel, props: { startbestand } }));
