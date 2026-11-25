import { mount } from "svelte";
import App from "./ui/App.svelte";

const doel = document.getElementById("app");
if (!doel) throw new Error("Element #app ontbreekt in index.html");

export default mount(App, { target: doel });
